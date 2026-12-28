import {clamp} from './road-surface.js';

// Project onto the tangent plane at the centre of the map. Clamp the
// intersection near the horizon so a drag across sky never jumps kilometres.
function offset({yaw,p,d},[x,y],{w,h,k}){
  const u=(x-w/2)*k,v=(h/2-y)*k;
  const s=Math.sin(p),t=d*s/Math.max(.35*s,s-v*Math.cos(p));
  const a=t*u,b=-t*v/s;
  const c=Math.cos(yaw),r=Math.sin(yaw);
  return [a*c+b*r,b*c-a*r];
}
export function centreAir(view,x,z,box){
  view.x=clamp(x,box[0],box[1]);
  view.z=clamp(z,box[2],box[3]);
}
export function moveAir(view,from,to,factor,turn,screen,box){
  const [x,z]=offset(view,from,screen);
  view.d=clamp(view.d*factor,32,4200);
  view.yaw+=turn;
  const [X,Z]=offset(view,to,screen);
  centreAir(view,view.x+x-X,view.z+z-Z,box);
}

// Pointer events give one finger at a time. Reconstruct both midpoints
// using the other finger's latest position, including the very first move.
export function gestureAir(view,from,to,other,screen,box){
  if(!other)return moveAir(view,from,to,1,0,screen,box);
  const [x,y]=other,ax=from[0]-x,ay=from[1]-y,bx=to[0]-x,by=to[1]-y;
  const a=Math.hypot(ax,ay),b=Math.hypot(bx,by);
  if(Math.min(a,b)<12)return;
  moveAir(view,[x+ax/2,y+ay/2],[x+bx/2,y+by/2],a/b,
    Math.atan2(ax*by-ay*bx,ax*bx+ay*by),screen,box);
}
export function northYaw(yaw){
  return Math.round(yaw/(Math.PI*2))*Math.PI*2;
}
