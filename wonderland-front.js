import {wonderlandNorth} from './wonderland-north.js';
export {blocksWonderlandDoors} from './wonderland-north.js';
import {wonderlandEast} from './wonderland-east.js';
import {terraced} from './wonderland-terrace.js';
import {shoppingCentre,wallSeed} from './architecture.js';

// The three shopping streets and the southwest bevel have individual elevations.
export const streetElevation=edge=>edge===8||edge>=2&&edge<=4;

const masonry=['#9b5141','#d1ad82','#e5b04b','#673c33','#b65f3f','#e5cda0','#443536'];

export function wonderlandFront(site,whole){
  const {p,top,lo,floors}=site,env=terraced(whole,top),{box,buf,ground}=env;
  const fh=(top-lo-shoppingCentre.parapet)/floors;
  for(let i=0;i<p.length;i++){
    if(streetElevation(i))continue;
    const [x,z]=p[i],[u,v]=p[(i+1)%p.length],length=Math.hypot(u-x,v-z);
    const dx=(u-x)/length,dz=(v-z)/length,angle=Math.atan2(-dz,dx),normal=[-dz,0,dx];
    const point=(s,y,d)=>[x+s*dx-dz*d,y,z+s*dz+dx*d];
    const block=(s,y,d,w,h,depth,c)=>box('plain',...point(s,y,d),w,h,depth,c,angle,0,0);
    const base=s=>ground(x+s*dx,z+s*dz);
    const pane=(s,y,d,w,h,seed,cols)=>{
      const a=s-w/2,b=s+w/2,[X,,Z]=point(s,y,d);
      // One dark reveal around each opening, sharing the trim buffer.
      buf('white',X,Z).quad(
        point(a-.2,y-.2,d-.07),point(b+.2,y-.2,d-.07),
        point(b+.2,y+h+.2,d-.07),point(a-.2,y+h+.2,d-.07),
        normal,[[0,0],[1,0],[1,1],[0,1]],[.061,.037,.032]);
      buf('glass',X,Z).quad(
        point(a,y,d),point(b,y,d),point(b,y+h,d),point(a,y+h,d),normal,
        [[0,0],[cols/4,0],[cols/4,.25],[0,.25]],[.74,.87,.92],seed);
    };
    // Align with the stepped shop sheets in world.js. Leave the hanging
    // signs and existing tenant nameplates below the projecting heads.
    const count=Math.ceil(length/10.5),w=length/count;
    for(let e=0;e<count;e++){
      const s=(e+.5)*w,[,,Z]=point(s,0,0);
      if(i===6 && (Math.abs(Z+832)<w/2+5 || e>=10&&e<=12))continue;
      const grade=Math.min(lo,Math.max(base(e*w),base(s),base((e+1)*w))+.12);
      const y=grade+fh+.46,h=top-y-.15;
      const corner=i===7 || i===6 && e>=21;
      const kind=corner?6:(e*5+i*3+Math.floor(e/3))%masonry.length;
      const depth=.45+kind%3*.19,pair=kind===0||kind===4||kind===5;
      block(s,y,depth/2,w-.06,h,depth,masonry[kind]);
      block(s,y-.02,depth/2+.13,w-.04,.23,depth+.35,'#503d33');
      block(s,y+h-.32,depth/2+.1,w-.04,.36,depth+.25,kind===6?'#33272a':'#e9d5b0');
      const sill=y+.25*h,wh=Math.min(h*.56,5.4),slots=pair?2:1;
      for(let j=0;j<slots;j++){
        const c=s+(j-(slots-1)/2)*w*.45,bw=w*(pair?.336:.71);
        pane(c,sill,depth+.17,bw,wh,wallSeed(925,i,2*e+j),pair?1:2);
      }
      if(corner){
        for(let k=-4;k<=4;k++)block(s+k*w/10,y+.24,depth+.24,.09,h-.59,.26,'#c79767');
      }
    }
  }
  wonderlandEast(env,top);
  return wonderlandNorth(site,env);
}
