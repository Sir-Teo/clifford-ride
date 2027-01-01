// The chosen destination and the way there along the streets. The route is
// worked out when a destination is set, and again only after a wrong turn.
import {routePlanner} from './routing.js';

export const arrived=14,strayed=45;
// Distance from a point to a polyline, and how far along it that is.
export function onCourse(p,x,z){
  let best=Infinity,along=0,run=0;
  for(let i=1;i<p.length;i++){
    const ax=p[i-1][0],az=p[i-1][1],dx=p[i][0]-ax,dz=p[i][1]-az,l=dx*dx+dz*dz||1e-9;
    const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l)),d=Math.hypot(x-ax-dx*t,z-az-dz*t),L=Math.sqrt(l);
    if(d<best){best=d;along=run+t*L}
    run+=L;
  }
  return {gap:best,along,length:run};
}
export function waypoints({roads,landing,nearRoad,plan=(a,b)=>routePlanner(roads,[a,b],{landing,nearRoad})(0,1)}){
  let goal=null,course=null,path=null,next=0,left=0,rest=0;
  function trace(from){
    let r=null;
    try{r=plan({x:from.x,z:from.z,en:'from',zh:'from'},{x:goal.x,z:goal.z,en:'to',zh:'to'})}catch{}
    course=r?[...r.course,[goal.x,goal.z]]:null;path=null;
    left=course?onCourse(course,from.x,from.z).length:Math.hypot(goal.x-from.x,goal.z-from.z);
  }
  return {
    get goal(){return goal},get left(){return left},get course(){return course},
    set(place,from){goal=place;trace(from);next=rest=0},
    clear(){goal=course=path=null},
    // At most twice a second. Returns 'arrived' once, on reaching the place.
    update(dt,p){
      if(!goal)return;
      rest-=dt;
      if((next-=dt)>0)return;
      next=.5;
      const straight=Math.hypot(goal.x-p.x,goal.z-p.z);
      if(straight<arrived){this.clear();return 'arrived'}
      if(!course){left=straight;return}
      const on=onCourse(course,p.x,p.z);
      left=on.length-on.along+on.gap;
      // Planning takes up to a tenth of a second, so not again straight away.
      if(on.gap>strayed&&straight>strayed&&rest<=0){trace(p);rest=8}
    },
    draw(g,zoom,ink){
      if(!goal)return;
      if(course){
        if(!path){path=new Path2D();course.forEach(([x,z],i)=>i?path.lineTo(x,z):path.moveTo(x,z))}
        g.lineJoin=g.lineCap='round';
        g.strokeStyle='#10302a';g.lineWidth=10/zoom;g.stroke(path);
        g.strokeStyle=ink;g.lineWidth=6/zoom;g.stroke(path);
      }
      g.beginPath();g.arc(goal.x,goal.z,7/zoom,0,7);g.fillStyle=ink;g.fill();
      g.lineWidth=3/zoom;g.strokeStyle='#fff6e2';g.stroke();
    }
  };
}
