import {lane,path,gate,nursery,terrace,annex,pumps,skew,northEnd,southEnd,fenceX,kerbX} from './academy-back-plan.js';

// Built once, in metres, for the minimap and the street map.
let yard,court,walk,belt,sheds,leaves,marks;
function prepare(){
  yard=new Path2D();court=new Path2D();walk=new Path2D();belt=new Path2D();sheds=new Path2D();leaves=new Path2D();marks=new Path2D();
  const rows=[];
  for(let z=northEnd;z<-73;z+=3)rows.push(z);
  rows.push(-73);
  rows.forEach((z,i)=>yard[i?'lineTo':'moveTo'](lane(z)[0],z));
  rows.reverse().forEach(z=>yard.lineTo(lane(z)[1],z));
  yard.closePath();
  court.rect(388.3,-73,12.1,16.2);
  walk.rect(path.w,path.n,path.e-path.w,path.s-path.n);
  for(const g of [gate,nursery]){const [n,s]=g===gate?[gate.n,-147.3]:[g.n,g.s];yard.rect(398,n,kerbX+skew(n)-398,s-n)}
  for(const [a,b] of [[northEnd,gate.n],[gate.booth[1],nursery.n],[nursery.s,terrace.n],[terrace.s,southEnd]]){
    const x=fenceX+skew((a+b)/2);
    belt.rect(x-2.4,a,kerbX-fenceX+2.2,b-a);leaves.moveTo(x,a);leaves.lineTo(x,b);
  }
  const e=gate.x+skew(-150);
  sheds.rect(e-2.9,gate.booth[0],2.9,gate.booth[1]-gate.booth[0]);
  for(const b of [annex,pumps])sheds.rect(b.w,b.n,b.e-b.w,b.s-b.n);
  marks.moveTo(e,gate.pier);marks.lineTo(e,gate.n);
  marks.moveTo(nursery.x-.2,nursery.n);marks.lineTo(nursery.x-.2,nursery.s);
}
export function drawBack(g,s){
  if(!yard)prepare();
  g.save();
  g.fillStyle='#91ad83';g.fill(belt);
  g.fillStyle='#cbc8bf';g.fill(yard);
  g.fillStyle='#9fb2cd';g.fill(court);
  g.fillStyle='#dccdb0';g.fill(walk);
  g.fillStyle='#86aaa4';g.fill(sheds);
  if(s>=1.5){
    g.lineWidth=.3;g.strokeStyle='#5d6b61';g.stroke(leaves);
    g.lineWidth=.55;g.strokeStyle='#a5602f';g.stroke(marks);
  }
  g.restore();
}
