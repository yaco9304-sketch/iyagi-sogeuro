"""Collect reproducible UI-sweep evidence; never edits product files."""
import argparse, collections, csv, gzip, hashlib, json, pathlib, shutil
from urllib.parse import urlsplit
p=argparse.ArgumentParser();p.add_argument('--input',default='/tmp/iyagi-user-sweep');p.add_argument('--output',default='output/development/user-scenario-sweep-2026-11-06');a=p.parse_args()
base=pathlib.Path(a.input);out=pathlib.Path(a.output);out.mkdir(parents=True,exist_ok=True)
def save(name,data): (out/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def tsv(name,rows,fields):
 with (out/name).open('w') as f:
  w=csv.DictWriter(f,fieldnames=fields,delimiter='\t');w.writeheader();w.writerows(rows)
# Preserve assertions and failed runs, without bringing temporary USB binaries or hundreds of screenshots into the repo.
raw=out/'evidence';raw.mkdir(exist_ok=True)
for f in base.rglob('*'):
 if not f.is_file() or 'usb-build' in f.parts or f.name=='controls.jsonl' or f.suffix not in ['.json','.log']:continue
 dest=raw/f.relative_to(base);dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(f,dest)
for f in pathlib.Path('/tmp').glob('iyagi-*.log'):
 if f.name.startswith(('iyagi-peer-','iyagi-native-','iyagi-role-lobby','iyagi-disclosures','iyagi-class-disclosures','iyagi-reader-strict','iyagi-reader-widths','iyagi-user-sweep','iyagi-functional','iyagi-usb','iyagi-landing-clean','iyagi-class-roles','iyagi-extras','iyagi-reader-final','iyagi-last-controls','iyagi-class-nav')):shutil.copy2(f,raw/f.name)
seen=collections.defaultdict(list);discovered={};events=[]
for f in sorted(base.rglob('controls.jsonl')):
 for n,line in enumerate(f.open(),1):
  try:r=json.loads(line)
  except json.JSONDecodeError:continue
  u=urlsplit(r.get('url',''))
  if u.hostname not in ['127.0.0.1','localhost'] and u.scheme!='file':continue
  r['log']=str(f.relative_to(base));r['line']=n;events.append(r)
  if r.get('type')=='discovered' and r.get('visible'):discovered.setdefault(r['key'],r)
  if r.get('type') in ['click','change','input','submit','keydown','play','pause','seeking','volumechange']:seen[r['key']].append(r)
with gzip.open(out/'control-events.jsonl.gz','wt') as f:
 for r in events:f.write(json.dumps(r,ensure_ascii=False)+'\n')
alias={'action:clear-device-notes':'reading-room:clear-device-notes','action:compare-done':'reading-room:compare-done','action:download':'reading-room:download','action:room-command':'command:*','reading-room:commit':'reader:commit','reading-room:question':'reader:question','reading-room:reread':'reader:reread'}
source=json.loads((out/'static-controls.json').read_text());rows=[]
for k,locations in source.items():
 canon=alias.get(k,k);ev=[r for key,rs in seen.items() if key==canon or canon.endswith('*') and key.startswith(canon[:-1]) for r in rs];trusted=[r for r in ev if r.get('trusted')];first=(trusted or ev or [{}])[0]
 rows.append({'source_key':k,'canonical':canon,'kind':'alias/wrapper' if k in alias else 'distinct action','source':'; '.join(locations),'trusted_events':len(trusted),'other_control_events':len(ev)-len(trusted),'observed':'yes' if ev else 'NO','first_suite':first.get('suite',''),'first_log':first.get('log',''),'first_line':first.get('line','')})
tsv('control-matrix.tsv',rows,list(rows[0]));save('aliases.json',alias)
# This deliberately retains unmatched/default controls instead of treating every discovered DOM variant as a passed test.
remaining=[]
for k,r in sorted(discovered.items()):
 ev=seen.get(k,[])
 if any(e.get('trusted') for e in ev):continue
 if ev:status='control API/media events observed; trusted input not required for behavior assertions'
 elif k.startswith('summary:'):status='content/default-open or repeated title variant; equivalent disclosure mechanism tested; no exact-title click claim'
 elif k.startswith('field:') or k.startswith('id:teacher-'):status='data/default/disabled variant; use role and branch evidence, not an exact-value click claim'
 elif k.startswith('link:'):status='navigation variant; inspect scenario evidence; no destination-content claim'
 else:status='no trusted event for this exact runtime key; inspect equivalent/default state'
 remaining.append({'key':k,'status':status,'suite':r.get('suite',''),'log':r['log'],'line':r['line']})
tsv('runtime-control-exceptions.tsv',remaining,['key','status','suite','log','line'])
functional=json.loads((base/'functional/evidence.json').read_text());classes=json.loads((base/'class-roles-final/evidence.json').read_text());rotations={}
for name in ['legacy2','legacy3','legacy4']:
 x=json.loads((base/name/'role-rotation/evidence.json').read_text())
 for step in x['steps']:
  if step.get('completedRounds')==2:rotations[step['episode']]={**step,'evidence':f'evidence/{name}/role-rotation/evidence.json'}
save('legacy-rotation-completed-subcases.json',list(rotations.values()))
checks=json.loads((out/'product-before.json').read_text());changed=[k for k,h in checks.items() if not pathlib.Path(k).exists() or hashlib.sha256(pathlib.Path(k).read_bytes()).hexdigest()!=h];save('product-check.json',{'files':len(checks),'changed':changed,'unchanged':not changed,'scope':'web/dist code and server source; test and audit documentation changes allowed'})
summary={'date':'2026-11-06','solo_work_roles':len(functional['roles']),'teacher_work_roles':len(classes['cases']),'new_character_paths':len(functional['paths']),'new_character_action_ids':len(set(x for r in functional['paths'] for x in r['actions'])),'reader_outcome_pairs':len(functional['reader']),'legacy_rotation_works':len(rotations),'legacy_completed_rounds_per_work':2,'static_keys':len(source),'aliases':len(alias),'distinct_static_actions':len(source)-len(alias),'unobserved_static_keys':[r['source_key'] for r in rows if r['observed']=='NO'],'observed_app_runtime_keys':len(seen),'runtime_events':len(events),'runtime_exceptions':len(remaining),'not_a_pass_rate':'Events include failed/stale test runs, native control API events and repeated data variants. Successful assertions are in scenario evidence.','product_unchanged':not changed}
save('summary.json',summary)
# Two retained defect captures, with explicit provenance and hashes.
media=[];(out/'captures').mkdir(exist_ok=True)
for src,name in [('reader-final/failure.png','reader-320-final.png'),('last-controls/actual-comparison-note.png','comparison-note-hidden.png')]:
 f=base/src
 if not f.exists():continue
 dest=out/'captures'/name;shutil.copy2(f,dest);media.append({'path':str(dest),'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'original_temp_path':str(f),'source_mtime_utc':__import__('datetime').datetime.fromtimestamp(f.stat().st_mtime,__import__('datetime').timezone.utc).isoformat(),'time_basis':'filesystem capture mtime; not image generator metadata','tool':'Playwright / system Google Chrome headless screenshot','source':'Project running on disposable localhost server; synthetic test participants; no actual students.','ai_generation':False,'external_media_download':False,'use':'Test evidence only. Existing illustration/media provenance remains in evidence/media; not a newly generated app asset.'})
save('media-registration.json',{'date':'2026-11-06','captures':media})
print(json.dumps(summary,ensure_ascii=False,indent=2))
