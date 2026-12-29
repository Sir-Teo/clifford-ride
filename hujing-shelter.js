// West end of 湖景二十六街. See docs/hujing-shop.md for the May 2017 views.
import {noEntry} from './garden-traffic.js';

const pole=[-69.6,114.63];
export function hujingPlate(r){
  if(r.i===652&&r.n==='湖景二十六街'&&r.w===5.5&&r.p[0]?.join()==='-97.6,110')return pole;
}
export const fifteenPole=[108.86,440.57];
export const fifteenStreet=r=>r.i===669&&r.n==='湖景十五街'&&r.w===5.5&&r.p.at(-1)?.join()==='116.3,445.4';
export function hujingEnamel(g,w,h,number){
  g.scale(w/240,h/160);
  g.fillStyle='#196070';
  g.fillRect(7,7,99,146);
  g.fillRect(110,7,123,146);
  g.fillStyle='#eef2e9';
  g.font='bold 35px serif';g.fillText('湖景',56,62,88);
  g.font='bold 82px Georgia,serif';g.fillText(number,171,62,108);
  g.font='bold 17px Georgia,serif';g.fillText('LAKE VIEW',56,123,89);
  g.font='bold 21px Georgia,serif';g.fillText('STREET',155,122,77);
  g.font='bold 21px serif';g.fillText('街',210,122);
}

function entrance(W){
  const {box,sign,solid,ground}=W;
  const [x,z]=pole,y=ground(x,z),iron='#303e40';
  // Two separate posts. The disc faces the roundabout while the
  // small number plate hangs on the side facing across the lane.
  for(const [u,v] of [pole,[x-.34,z+.43]]){
    box('metal',u,y-.1,v,.065,u===x?3.12:2.62,.065,iron);
    solid(u,v,.07,.07);
  }
  box('metal',x+.41,y+2.86,z,.88,.042,.05,iron);
  box('metal',x+.451,y+2.29,z,.765,.58,.043,'#788681');
  sign('',x+.451,y+2.58,z-.025,Math.PI,.765,.58,
    {bg:'#eef2e9',draw:(g,w,h)=>hujingEnamel(g,w,h,'26'),streetPlate:true,pixelsPerMetre:245,day:.04,glow:.12});
  noEntry(W,x-.4,y+2.17,z+.43,-Math.PI/2);
}

// Short rubber strip, not a kerb or a wall. Keep both sides inside
// the lane and align the blocks to its actual eastward slope.
export function hujingStrip({ground,roadY,buf,lin},r,at){
  const [[x,z],[X,Z]]=r.p,d=Math.hypot(X-x,Z-z),c=(X-x)/d,s=(Z-z)/d;
  const along=(at-x)/c,b=buf('plain',at,z+s*along),y=roadY(r.c);
  const point=(a,v,h)=>{
    const u=x+c*(along+a)-s*v,w=z+s*(along+a)+c*v;
    return [u,ground(u,w)+y+h,w];
  };
  const step=(r.w-.26)/20;
  for(let i=0;i<20;i++){
    const v=(i-10)*step,tone=lin(i%2?'#edb545':'#323336');
    for(const side of [-1,1]){
      const p=[point(0,v,.03),point(0,v+step,.03),
        point(side*.185,v+step,-.005),point(side*.185,v,-.005)];
      if(side<0)p.reverse();
      b.quad(...p,[side*.186,.982,side*.004],uv,tone);
    }
  }
}
const uv=[[0,0],[0,1],[1,1],[1,0]];
export function hujingShelter(W){
  const {roads,box,solid,ground,buf,lin}=W;
  if(!roads[652]||!hujingPlate(roads[652]))return;
  entrance(W);
  hujingStrip(W,roads[652],-77);
  const x=-79,z=127,y=ground(x,z)+.14;
  const frame='#d5d8ce',iron='#829291';
  // Open right through the middle, on the path from the parked
  // cars to the shop doors. The poster case stands at the north end.
  for(const v of [z-1.53,z+1.53])for(const u of [x-.4,x+.4]){
    box('metal',u,y-.1,v,.065,2.69,.065,frame);
    solid(u,v,.07,.07);
  }
  for(const v of [z-2.59,z-1.42])
    box('metal',x-.72,y-.1,v,.06,1.61,.06,iron);
  box('metal',x-.72,y+.62,z-2,.095,.94,1.31,iron);
  solid(x-.72,z-2,.1,1.31);
  const paper=buf('plain',x,z);
  for(const [v,tone] of [[-2.28,'#70a3ae'],[-1.71,'#d7ddce']]){
    box('plain',x-.775,y+.696,z+v,.021,.79,.548,tone);
    box('plain',x-.79,y+1.37,z+v,.014,.088,.548,'#416474');
    // The panels are visible, their text cannot be resolved.
    for(let i=0;i<3;i++){
      const p=(d,h)=>[x-.789,y+1.24-i*.134+h,z+v+d];
      const w=i===2?.124:.21;
      paper.quad(p(-.21,0),p(w,0),p(w,.041),p(-.21,.041),[-1,0,0],uv,lin('#63818c'));
    }
  }

  // Green barrel roof, white arched ends and two long eave rails.
  const roof=buf('metal',x,z),top=lin('#68988f'),base=lin('#588079'),rim=lin(frame);
  const arc=i=>[x+.97*i/3,y+2.65-.35*(i/3)**2];
  const p=(i,v,h=0)=>{const [u,t]=arc(i);return [u,t+h,z+v]};
  for(const s of [-1,1])box('metal',x+s*.97,y+2.216,z,.063,.094,3.47,frame);
  for(let i=-3;i<3;i++){
    const q=[p(i,-1.72),p(i,1.72),p(i+1,1.72),p(i+1,-1.72)];
    const a=Math.atan((arc(i)[1]-arc(i+1)[1])/(.97/3));
    const n=[Math.sin(a),Math.cos(a),0];
    roof.quad(...q,n,uv,top);
    roof.quad(...q.reverse(),n.map(v=>-v),uv,base);
    for(const s of [-1,1]){
      const v=s*1.72;
      const edge=[p(i,v),p(i,v,-.1),p(i+1,v,-.1),p(i+1,v)];
      if(s<0)edge.reverse();
      roof.quad(...edge,[0,0,s],uv,rim);
    }
  }
}
