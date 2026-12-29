// The closed return across from 迎风阁. See docs/breeze-fire.md.
import {breezePanel} from './breeze-fence.js';
import {clippedHedge} from './street-hedge.js';

export const fireApron=(x,z,i)=>i===20&&x> -1118&&x< -1112&&z>436.7&&z<447.03;

export function breezeFire({box,buf,lin,ground,cyl,solid}){
  const x=-1122.02,z=441.88,y=ground(x,z);
  const iron='#292a28',white='#f3f3ef';
  // Keep the existing rails and collision edge. The two shorter leaves
  // carry the same bird crest as the garden grilles across the road.
  for(const side of [-1,1]){
    const Z=z+1.473*side,X=x+.052;
    const at=(u,v,h)=>[X-v,y+1+(h-1.295)*.83,Z+u*.83];
    breezePanel({buf,lin},{a:-Math.PI/2,at,floor:()=>0,
      block:(u,v,h,w,H,d,c)=>box('metal',...at(u,v,h),d,H,w*.83,c),
      solid(){}},3.54);
  }
  for(const u of [-2.97,-.053,.053,2.97])
    box('metal',x+.041,y+.103,z+u,.085,1.737,.057,iron);
  for(const s of [-1,1])for(const h of [.16,1.77,2.24])
    box('plain',x,y+h,z+s*3.33,.683,.071,.679,'#dfcfb5');

  // No-entry disc suspended from a white bracket at the south pier.
  const X=-1121.48,Z=445.69,Y=ground(X,Z),M=buf('metal',X,Z);
  cyl('metal',X,Y-.034,Z,.049,2.65,white,8);
  solid(X,Z,.1,.1);
  box('metal',X,Y+2.388,Z-.37,.065,.067,.864,white);
  box('metal',X,Y+2.23,Z-.44,.041,.164,.045,white);
  function disc(dx,r,tint,side){
    const color=lin(tint);
    const vert=(u,v)=>M.v(X+dx,Y+1.945+v,Z-.44-u,side,0,0,0,0,...color);
    const k=vert(0,0);
    for(let i=0;i<=24;i++){
      const a=i*side*Math.PI/12;
      const j=vert(r*Math.cos(a),r*Math.sin(a));
      if(i)M.tri(k,j-1,j);
    }
  }
  disc(-.019,.342,'#909497',-1);
  disc(.012,.342,white,1);
  disc(.018,.294,'#b72222',1);
  box('metal',X+.024,Y+1.898,Z-.44,.012,.094,.465,white);

  // The alternating beds sit at the back of the skewed parking bays.
  const edge=t=>-1117.52+(t-447.26)*3.8/20.6;
  for(let j=0;j<4;j++){
    const b=447.26+3.07*j,a=edge(b),H=ground(a,b)+.157;
    clippedHedge({ground,buf},edge,b-1.03,b+1.03,.80,.49,
      j%2?[.86,.96,.82]:[2.26,1.81,.77]);
    cyl('plain',a,H+.28,b,.32,.195,'#617c39',8,.426);
    cyl('plain',a,H+.475,b,.426,.217,'#6c873b',8,.293);
    solid(a,b,.78,2.02,Math.atan(3.8/20.6));
  }
}
