// Point the on-foot compass along the connected campus aisles.
import {secondaryExit} from './school-secondary.js';
import {scienceExit} from './school-science.js';
import {diningExit} from './school-dining.js';
import {labExit} from './school-optics.js';
import {calligraphyExit} from './school-calligraphy.js';
import {roboticsWayBack} from './school-robotics.js';
import {computersWayBack} from './school-computers.js';
import {studioExit} from './school-studios.js';
import {shelvesExit} from './school-shelves.js';
import {dramaExit} from './school-drama.js';
import {cafeteriaExit} from './school-cafeteria.js';
import {theatreExit} from './school-theatre-room.js';
import {gardenExit} from './school-garden.js';
import {gymExit} from './school-gym.js';
import {musicExit} from './school-music.js';
import {clinicExit} from './school-clinic.js';
import {libraryExit} from './school-library.js';

// When a straight line would point across a void or through the back of
// a stage, aim for the next turn on the way back to the exit.
function wayBack(id,{x,y,z,guide}){
  // Leave the shelf rows or the reading tables along their own aisles
  // before pointing across the room at the door.
  if(id==='stacks'&&(z<3.39||z>3.84)){
    // Leave the table ends through a gap between angled chair backs.
    // From the outer seats, keep to the narrow strip against the wall.
    if(z>5.8&&z<8.6&&(x> -4.5&&x< -3.56||x< -1.3&&x> -2.38))
      return [x< -3?-5:-.62,z<8?6.65:9.7];
    if(x< -3.56)return x> -4.85?[-5,z]:[x,3.56];
    if(x< -2.38){
      if(z>8.6)return z<9.52?[x,9.72]:[-5,z];
      return [x,3.56];
    }
    // Choose the nearer shelf end. The last row extends furthest
    // towards the windows, so the return lane starts past x=4.25.
    if(x< -.74)return [-.62,z];
    if(z<3.03||z>4.21){
      const end=z<3.03?3.79:z<6.46?4.04:4.3;
      if(x> -.53&&x<end)return [x<1.94?-.62:4.52,z];
    }
    return [x,3.56];
  }
  if(id==='hall'){
    // The two rows of portable nets leave a clear north-south lane
    // next to the west end. Stay in the aisle until past the posts.
    if(z> -388.3&&x>278.1){
      if(Math.abs(z+386.1)<.72)return [x,z< -386.1?-388.4:-384.6];
      if(Math.abs(z+367.1)<.72)return [x,z< -367.1?-368.6:-365.6];
      return [277.55,z];
    }
    if(Math.abs(z+391.77)>.54&&x<278.2)return [277.55,-391.77];
    if(x>=278.2)return [277.55,-391.77];
  }
  if(id==='fitness'&&x>4.25){
    // Pass the striped sofa on the nearer side and take the open arch.
    if(z<-.62&&x>7.09&&x<9.91)return [x<8.5?6.82:10.15,z];
    if(z<2.78||z>3.05)return [x,2.96];
    return [3.84,2.96];
  }
  if(id==='art'||id==='maker')return studioExit(id,x,z);
  if(id==='drama')return dramaExit(x,z);
  if(id==='shelves')return shelvesExit(x,z);
  if(id==='well'&&guide)return guide(x,y,z);
  if(id==='well'){
    if(y>0){
      if(x> -5.12&&z>9.36)return [-5.78,11.48];
      if(x> -5.12&&z< -9.36)return [-5.78,-11.77];
      return [-5.75,-15.32];
    }
    if(x> -5.12&&z< -9.36)return [-5.78,-11.77];
    if(x< -3.87&&z<14.57)return [-5.78,15.09];
  }
  if(id==='garden')return gardenExit(x,z);
  if(id==='gym')return gymExit(x,z);
  if(id==='atrium'){
    if(z< -12.44){
      if(z< -17.49)return x> -10.77?[-11.1,-18]:[-11.1,-12.78];
      if(z< -13.26)return x< -10.35?[-11.1,-12.78]:[-9.6,-18];
      if(y>.29)return x< -9.85?[-9.6,-12.78]:[-9.6,-18];
      return x< -9.79?[-9.43,-12.78]:[-9.43,-11.2];
    }
    return guide?.(x,y,z);
  }
  if(id==='theatre')return theatreExit(x,z,y);
  if(id==='boarding'&&Math.abs(z)>.44)return [x,0];
  if(id==='cafeteria')return cafeteriaExit(x,z);
  if(id==='library')return libraryExit(x,z);
  if(id==='clinic')return clinicExit(x,z);
  if(id==='music')return musicExit(x,z);
  if(id==='secondary')return secondaryExit(x,z);
  if(id==='science')return scienceExit(x,z);
  if(id==='lab')return labExit(x,z);
  if(id==='dining')return diningExit(x,z);
  if(id==='calligraphy')return calligraphyExit(x,z);
  if(id==='robotics')return roboticsWayBack({x,z});
  if(id==='computers')return computersWayBack({x,z});
  if(id==='stage'){
    if(z>16){
      const a=Math.abs(x),aisle=a<3.33?0:Math.sign(x)*6.37;
      if(z<21.42&&a>1.05&&a<5.74)return [aisle,19.72];
      return [aisle,31.29];
    }
    // Reach the downstage side of the wedge speakers before crossing.
    if(z<5.91&&x> -3.43){
      const cross=Math.abs(x)<2.48?0:Math.sign(x)*Math.max(3.6,Math.abs(x));
      return [cross,6.4];
    }
    if(z<7.64&&Math.abs(x+7.08)>.49)return [-7.08,6.69];
    if(z<9.15&&x< -6.11)return [-7.08,9.57];
  }
}
export function compass(g,{id,body:b,exit,stairs:onStair},zh){
  const next=wayBack(id,b);
  const e=next?{x:next[0],z:next[1]}:exit;
  const dx=(e.x-b.x)*(b.scaleX??1),dz=e.z-b.z,metres=Math.hypot(dx,dz)*(b.scale??1);
  g.clearRect(0,0,264,264);g.save();g.translate(132,132);
  g.fillStyle='#163c37e8';g.beginPath();g.arc(0,0,131,0,Math.PI*2);g.fill();
  g.fillStyle='#fff6df';g.font='bold 32px sans-serif';g.textAlign='center';
  const stairs=onStair||id==='atrium'&&(b.y>.29||b.z< -12.44)||id==='theatre'&&b.y>.01||b.y<0;
  const label=id==='well'&&b.y>0?(zh?'电梯':'LIFT'):stairs?(zh?'楼梯':'STAIRS'):(zh?'通道':'PASSAGE');
  g.fillText(next||onStair&&b.x>1.41?label:zh?'出口':'EXIT',0,-4);g.font='25px sans-serif';
  g.fillText(metres.toFixed(1)+' m',0,29);
  g.rotate(Math.atan2(dx,-dz)-b.h);
  g.lineWidth=4;g.strokeStyle='#f2dfaa78';g.beginPath();g.arc(0,0,96,0,Math.PI*2);g.stroke();
  g.fillStyle='#ffe198';g.beginPath();g.moveTo(0,-123);g.lineTo(25,-77);g.lineTo(0,-86);g.lineTo(-25,-77);g.fill();
  g.restore();
}
