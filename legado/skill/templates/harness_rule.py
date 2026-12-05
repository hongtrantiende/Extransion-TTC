#!/usr/bin/env python3
"""Doi chieu rule cua MOT nguon tren nhieu file HTML that, mo phong dung AnalyzeByJSoup/AnalyzeRule:
- tach `##` theo makeUpRule (chi MOT cap dung duoc; size>3 -> replaceFirst)
- split `||` ngoai [] va ngoac kep (RuleAnalyzer can bang [] va dau nhay)
- moi nhan dung getResultLast: `@` cuoi cung tach selector khoi ten thuoc tinh, attr() qua element.attr
- nhan dau tien khong rong thang (elementsType == "||" -> break)

Dung:  python3 harness_rule.py <nguon.json> <ruleBlock> "<glob/*.html>" [truong...
Vi du: python3 harness_rule.py .qoder/sources/feixingwen.json ruleBookInfo "/tmp/bk_*.html"
"""
import json, re, glob, sys

ZW = re.compile(r"(?:&#820[4-7];|&#x200[b-fB-F];|&zwnj;|&zwj;|&lrm;|&rlm;"
                r"|[\u200b-\u200f\u2060-\u2064\ufeff])")


def branches(rule):
    base = rule.split('##')[0]
    parts = rule.split('##')
    rx = parts[1] if len(parts) > 1 else ''
    rep = parts[2] if len(parts) > 2 else ''
    if len(parts) > 3:                      # makeUpRule: size > 3 -> replaceFirst
        rep = rep
    out, buf, depth, q = [], '', 0, None
    i = 0
    while i < len(base):
        c = base[i]
        if q:
            buf += c
            if c == q:
                q = None
        elif c == '"' or c == "'":
            q = c
            buf += c
        elif c == '[':
            depth += 1
            buf += c
        elif c == ']':
            depth -= 1
            buf += c
        elif depth == 0 and base.startswith('||', i):
            out.append(buf)
            buf = ''
            i += 2
            continue
        else:
            buf += c
        i += 1
    out.append(buf)
    return [b for b in out if b.strip()], rx, rep


def one(root, sel):
    sel, attr = sel.rsplit('@', 1)
    for pre in ('@css:', '@CSS:'):
        if sel.startswith(pre):             # prefix chi bi cat MOT lan o dau rule
            sel = sel[len(pre):]
    vals = []
    for el in root.select(sel):
        v = el.get_text(' ', strip=True) if attr == 'text' else (el.get(attr, '') or '').strip()
        v = (v or '').strip()
        if v and v not in vals:
            vals.append(v)
    return vals


def value(root, rule):
    if not rule or rule.startswith('@js:'):
        return '<@js: do bang Node shim, khong phai day>'
    sels, rx, rep = branches(rule)
    got = []
    for s in sels:
        got = one(root, s)
        if got:
            break
    v = '\n'.join(got)
    if rx:
        v = re.sub(rx, rep, v)
    return v.strip()


def main():
    src, block, pat = sys.argv[1], sys.argv[2], sys.argv[3]
    keys = sys.argv[4:]
    try:
        from bs4 import BeautifulSoup
    except ImportError:
        sys.exit('can pip install beautifulsoup4 lxml')
    S = json.load(open(src, encoding='utf-8'))
    rules = S[block]
    use = keys or list(rules)
    bad = 0
    files = sorted(glob.glob(pat))
    for f in files:
        soup = BeautifulSoup(open(f, encoding='utf-8', errors='replace').read(), 'lxml')
        row = {k: value(soup, rules.get(k, '')) for k in use}
        zw = len(ZW.findall(' '.join(row.values())))
        miss = [k for k, v in row.items() if not v and rules.get(k)]
        bad += 1 if miss else 0
        print('== %s  ZW=%d  thieu=%s' % (f.split('/')[-1], zw, miss or '-'))
        for k in use:
            print('   %-12s %r' % (k, row[k][:78]))
    print('Ket luan: %d/%d trang con thieu field' % (bad, len(files)))


if __name__ == '__main__':
    main()
