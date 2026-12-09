# -*- coding: utf-8 -*-
"""Merge content-src/parts/*.json into content/{sources,lessons,questions,backend,fields}.json.

Each part file has this shape (all keys optional):
{
  "sources":  [ {slug, name, url, version, kind, pageTitle, httpStatus, checkedAt} ],
  "phases":   [ {track: "backend", order: 4, topics: [ {title, items:[{name, source}]} ]} ],
  "fields":   [ {title, goal, duration, phases:[[order,title],...], tools, projects, mastery, notes} ],
  "lessons":  [ {key, trackSlug, phaseOrder, topic, sourceSlug, lang, explanation, code, expected,
                 exercise, passCheck:[..], estMinutes, status, checkedAt} ],
  "questions":[ {id, lessonKey, phaseKey, kind, prompt, options:[4], correctIndex, why} ]
}
Ownership: each agent writes ONLY its own part file. This script is the only writer of content/*.json.
"""
import json, glob, sys, os
# Host-dependent lesson output and output-question options are pinned before the parts are read,
# so an integration cannot skip that step and cannot merge stale values.
import subprocess as _sp
_sp.run(['node', 'scripts/pin-host-dependent.mjs'], check=True)


parts = sorted(glob.glob('content-src/parts/*.json'))
if not parts:
    sys.exit('no part files in content-src/parts/')
acc = {'sources': [], 'phases': [], 'fields': [], 'lessons': [], 'questions': []}
for f in parts:
    d = json.load(open(f, encoding='utf8'))
    for k in acc:
        for item in d.get(k, []):
            item['_part'] = os.path.basename(f)
            acc[k].append(item)

def uniq(items, key, label):
    seen, out = {}, []
    for it in items:
        k = it[key]
        if k in seen:
            if json.dumps(seen[k], sort_keys=True, ensure_ascii=False) != json.dumps(it, sort_keys=True, ensure_ascii=False):
                sys.exit('CONFLICT in %s: %s defined in %s and %s' % (label, k, seen[k].get('_part'), it['_part']))
            continue
        seen[k] = it; out.append(it)
    return out


def uniq_sources(items, reading_url=None):
    # Two agents can register the same URL under the same slug with different display names.
    # That is not a conflict: the facts that matter are the URL, the live page title, the kind and the check date.
    #
    # When two parts register the same slug with a DIFFERENT url, the winner is the url a reading lesson
    # is checked against: a reading lesson proves its quotes appear on that exact page, so a registry entry
    # pointing anywhere else makes the lesson fail. Every other field comes from the first registration.
    # This is the Apple HIG case: C's part points hig-* at the page's .md alternate, another part still
    # carries the human-facing page. Without this rule the .md entry loses and all 15 HIG lessons fail.
    seen, out, renamed, warn = {}, [], 0, []
    for it in items:
        k = it['slug']
        if k in seen:
            a, b = seen[k], it
            same = all(a.get(f) == b.get(f) for f in ('url', 'pageTitle', 'kind', 'httpStatus', 'checkedAt'))
            if not same:
                if reading_url and k in reading_url:
                    b['url'] = reading_url[k]
                    a['url'] = reading_url[k]
                    warn.append('%s: url taken from the reading lesson (%s); %s had %s, %s had %s'
                                % (k, reading_url[k], a.get('_part'), 'a different url', b.get('_part'), b.get('url')))
                else:
                    warn.append('%s: %s has %s, %s has %s' % (k, a.get('_part'), a.get('url'), b.get('_part'), b.get('url')))
                continue
            renamed += 1
            continue
        seen[k] = it
        out.append(it)
    if renamed:
        print('note: %d source slug(s) registered by more than one part with the same URL; kept the first name' % renamed)
    for w in warn:
        print('WARN same slug, different page (kept the first, owner must reconcile): ' + w)
    return out


ALIASES = {'web-frontend': 'web', 'web-frontend-engineering': 'web', 'ui': 'ui-design', 'ui-ux': 'ui-design',
           'penetration-testing': 'pentesting', 'data': 'data-engineering', 'game': 'game-dev'}
# normalise track spellings inside lessons and questions (agents guess 'web-frontend' for the 'web' track)
for l in acc['lessons']:
    # fill fields an agent can leave out because they are derivable from the key
    parts_ = l['key'].split('/')
    if not l.get('trackSlug') and len(parts_) == 4:
        l['trackSlug'] = parts_[0]
    if l.get('phaseOrder') is None and len(parts_) == 4:
        l['phaseOrder'] = int(parts_[1])
    if not l.get('checkedAt'):
        l['checkedAt'] = '2026-12-06'
        print('note: lesson %s had no checkedAt; set to 2026-12-06 (the day its part was delivered)' % l['key'])
    t = l.get('trackSlug')
    if t in ALIASES:
        l['trackSlug'] = ALIASES[t]
    head, _, tail = l['key'].partition('/')
    if head in ALIASES:
        l['key'] = ALIASES[head] + '/' + tail
        print('note: lesson key %s/%s -> %s/%s' % (head, tail, ALIASES[head], tail))
