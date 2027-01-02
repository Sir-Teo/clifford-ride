// What each person is doing, and the two rows of the motion picture that
// show it. The life schedule sets `o.act`; without one, people fill the time
// themselves. Plain numbers only, nothing allocated per frame.
import {walkFrame} from './walk.js';

// still: clips while standing. move: what the walk turns into. prop: carried.
// face: mouth movement while talking. sit: on a seat 0.47 m high.
export const activities={
  stand:{still:['stand','shift','stand','look']},
  talk:{still:['talk','talk2'],voice:1},
  listen:{still:['listen','nod','listen','stand']},
  phone:{still:['phone'],move:'walktext',prop:'phone'},
  call:{still:['call'],move:'walkcall',prop:'phone',voice:.7},
  sit:{still:['sit','sitlook','sit'],sit:1},
  sitphone:{still:['sittext'],sit:1,prop:'phone'},
  sittalk:{still:['sittalk'],sit:1,voice:1},
  carry:{still:['bag'],move:'walkbag',prop:'bag'},
  trolley:{still:['bag','stand'],move:'walkbag',prop:'trolley'},
  umbrella:{still:['umbrella'],move:'walkumbrella',prop:'umbrella'},
  pram:{still:['pram'],move:'walkpram',prop:'pram'},
  dog:{still:['dog'],move:'walkdog',prop:'dog'},
  read:{still:['read'],prop:'paper'},
  drink:{still:['drink','stand']},
  photo:{still:['photo','stand'],prop:'phone'},
  stretch:{still:['stretch','swing','swing','shake']},
  swing:{still:['swing']},
  exercise:{still:['taichi']},
  taichi:{still:['taichi']},
  dance:{still:['dance'],together:1},
  clap:{still:['clap','stand']}
};
// These walk cycles are measured. The carried versions keep their legs.
const walks=['walk','stroll','slow','brisk'];
const gaits=new WeakMap();
// The step tables of a figure, in the form walkFrame reads.
export function gaitOf(w,name){
  let set=gaits.get(w.gaits);
  if(!set)gaits.set(w.gaits,set={});
  return set[name]??=(({travel,height})=>{
    const distance=[0];for(const mm of travel)distance.push(distance.at(-1)+mm);
    return {distance,height,stride:distance.at(-1)/1000};
  })(w.gaits[name]);
}
const hash=i=>{const x=Math.sin((i+1)*127.1)*43758.5453;return x-Math.floor(x)};
const pick=(list,i)=>list[Math.floor(hash(i)*list.length)%list.length];

// Ordinary clothes seen on a warm southern street. Invented, in linear RGB.
const tops=['#e7e6e1','#d9dde0','#8ba3b8','#5d7489','#39465c','#a8b5a2','#6e7f6c','#c9b79d','#b98f84','#7d4450','#474a4f','#26292e','#c7a7ab','#d8cf9f','#9a8fae'];
const older=['#8a5a66','#6f4a5e','#7c8794','#a7aaa1','#5f6b5b','#8f8471','#c5c1b6','#4f5f75','#9c6a5c','#6d7d86'];
const lower=['#2c313b','#3a3d42','#474f5c','#5b5347','#6e6552','#23252a','#4a5568','#7b7464'];
const linear=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2);
const lin=new Map();
const shade=h=>{let c=lin.get(h);if(!c)lin.set(h,c=linear(h));return c};
// How one person looks: seed, tone of skin, top and trousers with how much
// of the dye shows, and the colour of what they carry.
export function wardrobe(o,w){
  const i=o.i??0,old=w.age>58;
  const keep=w.dye?0:1;
  return o.wear={who:w,seed:hash(i+3.3),tone:.88+hash(i+9.1)*.2,
    top:[...shade(pick(old?older:tops,i+.7)),keep?0:hash(i+2.2)<.18?0:.92],
    low:[...shade(pick(lower,i+5.1)),keep?0:hash(i+4.4)<.3?0:.9],
    carry:shade(pick(['#b8322f','#e9e6df','#2d4f7c','#4f6b4a','#d9a441','#7a4f7d','#35383d','#c9d4dc'],i+6.6))};
}

