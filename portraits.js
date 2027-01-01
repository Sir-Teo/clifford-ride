// Cut-paper busts for the resident cards, drawn from a few words about the
// person. They stand in for a photograph and never depict anyone real.
// A resident may carry `portrait` (an image URL) to use instead.
export const placeholder=[
  {id:'student',zh:'小雨',en:'Xiaoyu',role:{zh:'英校学生',en:'School student'},look:{hair:'bob',top:'#f4f1e6',trim:'#0f7a6c',bag:true}},
  {id:'teacher',zh:'陈老师',en:'Ms Chen',role:{zh:'小学老师',en:'Primary teacher'},look:{hair:'bun',top:'#b4553c',trim:'#ffe2b0',glasses:true}},
  {id:'parent',zh:'阿明',en:'Ming',role:{zh:'接送家长',en:'Parent on pick-up'},look:{hair:'short',top:'#2e6d8c',trim:'#dfeef2'}},
  {id:'courier',zh:'阿杰',en:'Jie',role:{zh:'快递员',en:'Courier'},look:{hair:'cap',top:'#e08a3c',trim:'#7a3a1c'}},
  {id:'jogger',zh:'思琪',en:'Siqi',role:{zh:'湖边跑者',en:'Lakeside runner'},look:{hair:'tail',top:'#3f9c77',trim:'#eafff0'}},
  {id:'guard',zh:'老林',en:'Uncle Lin',role:{zh:'小区保安',en:'Estate guard'},look:{hair:'peak',top:'#24405c',trim:'#ffcf7a'}}
];
const words=[
  [/student|学生/i,{hair:'bob',top:'#f4f1e6',trim:'#0f7a6c',bag:true}],
  [/teacher|老师/i,{hair:'bun',top:'#b4553c',trim:'#ffe2b0',glasses:true}],
  [/guard|保安/i,{hair:'peak',top:'#24405c',trim:'#ffcf7a'}],
  [/courier|rider|快递|骑手|外卖/i,{hair:'cap',top:'#e08a3c',trim:'#7a3a1c'}],
  [/jog|run|跑/i,{hair:'tail',top:'#3f9c77',trim:'#eafff0'}],
  [/grand|retire|elder|退休|奶奶|爷爷|阿公|阿婆/i,{hair:'grey',top:'#7c6a8c',trim:'#efe3f2',glasses:true}],
  [/nurse|doctor|护士|医生/i,{hair:'bun',top:'#dff0ef',trim:'#2f8492'}]
];
const spare=[{hair:'short',top:'#2e6d8c',trim:'#dfeef2'},{hair:'tail',top:'#8c3f52',trim:'#ffe6d8'},
  {hair:'short',top:'#56683a',trim:'#f0ecd0'},{hair:'bob',top:'#c77a5a',trim:'#fff1dc'}];
export function lookOf(r){
  if(r.look)return r.look;
  const text=(r.role?.en||'')+(r.role?.zh||'')+r.id;
  let seed=0;for(const c of r.id)seed=seed*31+c.charCodeAt(0)>>>0;
  return words.find(([w])=>w.test(text))?.[1]||spare[seed%spare.length];
}
const hairs={
  short:['M30 44c-2-20 8-27 20-27s23 7 20 27c-3-9-6-13-9-14-8 4-19 4-26 1-2 4-4 8-5 13Z'],
  bob:['M27 58c-3-28 5-42 23-42s26 14 23 42h-7c1-12 0-20-3-25-9 4-18 4-26 0-3 5-4 13-3 25Z'],
  bun:['M30 46c-2-19 7-28 20-28s22 9 20 28c-3-8-5-12-8-15-8 3-17 3-24 0-3 3-6 7-8 15Z','M41 17a9 8 0 1 1 18 0a9 8 0 1 1-18 0Z'],
  tail:['M30 46c-2-19 7-28 20-28s22 9 20 28c-3-8-6-13-10-16-7 2-15 2-20 0-5 3-8 8-10 16Z','M67 26c12 1 16 14 11 29-3-3-6-10-9-14Z'],
  grey:['M30 43c-1-18 8-25 20-25s21 7 20 25c-3-7-5-9-8-11-8 2-16 2-24 0-3 2-5 4-8 11Z'],
  cap:['M29 35c0-13 9-20 21-20s21 7 21 20Z','M50 31h31c0 5-5 6-12 6H50Z'],
  peak:['M27 31c-2-11 9-18 23-18s25 7 23 18c-15 4-31 4-46 0Z','M31 33c12 5 26 5 38 0l-2 6c-10 3-24 3-34 0Z']
};
export function portrait(r){
  const {hair='short',top='#2e6d8c',trim='#fff',glasses,bag}=lookOf(r);
  const ink=hair==='grey'?'#c8c6c0':'#231c19',hat=hair==='cap'||hair==='peak',skin='#e9b891';
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8a42 42 0 1 1 0 84a42 42 0 0 1 0-84" fill="#fff6e2" opacity=".1"/>`+
    (hat?`<path d="${hairs.short[0]}" fill="#231c19"/>`:'')+
    `<path d="M14 100c0-20 14-27 27-29h18c13 2 27 9 27 29Z" fill="${top}"/>`+
    `<path d="M42 60h16v13l-8 8-8-8Z" fill="#d49d76"/><path d="M39 70l11 12 11-12 5 3-16 21-16-21Z" fill="${trim}"/>`+
    (bag?`<path d="M26 75l7-2 3 27h-7ZM74 75l-7-2-3 27h7Z" fill="${trim}"/>`:'')+
    `<path d="M33 42c0-14 7-20 17-20s17 6 17 20c0 13-7 23-17 23s-17-10-17-23Z" fill="${skin}"/>`+
    hairs[hair].map((d,i)=>`<path d="${d}" fill="${hat?i?trim:top:ink}"/>`).join('')+
    (glasses?`<g fill="none" stroke="#3b2a22" stroke-width="1.8"><circle cx="43" cy="45" r="5"/><circle cx="57" cy="45" r="5"/><path d="M48 45h4"/></g>`:
      `<path d="M41 45q2-2 4 0M55 45q2-2 4 0" stroke="#3b2a22" stroke-width="2" fill="none" stroke-linecap="round"/>`)+
    `<path d="M45 55q5 4 10 0" stroke="#a14f3b" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
}
// Cards behave as one radio group: arrows move, and only one is in the tab order.
export function residentCards(host,people,{lang,chosen,choose}){
  host.setAttribute('role','radiogroup');
  const cards=people.map(r=>{
    const b=document.createElement('button');
    b.type='button';b.className='qfCard';b.dataset.id=r.id;b.setAttribute('role','radio');
    const face=document.createElement('span');face.className='qfFace';
    if(r.portrait){const i=new Image();i.src=r.portrait;i.alt='';face.append(i)}
    else face.innerHTML=portrait(r);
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
      b.children[2].textContent=people[i].role?.[zh?'zh':'en']||''});
  }
  set(current);words();
  return {set,step,words,get id(){return current}};
}
