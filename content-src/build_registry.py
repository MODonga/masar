import json, subprocess, concurrent.futures as cf, datetime, re

CANDS = {}
for line in open('content-src/candidates.tsv', encoding='utf8'):
    line = line.rstrip('\n')
    if not line.strip(): continue
    slug, url = line.split('\t')
    CANDS[slug] = url

NAMES = {
 'php-types': ('PHP Manual: Types', 'PHP 8.4'),
 'php-type-declarations': ('PHP Manual: Type declarations', 'PHP 8.4'),
 'php-operators': ('PHP Manual: Operators', 'PHP 8.4'),
 'php-control-structures': ('PHP Manual: Control Structures', 'PHP 8.4'),
 'php-variable-scope': ('PHP Manual: Variable scope', 'PHP 8.4'),
 'php-functions': ('PHP Manual: User-defined functions', 'PHP 8.4'),
 'php-array': ('PHP Manual: Arrays', 'PHP 8.4'),
 'php-string': ('PHP Manual: Strings', 'PHP 8.4'),
 'php-basic-syntax': ('PHP Manual: Basic syntax', 'PHP 8.4'),
 'php-oop': ('PHP Manual: Classes and Objects (chapter)', 'PHP 8.4'),
 'php-oop-basics': ('PHP Manual: The Basics (classes)', 'PHP 8.4'),
 'php-visibility': ('PHP Manual: Visibility', 'PHP 8.4'),
 'php-inheritance': ('PHP Manual: Object Inheritance', 'PHP 8.4'),
 'php-abstract': ('PHP Manual: Class Abstraction', 'PHP 8.4'),
 'php-interfaces': ('PHP Manual: Object Interfaces', 'PHP 8.4'),
 'php-traits': ('PHP Manual: Traits', 'PHP 8.4'),
 'php-magic': ('PHP Manual: Magic Methods', 'PHP 8.4'),
 'php-static': ('PHP Manual: Static Keyword', 'PHP 8.4'),
 'php-spl': ('PHP Manual: SPL', 'PHP 8.4'),
 'php-splstack': ('PHP Manual: SplStack', 'PHP 8.4'),
 'php-splqueue': ('PHP Manual: SplQueue', 'PHP 8.4'),
 'php-spldoublylinkedlist': ('PHP Manual: SplDoublyLinkedList', 'PHP 8.4'),
 'php-splobjectstorage': ('PHP Manual: SplObjectStorage', 'PHP 8.4'),
 'php-sort': ('PHP Manual: sort', 'PHP 8.4'),
 'php-usort': ('PHP Manual: usort', 'PHP 8.4'),
 'php-closures': ('PHP Manual: Anonymous functions', 'PHP 8.4'),
 'php-namespaces': ('PHP Manual: Namespaces', 'PHP 8.4'),
 'php-autoload': ('PHP Manual: Autoloading Classes', 'PHP 8.4'),
 'php-error-handling': ('PHP Manual: Errors and Exceptions (chapter)', 'PHP 8.4'),
 'php-error-handling-throwable': ('PHP Manual: Throwable', 'PHP 8.4'),
 'php-enums': ('PHP Manual: Enumerations', 'PHP 8.1+'),
 'php-generators': ('PHP Manual: Generators', 'PHP 8.4'),
 'php-attributes': ('PHP Manual: Attributes', 'PHP 8.0+'),
 'php-sessions': ('PHP Manual: Sessions', 'PHP 8.4'),
 'php-cookies': ('PHP Manual: Cookies', 'PHP 8.4'),
 'php-filesystem': ('PHP Manual: Filesystem Functions', 'PHP 8.4'),
 'php-streams': ('PHP Manual: Streams', 'PHP 8.4'),
 'php-wrappers': ('PHP Manual: Protocols and Wrappers', 'PHP 8.4'),
 'php-reflection': ('PHP Manual: Reflection', 'PHP 8.4'),
 'php-gc': ('PHP Manual: Garbage Collection', 'PHP 8.4'),
 'php-migration80': ('PHP Manual: New Features (8.0)', 'PHP 8.0'),
 'php-migration81': ('PHP Manual: New Features (8.1)', 'PHP 8.1'),
 'php-migration82': ('PHP Manual: New Features (8.2)', 'PHP 8.2'),
 'composer-basic': ('Composer: Basic usage', 'Composer 2'),
 'composer-versions': ('Composer: Versions and constraints', 'Composer 2'),
 'psr-overview': ('PHP-FIG: PHP Standards Recommendations', 'current'),
 'psr-4': ('PSR-4: Autoloader', 'PSR-4'),
 'psr-11': ('PSR-11: Container interface', 'PSR-11'),
 'psr-12': ('PSR-12: Extended Coding Style', 'PSR-12'),
}

