"""Rebuild media inventory while preserving manually researched provenance in overrides.json."""
from pathlib import Path
import hashlib,json,zipfile,datetime
root=Path(__file__).resolve().parents[1]; out=root/'evidence/media';out.mkdir(parents=True,exist_ok=True)
exts={'.png','.jpg','.jpeg','.gif','.webp','.svg','.avif','.mp4','.mov','.webm','.mp3','.wav','.ogg','.m4a','.woff','.woff2','.ttf','.otf'}
def read(p):return json.loads((root/p).read_text())
def sha(b):return hashlib.sha256(b).hexdigest()
known={}
for name in ['output/game-references/sources.json','output/mode-menu-references/sources.json']:
 for r in read(name)['images']:
  known[str(Path(name).parent/r['file'])]={'category':'download','source_page':r['source'],'source_url':r['image'],'evidence':[name]}
for name in ['storyteller','florence','assemble-with-care']:
 p=f'output/background-references/{name}.json';d=read(p)
 for i,u in enumerate(d['screenshots'],1):known[f'output/background-references/{name}-{i}.jpg']={'category':'download','source_page':d['source'],'source_url':u,'evidence':[p]}
p='web/assets-provenance.json';d=read(p)
for r in [d['hero']]+d['fullscreen_backgrounds']:
 known['web/'+r['file']]={'category':'ai_image','tool':r['tool'],'model':'미기록·미확인','source_url':r['source'],'prompt':r['prompt'],'reference_input':r['reference'],'evidence':[p]}
for r in read('output/ui-mockups/manifest.json')['images']:
 prompts=read('output/ui-mockups/prompts.json')['variants'];prompt=next(x['prompt'] for x in prompts if x['id']==r['id'])
 known['output/ui-mockups/'+r['file']]={'category':'ai_image','tool':r['generator'],'model':'미기록·미확인','source_url':r['source'],'prompt':prompt,'evidence':['output/ui-mockups/manifest.json','output/ui-mockups/prompts.json']}
known['web/dist/assets/fonts/title.woff2']={'category':'download_font','source_page':d['font']['source'],'copyright':'Copyright 2021 The Gowun Batang Project Authors','license':'SIL Open Font License 1.1','evidence':['web/dist/assets/fonts/OFL.txt',p],'modification':'HTML 사용 문자 부분집합; 기존 provenance 기록 근거'}
for r in read('output/background-references/references.json'):
 key='output/background-references/'+r['image'];known.setdefault(key,{}).update({'category':'download','source_page':r['source']})
for n in ['03','05']:known[f'output/development/phase-4/reference-minalima-{n}.jpg']={'category':'download','source_page':'https://minalima.com/product/book-snow-white-and-other-grimms-fairy-tales-uk-edition/','source_url':f'https://media.minalima.com/2024/04/book-gallery-{n}-b15-snow-white-1300x1300.jpg','credit':'MinaLima; 권리자 세부 표기 미확인'}
known['output/development/phase-4/reference-bori-cover.jpg']={'category':'download','source_page':'https://www.boribook.com/books/57','source_url':'https://www.boribook.com/uploads/books/front_image/57_110084_large.jpg','credit':'서정오 글 / 박경진 그림 / 보리출판사; 이미지 권리 귀속 미확인'}
tosaeng = read('evidence/literature/tokki-metadata.json')
for leaf in (root/'web/dist/originals/tosaeng').glob('*.webp'):
 known[str(leaf.relative_to(root))]={'category':'download','source_page':tosaeng['url'],'source_url':tosaeng['scanUrl'],'tool':'Poppler pdftoppm, cwebp','copyright':tosaeng['provider'],'license':tosaeng['license'],'evidence':['evidence/literature/original-editions.md'],'usage':'토끼전 선택 읽기 · 필사본 원문'}
if (out/'overrides.json').exists():
 for key, value in read('evidence/media/overrides.json').items():known[key]={**known.get(key,{}),**value}
