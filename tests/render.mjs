import fs from 'node:fs';
import assert from 'node:assert/strict';
const dir='./custom_components/fodmap_planner/frontend/';
const app=fs.readFileSync(dir+'app.js','utf8').replaceAll("from './","from '"+new URL('../'+dir,import.meta.url).href);
const storage=new Map(),node={classList:{add(){},remove(){}},close(){}};
Object.assign(globalThis,{
 localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
 document:{addEventListener(){},querySelector:()=>node,querySelectorAll:()=>[]},
 window:{addEventListener(){}},location:new URL('http://localhost/fodmap_planner/index.html'),setInterval(){},setTimeout(){}
});
globalThis.node=node;
globalThis.assert=assert;
await import('data:text/javascript;base64,'+Buffer.from(app+`
state.plans=generateWeek(state,monday());
for (const phase of Object.keys(phases)){
 state.profile.phase=phase;
 for(tab of Object.keys(labels)){render();assert(node.innerHTML.length>500)}
}
save();connected=true;
ha.call=async()=>({revision:1});await pushData();assert(!syncMeta.dirty);
save();ha.call=async()=>{throw Error('conflict')};await assert.rejects(pushData());assert(syncMeta.dirty);assert.equal(syncMeta.revision,1);
console.log('Views and push OK')
`).toString('base64')).catch(e=>{console.error(e.message,e.stack.split('\n')[1].slice(-30));process.exitCode=1});
