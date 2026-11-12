import concurrent.futures, json, os, pathlib, subprocess, sys, time
run=sys.argv[1]
state=pathlib.Path(os.environ.get('TMPDIR','/tmp'))/'iyagi-verify'/run
base=pathlib.Path('/tmp/iyagi-user-sweep');base.mkdir(exist_ok=True)
(state/'out').write_text(str(base)+'\n')
origin='http://127.0.0.1:'+ (state/'port').read_text().strip()
manifest=base/'runs.json'
rows=[]
def execute(name, args):
 out=base/name;out.mkdir(exist_ok=True)
 env={**os.environ,'IYAGI_QA_OUTPUT':str(out),'IYAGI_PROOF_DIR':str(out),'IYAGI_PREVIEW_URL':origin,'IYAGI_SUITE':name,'IYAGI_CONTROL_LOG':str(out/'controls.jsonl'),'NODE_OPTIONS':'--import '+str(pathlib.Path('web/tests/ui-coverage-hook.mjs').resolve())}
 row={'name':name,'argv':['node',*args],'started':time.time(),'output':str(out)}
 with (out/'run.log').open('w') as log:
  try: result=subprocess.run(['node',*args],env=env,stdout=log,stderr=subprocess.STDOUT,timeout=480);row['exit']=result.returncode
  except subprocess.TimeoutExpired:row['exit']='timeout'
 row['ended']=time.time()
 return row
jobs=[
 ('character',['web/tests/character-experience-browser.mjs']),('tokki',['web/tests/tokki-experience-browser.mjs']),
 ('tokki-writing',['web/tests/authored-speech-browser.mjs']),('tokki-observe',['web/tests/palace-observe-browser.mjs']),
 ('tokki-retry',['web/tests/tokki-retry-comparison-browser.mjs']),('tokki-entry',['web/tests/tokki-entry-browser.mjs']),
 ('reader',['web/tests/literary-reader.mjs']),('reader-navigation',['web/tests/literary-reader-navigation.mjs']),
 ('classroom',['web/tests/classroom-browser.mjs']),('class-setup',['web/tests/classroom-setup-ui.mjs']),
 ('reading-class',['web/tests/reading-class-browser.mjs']),('shared-device',['web/tests/reading-shared-device.mjs']),
 ('multiplayer',['web/tests/multiplayer.mjs']),('all-legacy-roles',['web/tests/four-person.mjs']),
 ('records',['web/tests/attempt-comparison.mjs']),('music',['web/tests/music.mjs',run]),('music-init',['web/tests/music-init.mjs',run]),
 ('room-entry',['web/tests/room-create-dialog.mjs',run]),('discussion-entry',['web/tests/discussion-entry.mjs',run]),
 ('discussion',['web/tests/discussion.mjs',run]),('own-reading',['web/tests/own-reading.mjs',run]),
 ('own-reading-legacy',['web/tests/own-reading-legacy.mjs',run]),('finish-feedback',['web/tests/finish-feedback.mjs',run]),
 ('followups',['web/tests/discussion-followups.mjs',run]),('redesign-review',['web/tests/discussion-review-fixes.mjs',run])]
# Shared disposable-server suites run sequentially to avoid fixture and persisted-room interference.
independent=jobs[:14]
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
 for row in pool.map(lambda item:execute(*item),independent):
  rows.append(row);manifest.write_text(json.dumps(rows,indent=2));print(row['name'],row['exit'],flush=True)
for name,args in jobs[14:]:
 row=execute(name,args);rows.append(row);manifest.write_text(json.dumps(rows,indent=2));print(row['name'],row['exit'],flush=True)
(base/'initial-done').write_text('done')
# Main adds focused follow-up scenarios after comparing the live coverage to the inventory.
while '--interactive' in sys.argv and not (base/'finish').exists():
 q=base/'next.json'
 if q.exists():
  more=json.loads(q.read_text());q.unlink()
  for name,args in more:
   row=execute(name,args);rows.append(row);manifest.write_text(json.dumps(rows,indent=2));print(row['name'],row['exit'],flush=True)
  (base/'next-done').write_text('done')
 time.sleep(1)
