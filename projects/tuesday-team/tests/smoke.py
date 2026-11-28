"""规则唯一性验算 + 全流程浏览器测试：python3 tests/smoke.py（需要 Playwright）。"""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = ROOT.joinpath('index.html').as_uri()
KEY = 'tuesday-team-v1'
errors = []

VALIDATION = r'''() => {
  const assert = (ok, message) => { if (!ok) throw new Error(message); };
  const permutations = arr => arr.length <= 1 ? [arr.slice()] : arr.flatMap((x, i) => permutations(arr.slice(0, i).concat(arr.slice(i + 1))).map(p => [x, ...p]));
  const report = {};
  CHAPTERS.forEach((ch, ci) => {
    assert(ch.tasks.length === 4, `第${ci + 1}章不是四项任务`);
    assert(new Set(ch.tasks.map(t => t.who)).size === 4, `第${ci + 1}章队员分工重复`);
    assert(ch.puzzles.length === 2, `第${ci + 1}章不是两关`);
    ch.puzzles.forEach((p, pi) => {
      assert(p.hints.length === 3, `${p.title}提示不足`);
      const d = Puzzles.initial(p);
      if (p.type === 'order') d.order = p.solution.slice();
      if (p.type === 'code') d.value = p.answer;
      if (p.type === 'switches') d.values = {...p.solution};
      if (p.type === 'path') d.path = p.solution.slice();
      if (p.type === 'truth') Object.assign(d, p.solution);
      if (p.type === 'match') d.values = JSON.parse(JSON.stringify(p.solution));
      if (p.type === 'roster') { d.values = JSON.parse(JSON.stringify(p.solution)); d.falseStatement = p.falseStatement; }
      assert(Puzzles.check(p, d), `${p.title}标准答案未通过校验`);
    });
  });

  const order = CHAPTERS[0].puzzles[0];
  const orderSolutions = permutations(order.items.map(x => x.id)).filter(a => {
    const at = id => a.indexOf(id);
    return at('poem') === 0 && at('history') === at('poem') + 1 && at('forest') === 4 && at('space') === 2 && at('insect') > at('space');
  });
  assert(orderSolutions.length === 1 && JSON.stringify(orderSolutions[0]) === JSON.stringify(order.solution), '书序不唯一');
  const code = order.solution.map(id => order.items.find(x => x.id === id).code);
  const calculated = `${code[1]}${code[4] - code[3]}${code[2] + code[0] - 10}`;
  assert(calculated === CHAPTERS[0].puzzles[1].answer, '书序密码计算不一致');
  report.order = { solutions: orderSolutions.length, code: calculated };

  const match = CHAPTERS[1].puzzles[0], ids = match.rows.map(r => r.id);
  const stationIds = match.categories[0].options.map(o => o.id), timeIds = match.categories[1].options.map(o => o.id);
  const matchSolutions = [];
  for (const stations of permutations(stationIds)) for (const times of permutations(timeIds)) {
    const at = id => ids.indexOf(id), st = id => stations[at(id)], tm = id => timeIds.indexOf(times[at(id)]);
    if (st('azhe') === 'magnet' && times[at('azhe')] === 't1340' && st('ya') === 'light' && times[at('ya')] === 't1440' && st('me') === 'sound' && tm('me') === tm('ya') - 1 && tm('bei') === tm('azhe') + 1 && st('bei') !== 'sound') {
      matchSolutions.push(ids.map((id, i) => `${id}:${stations[i]}:${times[i]}`).join('|'));
    }
  }
  const expectedMatch = ids.map(id => `${id}:${match.solution[id].station}:${match.solution[id].time}`).join('|');
  assert(matchSolutions.length === 1 && matchSolutions[0] === expectedMatch, '实验双重匹配不唯一');
  const sw = CHAPTERS[1].puzzles[1], switchSolutions = [];
  for (let bits = 0; bits < 64; bits++) {
    const values = Object.fromEntries(sw.labels.map((k, i) => [k, !!(bits & (1 << i))]));
    if (Puzzles.switchMarks(sw, values).every(Boolean)) switchSolutions.push(values);
  }
  assert(switchSolutions.length === 1 && Puzzles.check(sw, {values: switchSolutions[0]}), '开关规则不唯一');
  report.science = { matchSolutions: matchSolutions.length, switchSolutions: switchSolutions.length };

  const path = CHAPTERS[2].puzzles[0], validPaths = [];
  const walk = (route, used) => {
    const last = route[route.length - 1];
    if (last === path.end) {
      const li = route.indexOf('library'), bi = route.indexOf('lab');
      if (li > 0 && bi > li && Puzzles.pathCost(path, route) <= path.limit) validPaths.push(route.slice());
      return;
    }
    path.edges.forEach(e => {
      const next = e[0] === last ? e[1] : e[1] === last ? e[0] : null;
      if (next && !used.has(next)) { used.add(next); route.push(next); walk(route, used); route.pop(); used.delete(next); }
    });
  };
  walk([path.start], new Set([path.start]));
  assert(validPaths.length === 1 && JSON.stringify(validPaths[0]) === JSON.stringify(path.solution), `限时路线数量异常：${validPaths.length}`);
  assert(Puzzles.pathCost(path, path.solution) === 17 && path.cost === 17, '路线用时不是17分钟');
  const truth = CHAPTERS[2].puzzles[1], truthSolutions = [];
  truth.candidates.forEach(n => {
    const marks = [n % 2 === 0, n > 10, n <= 14, n !== 9];
    if (marks.filter(Boolean).length === 1) truthSolutions.push({cabinet: n, teller: truth.statements[marks.indexOf(true)].who});
  });
  assert(truthSolutions.length === 1 && truthSolutions[0].cabinet === truth.solution.cabinet && truthSolutions[0].teller === truth.solution.teller, '唯一真话记录不唯一');
  report.broadcast = { validPaths: validPaths.length, minutes: 17, truthSolutions: truthSolutions.length };

  const roster = CHAPTERS[3].puzzles[0], rosterIds = roster.rows.map(r => r.id);
  const places = roster.categories[0].options.map(o => o.id), times = roster.categories[1].options.map(o => o.id);
  const rosterSolutions = [];
  for (const ps of permutations(places)) for (const ts of permutations(times)) {
    const at = id => rosterIds.indexOf(id), pl = id => ps[at(id)], tm = id => ts[at(id)];
    if (pl('bei') === 'music' && tm('bei') === 't1600' && pl('azhe') === 'library' && tm('azhe') === 't1610' && pl('ya') === 'science' && tm('ya') === 't1620' && pl('me') === 'classroom' && tm('me') === 't1640') {
      rosterSolutions.push(rosterIds.map((id, i) => `${id}:${ps[i]}:${ts[i]}`).join('|'));
    }
  }
  const expectedRoster = rosterIds.map(id => `${id}:${roster.solution[id].place}:${roster.solution[id].time}`).join('|');
  assert(rosterSolutions.length === 1 && rosterSolutions[0] === expectedRoster, '去除篡改记录后，五人分工不唯一');
  assert(roster.statements.find(s => s.id === roster.falseStatement).text.includes('16:20'), '篡改记录不是预期时间');
  const final = CHAPTERS[3].puzzles[1];
  const finalCode = `${[2, 4, 1].reduce((a, b) => a + b, 0)}${switchSolutions[0] ? Object.values(switchSolutions[0]).filter(Boolean).length : ''}${String(17).split('').reduce((a, b) => a + +b, 0)}${truthSolutions[0].cabinet}`;
  assert(finalCode === final.answer, '最终综合密码计算不一致');
  report.finale = { rosterSolutions: rosterSolutions.length, finalCode };
  return report;
}'''

