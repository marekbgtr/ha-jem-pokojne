import {FOODS,localDate,addDays} from './engine.js';
class JemKitchen extends HTMLElement {
  constructor(){
    super();
    this.attachShadow({mode:'open'});
    this.day=localDate(); this.today=this.day; this.scale=1; this.index=0;
    this.shadowRoot.onclick=e=>{
      const b=e.target.closest('button');
      if(!b)return;
      if(b.dataset.step){
        this.day=b.dataset.step==='0'?localDate():addDays(this.day,+b.dataset.step);
        this.index=0; this.list=[]; this.draw(); this.load();
      }else{
        if(b.dataset.scale)this.scale=+b.dataset.scale;
        else this.index=+b.dataset.index;
        this.draw();
      }
    };
  }
  setConfig(config){}
  set hass(v){
    const changed=!this.ha||v.connection!==this.ha.connection;
    this.ha=v;
    if(changed)this.load();
  }
  connectedCallback(){this.load();this.timer=setInterval(()=>this.load(),30000)}
  disconnectedCallback(){clearInterval(this.timer)}
  async load(){
    if(!this.ha)return;
    if(this.today!==localDate()){
      if(this.day===this.today){this.day=localDate();this.index=0}
      this.today=localDate();
    }
    const day=this.day,req=this.req={};
    let list,error='';
    try{list=await this.ha.callWS({type:'fodmap_planner/kitchen',day})}
    catch(e){
      list=[];
      switch(e?.code){
        case 'disabled': error='Zdieľanie je vypnuté. V telefóne otvor Jem pokojne → Nastavenia, zapni zdieľanie jedálneho lístka so všetkými prihlásenými používateľmi, ulož nastavenia a odošli údaje do HA.';break;
        case 'no_data': error='HA ešte nemá údaje. V telefóne otvor Jem pokojne → Nastavenia, pripoj sa a vyber Odoslať do HA.';break;
        case 'unknown_command':
        case 'not_loaded': error='Skontroluj, či je integrácia Jem pokojne načítaná. Po aktualizácii reštartuj HA.';break;
        default: error='Načítanie z HA zlyhalo ('+String(e?.code??'spojenie')+'). Skúsim znova o 30 sekúnd.';
      }
    }
    if(this.req!==req)return;
    const hash=JSON.stringify([day,list,error]);
    if(this.hash!==hash||!this.list.length){this.hash=hash;this.list=list;this.error=error;this.draw()}
  }
  draw(){
    const root=this.shadowRoot;
    root.innerHTML=`<style>
    article{font:18px/1.5 system-ui;background:#f6f5ee;color:#214738;border-radius:22px;padding:24px;min-height:320px}
    nav{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap}
    main{display:grid;grid-template-columns:36% 1fr;gap:22px;margin-top:20px}
    button{background:white;color:#214738;border:1px solid #d5dfd4;border-radius:14px;padding:14px;font:inherit;cursor:pointer;margin:3px}
    button.on{background:#204b39;color:white}aside button{display:block;width:100%;text-align:left;margin-bottom:10px}
    section{background:white;border-radius:18px;padding:18px;overflow-wrap:anywhere}h2{margin:0 0 12px;font-size:24px}
    li{padding:5px;border-bottom:1px solid #e6ecdf}ul{padding:0;list-style:none}b{float:right}
    @media(max-width:650px){main{display:block}article{padding:12px}}
    </style><article><nav><button data-step="-1">‹</button><strong></strong><button data-step="0">Dnes</button><button data-step="1">›</button></nav><main><aside></aside><section></section></main></article>`;
    const q=s=>root.querySelector(s);
    q('strong').textContent=new Date(this.day+'T12:00').toLocaleDateString('sk-SK',{weekday:'long',day:'numeric',month:'long'});
    const add=(parent,tag,text)=>{const a=document.createElement(tag);a.textContent=text;parent.appendChild(a);return a};
    const box=q('section');
    if(!this.list.length){box.textContent=this.error||'Na tento deň zatiaľ nie je plán.';return}
    if(!this.list[this.index])this.index=0;
    this.list.forEach((m,i)=>{
      const b=add(q('aside'),'button',['Raňajky','Obed','Večera','Desiata'][i]+' · '+m.name);
      b.dataset.index=i;if(i===this.index)b.className='on';
    });
    const m=this.list[this.index];
    add(box,'h2',m.name);add(box,'div',(m.time?m.time+' min · ':'')+'Počet porcií');
    for(const n of [1,2,3,4,5,6]){
      const b=add(box,'button',n);b.dataset.scale=n;if(n===this.scale)b.className='on';
    }
    const ul=add(box,'ul','');
    Object.entries(m.items).forEach(([id,a])=>{
      const f=FOODS[id];if(f)add(add(ul,'li',f.name+' '),'b',(a*this.scale).toLocaleString('sk-SK')+' '+f.unit);
    });
    add(box,'p',m.steps);
  }
  getCardSize(){return 9}
}
if(!customElements.get('jem-kitchen'))customElements.define('jem-kitchen',JemKitchen);