for q in acc['questions']:
    for f in ('lessonKey', 'phaseKey', 'id'):
        head, _, tail = q[f].partition('/')
        if head in ALIASES:
            q[f] = ALIASES[head] + '/' + tail

# url each slug is actually verified against, taken from the reading lessons that cite it
_reading_url = {}
for _l in acc['lessons']:
    if _l.get('lang') == 'reading' and _l.get('sourceSlug'):
        _url = None
        for _s in acc['sources']:
            if _s['slug'] == _l['sourceSlug'] and _s.get('_part') == _l.get('_part'):
                _url = _s.get('url')
        if _url:
            _reading_url[_l['sourceSlug']] = _url
sources = uniq_sources(acc['sources'], _reading_url)
# A source whose verified url is a machine-readable alternate of a page (Apple publishes each HIG page
# as <page>.md next to the page itself) keeps the alternate as the url a reading lesson is checked
# against, and carries the page a person should read as humanUrl. The app links to humanUrl when it is
# set, so a citation click lands on the page, not on a .md file.
for _s in sources:
    if _s.get('url', '').endswith('.md'):
        _s['humanUrl'] = _s['url'][:-3]
    else:
        _s.setdefault('humanUrl', '')
lessons = uniq(acc['lessons'], 'key', 'lessons')
questions = uniq(acc['questions'], 'id', 'questions')
lessons.sort(key=lambda x: x['key'])
questions.sort(key=lambda x: x['id'])
for x in sources + lessons + questions:
    x.pop('_part', None)

# keep the platform's existing files for anything no part covers
cur_sources = json.load(open('content/sources.json', encoding='utf8'))
by_slug = {s['slug']: s for s in cur_sources}
for s in sources:
    by_slug[s['slug']] = s