def check(item):
    slug, url = item
    try:
        out = subprocess.run(['curl','-sSL','-m','25','-A','Mozilla/5.0 (compatible; masar-source-check)','-w','\n%{http_code}',url],
                             capture_output=True, text=True, timeout=30).stdout
    except Exception:
        return slug, url, '0', ''
    code = out.rsplit('\n',1)[-1].strip()
    m = re.search(r'<title[^>]*>([^<]*)', out)
    title = (m.group(1).strip() if m else '')[:120]
    return slug, url, code, title

results = {}
with cf.ThreadPoolExecutor(max_workers=8) as ex:
    for slug, url, code, title in ex.map(check, CANDS.items()):
        results[slug] = dict(url=url, status=code, pageTitle=title)

today = '2026-12-06'
sources = []
bad = []
for slug, r in sorted(results.items()):
    ok = r['status'] == '200' and r['pageTitle'] and '404' not in r['pageTitle']
    name, ver = NAMES.get(slug, (slug, ''))
    if not ok:
        bad.append((slug, r['status'], r['pageTitle']))
        continue
    sources.append(dict(slug=slug, name=name, url=r['url'], version=ver,
                        kind='official-docs', pageTitle=r['pageTitle'],
                        httpStatus=200, checkedAt=today))
json.dump(sources, open('content/sources.json','w',encoding='utf8'), ensure_ascii=False, indent=1)
print('verified sources:', len(sources), '| failed:', bad)

# ---- migrate backend topics to objects {name, source}
MAP = {
 1: {'Programming Fundamentals':'php-basic-syntax','Variables & Data Types':'php-types','Operators & Expressions':'php-operators',
     'Conditions & Loops':'php-control-structures','Functions & Scope':'php-functions','Arrays & Strings':'php-array',
     'Error Handling':'php-error-handling','Object-Oriented Programming':'php-oop','Classes & Objects':'php-oop-basics',
     'Encapsulation':'php-visibility','Inheritance':'php-inheritance','Polymorphism':'php-interfaces','Abstraction':'php-abstract',
     'Interfaces':'php-interfaces','Data Structures':'php-spl','Arrays & Linked Lists':'php-spldoublylinkedlist',
     'Stacks & Queues':'php-splqueue','Hash Tables':'php-array','Sets & Maps':'php-splobjectstorage','Searching & Sorting':'php-sort'},
 2: {'PHP Type System':'php-types','Strict Types':'php-type-declarations','Functions & Closures':'php-functions',
     'Anonymous Functions':'php-closures','Namespaces & Autoloading':'php-namespaces','Traits & Interfaces':'php-traits',
     'Exceptions':'php-error-handling','Enums':'php-enums','Generators':'php-generators','Attributes':'php-attributes',
     'Composer & PSR Standards':'composer-basic','Dependency Management':'composer-versions',
     'PHP Memory Management':'php-gc','PHP Sessions & Cookies':'php-sessions','File Handling':'php-filesystem',
     'Streams':'php-streams','Reflection':'php-reflection','PHP 8.x Features':'php-migration82',
     'Clean Code':'psr-12','Dependency Injection':'psr-11'},
}
known = {s['slug'] for s in sources}
backend = json.load(open('content/backend.json', encoding='utf8'))
mapped = unmatched = 0
for ph in backend:
    m = MAP.get(ph['order'], {})
    for g in ph['topics']:
        g['items'] = [dict(name=it, source=(m.get(it) if isinstance(it,str) else None)) for it in g['items']]
        for it in g['items']:
            if it['source']:
                assert it['source'] in known, it
                mapped += 1
            elif ph['order'] in (1,2): unmatched += 1
json.dump(backend, open('content/backend.json','w',encoding='utf8'), ensure_ascii=False, indent=1)
print('topics with a verified official source:', mapped, '| in phases 1-2 without one:', unmatched)