// What people do when nobody has told them. Shares follow live/SHARES.json:
// a telephone in the hand 20 %, shopping 30 % in the morning, a pushchair or
// toddler 6 %, umbrellas 75 % in rain and 15 % of women in strong sun.
// Dogs on a lead, 4 %, are our own guess.
export const habits={phone:.2,carry:.3,pram:.06,dog:.04,rain:.75,sun:.15};
export function habit(o,w,sky,moving){
  const r=hash((o.i??0)*1.7+11),adult=!w.pupil;
  if(o.rider)return null;
  if(adult&&!o.roof&&sky.rain>.3&&r<habits.rain)return 'umbrella';
  if(adult&&!o.roof&&w.f&&sky.sun>.75&&hash((o.i??0)+71)<habits.sun)return 'umbrella';
  if(moving){
    if(!adult)return null;
    if(r<habits.pram&&w.age>24)return 'pram';
    if(r<habits.pram+habits.carry*(sky.morning?1:.5))return w.age>48&&hash((o.i??0)+4.4)<.45?'trolley':'carry';
    if(r<habits.pram+habits.carry*(sky.morning?1:.5)+habits.dog)return 'dog';
    if(r>1-habits.phone*.55)return 'phone';
    return r>.84&&r<.87?'call':null;
  }
  return null;
}

// How somebody carries themselves when their hands are free: their walk and
// their way of waiting. Shares are our own guess. 背着手 is mostly for the old.
const ways=[['behind','behindstand'],['pockets','pocketstand']];
function bearing(o,w){
  if(o.bearing!==undefined&&o.borne===w)return o.bearing;
  const r=hash((o.i??0)*1.3+47.7);o.borne=w;
  return o.bearing=w.age>76?['old',r<.5?'behindstand':null]:w.age>44&&r<(w.f?.14:.4)?ways[0]
    :w.build>.7?['heavy',null]:w.age>12&&w.age<40&&r<(w.f?.1:.3)?ways[1]:null;
}

const FADE=.42,frame=[0,0,0,0];
// Rows and blend for `o` at time t. am is how fast they walk, 0 to 1.
// Fills frame: row a, row b, blend, height of the sole in metres.
export function actFrame(o,w,t,am,sky){
  const C=w.clips,i=o.i??0;
  if(o.rider){frame[0]=frame[1]=C.ride[0];frame[2]=frame[3]=0;o.prop=null;o.voice=0;return frame}
  const moving=o.chat||o.act&&activities[o.act]?.sit?false:o.stepping?am>.1:am>.2;
  o.stepping=moving;
  if(sky.beat!==o.beat||o.moved!==moving){o.beat=sky.beat;o.moved=moving;o.usual=habit(o,w,sky,moving)}
  const A=activities[o.act]??(o.usual?activities[o.usual]:null),own=bearing(o,w);
  let name,sole=0,voice=0;
  if(moving){
    const base=own?.[0]&&!A?.move&&!o.turning?own[0]:w.age>62||o.turning?'slow':o.pace??(o.pace=(o.path?.speed??o.sp)>1.36?'brisk':w.pupil||hash(i+1.9)<.55?'walk':'stroll');
    const held=A?.move?(base==='slow'?'slow'+A.move:A.move):null;
    name=held&&C[held]?held:A?.move?A.move:base;
    o.gait=gaitOf(w,held?(C[held]&&base==='slow'?'slow':'walk'):base);
    const step=walkFrame(o.gait,o.gone,C[name][0]);
    frame[0]=step[0];frame[1]=step[1];frame[2]=step[2];sole=frame[3]=step[3];if(A?.voice)voice=A.voice;
  }else{
    let list=A?.still;
    const slot=Math.floor(t/13.4+(o.chat?0:hash(i)*7));
    if(!A&&o.chat){
      // Two people take turns. Each pair is i and i+1.
      const turn=(slot+(i%7?1:0))%2;
      list=turn?activities.listen.still:activities.talk.still;
      if(!turn)voice=1;
    }else if(!A){const r=hash(i*3.1+slot*.37);list=own?.[1]&&r>.35?[own[1]]:r<.3&&w.age<70?activities.phone.still:activities.stand.still}
    else voice=A.voice??0;
    name=list[Math.floor(hash(i*2.3+slot)*list.length)];
    const [s,n,sec]=C[name],apart=A?.together?0:hash(i+.4);
    const u=((t/(sec*(A?.together?1:.94+apart*.12))+apart)%1)*n,f=Math.floor(u);
    frame[0]=s+f;frame[1]=s+f+1;frame[2]=u-f;frame[3]=sole=w.sole??0;
  }
  o.prop=A?.prop??(name==='phone'?'phone':null);
  if(A?.prop&&moving&&!A.move)o.prop=null;
  o.voice=voice;
  // Blend from the row they were in when the activity changed.
  if(o.clip!==name){
    if(o.clip&&t-(o.drawn??-9)<.5){o.from=o.row;o.since=t}
    o.clip=name;
  }
  const row=frame[2]<.5?frame[0]:frame[1];
  if(o.since!=null){
    const k=(t-o.since)/FADE;
    if(k<1&&k>=0){frame[0]=o.from;frame[1]=row;frame[2]=Math.max(.002,k*k*(3-2*k));frame[3]=sole;
      // Halfway through, one object gives way to the next.
      if(k>.5){o.row=row;o.had=o.prop}else o.prop=o.had??null;
    }else{o.since=null;o.row=row;o.had=o.prop}
  }else{o.row=row;o.had=o.prop}
  o.drawn=t;
  return frame;
}