json.dump(sorted(by_slug.values(), key=lambda s: s['slug']), open('content/sources.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)

# a part owns every phase it lists: its lessons and questions REPLACE whatever was stored for that
# phase before (an agent rewriting its own file must not leave stale lessons behind)
_TRACK_ALIAS = {'web-frontend': 'web', 'web-frontend-engineering': 'web', 'ui': 'ui-design', 'ui-ux': 'ui-design',
                'penetration-testing': 'pentesting', 'data': 'data-engineering', 'game': 'game-dev'}
covered = set()
for ph in acc['phases']:
    covered.add((_TRACK_ALIAS.get(ph.get('track', 'backend'), ph.get('track', 'backend')), ph['order']))
new_keys = {l['key'] for l in lessons}
new_ids = {q['id'] for q in questions}

cur_lessons = json.load(open('content/lessons.json', encoding='utf8'))
by_key = {l['key']: l for l in cur_lessons}
stale = [k for k in by_key
         if len(k.split('/')) == 4 and (_TRACK_ALIAS.get(k.split('/')[0], k.split('/')[0]), int(k.split('/')[1])) in covered
         and k not in new_keys]
for k in stale:
    del by_key[k]
if stale:
    print('note: replaced %d lesson(s) in phases a part now owns (e.g. %s)' % (len(stale), stale[0]))
dropped = [k for k in by_key if k.partition('/')[0] in ALIASES]
for k in dropped:
    del by_key[k]
if dropped:
    print('note: dropped %d stale lesson(s) written under an old track spelling (e.g. %s)' % (len(dropped), dropped[0]))
for l in lessons:
    by_key[l['key']] = l
json.dump(sorted(by_key.values(), key=lambda l: l['key']), open('content/lessons.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)

cur_q = json.load(open('content/questions.json', encoding='utf8'))
by_id = {q['id']: q for q in cur_q}
stale_q = [k for k in by_id
           if len(k.split('/')) == 4 and (_TRACK_ALIAS.get(k.split('/')[0], k.split('/')[0]), int(k.split('/')[1])) in covered
           and k not in new_ids]
for k in stale_q:
    del by_id[k]
if stale_q:
    print('note: replaced %d question(s) in phases a part now owns' % len(stale_q))
dropped_q = [k for k in by_id if k.partition('/')[0] in ALIASES]
for k in dropped_q:
    del by_id[k]
if dropped_q:
    print('note: dropped %d stale question(s) written under an old track spelling' % len(dropped_q))
for q in questions:
    by_id[q['id']] = q
json.dump(sorted(by_id.values(), key=lambda q: q['id']), open('content/questions.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)

# fields: replace whole field entry by title, then attach phase topics to it
# track slug -> field title (must stay identical to lib/slugs.ts)
SLUGS = {
    'DevOps Engineering': 'devops',
    'Penetration Testing & Cybersecurity': 'pentesting',
    'Mobile Application Development': 'mobile',
    'Data Engineering': 'data-engineering',
    'QA Automation Engineering': 'qa-automation',
    'Desktop Application Development': 'desktop',
    'Game Development Engineering': 'game-dev',
    'Odoo ERP Development & Business Systems': 'odoo',
    'Web Frontend Engineering': 'web',
    'UI Design': 'ui-design',
}
INV = {v: k for k, v in SLUGS.items()}
# spellings an agent may guess; the canonical slug is the one in SLUGS
ALIASES = {'web-frontend': 'web', 'web-frontend-engineering': 'web', 'ui': 'ui-design', 'ui-ux': 'ui-design',
           'penetration-testing': 'pentesting', 'data': 'data-engineering', 'game': 'game-dev'}

fields = json.load(open('content/fields.json', encoding='utf8'))
by_title = {f['title']: f for f in fields}
for f in acc['fields']:
    f.pop('_part', None)
    by_title[f['title']] = f

# phases: backend goes to backend.json, any other track goes to its field in fields.json
backend = json.load(open('content/backend.json', encoding='utf8'))
by_order = {p['order']: p for p in backend}
field_phase_count = 0
for ph in acc['phases']:
    ph.pop('_part', None)
    track = ph.get('track', 'backend')
    if track == 'backend':
        tgt = by_order.get(ph['order'])
        if tgt is None:
            sys.exit('phase %s not in backend.json' % ph['order'])
        tgt['topics'] = ph['topics']
        continue
    title = ph.get('fieldTitle') or INV.get(ALIASES.get(track, track))
    if title is None:
        sys.exit('unknown track %r in phases: add it to SLUGS here and in lib/slugs.ts' % track)
    fld = by_title.get(title)
    if fld is None:
        sys.exit('phase %s/%s belongs to field %r, but no part file defines that field (add its "fields" entry in the same part)' % (track, ph['order'], title))
    if not any(o == ph['order'] for o, t in fld['phases']):
        sys.exit('phase %s/%s is not listed in field %r phases' % (track, ph['order'], title))
    pt = fld.setdefault('phaseTopics', [])
    for entry in pt:
        if entry['order'] == ph['order']:
            entry['topics'] = ph['topics']
            break
    else:
        pt.append({'order': ph['order'], 'topics': ph['topics']})
    pt.sort(key=lambda e: e['order'])
    field_phase_count += 1

# A phase with a single topic group is titled like the phase: a stray generic heading
# ('الموضوعات') under the phase title is noise in the UI.
GENERIC_GROUP_TITLES = {'الموضوعات', 'الموضوعات المطلوبة', 'Topics', 'topics'}
def normalise_group_titles(phase_obj, phase_title):
    topics = phase_obj.get('topics') or []
    if topics and topics[0].get('title') in GENERIC_GROUP_TITLES and phase_title:
        topics[0]['title'] = phase_title

for p in backend:
    normalise_group_titles(p, p.get('title'))
for f in by_title.values():
    for entry in f.get('phaseTopics') or []:
        title = next((t for o, t in f['phases'] if o == entry['order']), '')
        normalise_group_titles(entry, title)

json.dump(backend, open('content/backend.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
json.dump(list(by_title.values()), open('content/fields.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)

# The registry holds exactly the sources the content uses: anything a part registered but no topic
# points at is dropped here (it stays recorded in that part file, which is committed).
used_slugs = set()
for p in backend:
    for g in p.get('topics') or []:
        for it in g.get('items') or []:
            if it.get('source'):
                used_slugs.add(it['source'])
for f in by_title.values():
    for entry in f.get('phaseTopics') or []:
        for g in entry.get('topics') or []:
            for it in g.get('items') or []:
                if it.get('source'):
                    used_slugs.add(it['source'])
orphans = sorted(s['slug'] for s in by_slug.values() if s['slug'] not in used_slugs)
if orphans:
    for o in orphans:
        del by_slug[o]
    json.dump(sorted(by_slug.values(), key=lambda s: s['slug']), open('content/sources.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print('note: dropped %d registered source(s) no topic points at: %s' % (len(orphans), ', '.join(orphans[:6]) + ('...' if len(orphans) > 6 else '')))

# The line above counts what the PART FILES carry. The tree is bigger than that: it also keeps every
# stored lesson whose phase no part owns. Reporting the part total as the tree total is how a healthy
# tree looks like it lost 59 lessons, so the tree total is printed too, and it is the number to quote.
def _tree_totals():
    ls = json.load(open('content/lessons.json', encoding='utf8'))
    qs = json.load(open('content/questions.json', encoding='utf8'))
    ss = json.load(open('content/sources.json', encoding='utf8'))
    pub = sum(1 for l in ls if l.get('status') == 'published')
    rd = sum(1 for l in ls if l.get('lang') == 'reading')
    print('tree: %d lessons (%d published, %d draft), %d questions, %d sources, %d reading' %
          (len(ls), pub, len(ls) - pub, len(qs), len(ss), rd))

print('merged from %d part files: %d sources, %d lessons, %d questions, %d backend phases, %d field phases, %d fields'
      % (len(parts), len(sources), len(lessons), len(questions), len(acc['phases']) - field_phase_count, field_phase_count, len(acc['fields'])))

# Topic sources that a part cannot carry: backend phases are edited in content/backend.json and field
# topics in content/fields.json, so the mapping is re-applied here, then the registry is reconciled.
_sp.run(['node', 'scripts/apply-topic-sources.mjs'], check=True)
_sp.run(['node', 'scripts/attach-unsourced-topics.mjs'], check=True)
_tree_totals()
