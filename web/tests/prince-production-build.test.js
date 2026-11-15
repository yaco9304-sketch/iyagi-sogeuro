import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../../',import.meta.url), built=new URL('../dist/prince-three-nights/',import.meta.url);
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
test('production prince bundle and embedded manuscript match recorded source hashes',async()=>{
 const manifest=JSON.parse(await readFile(new URL('build-manifest.json',built)));
 for(const [path,expected] of Object.entries(manifest.sourceHashes))assert.equal(digest(await readFile(new URL(path,root))),expected,path);
 for(const [path,expected] of Object.entries(manifest.files))assert.equal(digest(await readFile(new URL(path,built))),expected,path);
 const html=await readFile(new URL('index.html',built),'utf8');
 const data=JSON.parse(html.match(/<script type="application\/json" id="prince-content">([\s\S]*?)<\/script>/)[1]);
 for(const [index,name] of ['dialogue-draft','reading-pages'].entries())assert.deepEqual(data[index],JSON.parse(await readFile(new URL(name+'.json',built))));
 assert.match(html,/defer src="\.\/prince-preview.js"/);
 assert.doesNotMatch(html,/type="module"/,'embedded data and classic bundle also load in a USB file origin');
});
