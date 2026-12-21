import {check as checkTimeline} from './timeline.js';
import {checkLog} from './foodlog.js';
export const VERSION='1.2.2';
export const FOODS={
 potato:{name:'Zemiaky',unit:'g',kcal:.77,protein:.02,category:'Zelenina',note:'Hmotnosť pred varením; bežná porcia.'},
 rice:{name:'Ryža basmati, varená',unit:'šálka',kcal:205,protein:4.3,limit:1,category:'Prílohy',buy:'Ryža basmati, suchá',buyUnit:'g',buyFactor:65},
 quinoa:{name:'Quinoa, varená',unit:'šálka',kcal:222,protein:8.1,limit:1,category:'Prílohy',buy:'Quinoa, suchá',buyUnit:'g',buyFactor:60},
 pasta:{name:'Ryžové cestoviny, varené',unit:'šálka',kcal:190,protein:3,limit:1,category:'Prílohy',buy:'Ryžové cestoviny, suché',buyUnit:'g',buyFactor:55},
 oats:{name:'Ovsené vločky, uvarené vo vode',unit:'šálka',kcal:154,protein:5.4,limit:.5,category:'Prílohy',buy:'Ovsené vločky, suché',buyUnit:'g',buyFactor:40},
 bread:{name:'Celozrnný špaldový kváskový chlieb',unit:'kra jec'.replace(' ',''),kcal:100,protein:4,limit:2,category:'Pečivo',note:'100 % kváskový; skontrolovať prísady. Energia na krajec je odhad.'},
 cakes:{name:'Čisté ryžové chlebíky',unit:'ks',kcal:35,protein:.7,limit:2,category:'Pečivo'},
 egg:{name:'Vajcia',unit:'ks',kcal:78,protein:6.3,limit:2,category:'Vajcia a mliečne'},
 milk:{name:'Plnotučné mlieko bez laktózy',unit:'ml',kcal:.64,protein:.033,category:'Vajcia a mliečne'},
 yogurt:{name:'Biely jogurt bez laktózy',unit:'g',kcal:.7,protein:.04,category:'Vajcia a mliečne',note:'Energia závisí od výrobku; bez inulínu a polyolov.'},
 mozzarella:{name:'Mozzarella bez laktózy',unit:'g',kcal:2.5,protein:.18,category:'Vajcia a mliečne'},
 chicken:{name:'Kuracie mäso bez marinády',unit:'g',kcal:1.2,protein:.225,category:'Mäso a ryby'},
 turkey:{name:'Morčacie mäso bez marinády',unit:'g',kcal:1.14,protein:.24,category:'Mäso a ryby'},
 salmon:{name:'Losos bez marinády',unit:'g',kcal:2.08,protein:.20,category:'Mäso a ryby'},
 tuna:{name:'Tuniak vo vlastnej šťave, odkvapkaný',unit:'g',kcal:1.16,protein:.26,category:'Mäso a ryby'},
 tofu:{name:'Tvrdé neochutené tofu',unit:'g',kcal:1.4,protein:.15,category:'Rastlinné bielkoviny'},
 oil:{name:'Olivový olej',unit:'ml',kcal:8.1,protein:0,category:'Tuky a orechy'},
 peanut:{name:'100 % arašidové maslo',unit:'PL',kcal:94,protein:3.5,limit:2,category:'Tuky a orechy',buyFactor:16,buyUnit:'g'},
 seeds:{name:'Tekvicové semienka',unit:'PL',kcal:56,protein:3,limit:2,category:'Tuky a orechy',buyFactor:10,buyUnit:'g'},
 banana:{name:'Pevný, neprezretý banán',unit:'g',kcal:.89,protein:.011,category:'Ovocie',note:'Jedna menšia porcia; nie prezretý.'},
 kiwi:{name:'Kivi',unit:'g',kcal:.61,protein:.011,category:'Ovocie'},
 carrot:{name:'Mrkva',unit:'g',kcal:.41,protein:.009,category:'Zelenina'},
 cucumber:{name:'Uhorka',unit:'g',kcal:.15,protein:.006,category:'Zelenina'},
 spinach:{name:'Špenát',unit:'g',kcal:.23,protein:.029,category:'Zelenina'},
 zucchini:{name:'Cuketa',unit:'g',kcal:.17,protein:.012,category:'Zelenina'},
 lettuce:{name:'Listový šalát',unit:'g',kcal:.15,protein:.014,category:'Zelenina'}
};
const r=(id,name,slot,items,steps,time)=>({id,name,slot,items,steps,time});
export const RECIPES=[
r('bowl','Zemiaky s mozzarellou a špenátom','breakfast',{potato:300,mozzarella:125,spinach:40,oil:10},'Zemiaky uvar a opeč na oleji. Nechaj zvädnúť špenát a vmiešaj kúsky mozzarelly.',25),
r('toast','Hrianky s vajíčkom a mrkvou','breakfast',{bread:2,egg:2,oil:10,carrot:80},'Chlieb opeč. Mrkvu nastrúhaj, podus na oleji a pridaj vajcia. Prepeč ich a podávaj na hrianke.',12),
r('riceb','Ryžová miska s banánom','breakfast',{rice:1,banana:80,yogurt:200,seeds:1},'Do čerstvo uvarenej vlažnej ryže rozmiešaj roztlačený banán s jogurtom a pridaj semienka.',20),
r('fishrice','Losos na špenáte s ryžou','main',{salmon:180,rice:1,spinach:50,oil:10},'Lososa dôkladne prepeč na oleji. Špenát krátko podus a podávaj s ryžou.',25),
r('turkeybake','Pečené morčacie s mrkvou','main',{turkey:180,potato:350,carrot:100,oil:20},'Zemiaky a mrkvu nakrájaj na malé kúsky, premiešaj s olejom a upeč spolu s morčacím mäsom do úplného prepečenia.',45),
r('pastapan','Cestoviny s kuracím a mozzarellou','main',{pasta:1,chicken:150,mozzarella:100,spinach:40,oil:10},'Kuracie kúsky dôkladne prepeč na oleji. Pridaj špenát, uvarené cestoviny a nakoniec mozzarellu.',25),
r('salad','Vlažný zemiakový šalát s tuniakom','main',{potato:350,tuna:150,lettuce:50,oil:20},'Uvarené zemiaky nakrájaj na plátky a po miernom vychladnutí zmiešaj so šalátom, olejom a odkvapkaným tuniakom.',25),
r('fruit','Banán s jogurtom a arašidovým maslom','snack',{yogurt:200,banana:80,peanut:1},'Banán rozpuč, zmiešaj s jogurtom a navrch daj arašidové maslo.',5),
r('sticks','Mrkvové tyčinky s mozzarellou','snack',{carrot:90,mozzarella:100,seeds:1},'Mrkvu a mozzarellu nakrájaj na pásiky a posyp semienkami.',5),
r('eggs','Vajcia na kváskovom chlebe','breakfast',{egg:2,bread:2,cucumber:80,oil:5},'Vajcia priprav na oleji, podávaj s chlebom a uhorkou.',10),
r('mozz','Mozzarella, chlebíky a banán','breakfast',{mozzarella:125,cakes:2,banana:80,oil:10,cucumber:80},'Mozzarellu nechaj odkvapkať, pridaj olej a uhorku. Banán zjedz osobitne.',5),
r('yogurt','Jogurt s arašidovým maslom','breakfast',{yogurt:250,peanut:2,cakes:2,banana:80},'Maslo natri na chlebíky. Jogurt podávaj s nakrájaným banánom.',5),
r('porridge','Jemná ovsená kaša','breakfast',{oats:.5,milk:250,peanut:2,banana:80},'Odmeraj pol šálky vločiek uvarených vo vode. Pridaj mlieko, maslo a banán; mlieko môžeš dopiť osobitne.',10),
r('potatoegg','Zemiaková panvica s vajcami','breakfast',{potato:250,egg:2,spinach:60,oil:10},'Zemiaky uvar domäkka, krátko prehrej na oleji so špenátom a vajcami.',25),
r('chickenrice','Kuracie s ryžou a mrkvou','main',{chicken:180,rice:1,carrot:100,oil:15},'Mäso dôkladne tepelne uprav bez cibule a cesnaku. Pridaj varenú ryžu, dusenú mrkvu a olej.',25),
r('salmonpotato','Losos so zemiakmi a špenátom','main',{salmon:180,potato:350,spinach:60,oil:10},'Lososa upeč, zemiaky uvar a špenát krátko podus. Do hotového jedla pridaj olej.',30),
r('turkeyquinoa','Morčacie s quinoou','main',{turkey:180,quinoa:1,carrot:100,oil:15},'Quinou uvar podľa obalu. Morčacie mäso dôkladne prepeč a podávaj s dusenou mrkvou.',25),
r('tunapasta','Ryžové cestoviny s tuniakom','main',{tuna:150,pasta:1,spinach:60,oil:15,potato:150},'Cestoviny a zemiaky uvar. Zmiešaj s odkvapkaným tuniakom, špenátom a olejom.',20),
r('tofupotato','Tofu so zemiakmi a mrkvou','main',{tofu:180,potato:350,carrot:100,oil:15},'Zemiaky a mrkvu upeč s olejom. Pridaj neochutené tvrdé tofu a prehrej.',30),
r('chickenpotato','Kuracie so zemiakovou kašou','main',{chicken:180,potato:350,milk:100,oil:15,cucumber:80},'Zemiaky roztlač s bezlaktózovým mliekom. Podávaj s dôkladne upečeným mäsom a uhorkou.',25),
r('mozzpotato','Teplý zemiakový šalát','main',{mozzarella:125,potato:350,lettuce:50,oil:15},'Uvarené zemiaky spoj s mozzarellou, olejom a listovým šalátom.',25),
r('snackyogurt','Jogurt s kivi a semienkami','snack',{yogurt:200,kiwi:70,seeds:1},'Nakrájaj kivi do jogurtu a posyp semienkami.',3),
r('snackmilk','Mlieko a arašidové chlebíky','snack',{milk:250,peanut:1,cakes:2},'Maslo natri na chlebíky a doplň pohárom bezlaktózového mlieka.',3),
r('snackmozz','Mozzarella s uhorkou','snack',{mozzarella:100,cucumber:80,oil:5},'Mozzarellu nakrájaj, pridaj uhorku a trochu oleja.',3)
];
export const clone=x=>JSON.parse(JSON.stringify(x));
export function localDate(d=new Date()){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
export function addDays(s,n){let d=new Date(s+'T12:00:00'); d.setDate(d.getDate()+n);return localDate(d);}
export function monday(s=localDate()){let d=new Date(s+'T12:00:00');return addDays(s,-((d.getDay()+6)%7));}
export function dayDiff(a,b){return Math.round((new Date(a+'T12:00:00')-new Date(b+'T12:00:00'))/86400000);}
export function newState(){return {schema:1,profile:{name:'Hosť',phase:'normal',start:localDate(),target:null,mealCount:3,excluded:[]},plans:{},diary:{},challenges:[],checked:{},updatedAt:null};}
export function nutrition(items){return Object.entries(items).reduce((a,[id,q])=>({kcal:a.kcal+FOODS[id].kcal*q,protein:a.protein+FOODS[id].protein*q}),{kcal:0,protein:0});}
export function totals(meals){return meals.reduce((a,m)=>{let n=nutrition(m.items);return {kcal:a.kcal+n.kcal,protein:a.protein+n.protein};},{kcal:0,protein:0});}
export function validateDay(meals,excluded=[]){const errors=[],amounts={};for(const m of meals){let limits=0;for(const [id,q] of Object.entries(m.items)){let f=FOODS[id];if(!f||!Number.isFinite(q)||q<=0){errors.push('Neplatná surovina alebo množstvo.');continue;}if(excluded.includes(id))errors.push(`${f.name}: vylúčená potravina.`);if(f.limit)limits++;amounts[id]=(amounts[id]||0)+q;}if(limits>2)errors.push(`${m.name}: viac ako dve suroviny s knižným limitom.`);}for(const [id,q] of Object.entries(amounts)){if(FOODS[id]?.limit && q>FOODS[id].limit+1e-6)errors.push(`${FOODS[id].name}: ${q} > ${FOODS[id].limit} ${FOODS[id].unit}/deň.`);}return [...new Set(errors)];}
function shuffled(a,seed){return [...a].map((x,i)=>({x,key:Math.sin((i+1)*127.1+seed*31.7)})).sort((a,b)=>a.key-b.key).map(v=>v.x);}
export function generateDay(profile,seed=1,previous=[]){let best=null,score=Infinity;const allowed=RECIPES.filter(r=>!(profile.noDrink&&r.id==='snackmilk')&&!Object.keys(r.items).some(id=>profile.excluded.includes(id)));const prefer=(list,min)=>{const fresh=list.filter(r=>!previous.includes(r.id));return fresh.length>=min?fresh:list;};const breakfast=shuffled(prefer(allowed.filter(r=>r.slot==='breakfast'),1),seed),mains=shuffled(prefer(allowed.filter(r=>r.slot==='main'),2),seed+2),snacks=profile.mealCount===4?shuffled(allowed.filter(r=>r.slot==='snack'),seed+4):[null];for(const b of breakfast)for(const l of mains)for(const d of mains)for(const s of snacks){if(l.id===d.id)continue;let meals=clone([b,l,d,...(s?[s]:[])]);if(validateDay(meals,profile.excluded).length)continue;const target=profile.target;if(target){let deficit=target-totals(meals).kcal;for(const m of meals){if(deficit<=0)break;if(m.items.potato){let plus=Math.min(400-m.items.potato,Math.max(0,Math.floor(deficit/.77/25)*25));m.items.potato+=plus;deficit-=plus*.77;}}}let delta=target?Math.abs(totals(meals).kcal-target):0;if(delta<score){score=delta;best=meals;}if(!target&&best)return best;}if(!best)throw Error('Z vylúčených potravín sa nedá zostaviť celý deň. Uprav výber v nastaveniach.');return best;}
export function generateWeek(state,start,seed=1){const profile=clone(state.profile);
if(profile.phase==='personal'){
 const latest=new Map();
 for(const r of (state.observations||[]).slice().sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time)))latest.set(r.food.trim().toLowerCase(),r.status);
 for(const [id,f] of Object.entries(FOODS))if(['Nejem','Netolerujem'].includes(latest.get(f.name.toLowerCase())))profile.excluded.push(id);
}
const out={};let previous=[];for(let i=0;i<7;i++){let date=addDays(start,i);let meals;try{meals=generateDay(profile,seed+i*3,previous);}catch{meals=generateDay(profile,seed+i*3);}out[date]={meals,phase:state.profile.phase};previous=meals.map(m=>m.id);}return out;}
export function challengeDose(c,date){const n=dayDiff(date,c.start);return c.status==='active'&&n>=0&&n<3?{...c,day:n+1,quantity:c.doses[n]}:null;}
export function shopping(state,start){const map={};for(let i=0;i<7;i++){let date=addDays(start,i);for(const m of state.plans[date]?.meals||[])for(const [id,q]of Object.entries(m.items)){const f=FOODS[id];map[id]??={id,name:f.buy||f.name,unit:f.buyUnit||f.unit,category:f.category,quantity:0};map[id].quantity+=q*(f.buyFactor||1);}if(state.profile.phase==='reintroduction')for(const c of state.challenges){const dose=challengeDose(c,date);if(dose){let id='challenge-'+c.id;map[id]??={id,name:c.food+' · skúšobná potravina',unit:c.unit,category:'Reintrodukčná skúška',quantity:0};map[id].quantity+=dose.quantity;}}}return Object.values(map).sort((a,b)=>a.category.localeCompare(b.category,'sk')||a.name.localeCompare(b.name,'sk'));}
const dateOK=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s+'T12:00:00'))&&localDate(new Date(s+'T12:00:00'))===s;
export function validateState(s){if(!s||s.schema!==1||!s.profile||!s.plans||!s.diary||!Array.isArray(s.challenges)||!s.checked)throw Error('Nepodporovaný formát zálohy.');checkLog(s);checkTimeline(s);if(!Array.isArray(s.observations??[])||(s.observations||[]).some(r=>!r||!dateOK(r.day)||['food','amount','prep','time','delay','status'].some(k=>typeof r[k]!=='string'||r[k].length>300)||!Number.isFinite(r.score)||r.score<0||r.score>10))throw Error('Neplatné pozorovanie.');
if(!['elimination','reintroduction','normal','personal'].includes(s.profile.phase)||!dateOK(s.profile.start)||![3,4].includes(s.profile.mealCount)||!Array.isArray(s.profile.excluded)||s.profile.excluded.some(id=>!Object.hasOwn(FOODS,id))||!(s.profile.target===null||Number.isFinite(s.profile.target)&&s.profile.target>=1000&&s.profile.target<=5000))throw Error('Neplatné nastavenia.');if(typeof s.profile.name!=='string'||s.profile.name.length>80)throw Error('Neplatné meno.');for(const [date,plan]of Object.entries(s.plans)){if(!dateOK(date)||!Array.isArray(plan.meals)||plan.meals.length>8)throw Error('Neplatný plán.');for(const m of plan.meals){if(typeof m.name!=='string'||m.name.length>200||typeof m.steps!=='string'||!m.items||Object.entries(m.items).some(([id,q])=>!Object.hasOwn(FOODS,id)||!Number.isFinite(q)||q<=0||q>5000))throw Error('Neplatné jedlo.');}}for(const [date,d]of Object.entries(s.diary)){if(!dateOK(date)||typeof d!=='object'||d===null)throw Error('Neplatný denník.');for(const k of ['bloating','pain','stress'])if(d[k]!==null&&d[k]!==undefined&&(!Number.isFinite(d[k])||d[k]<0||d[k]>10))throw Error('Neplatné príznaky.');if(d.weight!==null&&d.weight!==undefined&&(!Number.isFinite(d.weight)||d.weight<25||d.weight>350))throw Error('Neplatná hmotnosť.');if(d.kcal!==null&&d.kcal!==undefined&&(!Number.isFinite(d.kcal)||d.kcal<0||d.kcal>10000))throw Error('Neplatná energia.');if(d.stool!==null&&d.stool!==undefined&&(!Number.isInteger(d.stool)||d.stool<1||d.stool>7))throw Error('Neplatná stolica.');for(const k of ['actual','note'])if(d[k]!==undefined&&(typeof d[k]!=='string'||d[k].length>10000))throw Error('Príliš dlhý záznam.');}for(const c of s.challenges){if(!dateOK(c.start)||typeof c.id!=='string'||typeof c.food!=='string'||c.food.length>100||typeof c.group!=='string'||c.group.length>100||typeof c.source!=='string'||c.source.length>200||!['g','ml','ks'].includes(c.unit)||!Array.isArray(c.doses)||c.doses.length!==3||c.doses.some(n=>!Number.isFinite(n)||n<=0||n>2000)||!['active','stopped','complete'].includes(c.status))throw Error('Neplatná skúška.');}if(s.challenges.filter(c=>c.status==='active').length>1)throw Error('Môže prebiehať iba jedna skúška.');return true;}
