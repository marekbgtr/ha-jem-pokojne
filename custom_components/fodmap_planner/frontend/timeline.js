const types={jedlo:'Jedlo',tekutina:'Tekutiny',symptom:'Príznak',aktivita:'Aktivita',vylucovanie:'Toaleta',liek:'Liek'};
const keys=['jedlo','tekutina','aktivita'];
const isDate=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
const str=(x,n)=>typeof x==='string'&&x.length<=n;
function requireValid(ok){if(!ok)throw Error('Neplatný export denníka. Vyber pôvodný súbor denik-export-…json.')}
export function check(s){
 const ids=new Set();
 requireValid(Array.isArray(s.events??[]));
 for(const e of s.events??[]){
  requireValid(e&&str(e.id,180)&&e.id&&!ids.has(e.id)&&Object.hasOwn(types,e.type)&&typeof e.type==='string'&&isDate(e.date)&&str(e.title,1000));
  ids.add(e.id);
  requireValid(!e.time||str(e.time,5)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(e.time));
  for(const k of ['dose','note','category','subtype','linkedTo'])requireValid(e[k]==null||str(e[k],10000));
  for(const [k,max] of [['amount',100000],['severity',3],['bristol',7]])requireValid(e[k]==null||Number.isInteger(e[k])&&e[k]>=0&&e[k]<=max);
 }
 const c=s.eventCategories??{};
 requireValid(typeof c==='object'&&!Array.isArray(c));
 for(const k of keys)if(k in c)requireValid(Array.isArray(c[k])&&c[k].every(x=>str(x,500)));
}
export function merge(s,payload){
 const p=Array.isArray(payload)?{entries:payload}:payload;
 requireValid(p&&Array.isArray(p.entries));
 const weights=p.weights??{};
 requireValid(typeof weights==='object'&&!Array.isArray(weights));
 const events=[...(s.events||[])],eventCategories={},diary={...s.diary};
 const ids=new Set(events.map(e=>e.id));
 let added=0,skipped=0,kg=0,kept=0;
 check({events:p.entries,eventCategories:p.categories});
 for(const e of p.entries){
  if(ids.has(e.id)){skipped++;continue}
  events.push(e);ids.add(e.id);added++;
 }
 for(const k of keys)eventCategories[k]=[...new Set([...(s.eventCategories?.[k]||[]),...(p.categories?.[k]||[])])];
 for(const [day,w] of Object.entries(weights)){
  requireValid(isDate(day)&&Number.isFinite(w)&&w>=25&&w<=350);
  if(diary[day]?.weight!=null){kept++;continue}
  diary[day]={...diary[day],weight:w};kg++;
 }
 const changes={diary,events,eventCategories};
 const bytes=JSON.stringify({...s,...changes}).replace(/[^\x00-\x7f]/g,'xxxxxx').length;
 if(bytes>1950000)throw Error('Po importe by sa prekročila bezpečná rezerva pre limit HA 2 MB. Údaje zostali nezmenené.');
 return {changes,summary:'Nové udalosti '+added+' · už uložené ID '+skipped+' · nové váženia '+kg+' · ponechané váženia '+kept};
}
export function timeline(s,day,esc){
 const events=s.events||[],d=s.diary[day]||{};
 const dates=[...new Set([...events.map(e=>e.date),...Object.keys(s.diary)])].sort().reverse();
 const list=(d.rows||[]).map((r,i)=>({time:r.time,html:'<button class="logitem" data-action="log-edit" data-index="'+i+'"><span>'+r.time+' · '+esc(r.food.name)+'</span><small>'+r.qty+' '+r.food.unit+'</small></button>'}));
 let ml=0;
 events.forEach((e,i)=>{
  if(e.date!==day)return;
  if(e.type==='tekutina')ml+=e.amount||0;
  const link=e.linkedTo&&events.find(x=>x.id===e.linkedTo);
  const info=[e.category,e.dose,e.amount?e.amount+' ml':'',e.severity?['','mierne','stredné','silné'][e.severity]:'',e.bristol?'Bristol '+e.bristol:'',e.note,link?'↳ '+link.date+' · '+link.title:''].filter(Boolean).map(esc).join(' · ');
  list.push({time:e.time||'',html:'<button class="logitem" data-action="event-edit" data-index="'+i+'"><span><small>'+esc(e.time||'—')+' · '+types[e.type]+'</small>'+esc(e.title)+'<small>'+info+'</small></span><span>›</span></button>'});
 });
 return `<section class="track"><div class="logline"><b>Časová os</b><button data-action="event-add">＋ Záznam</button></div><select id="track-date" aria-label="Dni so záznamami"><option value="">Dni so záznamami</option>${dates.map(x=>'<option value="'+esc(x)+'">'+esc(x.split('-').reverse().join('. '))+'</option>').join('')}</select><p>Tekutiny · ${ml} ml ${d.weight?' · '+d.weight+' kg':''}</p>
 ${list.sort((a,b)=>a.time.localeCompare(b.time)).map(x=>x.html).join('')||'<small>Zatiaľ bez udalostí.</small>'}
 <small>Textové jedlá a nápoje nepridávajú kcal. Objem sa sčíta zo záznamov Tekutiny.</small></section>`;
}
export function form(s,day,i,esc){
 const e=s.events?.[i]||{},time=e.time||new Date().toTimeString().slice(0,5);
 const opts=(pairs,value)=>pairs.map(([v,t])=>'<option value="'+esc(v)+'" '+(v===value?'selected':'')+'>'+esc(t)+'</option>').join('');
 const links=(s.events||[]).filter(x=>x.id!==e.id&&(x.id===e.linkedTo||x.date===day)).map(x=>[x.id,(x.time||'')+' '+x.title]);
 if(e.linkedTo&&!links.some(([id])=>id===e.linkedTo))links.push([e.linkedTo,'Pôvodná väzba']);
 return `<h2>Záznam · ${day}</h2><form id="event-form" data-id="${i}"><div class="form-grid">
 <label class="field">Typ<select name="kind">${opts(Object.entries(types),e.type)}</select></label>
 <label class="field">Čas<input type="time" required name="time" value="${esc(time)}"></label>
 <label class="field span2">Názov<input name="title" maxlength="1000" value="${esc(e.title)}"></label>
 <label class="field" data-kinds="jedlo tekutina aktivita">Kategória<input list="cats" name="category" value="${esc(e.category)}"><datalist id="cats">${keys.flatMap(k=>s.eventCategories?.[k]||[]).map(c=>'<option value="'+esc(c)+'">').join('')}</datalist></label>
 <label class="field" data-kinds="liek">Dávka<input name="dose" value="${esc(e.dose)}"></label>
 <label class="field" data-kinds="tekutina">Objem v ml<input name="amount" type="number" min="0" max="100000" value="${esc(e.amount)}"></label>
 <label class="field" data-kinds="symptom">Intenzita<select name="severity">${opts([['','—'],['1','Mierne'],['2','Stredné'],['3','Silné']],String(e.severity))}</select></label>
 <label class="field" data-kinds="symptom">Súvisiaci záznam<select name="linkedTo"><option value="">Bez väzby</option>${opts(links,e.linkedTo)}</select></label>
 <label class="field" data-kinds="vylucovanie">Typ toalety<select name="subtype">${opts([['stolica','Stolica'],['mocenie','Močenie']],e.subtype)}</select></label>
 <label class="field" data-kinds="vylucovanie">Bristol 1–7<input type="number" name="bristol" min="1" max="7" value="${esc(e.bristol)}"></label>
 <label class="field span2">Poznámka<textarea name="note" maxlength="10000">${esc(e.note)}</textarea></label></div>
 <button>Uložiť</button> ${i>=0?'<button type="button" class="secondary" data-action="event-delete" data-index="'+i+'">Odstrániť</button>':''}</form>`;
}
export function fields(f){
 for(const l of f.querySelectorAll('[data-kinds]')){
 const on=l.dataset.kinds.split(' ').includes(f.elements.kind.value);
 l.style.display=on?'':'none';l.querySelector('input,select').disabled=!on;
 }
}
