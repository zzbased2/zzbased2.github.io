import json, re, os, sys, json5
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'js', 'data.js'), encoding='utf-8').read()

def block(name):
    i = src.index('const ' + name + ' = ')
    j = i + src[i:].index('=') + 1
    while src[j] in ' \t': j += 1
    depth, k, in_str, q = 0, j, False, ''
    while True:
        c = src[k]
        if in_str:
            if c == '\\':
                k += 2
                continue
            if c == q:
                in_str = False
        elif c in '\'"':
            in_str, q = True, c
        elif c in '[{':
            depth += 1
        elif c in ']}':
            depth -= 1
            if depth == 0:
                break
        k += 1
    return src[j:k + 1]

FRUITS = json5.loads(block('FRUITS'))
DAYS = json5.loads(block('DAYS'))
UNLOCK = json5.loads(block('UNLOCK_DAYS'))
F = {f['id']: f for f in FRUITS}
FRESH_DAYS = json5.loads(block('FRESH_DAYS'))

def price(i, kind, day=None):
    if kind == 'fresh' and day is not None and day in FRESH_DAYS and i in FRESH_DAYS[day]:
        return FRESH_DAYS[day][i]
    return F[i][kind]
DAY = [None]
def cost(fr, ag): return sum(n * price(i, 'fresh', DAY[0]) for i, n in fr.items()) + sum(n * price(i, 'aged', DAY[0]) for i, n in ag.items())
def saved(fr, ag): return sum(n * (price(i, 'fresh', DAY[0]) - F[i]['aged']) for i, n in ag.items())

def base_fail(o, fr, ag):
    kinds = sorted(set(list(fr) + list(ag)))
    w = sum(fr.values()) + sum(ag.values())
    rej = {}
    if w == 0: return {'empty': 1}
    if o.get('fresh') == 'only' and sum(ag.values()) > 0: rej['fresh'] = 1
    if o.get('aged') == 'only' and sum(fr.values()) > 0: rej['aged'] = 1
    if 'want' in o:
        for i in set(list(o['want']) + kinds):
            if (fr.get(i, 0) + ag.get(i, 0)) != o['want'].get(i, 0): rej['want'] = 1
    if 'cleanFruit' in o and any(i not in o['cleanFruit'] for i in kinds): rej['clean'] = 1
    if 'cleanSet' in o and any(i not in o['cleanSet'] for i in kinds): rej['clean'] = 1
    if 'forbid' in o and any(i in o['forbid'] for i in kinds): rej['forbid'] = 1
    if 'require' in o and any(i not in kinds for i in o['require']): rej['require'] = 1
    if 'minKinds' in o and len(kinds) < o['minKinds']: rej['kinds'] = 1
    if 'maxKinds' in o and len(kinds) > o['maxKinds']: rej['kinds'] = 1
    if 'minW' in o and w < o['minW']: rej['w'] = 1
    if 'maxW' in o and w > o['maxW']: rej['w'] = 1
    if 'minPer' in o and any((fr.get(i, 0) + ag.get(i, 0)) < o['minPer'] for i in kinds): rej['per'] = 1
    if 'maxPer' in o and any((fr.get(i, 0) + ag.get(i, 0)) > o['maxPer'] for i in kinds): rej['maxPer'] = 1
    if 'sameQty' in o and len(set(fr.get(i, 0) + ag.get(i, 0) for i in o['sameQty'])) > 1: rej['same'] = 1
    c = cost(fr, ag)
    if 'budget' in o and c > o['budget']: rej['budget'] = 1
    if o.get('exactBudget') and c != o['budget']: rej['exact'] = 1
    return rej

def metric(o, fr, ag):
    b = o.get('best')
    if b == 'cheap': return cost(fr, ag)
    if b == 'heavy': return sum(fr.values()) + sum(ag.values())
    if b == 'kinds': return len(set(list(fr) + list(ag)))
    if b == 'save': return saved(fr, ag)
    return 0

def solve(o, pool, max_total=18):
    best = {'val': None, 'bag': None}
    min_mode = o.get('best') == 'cheap' or (o.get('best') == 'kinds' and re.search(r'越少样越好|最少要几样', o.get('clue', '')))
    def consider(fr, ag):
        if base_fail(o, fr, ag): return
        v = metric(o, fr, ag)
        if not o.get('best'):
            if best['bag'] is None: best['bag'] = (dict(fr), dict(ag))
            return
        if best['val'] is None or (v < best['val'] if min_mode else v > best['val']):
            best['val'], best['bag'] = v, (dict(fr), dict(ag))
    def rec(i, fr, ag, placed):
        if i == len(pool):
            if placed: consider(fr, ag)
            return
        iid = pool[i]
        cap = min(max_total - placed, o['want'].get(iid, 0) if 'want' in o else max_total, o.get('maxPer', max_total))
        modes = ['fresh', 'aged'] if o.get('fresh') != 'only' and o.get('aged') != 'only' else (['fresh'] if o.get('fresh') == 'only' else ['aged'])
        for n in range(cap + 1):
            for m in (modes if n > 0 else ['fresh']):
                if n > 0: (fr if m == 'fresh' else ag)[iid] = n
                rec(i + 1, fr, ag, placed + n)
                (fr if m == 'fresh' else ag).pop(iid, None)
    rec(0, {}, {}, 0)
    return best

