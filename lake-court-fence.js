// East bank, looking west from 环湖北路. See docs/lake-court-fence.md.
import {courtY as y} from './lake-court-plan.js';

export function courtFence({buf,box,lin,walls}){
  const wire=buf('cultureMesh',527.7,491.5),metal=buf('metal',527.7,491.5);
  const green='#274a40',net=lin(green),glass=lin('#bdc2af'),h=3.78;
  const runs=[[519.7,476.5,535.7,476.5],[519.7,506.5,530.03,506.5],
    [532.08,506.5,535.7,506.5],[519.7,476.5,519.7,506.5],[535.7,476.5,535.7,506.5]];
  for(const [a,b,c,d] of runs){
    const l=c-a,r=d-b,n=Math.ceil((l+r)/3.18);
    // End fences own all four corners. On each long side the two tall
    // uprights carry the lamps and replace the corresponding short posts.
    for(let i=l?0:1;i<=(l?n:n-1);i++){
      const x=a+l*i/n,z=b+r*i/n;
      if(!l&&(i===2||i===8))floodlights(x,z,x<527.7?1:-1);
      else box('metal',x,y,z,.078,h+.15,.078,green);
    }
    for(const H of [.061,1.78,h])box('metal',a+l/2,y+H,b+r/2,l||.056,.048,r||.056,green);
    const u=(l+r)*3.5;
    wire.quad([a,y,b],[c,y,d],[c,y+h,d],[a,y+h,b],[-r/(l+r),0,l/(l+r)],
      [[0,0],[u,0],[u,13],[0,13]],net);
    walls.push([a,b,c,d]);
  }

  // The pale paired faces on the far fence point into the court.
  function floodlights(x,z,side){
    const tilt=.28,c=Math.cos(tilt),s=Math.sin(tilt);
    box('metal',x,y-.17,z,.105,7.4,.105,green);
    box('metal',x,y+6.8,z,.102,.075,1.72,green);
    for(const v of [-.61,.61]){
      const X=x+side*.05,Z=z+v;
      box('metal',X,y+6.56,Z,.22,.4,.56,'#283837',0,0,-side*tilt);
      const p=(a,b)=>[X+side*(.113*c+a*s),y+6.76-.113*s+a*c,Z+b*side];
      metal.quad(p(-.15,-.23),p(.15,-.23),p(.15,.23),p(-.15,.23),
        [side*c,-s,0],[[0,0],[0,1],[1,1],[1,0]],glass);
    }
  }
}
