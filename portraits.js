// The resident cards. `portrait` is a small picture of the very figure a
// resident is played with. Until it arrives, or if it never does, a cut-paper
// bust drawn from a few words stands in. Nobody here is a real person.
import {loadImage} from './loading.js';
const looks={
  student:{hair:'short',top:'#94a097',trim:'#7d897f',strap:true},mum:{hair:'bob',top:'#e4e2dc',trim:'#33445c'},
  kid:{hair:'fringe',top:'#e8e9e6',trim:'#2f4f86'},teacher:{hair:'bob',top:'#e8e2d6',trim:'#d2cab9'},
  guard:{hair:'short',top:'#8fb0cf',trim:'#c7d3de'},courier:{hair:'short',top:'#c8661c',trim:'#3a3d42'},
  jogger:{hair:'tail',top:'#3d8c89',trim:'#2d6c6a'},dance:{hair:'bob',top:'#8c3b4c',trim:'#6d2c3a'},
  teashop:{hair:'tail',top:'#d9b9a6',trim:'#c4a28e'},dad:{hair:'short',top:'#3f5f7a',trim:'#2c445a'},
  shop:{hair:'thin',top:'#8d8a7d',trim:'#77746a'},office:{hair:'short',top:'#c9d8e6',trim:'#eef3f7'},
  retiree:{hair:'grey',top:'#cfc8b2',trim:'#8b9a92'}
};
const spare=[{hair:'short',top:'#2e6d8c',trim:'#dfeef2'},{hair:'tail',top:'#8c3f52',trim:'#ffe6d8'},
  {hair:'short',top:'#56683a',trim:'#f0ecd0'},{hair:'bob',top:'#c77a5a',trim:'#fff1dc'}];
export function lookOf(r){
  if(r.look)return r.look;
  if(looks[r.id])return looks[r.id];
  let seed=0;for(const c of r.id)seed=seed*31+c.charCodeAt(0)>>>0;
  return spare[seed%spare.length];
}
const hairs={
  short:['M30 44c-2-20 8-27 20-27s23 7 20 27c-3-9-6-13-9-14-8 4-19 4-26 1-2 4-4 8-5 13Z'],
  bob:['M27 58c-3-28 5-42 23-42s26 14 23 42h-7c1-12 0-20-3-25-9 4-18 4-26 0-3 5-4 13-3 25Z'],
  curly:['M29 45c-5-8-2-15 3-18 1-7 9-11 15-9 6-3 14-1 17 4 7 2 10 10 8 15 1 4 0 6-2 8-2-6-4-9-8-12-4 3-7 1-10 3-5-2-8 1-12-1-5 2-9 5-11 10Z'],
  fringe:['M29 52c-4-22 6-34 21-34s25 12 21 34c-3-5-4-9-5-13-9-1-23-1-32 0-1 4-2 8-5 13Z'],
  thin:['M31 42c0-15 8-22 19-22s19 7 19 22c-3-5-3-9-6-12-7-4-19-4-26 0-3 3-3 7-6 12Z'],
  tail:['M30 46c-2-19 7-28 20-28s22 9 20 28c-3-8-6-13-10-16-7 2-15 2-20 0-5 3-8 8-10 16Z','M67 26c12 1 16 14 11 29-3-3-6-10-9-14Z'],
  grey:['M30 43c-1-18 8-25 20-25s21 7 20 25c-3-7-5-9-8-11-8 2-16 2-24 0-3 2-5 4-8 11Z']
};
export function portrait(r){
  const {hair='short',top='#2e6d8c',trim='#fff',strap,mark}=lookOf(r);
  const ink=hair==='grey'?'#c8c6c0':'#231c19',skin='#e9b891';
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8a42 42 0 1 1 0 84a42 42 0 0 1 0-84" fill="#fff6e2" opacity=".1"/>`+
    `<path d="M14 100c0-20 14-27 27-29h18c13 2 27 9 27 29Z" fill="${top}"/>`+
    `<path d="M42 60h16v13l-8 8-8-8Z" fill="#d49d76"/><path d="M39 70l11 12 11-12 5 3-16 21-16-21Z" fill="${trim}"/>`+
    (strap?`<path d="M30 76l6-4 34 28H58Z" fill="#20282c"/>`:'')+(mark?`<circle cx="50" cy="93" r="6" fill="${mark}"/>`:'')+
    `<path d="M33 42c0-14 7-20 17-20s17 6 17 20c0 13-7 23-17 23s-17-10-17-23Z" fill="${skin}"/>`+
    hairs[hair].map(d=>`<path d="${d}" fill="${ink}"/>`).join('')+
    `<path d="M41 45q2-2 4 0M55 45q2-2 4 0" stroke="#3b2a22" stroke-width="2" fill="none" stroke-linecap="round"/>`+
    `<path d="M45 55q5 4 10 0" stroke="#a14f3b" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
}
// Cards behave as one radio group: arrows move, and only one is in the tab order.
export function residentCards(host,people,{lang,chosen,choose}){
  host.setAttribute('role','radiogroup');
  const cards=people.map(r=>{
    const b=document.createElement('button');
    b.type='button';b.className='qfCard';b.dataset.id=r.id;b.setAttribute('role','radio');
    const face=document.createElement('span');face.className='qfFace';
    face.innerHTML=portrait(r);
    // The rendered head of their own figure takes the drawing's place.
    if(r.portrait&&typeof Image!=='undefined')loadImage(r.portrait).then(i=>{i.alt='';face.replaceChildren(i)},()=>{});
    b.append(face,document.createElement('b'),document.createElement('small'));
    b.onclick=()=>set(r.id,true);
    host.append(b);return b;
  });
  let current=chosen;
  function set(id,tell){
    if(!people.some(r=>r.id===id))id=people[0].id;
    current=id;
    cards.forEach((b,i)=>{
      const on=people[i].id===id;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1;
    });
    if(tell)choose?.(id);
  }
  function step(d,focus=true){
    const i=(people.findIndex(r=>r.id===current)+d+people.length)%people.length;
    set(people[i].id,true);
    cards[i].scrollIntoView({block:'nearest',inline:'nearest'});
    if(focus)cards[i].focus({preventScroll:true});
  }
  host.addEventListener('keydown',e=>{
    const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
    if(d){e.preventDefault();e.stopPropagation();step(d)}
  });
  function words(){
    const zh=lang()==='zh';
    cards.forEach((b,i)=>{b.children[1].textContent=zh?people[i].zh:people[i].en;
      b.children[2].textContent=people[i].role?.[zh?'zh':'en']||'';b.title=b.children[1].textContent});
  }
  set(current);words();
  const show=()=>cards.find(b=>b.tabIndex===0)?.scrollIntoView({block:'nearest',inline:'center'});
  return {set,step,words,show,get id(){return current}};
}
