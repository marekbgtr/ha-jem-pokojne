import {FOODS,addDays,localDate,nutrition} from './engine.js';
export const phases={normal:'Bežná strava',elimination:'Upokojenie trávenia',reintroduction:'Reintrodukcia',personal:'Personalizovaná strava'};
export function tracking(s,day,esc,field){
 const rows=s.observations||[], latest=new Map();
 for(const r of rows.slice().sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time)))latest.set(r.food.trim().toLowerCase(),r);
 const days=Array.from({length:7},(_,i)=>s.diary[addDays(day,-i)]).filter(Boolean);
 function avg(key){
   const a=days.map(d=>d[key]).filter(Number.isFinite);
   return a.length?(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1)+' ('+a.length+'/7)':'—';
 }
 const meals=s.plans[day]?.meals||[];
 return `<section class="card"><h2>Posledných 7 dní do ${esc(day)}</h2>
 <p>Hmotnosť v kg · ${avg('weight')} · cieľ ${esc(s.profile.goal||'—')} kg</p>
 <p>Príjem v kcal · ${avg('kcal')}<br>Nafukovanie · ${avg('bloating')} · Bolesť · ${avg('pain')}<br>Stres · ${avg('stress')} · Spánok v h · ${avg('sleep')}</p>
 <small>Priemery iba zo zapísaných hodnôt. V zátvorke je počet dní.</small>
 <details><summary>Tolerancia potravín · ${latest.size}</summary>
 <p>Posledné vlastné hodnotenie. Súvislosť s jedlom sama osebe nepotvrdzuje príčinu. Vylúčenia nastav osobitne v Nastaveniach.</p>
 ${[...latest.values()].map(r=>'<p><b>'+esc(r.food)+'</b> · '+esc(r.status)+' · '+esc(r.amount)+'</p>').join('')}
 <form id="observe"><div class="form-grid">
 ${field('Deň','day','date',day,'required max="'+localDate()+'"')}
 ${field('Čas jedla','time','time','','required')}
 <label class="field">Potravina<input required maxlength="100" name="food" list="known"></label>
 <datalist id="known">${Object.values(FOODS).map(f=>'<option value="'+esc(f.name)+'">').join('')}</datalist>
 ${field('Porcia s jednotkou','amount','text','','maxlength="80"')}
 ${field('Úprava jedla','prep','text','','maxlength="200"')}
 ${field('Príznak a čas od jedla','delay','text','','maxlength="250"')}
 ${field('Intenzita 0–10','score','number','','min="0" max="10" required')}
 <label class="field">Hodnotenie<select name="status">${['Neotestovaná','Tolerujem','Obmedzene','Podozrivá','Netolerujem','Nejem'].map(t=>'<option>'+t+'</option>').join('')}</select></label></div>
 <button>Pridať pozorovanie</button></form>
 ${rows.map((r,i)=>'<p>'+[r.day,r.time,r.food,r.amount,r.prep,r.delay,r.score+'/10',r.status].map(esc).join(' · ')+' <button class="secondary small" data-action="removeObs" data-index="'+i+'">Odstrániť</button></p>').reverse().join('')}</details></section>
 ${meals.length?'<div class="card"><h3>Zapísať zjedenú porciu</h3><p>Pridá jedlo a odhad energie do formulára. Potom ulož denný záznam.</p>'+meals.map((m,i)=>'<p>'+esc(m.name)+' · '+Math.round(nutrition(m.items).kcal)+' kcal</p>'+[50,75,100,125,150].map(n=>'<button class="secondary small" data-action="portion" data-index="'+i+'" data-size="'+n+'">'+n+' %</button>').join('')).join('')+'</div>':''}`;
}