// How this person in particular walks: one arm livelier than the other, a
// sway from foot to foot, a lean into speed and bends, and the head turned
// to where the path goes before the body follows.
const way=[0,0,0,0,0];
export function manner(o,w,t){
  way.fill(0);
  if(o.rider)return way;
  const i=o.i??0,dt=t-(o.minded??t),old=w.age>62?1:0;o.minded=t;
  let turn=(o.h??0)-(o.was??o.h??0);turn-=2*Math.PI*Math.round(turn/(2*Math.PI));o.was=o.h;
  if(dt>0&&dt<.3)o.bend=(o.bend??0)+(Math.max(-1,Math.min(1,turn/dt*.5))-(o.bend??0))*Math.min(1,dt*4);
  const bend=o.bend??0;
  if(o.stepping){
    const held=!!o.prop,step=Math.sin(2*Math.PI*((o.gone??0)%1));
    if(held){way[4]=bend*.5;return way}
    way[0]=hash(i+21.3)*.62;way[1]=hash(i+34.9)*.62;
    way[2]=(hash(i+8.8)-.35)*.03+old*.022;way[3]=step*(.005+.011*hash(i+5.5)+old*.006)-bend*.022;way[4]=bend*.5;
  }else if(!o.prop){
    // Weight goes from one leg to the other, never on a beat.
    const a=t*(.19+.13*hash(i+2.6))+i;way[3]=.013*Math.sin(a+.8*Math.sin(a*.37));way[2]=.006*Math.sin(a*.61+1);
  }
  return way;
}

// Standing still is not being nailed down. Every quarter of a minute or so
// somebody turns a little, on their feet, with two or three short steps.
export function shuffle(o,w,home,t){
  const i=o.i??0,wait=13+hash(i+3.9)*17,slot=Math.floor(t/wait+hash(i+12.7)*9),aim=home+(hash(slot*3.7+i)-.5)*1.1;
  const dt=Math.min(.1,Math.max(0,t-(o.shuffled??t)));o.shuffled=t;
  o.face??=aim;
  let left=aim-o.face;left-=2*Math.PI*Math.round(left/(2*Math.PI));
  if(Math.abs(left)>(o.turning?.02:.16)){
    const go=Math.sign(left)*Math.min(Math.abs(left),dt*.85);
    o.face+=go;o.turning=true;
    o.shuffles=(o.shuffles??0)+Math.abs(go)*.34/(w.step*(o.S??1));
  }else o.turning=false;
  return o.face;
}

// The player standing close is somebody to look at, now and then.
export function regard(o,dx,dz,t,talking){
  const d2=dx*dx+dz*dz,i=o.i??0;
  let aim=0,tilt=0;
  if(d2<20&&d2>.1&&!o.look){
    let a=Math.atan2(dx,dz)-o.h;a-=2*Math.PI*Math.round(a/(2*Math.PI));
    const wait=talking?15:8,f=(t+hash(i+.6)*wait)%wait;
    if(Math.abs(a)<1.25&&f<(d2<5?4.5:2.6)){aim=Math.max(-1,Math.min(1,a));tilt=-.03}
  }
  const k=Math.min(1,Math.max(0,t-(o.gazed??t))*5);o.gazed=t;
  o.gaze=(o.gaze??0)+(aim-(o.gaze??0))*k;
  o.tilt=(o.tilt??0)+(tilt-(o.tilt??0))*k;
  return o.gaze;
}
