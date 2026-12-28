import {courtFace} from './shan-court-windows.js';
// 山泉居. Six tiers of corner windows stop below the central seventh
// level. The upper bay is either enclosed or a recessed roof terrace.
import {wallSeed} from './architecture.js';

const rows=new Set(['w1','w2','court','w3','w4','w5','w6','w7','w8','w9','e1','e2','e3','e4','e5','e6','e7','e8']);
export const hasShanFront=s=>rows.has(s.row);

const deck=17.76,pitch=2.96;
const render='#f3f0e9',coping='#d3cfc4',slab='#b3aea3',aluminium='#d7d9d4';
const shade='#858781',iron='#585f5a',pale='#e6e4db';
const pane=[[.0015,.0015],[.2485,.0015],[.2485,.2485],[.0015,.2485]];
const tints=[[.057,.147,.137],[.052,.132,.128],[.073,.158,.15],[.062,.147,.15]];

export function shanTerrace(local,s){
  const {block,windowBay}=local;
  const {width,depth,bow,cut,seed,glazed}=s;
  const a=width/2,b=depth/2;
  // Keep rooms and their roof coping inside the narrow throat of
  // the plan. This leaves both service wells open all the way up.
  const core=Math.min(a-cut-.24,bow+(a-bow)*.35);
  const face=b-1.16,h=glazed?pitch:2.71;
  block(0,deck,0,core*2,h-.14,face*2,render);
  block(0,deck+h-.14,0,core*2+.21,.14,face*2+.21,coping);
  block(0,deck+h,0,core*2-.22,.026,face*2-.22,slab);
  for(const sign of [-1,1]){
    windowBay(sign*core,deck+.28,0,face*.91,1.96,3,aluminium,2*sign);
    arcade(local,s,sign,face,core,h);
  }

  // Low louvred exhausts and a narrow horizontal duct on the flat deck.
  // Vary the service bank without scattering equipment onto the terraces.
  const bank=wallSeed(seed,37);
  const y=deck+h+.026,z=(bank%2?1:-1)*face*.42;
  block(0,y,z,5.2,.155,.38,shade,'metal');
  for(const side of [-1,1]){
    const x=side*2.24,high=side>0&&bank%3===0?.65:.44;
    block(x,y,z,1.28,high,1.06,pale);
    block(x,y+high,z,1.41,.077,1.17,coping);
    for(const sign of [-1,1]){
      block(x,y+.068,z+sign*.54,.98,high-.106,.03,iron,'metal');
      for(let i=0;i<3;i++)block(x,y+.11+i*(high-.14)/3,z+sign*.563,1,.032,.034,aluminium,'metal');
    }
  }
}

