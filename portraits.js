// Cut-paper busts for the resident cards, drawn from a few words about the
// person. They stand in for a photograph and never depict anyone real.
// A resident may carry `portrait` (an image URL) to use instead.
// The first six of residents.js, for a build without that file.
export const placeholder=[
  {id:'student',zh:'书包同学',en:'Satchel',role:{zh:'周末回家的大学生',en:'College student home for the weekend'}},
  {id:'mum',zh:'接娃妈妈',en:'School-run Mum',role:{zh:'下午四点半在校门口等',en:'At the school gate by half past four'}},
  {id:'kid',zh:'放学仔',en:'Home-time Kid',role:{zh:'五年级，书包留在家里',en:'Year five, school bag left at home'}},
  {id:'teacher',zh:'英语老师',en:'English Teacher',role:{zh:'带早读，走路上班',en:'Takes morning reading, walks to work'}},
  {id:'courier',zh:'快递小哥',en:'Courier',role:{zh:'一天跑二十栋楼',en:'Twenty buildings a day'}},
  {id:'jogger',zh:'湖边跑友',en:'Lake Jogger',role:{zh:'每天绕湖两圈',en:'Twice round the lake every day'}}
];
// Hair and clothes follow the figure each resident is played with.
const looks={
  student:{hair:'curly',top:'#b3262b',trim:'#8e1c21',strap:true},mum:{hair:'tail',top:'#c3c9c0',trim:'#a9c6e6'},
  kid:{hair:'short',top:'#1f5fb8',trim:'#174a91',mark:'#7fd6e8'},teacher:{hair:'bob',top:'#e0a3a0',trim:'#c9dcf0'},
  guard:{hair:'short',top:'#8fb0d2',trim:'#c4d8ea'},courier:{hair:'short',top:'#d9822f',trim:'#a85c1b'},
  jogger:{hair:'tail',top:'#9aa0a3',trim:'#7d8386'},dance:{hair:'bob',top:'#7f2f9c',trim:'#672480'},
  teashop:{hair:'fringe',top:'#2b2f31',trim:'#4fae6a'},dad:{hair:'short',top:'#cfc9c0',trim:'#6d6258'},
  shop:{hair:'thin',top:'#35322e',trim:'#4d4841'},office:{hair:'short',top:'#eef1f4',trim:'#cfd8e0'},
  retiree:{hair:'grey',top:'#b3a083',trim:'#8d7b61'}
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
