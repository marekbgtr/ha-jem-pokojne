import fs from 'node:fs';
import assert from 'node:assert/strict';
const dir='./custom_components/fodmap_planner/frontend/';
const app=fs.readFileSync(dir+'app.js','utf8').replaceAll("from './","from '"+new URL('../'+dir,import.meta.url).href);
const storage=new Map(),node={classList:{add(){},remove(){}},close(){},showModal(){}};
Object.assign(globalThis,{
 localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
 document:{addEventListener(k,fn){this[k]=fn},querySelector:()=>node,querySelectorAll:()=>[]},
 window:{addEventListener(){}},location:new URL('http://localhost/fodmap_planner/index.html'),setInterval(){},setTimeout(){}
});
globalThis.node=node;
globalThis.assert=assert;
await import('data:text/javascript;base64,'+Buffer.from(app+`
state.plans=generateWeek(state,monday());
const original={name:'Nápoj',unit:'ml',v:[80,0,null,2,1]};
state.myFoods=[original];
const history={food:original,qty:100};
const form=log.custom(state,esc,6,0);
assert(form.includes('value="ml" selected')&&form.includes('value="80"')&&form.includes('value=""'));
const NativeFormData=globalThis.FormData;
globalThis.FormData=class {get(k){return k==='unit'?'ml':'Nový nápoj'}getAll(){return ['95','0','3','','1']}};
await document.submit({preventDefault(){},target:{id:'log-new',dataset:{index:'0',slot:'6'}}});
globalThis.FormData=NativeFormData;
assert.deepEqual(state.myFoods,[{name:'Nový nápoj',unit:'ml',v:[95,0,3,null,1]}]);
assert.equal(history.food.v[0],80);
delete state.myFoods;
for (const phase of Object.keys(phases)){
 state.profile.phase=phase;
 for(tab of Object.keys(labels)){render();assert(node.innerHTML.length>500)}
}
const day=localDate();
state.diary[day]={note:'old',kcal:220};
await handleAction('log-add',{dataset:{slot:'2'}});
await handleAction('log-pick',{dataset:{slot:'2',index:'0'}});
globalThis.FormData=class{get(k){return {slot:'2',qty:'200',time:'12:00',legacy:'keep'}[k]}};
await document.submit({preventDefault(){},target:{id:'log-entry',dataset:{index:'-1'}}});
assert.equal(state.diary[day].kcal,398);
assert.equal(state.diary[day].note,'old');
await handleAction('log-edit',{dataset:{index:'0'}});
await document.submit({preventDefault(){},target:{id:'log-entry',dataset:{index:'0'}}});
assert.equal(state.diary[day].rows.length,1);
save();connected=true;
ha.call=async()=>({revision:1});await pushData();assert(!syncMeta.dirty);
save();ha.call=async()=>{throw Error('conflict')};await assert.rejects(pushData());assert(syncMeta.dirty);assert.equal(syncMeta.revision,1);
console.log('Views and push OK')
`).toString('base64')).catch(e=>{console.error(e.message,e.stack.split('\n')[1].slice(-30));process.exitCode=1});
globalThis.HTMLElement=class {attachShadow(){this.shadowRoot={}}};
globalThis.customElements={get(){},define(k,c){globalThis.Card=c}};
await import('../custom_components/fodmap_planner/frontend/kitchen.js');
const card=new Card();
card.draw=()=>{};
for(const [code,expected] of [['disabled','Zdieľanie'],['no_data','údaje'],['not_loaded','integrácia'],['offline','offline']]){
 card.ha={callWS:async()=>{throw {code}}};
 await card.load();assert(card.error.includes(expected));
}
card.ha={callWS:async()=>[{name:'Obed'}]};
await card.load();assert.equal(card.error,'');assert.equal(card.list.length,1);
