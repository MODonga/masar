import re, json, sys
A=open('/downloads/curricula-backend-and-8-fields-b66d7a89.txt',encoding='utf8').read().split('\n')
B=open('/downloads/curricula-mastery-method-880738d9.txt',encoding='utf8').read().split('\n')
def clean(lines):
    return [l for l in lines if not l.startswith('![') and 'image_group' not in l and not l.startswith('---')]
A=clean(A); B=clean(B)
tracks=[]
# ---- 8 fields from B
idx=[i for i,l in enumerate(B) if re.match(r'^### \d+\\\. ',l)]
fields=[]
for n,i in enumerate(idx):
    end=idx[n+1] if n+1<len(idx) else len(B)
    title=re.sub(r'^### \d+\\\. ','',B[i]).strip()
    if 'مقارنة' in title or 'التقييم' in title or 'إزاي' in title or 'اختار' in title: continue
    blk=[l for l in B[i:end] if l.strip()]
    goal=next((l.split(':',1)[1].strip() for l in blk if l.startswith('الهدف النهائي')),'')
    dur=next((l.split(':',1)[1].strip().rstrip('.') for l in blk if l.startswith('المدة المستهدفة')),'')
    phases=[re.match(r'^\|\s*(\d+)\s*\|\s*(.+?)\s*\|$',l) for l in blk]
    phases=[(int(m.group(1)),m.group(2)) for m in phases if m]
    sec=None; tools=[]; projects=[]; mastery=''; extra=[]
    for l in blk:
        if l.startswith('الأدوات'): sec='tools'; continue
        if l.startswith('المشاريع'): sec='projects'; continue
        if l.startswith('معيار الإتقان'): mastery=l.split(':',1)[1].strip(); sec=None; continue
        if l.startswith('* '):
            t=l[2:].strip().rstrip('.')
            (tools if sec=='tools' else projects if sec=='projects' else extra).append(t)
        elif sec and not l.startswith('|') and not l.startswith('#') and not l.startswith('الهدف') and not l.startswith('المدة') and not l.startswith('منهج'):
            extra.append(l.strip())
    fields.append(dict(title=title,goal=goal,duration=dur,phases=phases,tools=tools,projects=projects,mastery=mastery,notes=extra))
json.dump(fields,open('content-src/fields.json','w'),ensure_ascii=False,indent=1)
for f in fields: print(f['title'],len(f['phases']),len(f['tools']),len(f['projects']),bool(f['mastery']),f['duration'],f['notes'][:2])
# ---- Backend from A
ph=[i for i,l in enumerate(A) if l.startswith('### المرحلة ')]
end3=next(i for i,l in enumerate(A) if l.startswith('### 4\\.'))
back=[]
for n,i in enumerate(ph):
    e=ph[n+1] if n+1<len(ph) else end3
    blk=[l for l in A[i:e] if l.strip()]
    title=blk[0].split(':',1)[1].strip()
    month=blk[1] if blk[1].startswith('الشهر') else ''
    topics=[];cur=None;crit='';intro=[];project=''
    for l in blk[2:]:
        if l.startswith('معيار'): crit=l.split(':',1)[1].strip();continue
        m2=re.match(r'^\s{2,}\* (.+)$',l)
        m=re.match(r'^\* (.+)$',l)
        if m2 and cur is not None: cur['items'].append(m2.group(1).rstrip('.'))
        elif m:
            if cur is None: cur={'title':'الموضوعات','items':[]};topics.append(cur)
            cur['items'].append(m.group(1).rstrip('.'))
        elif l.startswith('المشروع'): project=l.split(':',1)[1].strip() if ':' in l else l
        elif l.rstrip().endswith(':') : cur={'title':l.rstrip(':').strip(),'items':[]};topics.append(cur)
        elif not topics: intro.append(l.strip())
        else: intro.append(l.strip())
    back.append(dict(order=n+1,title=title,month=month,intro=intro,topics=topics,project=project,criteria=crit))
json.dump(back,open('content-src/backend.json','w'),ensure_ascii=False,indent=1)
for b in back: print(b['order'],b['title'],len(b['topics']),sum(len(t['items']) for t in b['topics']),bool(b['criteria']))
