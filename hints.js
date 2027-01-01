// First-time hints: one line at a time, at the moment it applies, and never
// again once it has been followed or read. No timers run when all are done.
const words={
  walk:{keys:['W A S D to walk, drag to look','W A S D 行走，拖动环顾'],touch:['Left thumb walks, right thumb looks','左手拇指行走，右手拇指环顾']},
  run:{keys:['Hold Shift to run, Space to jump','按住 Shift 奔跑，空格跳跃'],touch:['Tap the double arrow to run','点双箭头奔跑']},
  door:{keys:['Walk up to a door to go in','走到门前就能进去'],touch:['Walk up to a door to go in','走到门前就能进去']},
  drive:{keys:['W to go, S to stop, A and D to steer','W 前进，S 刹车，A / D 转向'],touch:['Left thumb steers, pedals on the right','左手拇指转向，右边是踏板']},
  map:{keys:['Press M to go anywhere','按 M 打开地图，想去哪都行'],touch:['Tap the small map to go anywhere','点小地图，想去哪都行']}
};
// When each one applies, and what counts as having learnt it.
const rules=[
  ['walk',s=>!s.car,s=>s.walked>5],
  ['drive',s=>s.car,s=>s.driven>12],
  ['door',s=>!s.car&&s.door,s=>s.inside],
  ['run',s=>!s.car&&s.walked>14,s=>s.ran],
  ['map',s=>s.walked>45||s.driven>150,s=>s.mapped]
];
export const readFor=9,pause=2.5;
export function hintBook(store){
  let seen=new Set();
  try{const v=JSON.parse(store.getItem('qf-hints'));if(Array.isArray(v))seen=new Set(v)}catch{}
  let id=null,age=0,rest=1;
  const learn=k=>{seen.add(k);try{store.setItem('qf-hints',JSON.stringify([...seen]))}catch{}};
  return {
    get done(){return rules.every(r=>seen.has(r[0]))},
    // `quiet` is on while the action prompt has the floor. Returns the hint or null.
    update(dt,s,quiet=false){
      for(const [k,,done] of rules)if(!seen.has(k)&&done(s)){learn(k);if(k===id){id=null;rest=pause}}
      const rule=rules.find(r=>r[0]===id);
      if(rule&&!rule[1](s))id=null;
      if(id&&!quiet&&(age+=dt)>readFor){learn(id);id=null;rest=pause}
      if(!id&&(rest-=dt)<=0){id=rules.find(([k,on])=>!seen.has(k)&&on(s))?.[0]||null;age=0}
      return quiet?null:id;
    }
  };
}
export const hintText=(id,touch,zh)=>id?words[id][touch?'touch':'keys'][zh?1:0]:'';