errors = 0
print('逐日订单校验：')
for di, day in enumerate(DAYS):
    pool = [f['id'] for f in FRUITS if f['id'] in UNLOCK[di]]
    DAY[0] = str(di)
    for oi, o in enumerate(day['orders']):
        b = solve(o, pool)
        if b['bag'] is None:
            print(f'  X 第{di+1}天 {oi+1} {o["memo"]} 无解'); errors += 1; continue
        fr, ag = b['bag']
        desc = ' '.join(f'{k}x{v}' for k, v in fr.items()) + ((' | aged ' + ' '.join(f'{k}x{v}' for k, v in ag.items())) if ag else '')
        print(f'  OK D{di+1}-{oi+1} {o["memo"]:<20} {o.get("best","fixed"):<6} {str(b["val"]) if o.get("best") else "-":>4}  {desc}')
        if base_fail(o, fr, ag):
            print('     FAIL optimal bag', base_fail(o, fr, ag)); errors += 1
def expect(cond, msg):
    global errors
    print(('  OK ' if cond else '  FAIL ') + msg)
    if not cond: errors += 1
print('\n边界用例：')
o = DAYS[0]['orders'][1]
b = solve(o, ['apple', 'pear'])
# 第 2 天：鲜果/隔日果售价按天读取
expect(price('pear', 'fresh', '6') == 4 and price('pear', 'fresh', '0') == 5, 'D7 鲜梨特价 4 元, 平日 5 元')
# 7 天利润：只卖订单水果（不留隔夜）也能超过 300 元目标
def simulate():
    cash = 60.0
    fresh = {}; aged = {}
    skip = 0
    for di, day in enumerate(DAYS):
        DAY[0] = str(di)
        monday_price = PRICE_DAYS[di] if 'PRICE_DAYS' in globals() else None
        need = {}; sold_aged = {}; pay = 0; bags = []
        for o in day['orders']:
            if 'want' in o and o.get('aged') != 'only':
                fr = dict(o['want']); ag = {}
            else:
                b = solve(o, [f['id'] for f in FRUITS if f['id'] in UNLOCK[di]])
                fr, ag = b['bag']
            bags.append((fr, ag))
            for k, v in fr.items(): need[k] = need.get(k, 0) + v
            for k, v in ag.items(): sold_aged[k] = sold_aged.get(k, 0) + v
            pay += cost(fr, ag)
        buy = sum(v * pp[di].get(k, F[k]['cost']) for k, v in need.items())
        # 现有点 aged 能否满足
        short = {k: v - aged.get(k, 0) for k, v in sold_aged.items() if v > aged.get(k, 0)}
        if short: skip += 1
        cash -= buy; cash += pay
        fresh = dict(need); aged = {}
    return cash
PRICE_DAYS = json5.loads(block('PRICE_DAYS'))
pp = PRICE_DAYS
profit = simulate() - 60
expect(profit >= 300, f'只卖订单的水果（不刻意留隔夜）7 天利润 {profit} 元，应 ≥ 300 元目标')
expect(profit < 430, f'利润 {profit} 元，仍有浪费和错算的空间（目标 300 不是白送）')

o = DAYS[0]['orders'][0]
expect(bool(base_fail(o, {'apple': 1, 'pear': 2}, {'apple': 1})), 'fresh-only order rejects aged fruit')
expect(saved({}, {'grape': 2}) == 8 and saved({}, {'apple': 1, 'grape': 1}) == 6, 'saved = fresh price - aged price')
DAY[0] = '6'
o = DAYS[6]['orders'][1]
print('D7 grandma exact 24 candidates (D7 pear fresh=4):')
for a in range(0, 6):
    for p in range(0, 7):
        if a and p and a * 6 + p * 4 == 24:
            print(f'    apple {a} + pear {p} = {a*6+p*4}, total {a+p} jin')
b = solve(o, [f['id'] for f in FRUITS])
print('solver best:', b['val'], b['bag'])
expect(b['val'] == 5 and b['bag'][0] == {'apple': 2, 'pear': 3}, 'grandma exact 24 -> apple2+pear3 = 5 jin')
print(f'\n{errors} problems')
sys.exit(1 if errors else 0)