function arcade({block,quad,windowBay},s,sign,face,core,h){
  const {bow:w,entry,glazed,seed}=s;
  const a=s.width/2,b=s.depth/2,split=sign===entry||s.northDoor;
  const reach=sign>0?s.reachFront:s.reachBack;
  const arc=x=>b+reach-1.39*(x/w)**2;
  const end=arc(w),jamb=1.59;
  const p=(x,y,d)=>[sign*x,deck+y,sign*d];
  const box=(x,y,d,W,H,D,c,m='plain')=>block(...p(x,y,d),W,H,D,c,m);
  const wall=(x,X,d,D,y,Y,c,m='white',uv,id)=>
    quad(m,[p(x,y,d),p(X,y,D),p(X,Y,D),p(x,Y,d)],c,uv,id);
  const lid=(x,X,d,D,t,T,y,c,below=false)=>{
    const q=[p(x,y,d),p(X,y,D),p(X,y,T),p(x,y,t)];
    quad('white',below?q.reverse():q,c);
  };

  for(const side of [-1,1]){
    // Straight parapets abut the lower semicircular corner caps. The
    // higher central bars turn back into the pergola's end piers.
    const span=a-w,x=side*(a+w)/2;
    box(x,0,b-.09,span,.59,.18,render);
    box(x,.59,b-.09,span,.075,.24,coping);
    box(x,.665,b-.11,span-.1,.034,.052,shade,'metal');
    box(x,.969,b-.11,span-.1,.047,.052,shade,'metal');
    const n=Math.ceil(span/1.36);
    for(let i=0;i<=n;i++)box(side*(w+.09+(span-.18)*i/n),.66,b-.11,.037,.31,.04,shade,'metal');
    const width=core-w;
    if(width>1.19)windowBay(sign*side*(core+w)/2,deck+.51,sign*face,
      width-.43,1.68,2,aluminium,sign);

    if(glazed){
      box(side*(w-.082),0,(face+end)/2,.164,h-.14,end-face,render);
      wall(side*w,side*w,side>0?end:face,side>0?face:end,h-.14,h,coping);
      if(split){
        const back=arc(jamb)-.07;
        box(side*jamb,0,(face+back)/2,.211,h-.14,back-face,render);
      }
    }else{
      const r=end-b;
      box(side*(w-.09),0,b+r/2,.18,.965,r,render);
      box(side*(w-.09),.965,b+r/2,.214,.07,r,coping);
      box(side*(w-.11),1.035,end-.139,.22,h-1.115,.23,render);
      windowBay(sign*side*w*.52,deck+.08,sign*face,w-.66,2.21,4,aluminium,sign);
    }
  }
  if(glazed&&split)windowBay(0,deck+.26,sign*face,2.04,2.09,3,aluminium,sign);
  if(!glazed){
    const supports=split?[-jamb,jamb]:[0];
    for(const x of supports)box(x,1,arc(x)-.156,.197,h-1.08,.217,render);
  }

  // Align joints with the lower façade including the break over the
  // stairs. A continuous lintel spans that gap without glazing it over.
  const stops=[];
  function run(l,r,n){
    for(let i=0;i<n;i++)stops.push(l+i*(r-l)/n);
  }
  if(split){
    const lights=courtFace(s,sign)?3:4;
    run(-w,-jamb,lights);
    run(-jamb,jamb,3);
    run(jamb,w,lights);
  }else run(-w,w,12);
  stops.push(w);
  for(let i=0;i<stops.length-1;i++){
    const x=stops[i],X=stops[i+1],d=arc(x),D=arc(X),mid=(x+X)/2;
    const slot=split&&Math.abs(mid)<jamb;
    if(!glazed||slot){
      wall(x,X,d,D,0,.967,render);
      wall(X,x,D-.164,d-.164,0,.967,coping);
      wall(X,x,D-.18,d-.18,.964,1.035,coping);
      wall(x,X,d+.017,D+.017,.964,1.035,coping);
      lid(x,X,d+.017,D+.017,d-.18,D-.18,1.035,pale);
    }else{
      const id=wallSeed(seed,6,sign*5+Math.sign(mid));
      wall(x,X,d-.039,D-.039,.073,h-.142,tints[(id+i%2)%4],'dquPane',pane,id);
      wall(x,X,d,D,0,.161,'#75a59d','metal');
      wall(x,X,d-.006,D-.006,.154,.203,aluminium,'metal');
      if(i===0||i===stops.length-2)for(const y of [.74,1.34,1.94,2.54])
        wall(x,X,d-.004,D-.004,y,y+.047,aluminium,'metal');
      if(i&&(!split||Math.abs(x)>jamb+.01)){
        const delta=2.78*x*.035/(w*w);
        wall(x-.035,x+.035,d+.023+delta,d+.023-delta,0,h-.135,aluminium,'metal');
      }
    }
    if(glazed){
      wall(x,X,d+.016,D+.016,h-.153,h,coping);
      lid(x,X,d+.016,D+.016,face+.105,face+.105,h,slab);
      lid(x,X,d+.016,D+.016,face,face,h-.14,coping,true);
    }else{
      // Inner ring transfers the load of the slats to the piers.
      wall(x,X,d-.036,D-.036,h-.205,h-.043,pale);
      wall(X,x,D-.246,d-.246,h-.205,h-.043,pale);
      lid(x,X,d-.036,D-.036,d-.246,D-.246,h-.205,coping,true);
      lid(x,X,d-.036,D-.036,d-.246,D-.246,h-.043,pale);
    }
  }

  // The open crown floats beyond the glass on radial fins. On the
  // pergola version the same fins reach back across the entire terrace.
  const y=h+.025,overhang=glazed?.87:.38;
  const count=glazed?12:14;
  for(let i=0;i<=count;i++){
    const x=(w-.078)*(2*i/count-1),u=x*(glazed?.935:.86);
    const d=arc(x)+overhang-.066,t=glazed?arc(u)-.29:face+.016;
    const angle=Math.atan2(x-u,d-t);
    block(...p((x+u)/2,y-.154,(d+t)/2),.122,.134,Math.hypot(x-u,d-t),pale,'metal',angle);
    if(i===count)break;
    const l=w*(2*i/count-1),r=w*(2*(i+1)/count-1);
    const a=arc(l)+overhang,b=arc(r)+overhang;
    wall(l,r,a,b,y-.218,y,glazed?iron:shade,'metal');
    lid(l,r,a,b,a-.134,b-.134,y,pale);
    lid(l,r,a,b,a-.134,b-.134,y-.218,coping,true);
    wall(r,l,b-.134,a-.134,y-.218,y,pale);
  }
}
