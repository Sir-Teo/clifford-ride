// The west shoulder of 学院路 and the first stretch inside 十六街.
// Camera registration and the limits of the parking evidence are in
// docs/college-gates.md.
import {at} from './world.js';
import {diagonalCone} from './gate-five.js';

export function sixteenApproach(W){
  const [x,z,tx,tz]=at(W.roads[192],184.5);
  for(const u of [4.55,3.79])diagonalCone(W,x-tz*u,z+tx*u,'#192a47',.20);

  // Lower grey parasol behind the hedge, just north of the rose desk.
  const a=228.13,b=-403.44,y=W.ground(a,b);
  W.cyl('metal',a,y-.045,b,.027,2.23,'#626465',7);
  W.solid(a,b,.073,.073);
  W.cyl('white',a,y+1.71,b,1.14,.361,'#babcbc',8,.499);
  W.cyl('white',a,y+2.071,b,.499,.086,'#c9cbca',8,.046);
  const cloth=W.buf('white',a,b),uv=[[0,0],[1,0],[1,1],[0,1]];
  const edge=(i,h)=>[a+1.14*Math.sin(i*Math.PI/4),y+h,b+1.14*Math.cos(i*Math.PI/4)];
  for(let i=0;i<8;i++){
    const t=(i+.5)*Math.PI/4;
    cloth.quad(edge(i,1.5),edge(i+1,1.5),edge(i+1,1.712),edge(i,1.712),
      [Math.sin(t),0,Math.cos(t)],uv,W.lin(i%2?'#adb0b2':'#b4b7ba'));
  }
  // Append to the existing fleet so other instance variants stay fixed.
  return [
    {k:5,x:228.69,z:b,s:.08,c:[.024,.035,.046]},
    {k:4,x:213.45,z:-393.50,s:-Math.PI/2,parkModel:2,c:[.58,.58,.57],silverCover:'orange'},
    {k:4,x:206.6,z:-393.5,s:Math.PI/2,parkModel:0,c:[.91,.89,.84]}
  ];
}
