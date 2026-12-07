# -*- coding: utf-8 -*-
import json, re, importlib.util

def load(path):
    spec = importlib.util.spec_from_file_location('m', path)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m.Q

import glob
QA = {}
for f in sorted(glob.glob('content-src/q_phase*.py')):
    QA.update(load(f))
lessons = {l['key']: l for l in json.load(open('content/lessons.json', encoding='utf8'))}

def mutate(out):
    lines = [x for x in out.rstrip('\n').split('\n') if x.strip()]
    cands = []
    if len(lines) > 1:
        cands.append('\n'.join(lines[:-1]))
        cands.append('\n'.join([lines[1], lines[0]] + lines[2:]))
    cands.append(re.sub(r'\d+', lambda x: str(int(x.group()) + 1), out.rstrip('\n')))
    cands.append(re.sub(r'\d+', lambda x: str(max(0, int(x.group()) - 1)), out.rstrip('\n')))
    cands.append(out.rstrip('\n') + '\n0')
    return cands

qs = []
for key, items in QA.items():
    if key not in lessons:
        raise SystemExit('no lesson ' + key)
    l = lessons[key]
    phase = '/'.join(key.split('/')[:2])
    for i, (prompt, opts, ci, why) in enumerate(items, 1):
        qs.append(dict(id=key + '#q' + str(i), lessonKey=key, phaseKey=phase, kind='concept',
                       prompt=prompt, options=opts, correctIndex=ci, why=why))
    correct = l['expected'].rstrip('\n')
    opts = [correct]
    for c in mutate(l['expected']):
        if c != correct and c not in opts:
            opts.append(c)
        if len(opts) == 4:
            break
    if len(opts) < 4:
        raise SystemExit('not enough distractors for ' + key)
    qs.append(dict(id=key + '#q3', lessonKey=key, phaseKey=phase, kind='output',
                   prompt='لو شغّلت مثال الدرس ده زي ما هو، الـ output هيبقى إيه؟',
                   options=opts, correctIndex=0,
                   why='ده الـ output اللي طلع فعلاً لما المثال اتشغل.'))
json.dump(qs, open('content/questions.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(qs), 'questions for', len(QA), 'lessons')
