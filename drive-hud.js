// What stays on the glass while playing: a small map, a name when it
// changes, the speed in a car, one prompt, and nothing at all when idle.
// The little map is a cached north-up picture, turned under a fixed marker.
import {ink} from './estate-map.js';

export const sheetSize=360,disc=264,ahead=18;
const half=sheetSize/2,reach=disc/2+ahead,slack=half-reach;
// A new picture is due once the edge of the old one could come into view.
export const stale=(s,x,z,zoom,key)=>!s||s.key!==key||s.zoom!==zoom||
  Math.max(Math.abs(x-s.x),Math.abs(z-s.z))*zoom>slack;

export function miniMap(canvas,paint,live){
  const g=canvas.getContext('2d');
  let sheet,pen,at=null,bakes=0;
  return {
    get bakes(){return bakes},
    draw(x,z,h,zoom,key,north){
      if(stale(at,x,z,zoom,key)){
        if(!pen){sheet=document.createElement('canvas');sheet.width=sheet.height=sheetSize;pen=sheet.getContext('2d',{alpha:false})}
        at||={};at.x=x;at.z=z;at.zoom=zoom;at.key=key;bakes++;
        pen.setTransform(1,0,0,1,0,0);
        pen.fillStyle=ink.ground;pen.fillRect(0,0,sheetSize,sheetSize);
        pen.setTransform(zoom,0,0,zoom,half-x*zoom,half-z*zoom);
        pen.save();paint(pen,x,z,zoom);pen.restore();
      }
      const c=disc/2,y=c+ahead;
      g.setTransform(1,0,0,1,c,y);g.rotate(-h);
      g.drawImage(sheet,(at.x-x)*zoom-half,(at.z-z)*zoom-half);
      g.scale(zoom,zoom);g.translate(-x,-z);
      live(g,x,z,zoom);
      g.setTransform(1,0,0,1,0,0);
      marker(g,c,y-16);
      const a=-h-Math.PI/2;
      g.fillStyle=ink.sea;g.beginPath();g.arc(c+Math.cos(a)*112,c+Math.sin(a)*112,15,0,7);g.fill();
      g.fillStyle=ink.lamp;g.font='700 20px Outfit,"Noto Sans SC",sans-serif';g.textAlign='center';g.textBaseline='middle';
      g.fillText(north,c+Math.cos(a)*112,c+Math.sin(a)*112+1);
    },
    // Interiors draw their own plan straight onto the small canvas.
    get pen(){return g},
    forget(){at=null}
  };
}
export function marker(g,x,y){
  g.fillStyle=ink.pin;g.strokeStyle='#fff6e2';g.lineWidth=3.5;g.lineJoin='round';
  g.beginPath();g.moveTo(x,y);g.lineTo(x+13,y+31);g.lineTo(x,y+23);g.lineTo(x-13,y+31);g.closePath();g.stroke();g.fill();
}

// Seconds without input before the glass clears, and how long a name stays.
export const restAfter=9,nameFor=5;
export function driveHud({$}){
  const body=document.body,speed=$('driveSpeed'),gear=$('driveGear'),step=$('driveStep'),meter=$('driveMeter');
  const level=$('driveLevel'),breath=$('breath'),car=$('carName'),place=$('placeName'),arc=breath.lastElementChild;
  const length=298;
  let idle=0,named=0,entered=0,last=-1,lastGear='',lastStep=-1,lastRevs=-1,lastWind=1,resting=false,zh=false,inCar=false,next=0;
  const cls=(e,n,on)=>{if(e.classList.contains(n)!==on)e.classList.toggle(n,on)};
  for(const t of ['pointerdown','pointermove','keydown','wheel'])addEventListener(t,()=>{idle=0},{passive:true,capture:true});
  return {
    wake(){idle=0},
    // A street or district changed.
    named(){named=nameFor},
    language(v){zh=v;last=-1;meter.setAttribute('aria-label',zh?'车速与挡位':'Speed and gear')},
    update(dt,motion,driving,guided,back=false){
      if(motion.speed>.3)idle=0;
      idle+=dt;named-=dt;entered-=dt;next-=dt;
      if(driving!==inCar){
        inCar=driving;meter.hidden=!driving;last=-1;lastStep=-1;lastGear='';
        const v=driving&&motion.vehicle;
        if(v){car.textContent=v[zh?'zh':'en'];entered=3.6}
        else entered=0;
      }
      const rest=idle>restAfter;
      if(rest!==resting){resting=rest;cls(body,'hudRest',rest)}
      cls(place,'shown',named>0||guided);
      cls(car,'shown',entered>0);
      const wind=motion.wind??1,tired=!driving&&(motion.sprint||wind<.98);
      cls(breath,'shown',tired);
      if(tired&&Math.abs(wind-lastWind)>.008){lastWind=wind;arc.style.strokeDashoffset=String(length*(1-wind))}
      cls(body,'slow',motion.speed<2.5||entered>0);
      if(!driving||next>0)return;
      next=.08;
      const kmh=Math.round(motion.speed*3.6),g=back?'R':'D',n=back||kmh<1?0:motion.gear;
      if(kmh!==last||g!==lastGear){
        if(kmh!==last)speed.textContent=kmh;
        if(g!==lastGear){gear.textContent=g;cls(meter,'reverse',back)}
        last=kmh;lastGear=g;
        meter.setAttribute('aria-valuenow',kmh);
        meter.setAttribute('aria-valuetext',kmh+(zh?' 公里每小时':' km/h')+(back?(zh?'，倒挡':', reverse'):''));
      }
      if(n!==lastStep){lastStep=n;step.textContent=n||''}
      const r=Math.round((motion.revs||0)*40)/40;
      if(r!==lastRevs){lastRevs=r;level.style.transform='scaleX('+r+')'}
    }
  };
}
