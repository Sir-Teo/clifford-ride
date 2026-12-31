// Garden path past three pairs of B区 terraces, along local x 692.
// Adjoining angles and uncertainties in docs/bqu-walk.md.
import {seventeenthEnd} from './bqu-seventeenth.js';
import {fulinWalkAxes as axes} from './bqu-site.js';
const half=.82,shear=.0034;
const centre=z=>692.05+shear*(z+85);
// Extend the same paving axis to the centre of each crossing.
const crossing=(axis,sign)=>(axis.z(centre(0))+sign*axis.offset)/(1-shear*axis.slope);
export function fulinLine(){
  return axes.map(axis=>{
    const z=crossing(axis,0);
    return [+centre(z).toFixed(3),+z.toFixed(3)];
  });
}
export function fulinPathLift(x,z){
  if(x<690.8||x>693.5||z< -124||z> -6||Math.abs(x-centre(z))>half+1e-6)return 0;
  for(let i=0;i<axes.length-1;i++)if(z>=axes[i].z(x)+axes[i].offset-1e-6&&
    z<=axes[i+1].z(x)-axes[i+1].offset+1e-6)return .13;
  return 0;
}
export function fulinPath({ground,buf,lin,walls,box}){
  const plants=[];
  const panel=(m,a,b,c,d,n,tint,u=1,v=1)=>buf(m,a[0],a[2]).quad(a,b,c,d,n,
    [[0,0],[0,v],[u,v],[u,0]],lin(tint));
  const tint=['#e6e1d3','#c0db98','#fdedd6','#d7e4ae'];
  for(let i=0;i<axes.length-1;i++){
    const north=axes[i],south=axes[i+1];
    // Intersect the path centre with each surveyed street edge. Project
    // the transverse joints so all four paving corners meet the asphalt.
    const a=crossing(north,1),b=crossing(south,-1);
    function point(x,z,h){
      const slope=north.slope+(south.slope-north.slope)*(z-a)/(b-a);
      const v=z+slope*x/(1-shear*slope),u=centre(v)+x;
      return [u,ground(u,v)+h,v];
    }
    const flags=30;
    for(let j=0;j<flags;j++){
      const z=a+(b-a)*j/flags,Z=a+(b-a)*(j+1)/flags;
      const up=[0,1,0];
      for(const s of [-1,1]){
        const l=s<0?-half:0,r=l+half,c=(j+(s+1)/2)%4;
        panel('plain',point(l,z,.13),point(l,Z,.13),point(r,Z,.13),point(r,z,.13),up,
          ['#aea99e','#b8b3a8','#b3afa6','#c0bcb2'][c]);
      }
      if(j===0||j===flags-1){
        const t=j===0?z+.23:Z-.43;
        panel('metal',point(-half,t,.139),point(-half,t+.2,.139),
          point(half,t+.2,.139),point(half,t,.139),up,'#71736d');
      }
    }
    // Continuous clipped hedges conceal the blank side foundations.
    // The gap on Sixteenth leaves room for the pair of bins.
    for(const side of [-1,1]){
      const sign=side>0,inner=side*1.04,outer=side*1.89;
      const start=a+.25,stop=b-(i===1&&sign?1.28:.25);
      const profile=t=>{
        const z=start+t*(stop-start),h=.67+.098*Math.sin(12*t+i)+.055*side;
        const p=[point(inner,z,.005),point(inner,z,h-.115),point(inner+side*.126,z,h),
          point(outer,z,h-.046),point(outer,z,.005)];
        // Taper the bevel into the single end panel, including on slopes.
        if(t===0||t===1)p[2]=p[1].map((v,i)=>v+(p[3][i]-v)*.126/.85);
        return sign?p:p.reverse();
      };
      let p=profile(0);
      for(let j=1;j<=14;j++){
        const q=profile(j/14);
        for(let k=0;k<4;k++){
          const l=sign?k:3-k;
          const normal=[[-side,0,0],[-.672*side,.74,0],[0,1,0],[side,0,0]][l];
          panel('hedge',p[k],q[k],q[k+1],p[k+1],normal,tint[l],.79,2.31);
        }
        p=q;
      }
      for(const t of [0,1]){
        const q=profile(t);
        if(t)q.reverse();
        panel('hedge',q[0],q[1],q[3],q[4],[0,0,t?1:-1],tint[0]);
      }
      const [X,,Z]=point(inner,start,0),[U,,V]=point(inner,stop,0);
      walls.push([X,Z,U,V]);
      for(let j=0;j<3;j++){
        const z=a+4.1+10.9*j+(sign?5.1:0);
        plants.push({x:centre(z)+side*(2.42+.2*Math.cos(i+j)),z,k:0,s:.68+.052*((i+j)%3)});
      }
    }
  }
  // The low iron return and short awning on the side of the row
  // facing Fifteenth. Keep the new boundary well outside the path.
  const X=688.64,start=-103.9,end=-92.05;
  const rail=(z,h)=>[X,ground(X,z)+h,z];
  for(let i=0;i<=50;i++){
    const z=start+(end-start)*i/50,h=i%10?.99:1.07;
    panel('metal',rail(z,0),rail(z,h),rail(z+.036,h),rail(z+.036,0),[1,0,0],'#313738');
  }
  for(let i=0;i<5;i++)for(const h of [.25,.88]){
    const z=start+(end-start)*i/5,Z=start+(end-start)*(i+1)/5;
    panel('metal',rail(z,h),rail(z,h+.052),rail(Z,h+.052),rail(Z,h),[1,0,0],'#313738');
  }
  walls.push([X,start,X,end]);
  const roof=ground(687.67,-98.1)+2.76;
  panel('plain',[687.52,roof,-99],[687.52,roof,-97],[688.54,roof-.23,-97],
    [688.54,roof-.23,-99],[.22,.9755,0],'#b48471');
  box('metal',688.54,roof-.31,-98,.057,.094,2.03,'#ada394');
  // Blue and charcoal wheeled bins against the hedge, on the north side
  // of Sixteenth. The raised lids hinge back towards the hedge.
  for(const [x,c] of [[693.65,'#1762ac'],[694.32,'#434646']]){
    const z=-48.14,y=ground(x,z);
    box('plain',x,y+.06,z,.52,.87,.56,c);
    const rim=(u,v)=>[x+u,y+.934,z+v];
    panel('metal',rim(-.22,-.24),rim(-.22,.24),rim(.22,.24),rim(.22,-.24),[0,1,0],'#171e22');
    box('plain',x,y+.917,z-.356,.59,.61,.057,c,0,-.27);
    box('metal',x,y+1.386,z-.366,.28,.062,.071,c,0,-.27);
    for(const u of [-.21,.21])box('metal',x+u,y-.026,z-.19,.082,.16,.137,'#2c2d29');
    walls.push([x-.29,z,x+.29,z]);
  }
  seventeenthEnd({ground,box,walls,buf,lin});
  return plants;
}
