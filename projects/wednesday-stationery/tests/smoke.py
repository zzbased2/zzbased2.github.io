"""可选的浏览器冒烟测试：python3 tests/smoke.py（需要 Playwright）。"""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = ROOT.joinpath('index.html').as_uri()
KEY = 'wednesday-stationery-v1'
errors = []

with sync_playwright() as p:
    system_chromium = Path('/usr/bin/chromium-browser')
    launch_options = {'headless': True, 'args': ['--no-sandbox']}
    if system_chromium.exists():
        launch_options['executable_path'] = str(system_chromium)
    browser = p.chromium.launch(**launch_options)
    page = browser.new_page(viewport={'width': 1440, 'height': 1000})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL)
    assert page.locator('h1').inner_text() == '星期三文具店'
    page.wait_for_timeout(400)
    page.screenshot(path='/data/workspace/.stationery-title.png', full_page=True)

    page.click('#btnPlay')
    for _ in range(5):
        if page.locator('#nameInput').count():
            page.fill('#nameInput', '小掌柜')
        page.click('#storyNext')
    page.click('#storyNext')
    page.wait_for_selector('#scr-shop.active')
    page.wait_for_timeout(350)
    if page.locator('#modal.show [data-close]').count():
        page.click('#modal.show [data-close]')

    def add_items(items):
        for item_id, amount in items.items():
            cat = page.evaluate("id => Rules.byId(id).cat", item_id)
            page.click(f'[data-tab="{cat}"]')
            for _ in range(amount):
                page.click(f'[data-add="{item_id}"]')

    def pay_change(due):
        optimal = page.evaluate('amount => Rules.optimalChange(amount)', due)
        for denom, amount in optimal.items():
            for _ in range(amount):
                page.click(f'[data-denom="{denom}"]')
        page.click('#cashDone')
        page.wait_for_selector('#mNext')

    def story_due(day, index, items, deal='none'):
        return page.evaluate(
            '({day,index,items,deal}) => { const o=DAYS[day-1].orders[index]; return o.payment*10-Rules.calc({items,deal},o).total; }',
            {'day': day, 'index': index, 'items': items, 'deal': deal},
        )

    first = {'pencil': 6, 'eraser': 2, 'ruler': 1}
    add_items(first)
    assert '19 / 20 元' in page.locator('#metrics').inner_text()
    page.screenshot(path='/data/workspace/.stationery-shop.png', full_page=True)
    page.click('#btnDeliver')
    page.click('[data-denom="50"]')
    page.click('#cashDone')
    assert '多给了 4 元' in page.locator('#cashDone').locator('..').locator('..').inner_text()
    page.click('#cashClear')
    pay_change(10)
    assert page.locator('.hearts').inner_text().count('💗') == 2
    page.click('#mNext')

    seed = page.evaluate('''key => {
      const s=JSON.parse(localStorage.getItem(key));
      s.day=7; s.orderIdx=0; s.introDone=true; s.finished=false;
      s.unlocked=ITEMS.map(x=>x.id); s.stock=Object.assign({},DAYS[6].stock);
      s.endlessOrder=null; return s;
    }''', KEY)
    seed_script = f'''if (!sessionStorage.getItem("wednesday-test-seeded")) {{
      localStorage.setItem({json.dumps(KEY)}, {json.dumps(json.dumps(seed))});
      sessionStorage.setItem("wednesday-test-seeded", "1");
    }}'''
    page.context.add_init_script(script=seed_script)
    page.reload()
    page.click('#btnPlay')
    page.wait_for_timeout(350)
    if page.locator('#modal.show [data-close]').count():
        page.click('#modal.show [data-close]')

    final_orders = [
        ({'line': 5, 'pencil': 30, 'black': 5, 'eraser': 5}, 'set'),
        ({'line': 4, 'grid': 2, 'blue': 5, 'black': 3, 'pencil': 12}, 'set'),
        ({'plan': 6, 'marker': 12, 'pencil': 12, 'calc': 1}, 'set'),
    ]
    for index, (items, deal) in enumerate(final_orders):
        add_items(items)
        page.click(f'[data-deal="{deal}"]')
        page.click('#btnDeliver')
        page.wait_for_selector('#cashDone')
        pay_change(story_due(7, index, items, deal))
        page.click('#mNext')

    add_items({'plan': 1})
    page.click('#btnDeliver')
    page.wait_for_selector('#mNext')
    assert page.locator('#cashDone').count() == 0
    page.click('#mKeep')
    page.click('#mNext')
    page.wait_for_selector('#scr-story.active')
    for _ in range(3):
        page.click('#storyNext')
    page.wait_for_selector('#scr-title.active')
    assert page.evaluate(f'JSON.parse(localStorage.getItem("{KEY}")).finished')

    page.click('#btnGallery')
    assert page.locator('.gal-card').count() >= 1
    page.click('#scr-gallery [data-back]')
    page.click('#btnBook')
    assert page.locator('.book-card').count() == 23
    page.click('#scr-book [data-back]')
    page.click('#btnDecor')
    page.click('[data-buy="bunting"]')
    assert page.locator('[data-toggle="bunting"]').count() == 1
    page.click('#scr-decor [data-back]')

    page.click('#btnPlay')
    page.wait_for_selector('#scr-shop.active')
    random_order = page.evaluate(f'JSON.parse(localStorage.getItem("{KEY}")).endlessOrder')
    add_items(random_order['answer'])
    deal = random_order.get('answerDeal', 'none')
    if deal != 'none':
        page.click(f'[data-deal="{deal}"]')
    page.click('#btnDeliver')
    due = page.evaluate(
        '({o,items,deal}) => o.payment*10-Rules.calc({items,deal},o).total',
        {'o': random_order, 'items': random_order['answer'], 'deal': deal},
    )
    pay_change(due)
    page.click('#mNext')

    page.set_viewport_size({'width': 390, 'height': 844})
    page.goto(URL)
    title_overflow = page.evaluate('document.documentElement.scrollWidth > innerWidth + 1')
    assert not title_overflow
    page.click('#btnPlay')
    page.wait_for_selector('#scr-shop.active')
    shop_overflow = page.evaluate('document.documentElement.scrollWidth > innerWidth + 1')
    assert not shop_overflow
    page.wait_for_timeout(400)
    page.screenshot(path='/data/workspace/.stationery-mobile.png', full_page=True)
    assert not errors, errors
    print(json.dumps({
        'title': 'ok', 'intro': 'ok', 'cart': 'ok', 'cashRetry': 'ok',
        'finalDay': 'ok', 'ending': 'ok', 'gallery': 'ok', 'book': 'ok',
        'decor': 'ok', 'endless': 'ok', 'mobileOverflow': False,
        'pageErrors': errors,
    }, ensure_ascii=False, indent=2))
    browser.close()
