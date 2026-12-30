import {ovalLift} from './kangyi-oval-walk.js';
import {approachLift,approachVerge} from './kangyi-approach.js';
// 青怡路 at 617/618. Fit the paired arcs to the existing fountain
// centre. Keep the entire circulation lane inside the parked cars.
const X=-247.4,Z=483.8,step=.117,end=7.5*step,inner=17.04,outer=28.3;
const point=(side,r,a)=>[X+r*Math.sin(a),Z+side*r*Math.cos(a)];
const level=r=>r<=18?.177:r<21?.177-(r-18)*.024:.105;

// Only the ten isolated, angled rectangles in the source export.
export function kangyiArcBay(x,z){
  const u=x-X,v=z-Z;
  return Math.abs(u)<12&&Math.abs(v)>13&&Math.abs(v)<19&&Math.abs(Math.hypot(u,v)-17.75)<.25;
}

export function kangyiArcLift(x,z){
  const u=x-X,v=z-Z;
  if(x< -340)return ovalLift(x,z);
  if(x< -269.3)return approachLift(x,z);
  if(Math.abs(u)<12&&Math.abs(v)<12&&u*u+v*v<=11.86**2&&u*u+v*v>=8.4**2)return .061;
  if(Math.abs(u)>22||Math.abs(v)>29||Math.abs(u)>Math.abs(v)*Math.tan(end)+.001)return 0;
  const r=Math.hypot(u,v);
  return r>=inner-.04&&r<=outer+.001?level(r):0;
}

export function kangyiArc({ground,buf,lin},compact){
  const apron=lin('#b9b2a2'),stone=lin('#cdbb9f'),chalk=lin('#e1ded1');
  const cells=['#89945f','#788459','#859061','#8e9569'].map(c=>lin(c));
  // Choose the split that tracks the ground and radial grade at the
  // shared edge. The paint ribbons keep their original winding.
  const miss=([x,y,z],[u,h,v],lift)=>{
    const a=(x+u)/2,b=(z+v)/2;
    return Math.abs((y+h)/2-ground(a,b)-(lift??level(Math.hypot(a-X,b-Z))));
  };
  // The pale apron between the pool and the circulation lane follows
  // the grade of the island. Hide its inner edge under the basin wall.
  const apronBuf=buf('pave',X,Z);
  const block=[lin('#d6cdbc'),lin('#cbc3b5')];
  const rim=(r,i)=>{
    const [x,z]=point(1,r,(i+.5)*Math.PI/16);
    return [x,ground(x,z)+.061,z];
  };
  for(let i=0;i<32;i++){
    const q=[rim(8.48,i),rim(11.85,i),rim(11.85,i+1),rim(8.48,i+1)];
    if(miss(q[1],q[3],.061)<miss(q[0],q[2],.061))q.push(q.shift());
    apronBuf.quad(...q,[0,1,0],q.map(([x,,z])=>[(x+z)*.48,(z-x)*.48]),block[i%2]);
  }
  for(const side of [-1,1]){
    const pavement=buf('pave',X,Z+side*23),drive=buf('kerb',X,Z+side*20);
    const paint=buf('paint',X,Z+side*23);
    const p=(r,a,h)=>{
      const [x,z]=point(side,r,a);
      return [x,ground(x,z)+level(r)+h,z];
    };
    // Follow the crossfall of the sloping street. The lighter concrete
    // spokes and both concentric seams share the paving's angle stations.
    function arc(B,a,b,r,t,c,h=0){
      const q=[p(r,a,h),p(t,a,h),p(t,b,h),p(r,b,h)];
      if(side<0)q.reverse();
      if(B!==paint&&miss(q[1],q[3])<miss(q[0],q[2]))q.push(q.shift());
      B.quad(...q,[0,1,0],q.map(([x,,z])=>[(x+z)*.48,(z-x)*.48]),c);
    }
    const n=compact?1:2;
    for(let i=-7;i<=7;i++){
      const start=(i-.5)*step;
      for(let j=0;j<n;j++){
        const a=start+step*j/n,b=a+step/n;
        arc(drive,a,b,inner,18,apron);
        arc(drive,a,b,18,21,apron);
        arc(pavement,a,b,21,23.86,cells[(i+8)%4]);
        arc(pavement,a,b,23.86,26.62,cells[(i+7)%4]);
        arc(pavement,a,b,26.62,outer,stone);
        for(const r of [23.86,26.62])arc(paint,a,b,r-.071,r+.071,chalk,.016);
      }
      for(const a of i===7?[start,end]:[start]){
        // The two grass-paver bands share one grade. A single spoke
        // spans the middle seam, recovering the apron triangle count.
        arc(paint,a-.0028,a+.0028,21.065,26.555,chalk,.028);
      }
    }
  }
}

// Retain the same cars and plants in their original instance slots.
// The four northern and six southern stalls are keyed by measured angle.
export function kangyiArcVerge(items){
  for(const t of items){
    approachVerge(t);
    const u=t.x-X,v=t.z-Z;
    if(Math.abs(u)>24||Math.abs(v)>30||Math.abs(v)<10)continue;
    const side=Math.sign(v),a=Math.atan2(u,Math.abs(v));
    if(t.k===4&&kangyiArcBay(t.x,t.z)){
      const angle=Math.round(a/step)*step;
      [t.x,t.z]=point(side,23.78,angle);
      t.s=side>0?angle:Math.PI-angle;
    }else if(t.k<3&&Math.abs(a)<end+.055){
      const r=Math.hypot(u,v);
      if(r<16.8||r>29.4)continue;
      [t.x,t.z]=point(side,t.k===2?29.1:r<21?32.8:30.6,a);
    }
  }
}