with sync_playwright() as p:
    system_chromium = Path('/usr/bin/chromium-browser')
    launch_options = {'headless': True, 'args': ['--no-sandbox']}
    if system_chromium.exists():
        launch_options['executable_path'] = str(system_chromium)
    browser = p.chromium.launch(**launch_options)
    page = browser.new_page(viewport={'width': 1440, 'height': 1000})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL)
    assert page.locator('h1').inner_text() == '星期二任务社'
    validation = page.evaluate(VALIDATION)
    page.screenshot(path='/data/workspace/.tuesday-title.png', full_page=True)

    def finish_story():
        for _ in range(30):
            if not page.locator('#scr-story.active').count():
                return
            if page.locator('#nameInput').count():
                page.fill('#nameInput', '小队长')
            page.click('#storyNext')
            page.wait_for_timeout(30)
        raise AssertionError('剧情未正常结束')

    def close_modal():
        if page.locator('#modal.show [data-close]').count():
            page.locator('#modal.show [data-close]').first.click()

    def collect_all(chapter):
        tasks = page.evaluate('i => CHAPTERS[i].tasks', chapter)
        for task in tasks:
            page.click(f'[data-member="{task["who"]}"]')
            page.click(f'[data-task="{task["id"]}"]')
            close_modal()
        assert page.locator('.task.done').count() == 4
        page.click('#toSolve')

    def solve_order(puzzle):
        for target, item_id in enumerate(puzzle['solution']):
            current = page.locator('.order-item').evaluate_all('(els, id) => els.findIndex(e => e.dataset.item === id)', item_id)
            while current > target:
                page.locator(f'.order-item[data-item="{item_id}"] [data-dir="-1"]').click()
                current -= 1
            while current < target:
                page.locator(f'.order-item[data-item="{item_id}"] [data-dir="1"]').click()
                current += 1

    def solve_current(chapter, index):
        puzzle = page.evaluate('({c,i}) => CHAPTERS[c].puzzles[i]', {'c': chapter, 'i': index})
        kind = puzzle['type']
        if kind == 'order':
            solve_order(puzzle)
        elif kind == 'code':
            page.fill('#puzzleAnswer', puzzle['answer'])
        elif kind in ('match', 'roster'):
            if kind == 'roster':
                page.click(f'[data-false="{puzzle["falseStatement"]}"]')
            for row, values in reversed(list(puzzle['solution'].items())):
                for category, value in reversed(list(values.items())):
                    page.select_option(f'select[data-row="{row}"][data-cat="{category}"]', value)
        elif kind == 'switches':
            for key, wanted in puzzle['solution'].items():
                current = page.locator(f'[data-switch="{key}"]').get_attribute('aria-pressed') == 'true'
                if current != wanted:
                    page.click(f'[data-switch="{key}"]')
        elif kind == 'path':
            if index == 0 and chapter == 2:
                page.click('[data-node="flower"]')
                page.click('[data-path-undo]')
                route_text = page.locator('.route-status').inner_text()
                assert '教室' in route_text and '花坛' not in route_text and '0 / 18 分钟' in route_text
            for node in puzzle['solution'][1:]:
                page.click(f'[data-node="{node}"]')
            assert '17 / 18 分钟' in page.locator('.route-status').inner_text()
        elif kind == 'truth':
            page.click(f'[data-cabinet="{puzzle["solution"]["cabinet"]}"]')
            page.click(f'[data-teller="{puzzle["solution"]["teller"]}"]')
        page.click('#submitPuzzle')
        page.wait_for_selector('#solvedNext')
        page.click('#solvedNext')

    page.click('#btnStart')
    finish_story()
    close_modal()
    for chapter in range(4):
        assert page.locator('#scr-game.active').count() == 1
        if chapter == 0:
            page.click('[data-member="azhe"]')
            page.click('[data-task="b1"]')
            assert '这项分工不太合适' in page.locator('#modalCard').inner_text()
            close_modal()
        collect_all(chapter)
        if chapter == 0:
            page.click('#submitPuzzle')
            assert '还没有解开' in page.locator('#modalCard').inner_text()
            close_modal()
            page.click('#btnHint')
            page.click('#nextHint')
            assert '提示1' in page.locator('#modalCard').inner_text()
            close_modal()
        if chapter == 2:
            page.screenshot(path='/data/workspace/.tuesday-game.png', full_page=True)
        for index in range(2):
            solve_current(chapter, index)
        page.wait_for_selector('#nextChapter')
        assert page.locator('.result-stars').inner_text().count('★') >= 1
        page.click('#nextChapter')
        finish_story()
    page.wait_for_selector('#scr-end.active')
    page.click('[data-reward="display"]')
    saved = page.evaluate(f'JSON.parse(localStorage.getItem("{KEY}"))')
    assert saved['done'] and saved['reward'] == 'display' and len(saved['results']) == 4

    page.click('#btnEndHome')
    page.click('#btnRewards')
    assert page.locator('.reward-card:not(.lock)').count() == 4
    page.click('#scr-rewards [data-back]')
    page.click('#btnBook')
    assert page.locator('.book-page:not(.lock)').count() == 4
    page.click('#scr-book [data-back]')
    page.click('#btnStart')
    assert page.locator('#scr-end.active').count() == 1

    seed = page.evaluate('''() => {
      return {name:'小队长', sound:false, introDone:true, idx:2, done:false, results:[], best:[], reward:null,
        cur:{phase:'solve', found:CHAPTERS[2].tasks.map(t=>t.id), selected:'me', wrongAssign:0, puzzle:0,
          drafts:[{path:['class']},{cabinet:null,teller:null}], attempts:[0,0], hints:{}, exploreHint:false}};
    }''')
    seed_script = f'''if (!sessionStorage.getItem("tuesday-mobile-seeded")) {{
      localStorage.setItem({json.dumps(KEY)}, {json.dumps(json.dumps(seed))});
      sessionStorage.setItem("tuesday-mobile-seeded", "1");
    }}'''
    page.context.add_init_script(script=seed_script)
    page.set_viewport_size({'width': 390, 'height': 844})
    page.goto(URL)
    assert not page.evaluate('document.documentElement.scrollWidth > innerWidth + 1')
    page.click('#btnStart')
    assert page.locator('#puzzleBody .campus-map').count() == 1
    assert not page.evaluate('document.documentElement.scrollWidth > innerWidth + 1')
    page.click('[data-node="library"]')
    assert '图书角' in page.locator('.route-status').inner_text()
    page.reload()
    page.click('#btnStart')
    assert '图书角' in page.locator('.route-status').inner_text()
    assert '4 / 18 分钟' in page.locator('.route-status').inner_text()
    page.wait_for_timeout(300)
    page.screenshot(path='/data/workspace/.tuesday-mobile.png', full_page=True)
    assert not errors, errors
    print(json.dumps({'validation': validation, 'chapters': 4, 'puzzlesSolved': 8, 'story': 'ok', 'wrongAssignmentRetry': 'ok', 'wrongPuzzleRetry': 'ok', 'reverseFormOrder': 'ok', 'hints': 'ok', 'pathUndo': 'ok', 'saveReload': 'ok', 'endingAndReward': 'ok', 'rewardWall': 'ok', 'handbook': 'ok', 'mobileOverflow': False, 'pageErrors': errors}, ensure_ascii=False, indent=2))
    browser.close()
