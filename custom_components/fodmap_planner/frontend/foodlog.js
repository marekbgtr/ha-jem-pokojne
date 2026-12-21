import {timeline} from './timeline.js';
// Typical edible portion per 100 g, or 100 ml for beverages.
// kcal, protein, available carbohydrate, fat, fibre. Not FODMAP limits.
export const foods=[
 ['Banán',89,1.1,20.2,.3,2.6],['Jablko so šupkou',52,.3,11.4,.2,2.4],
 ['Hruška',57,.4,12.1,.1,3.1],['Pomaranč',47,.9,9.4,.1,2.4],['Kivi',61,1.1,11.7,.5,3],
 ['Jahody',32,.7,5.7,.3,2],['Čučoriedky',57,.7,12.1,.3,2.4],['Hrozno',69,.7,17.2,.2,.9],
 ['Mrkva surová',41,.9,6.8,.2,2.8],['Paprika červená surová',31,1,3.9,.3,2.1],
 ['Uhorka so šupkou',15,.7,3.1,.1,.5],['Paradajka',18,.9,2.7,.2,1.2],['Špenát čerstvý',23,2.9,1.4,.4,2.2],
 ['Cuketa surová',17,1.2,2.1,.3,1],['Brokolica varená',35,2.4,3.9,.4,3.3],
 ['Zemiaky surové',77,2,15.4,.1,2.1],['Zemiaky varené',87,1.9,18.3,.1,1.8],
 ['Ryža biela suchá',365,7.1,78.7,.7,1.3],['Ryža biela varená',130,2.7,27.8,.3,.4],
 ['Ovsené vločky suché',379,13.2,57.6,6.5,10.1],['Quinoa varená',120,4.4,18.5,1.9,2.8],
 ['Cestoviny pšeničné varené',158,5.8,29.1,.9,1.8],['Ryžové rezance varené',109,.9,24,.2,1],
 ['Chlieb biely',266,8.9,46.7,3.3,2.7],['Chlieb celozrnný',252,12.5,36.7,3.5,6],
 ['Kuracie prsia surové bez kože',120,22.5,0,2.6,0],['Kuracie prsia pečené bez kože',165,31,0,3.6,0],
 ['Morčacie prsia pečené',147,30,0,2.1,0],['Losos pečený',206,22.1,0,12.4,0],
 ['Tuniak vo vlastnej šťave, odkvapkaný',116,25.5,0,.8,0],['Vajce varené bez škrupiny',155,12.6,1.1,10.6,0],
 ['Tofu pevné',144,17.3,.5,8.7,2.3],['Cícer varený',164,8.9,19.8,2.6,7.6],
 ['Šošovica varená',116,9,12.2,.4,7.9],['Mozzarella',300,22.2,2.2,22.4,0],
 ['Jogurt biely plnotučný',61,3.5,4.7,3.3,0],['Maslo',717,.9,.1,81,0],
 ['Olej olivový',884,0,0,100,0],['Arašidové maslo',588,25,14,50,6],
 ['Mandle',579,21.2,9.1,49.9,12.5],['Vlašské orechy',654,15.2,7,65.2,6.7],
 ['Tekvicové semienka',559,30.2,4.7,49,6],['Med',304,.3,82.2,0,.2],
 ['Cukor',400,0,100,0,0],['Voda',0,0,0,0,0,'ml'],['Mlieko plnotučné',64,3.3,4.8,3.6,0,'ml'],
 ['Pomarančová šťava',45,.7,10.2,.2,.2,'ml'],['Káva čierna bez cukru',1,.1,0,0,0,'ml']
].map(([name,...v])=>({name,unit:v[5]||'g',v:v.slice(0,5)}));
const slots=['Raňajky','Desiata','Obed','Olovrant','Večera','Druhá večera','Iné'];
const names=['Energia','Bielkoviny','Sacharidy','Tuky','Vláknina'];
const fmt=x=>x.toLocaleString('sk-SK',{maximumFractionDigits:1});
const norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const energy=r=>r.food.v[0]*r.qty/100;
export function sum(rows){
 return names.map((_,i)=>rows.some(r=>r.food.v[i]===null)?null:rows.reduce((n,r)=>n+r.food.v[i]*r.qty/100,0));
}
export function checkLog(s){
 const check=f=>f&&typeof f.name==='string'&&f.name.trim()&&f.name.length<=100&&['g','ml'].includes(f.unit)&&Array.isArray(f.v)&&f.v.length===5&&f.v.every((n,i)=>i&&n===null||Number.isFinite(n)&&n>=0&&n<=(i?100:1000));
 if(s.myFoods!==undefined&&(!Array.isArray(s.myFoods)||!s.myFoods.every(check)))throw Error('Neplatná vlastná potravina.');
 for(const d of Object.values(s.diary)){
  if(d.rows===undefined)continue;
  if(!Array.isArray(d.rows)||!d.rows.every(r=>r&&check(r.food)&&Number.isFinite(r.qty)&&r.qty>=.1&&r.qty<=10000&&Number.isInteger(r.slot)&&slots[r.slot]&&typeof r.time==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time))||!Number.isFinite(d.extra)||d.extra<0||d.extra>10000||d.kcal!==Math.round(d.extra+sum(d.rows)[0]))throw Error('Skontroluj položky a súčet energie.');
 }
}
export function update(d,rows,extra){
 return {...d,rows,extra,kcal:Math.round(extra+sum(rows)[0]),updatedAt:new Date().toISOString()};
}
export function journal(s,day,esc,today){
 const d=s.diary[day]||{},rows=d.rows||[],v=sum(rows),target=s.profile.target,k=d.kcal??0;
 const partial=(d.extra??d.kcal)>0;
 return `<div class="foodlog">
 <div class="logdate"><button data-action="log-prev" aria-label="Predošlý deň">‹</button><input type="date" id="foodday" aria-label="Dátum" value="${day}" max="${today}"><button data-action="log-next" ${day>=today?'disabled':''} aria-label="Ďalší deň">›</button></div>
 <div class="loghero"><small>${day===today?'DNES':'STRAVOVACÍ DENNÍK'} · PRIJATÁ ENERGIA</small>
 <div><strong>${fmt(k)}</strong> kcal ${target?' / '+fmt(target):''}</div>
 ${target?'<progress max="'+target+'" value="'+k+'"></progress><div>'+ (k>target?'Nad cieľom ':'Do cieľa ')+fmt(Math.abs(target-k))+' kcal</div>':'<button class="secondary small" data-tab="settings">Nastaviť cieľ</button>'}
 <div class="lognut">${names.slice(1).map((a,i)=>'<div>'+a+'<b>'+(v[i+1]===null||!rows.length?'—':fmt(v[i+1])+' g')+'</b></div>').join('')}</div>
 ${partial?'<small>Ručný príjem '+fmt(d.extra??k)+' kcal je v súčte. Živiny sú iba za položky.</small>':''}
 ${v.includes(null)?'<small>Pomlčka označuje chýbajúce údaje.</small>':''}</div>
 <div class="logtools"><button data-action="log-add" data-slot="6">＋ Potravina</button><button class="secondary" data-action="log-custom">Moje potraviny</button><button class="secondary" data-action="log-health">Príznaky a váha</button></div>
 ${timeline(s,day,esc)}
 ${slots.map((a,i)=>{
 const group=rows.map((r,j)=>({...r,j})).filter(r=>r.slot===i).sort((a,b)=>a.time.localeCompare(b.time));
 return '<section><div class="logline"><b>'+a+'</b><small>'+fmt(sum(group)[0])+' kcal</small><button aria-label="Pridať – '+a+'" data-action="log-add" data-slot="'+i+'">＋</button></div>'+group.map(r=>'<button class="logitem" data-action="log-edit" data-index="'+r.j+'"><span>'+esc(r.food.name)+'<small>'+r.time+' · '+fmt(r.qty)+' '+r.food.unit+'</small></span><span>'+fmt(energy(r))+' kcal ›</span></button>').join('')+'</section>';
 }).join('')}
 <p class="muted">Hodnoty sú orientačné. Pri balených potravinách použi etiketu. Zápis do denníka je nezávislý od diétnych obmedzení.</p></div>`;
}
export function editor(s,d,esc,slot,index,food){
 const row=d.rows?.[index], items=[...(s.myFoods||[]),...foods],time=new Date().toTimeString().slice(0,5);
 if(!food&&!row)return `<h2>Vybrať potravinu</h2><label class="field">Hľadať<input id="foodsearch" placeholder="Napr. ryža" autofocus></label><button data-action="log-custom" data-slot="${slot}">＋ Vlastná potravina</button><div id="results">${items.map((f,i)=>'<button class="logitem" data-action="log-pick" data-slot="'+slot+'" data-index="'+i+'"><span>'+esc(f.name)+'</span><small>'+fmt(f.v[0])+' kcal / 100 '+f.unit+'</small></button>').join('')}</div>`;
 const f=row?.food||food;
 return `<h2>${esc(f.name)}</h2><p>${fmt(f.v[0])} kcal / 100 ${f.unit}</p><form id="log-entry" data-index="${index}">
 <label class="field">Jedlo<select name="slot">${slots.map((a,i)=>'<option value="'+i+'" '+(i===(row?.slot??slot)?'selected':'')+'>'+a+'</option>').join('')}</select></label>
 <div class="form-grid"><label class="field">Množstvo (${f.unit})<input type="number" step="0.1" min="0.1" max="10000" name="qty" value="${row?.qty??100}" required></label>
 <label class="field">Čas<input type="time" name="time" value="${row?.time||time}" required></label></div>
 <p id="estimate" data-rate="${f.v[0]}">${fmt((row?.qty??100)*f.v[0]/100)} kcal</p>
 ${!d.rows&&d.kcal?'<label class="field">Pôvodný odhad '+fmt(d.kcal)+' kcal<select required name="legacy"><option value="">Vyber spôsob započítania</option><option value="keep">Pripočítať ako ďalší príjem</option><option value="replace">Nahradiť položkami</option></select></label>':''}
 <button>Uložiť</button> ${row?'<button type="button" class="secondary" data-action="log-remove" data-index="'+index+'">Odstrániť</button>':''}</form>`;
}
export function custom(s,esc,slot,index=-1){
 const item=s.myFoods?.[index];
 return `<h2>${item?'Upraviť potravinu':'Moje potraviny'}</h2><form id="log-new" data-index="${index}" data-slot="${slot}"><label class="field">Názov a značka<input name="name" value="${esc(item?.name??'')}" maxlength="100" required></label><label class="field">Hodnoty podľa etikety<select name="unit"><option value="g">na 100 g</option><option value="ml" ${item?.unit==='ml'?'selected':''}>na 100 ml</option></select></label><div class="form-grid">${names.map((a,i)=>'<label class="field">'+a+(i?' (g)':' (kcal)')+'<input type="number" min="0" step="any" name="v" value="'+(item?.v[i]??'')+'" max="'+(i?100:1000)+'" '+(i?'':'required')+'></label>').join('')}</div><p>Neznáme údaje nechaj prázdne.</p>${item?'<p>Zmena platí len pre nové zápisy.</p><button>Uložiť zmeny</button> <button type="button" class="secondary" data-action="log-custom" data-slot="'+slot+'">Zrušiť</button>':'<button>Uložiť a vybrať</button>'}</form>
 ${item?'':(s.myFoods||[]).map((f,i)=>'<p>'+esc(f.name)+' <button data-action="log-pick" data-index="'+i+'" data-slot="'+slot+'">Vybrať</button> <button class="secondary" data-action="log-revise" data-index="'+i+'" data-slot="'+slot+'">Upraviť</button> <button class="secondary" data-action="log-drop" data-index="'+i+'">Zmazať</button></p>').join('')}`;
}
export function live(e){
 if(e.target.id==='foodsearch')for(const b of document.querySelectorAll('#results button'))b.hidden=!norm(b.textContent).includes(norm(e.target.value.trim()));
 if(e.target.name==='qty'&&e.target.form?.id==='log-entry'){
 const p=document.querySelector('#estimate');p.textContent=fmt(+e.target.value*p.dataset.rate/100)+' kcal';
 }
}
