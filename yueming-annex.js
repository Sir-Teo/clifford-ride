// 月明轩, south of the upper drive. See docs/yueming-annex.md.
import {x,z,w,d,yaw,point,yuemingRoof} from './yueming-annex-plan.js';

export function yuemingAnnex({box,ground,walls,tops,buf,lin}){
  const roof=yuemingRoof(ground),y=roof.top-3.98;
  tops.push(roof);
  roof.p.forEach((p,i)=>walls.push([...p,...roof.p[(i+1)%4]]));
  const ivory='#e4dfd3',rim='#cdc8bb',shadow='#68685f',steel='#556764';
  function block(u,v,b,width,depth,h,colour,mat='plain'){
    const [X,Z]=point(u,v);
    box(mat,X,y+b,Z,width,h,depth,colour,yaw);
  }
  block(0,0,-.75,w,d,1.39,'#a39d8d');
  block(0,0,.64,w,d,2.69,ivory);
  block(0,0,3.33,w+.13,d+.13,.13,shadow);
  block(0,0,3.46,w-.16,d-.16,.21,'#766e62','pave');
  for(const side of [-1,1]){
    block(0,side*(d/2-.1),3.46,w,.2,.39,rim);
    block(side*(w/2-.1),0,3.46,.2,d-.4,.39,rim);
    block(0,side*(d/2-.28),3.61,3.33,.67,.37,ivory);
    block(side*(w/2-.23),-.76,3.51,.61,3.5,.42,ivory);
  }
  // The trees hide the facade. Use shallow, unlabelled panels and a
  // high strip of louvres to suggest the recessed bays in this district.
  const paint=buf('metal',x,z);
  function panel(u,v,fx,fz,width,b,h,colour){
    const pt=(a,t)=>{
      const [X,Z]=point(u+a*fz,v-a*fx);
      return [X,y+t,Z];
    };
    const [X,Z]=point(fx,fz),a=width/2;
    paint.quad(pt(-a,b),pt(a,b),pt(a,b+h),pt(-a,b+h),[X-x,0,Z-z],
      [[0,0],[1,0],[1,1],[0,1]],lin(colour));
  }
  block(0,-d/2-.055,.23,2.53,.13,2.83,rim);
  panel(0,-d/2-.13,0,-1,2.29,.44,2.45,steel);
  panel(0,-d/2-.15,0,-1,.052,.44,2.45,shadow);
  block(0,-d/2-.27,3,3.31,.66,.15,ivory);
  for(const side of [-1,1]){
    for(const v of [-6,-2,2,6]){
      panel(side*(w/2+.015),v,side,0,2.07,2.07,.86,rim);
      panel(side*(w/2+.027),v,side,0,1.89,2.16,.68,steel);
      for(let i=0;i<4;i++)panel(side*(w/2+.04),v,side,0,1.89,2.25+i*.15,.035,'#99a09b');
    }
    for(const face of [-1,1]){
      panel(side*3.78,face*(d/2+.018),0,face,2.55,1.82,1.06,rim);
      panel(side*3.78,face*(d/2+.033),0,face,2.35,1.92,.86,steel);
      panel(side*3.78,face*(d/2+.048),0,face,.07,1.92,.86,ivory);
    }
  }
}
