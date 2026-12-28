// The pool and the school face each other across a broad paved stop.
// Distances from the south of the loop, in metres. See spring-approach.md.
import {basis,shelter} from './club-street.js';
import {paveRows} from './parking-surface.js';
import {pitch} from './yiyun-parking.js';
import {springPoint as pos,rows} from './spring-lane.js';

const black='#24272a',yellow='#edb21e',steel='#bbc0bb',cream='#ebeade';
export const dividers=[
  [1056.7,1063.1,1069.5,1075.9,1081.7],
  [1087.3,1093.7,1100.1],
  [1104.9,1110.9,1116.9,1122.9]
];
function posts(W){
  for(const group of dividers){
    let last;
    for(const d of group){
      const {floor,block,solid,at}=basis(W,d,0,pos),y=floor(0,0)-.023;
      block(0,0,y-.056,.525,.172,.525,black);
      for(let i=0;i<3;i++)block(0,0,y+.113+i*.134,.39,.136,.39,i===1?black:yellow);
      solid(0,0,.52,.52);
      const tip=W.V(...at(0,0,y+.395));
      if(last){
        const point=i=>last.clone().lerp(tip,i/6).add(W.V(0,-.081*Math.sin(Math.PI*i/6),0));
        for(let i=0;i<6;i++)W.beam('metal',point(i),point(i+1),.028,.028,i%2?black:yellow);
      }
      last=tip;
    }
  }
}

function stop(W,{point,strip}){
  const a=1087.18,b=1099.56,l=3.875,r=6.398;
  const gold=W.lin('#e2ad37'),B=W.buf('plain',...pos(a,l));
  for(const t of [l,r])strip(a,b,t-.049,t+.049,.184,'plain',gold);
  for(const d of [a,b])strip(d-.049,d+.049,l,r,.184,'plain',gold);
  // Five diamonds, divided into short pieces so the diagonal stays on
  // the camber all the way to the foot rail.
  for(let i=0;i<5;i++)for(const s of [-1,1]){
    const p=(j,k)=>point(a+(b-a)*(i+j/6)/5+k*.065,(r+l)/2+(r-l)*s*(j/6-.5),.185);
    for(let j=0;j<6;j++){
      const q=[p(j,-1),p(j+1,-1),p(j+1,1),p(j,1)];
      if(s<0)q.reverse();
      B.quad(...q,[0,1,0],[[0,0],[0,1],[1,1],[1,0]],gold);
    }
  }
  for(let i=0;i<=9;i++){
    const d=a-1.5+i*1.536;
    const {floor,block,solid,at}=basis(W,d,6.55,pos),y=floor(0,0);
    block(0,0,y-.08,.07,1.065,.07,steel);
    block(0,0,y,.139,.094,.139,black);
    if(i===9)continue;
    for(const h of [.249,.469,.686,.924]){
      const next=W.V(...at(1.536,0,floor(1.536,0)+h));
      W.beam('metal',W.V(...at(0,0,y+h)),next,.039,.039,steel);
    }
    solid(.768,0,1.536,.089);
  }
  shelter(W,1097.19,pos);
}

function board(W){
  const {block,floor,solid}=basis(W,1108.72,8.49,pos);
  const y=floor(0,0);
  for(const u of [-1.37,1.37])block(u,0,y-.19,.112,2.6,.113,'#365647');
  block(0,0,y+.68,2.82,1.413,.113,'#436250');
  block(0,-.064,y+.793,2.63,1.212,.043,'#d1d1c4');
  for(let i=0;i<4;i++){
    const u=(i-1.5)*.629;
    block(u,-.088,y+.866,.584,1.058,.016,cream);
    block(u,-.1,y+1.747,.48,.09,.016,i===1?'#996354':'#6d8883');
    for(let j=0;j<5;j++)block(u,-.1,y+1+j*.118,.416,.026,.016,'#a9a8a2');
  }
  block(0,0,y+2.156,3.237,.155,.949,'#34554a');
  for(const t of [-1,1])block(0,t*.21,y+2.29,3.13,.095,.532,'#598373','metal',.29*t);
  solid(0,0,2.875,.185);
  for(const [u,tint] of [[2.38,'#353f3e'],[3.15,'#235b9c']]){
    const Y=floor(u,0);
    block(u,0,Y-.061,.59,1.056,.635,tint);
    block(u,0,Y+.961,.634,.094,.694,tint);
    block(u,-.32,Y+.54,.214,.123,.019,cream);
    solid(u,0,.626,.651);
  }
}
function caution(g,w,h){
  g.save();g.scale(w/100,h/100);
  for(const [k,v] of [[2,'#e1dbc8'],[5,black],[14,yellow]]){
    g.fillStyle=v;
    g.beginPath();g.moveTo(50,k*1.64);g.lineTo(100-k,93-k*.62);g.lineTo(k,93-k*.62);g.fill();
  }
  g.fillStyle=black;
  g.beginPath();g.arc(54,43,5,0,2*Math.PI);g.fill();
  g.strokeStyle=black;g.lineWidth=5;g.lineJoin='round';
  g.beginPath();g.moveTo(37,58);g.lineTo(50,49);g.lineTo(61,59);
  g.moveTo(50,48);g.lineTo(46,61);g.lineTo(36,73);g.moveTo(46,60);g.lineTo(60,73);g.stroke();
  for(let i=0;i<7;i++)g.fillRect(24+8*i,76,5,4);
  g.restore();
}
function warning(W){
  const {a,block,at,floor,solid}=basis(W,1058.33,7.61,pos),y=floor(0,0);
  block(0,0,y-.13,.082,3.346,.083,steel);
  block(0,0,y,.231,.217,.231,'#717675');
  W.sign('',...at(-.055,0,y+2.791),a-Math.PI/2,1.08,1.08,
    {draw:caution,streetPlate:true,pixelsPerMetre:145,glow:.105});
  solid(0,0,.17,.17);
}

export function springStreet(W){
  const kit=paveRows(W,pos,rows,pitch);
  for(const [a,b,s,w] of [[1056,1124,1,9.41],[1057,1123,-1,6.52]]){
    const fill=(a,b,l,r,h,m,c)=>kit.strip(a,b,s>0?l:-r,s>0?r:-l,h,m,c);
    for(const [p,q] of [[a,1100.18],[1104.82,b]]){
      fill(p,q,3.76,6.02,.171,'lane',[.376,.364,.351]);
      kit.edge(p,3.76*s,p,6.02*s);
      kit.edge(q,3.76*s,q,6.02*s);
    }
    fill(a,b,6.02,w,.171,'pave',[.374,.287,.257]);
    kit.edge(a,w*s,b,w*s);
    if(s>0){
      fill(a,b,6.416,6.556,.19,'plain',[.283,.243,.211]);
      for(const [p,q] of [[a,1080],[1113.4,b]]){
        for(let i=0;i<q-p;i++){
          const {floor,block}=basis(W,p+i+.5,9.685,pos),y=floor(0,0);
          block(0,0,y-.31,1.06,.86,.75,i%3?'#48642e':'#486232','plain');
        }
      }
    }
  }
  posts(W);
  stop(W,kit);
  board(W);
  warning(W);
  return [];
}