items=[];byhash={}
delivery_copies={root/'web/build',root/'제출용'}
for p in sorted(root.rglob('*')):
 if not p.is_file() or any(x in p.parts for x in ['node_modules','.git','graft','.iyagi-data']):continue
 if any(parent in delivery_copies for parent in p.parents):continue
 if p.suffix.lower() not in exts:continue
 rel=str(p.relative_to(root));b=p.read_bytes();h=sha(b);meta=known.get(rel,{})
 if not meta:
  if p.suffix=='.svg':meta={'category':'unresolved','note':'경로만으로 제작 방식 추정하지 않음'}
  elif rel.startswith('output/') and not any(x in rel for x in ['references/','ui-mockups/','video-background/']):meta={'category':'capture_candidate','tool':'캡처/합성 추정 — 개별 실행 로그 확인 필요','evidence':[str(p.parent.relative_to(root))],'copyright':'자체 UI 캡처 추정; 포함된 폰트·AI 그림·외부 이미지의 권리도 각각 승계'}
  else:meta={'category':'unresolved'}
 item={'path':rel,'sha256':h,'bytes':len(b),'recorded_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'created_at':'미확인 (파일 수정시각을 생성일로 사용하지 않음)','copyright':'미확인 — 출처 표기만으로 사용 허락을 뜻하지 않음','license':'미확인','usage':'앱 에셋 폴더' if rel.startswith('web/dist/assets/') else '연구/시안/검증 보관; 공개 사용 허락 미확인',**meta};items.append(item);byhash.setdefault(h,[]).append(item)
for group in byhash.values():
 source=next((x for x in group if x['path'] in known),None)
 if source:
  for item in group:
   if item is not source:item['identical_to']=source['path']
   if item is not source and item['path'] not in known:
    for k in ['category','tool','model','source_page','source_url','prompt','reference_input','copyright','license','evidence']:
     if k in source:item[k]=source[k]
    item['identical_to']=source['path']
archives=[]
for p in sorted((root/'output').rglob('*.zip')):
 with zipfile.ZipFile(p) as z:
  for n in z.namelist():
   if Path(n).suffix.lower() in exts:
    h=sha(z.read(n));archives.append({'archive':str(p.relative_to(root)),'member':n,'sha256':h,'matching_files':[x['path'] for x in byhash.get(h,[])],'status':'해시 일치 파일의 이력 참조' if h in byhash else '해시 불일치 — 출처 확인 필요'})
(out/'inventory.json').write_text(json.dumps({'files':items,'archive_members':archives},ensure_ascii=False,indent=2))
for name,cats in [('downloads',['download','download_font']),('ai-history',['ai_image','ai_video','ai_assisted_code']),('unresolved',['unresolved','capture_candidate'])]:
 rows=[x for x in items if x['category'] in cats];(out/(name+'.json')).write_text(json.dumps(rows,ensure_ascii=False,indent=2))
 rowsmd=['| 파일 | 분류 | 출처/도구 | 저작권·라이선스 |','|---|---|---|---|']
 for x in rows:rowsmd.append('| '+ ' | '.join(str(v).replace('|','/').replace('\n',' ') for v in [x['path'],x['category'],x.get('source_page',x.get('tool','미확인')),x['copyright']+' / '+x['license']])+' |')
 (out/(name+'.md')).write_text('\n'.join(rowsmd)+'\n')
print(f'{len(items)} files, {len(archives)} archived media members; {sum(x["category"]=="unresolved" for x in items)} unresolved origins')
history=out/'history.jsonl'
def fingerprint(item):
 return sha(json.dumps({k:v for k,v in item.items() if k not in ['recorded_at','metadata_fingerprint']},sort_keys=True,ensure_ascii=False).encode())
latest={}
if history.exists():
 for line in history.read_text().splitlines():
  previous=json.loads(line);latest[previous['path']]=fingerprint(previous)
with history.open('a') as f:
 for item in items:
  digest=fingerprint(item)
  if latest.get(item['path']) != digest:f.write(json.dumps({**item,'metadata_fingerprint':digest},ensure_ascii=False)+'\n')
