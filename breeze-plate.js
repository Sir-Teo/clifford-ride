// West-facing street plate beside the palms. See docs/breeze-plate.md.
import {corner} from './breeze-kerb.js';

const [x,z]=corner(25.63,12.86);
const yaw=-Math.PI/2+Math.atan2(.8,148.9);
const blue='#3187c6',white='#e3edf6';
function lettering(g,w,h){
  g.save();
  g.scale(w/984,h/300);
  g.fillStyle=blue;g.fillRect(0,0,984,300);
  g.fillStyle=white;g.fillRect(0,205,984,95);
  g.textBaseline='middle';g.textAlign='center';
  const text=(s,u,v,size,stretch,face='sans-serif')=>{
    g.font='500 '+size+'px '+face;
    g.fillText(s,u,v,stretch);
  };
  text('祈 福 迎 风 中 街',492,83,107,788);
  text('QIFU   YINGFENG   ZHONGJIE',492,170,53,784,'Arial,sans-serif');
  for(const s of [-1,1]){
    g.fillStyle='#104766';
    text('晋　景　路',492+s*217,234,41,274);
    text('JINJING  LU',492+s*217,278,25,202,'monospace');
    g.save();g.translate(492+s*433,252);g.scale(s,1);
    g.fillStyle=blue;g.beginPath();g.arc(0,0,35,0,Math.PI*2);g.fill();
    g.fillStyle=white;g.beginPath();
    for(const [u,v] of [[-27,-8],[5,-8],[5,-18],[27,0],[5,18],[5,8],[-27,8]])g.lineTo(u,v);
    g.closePath();g.fill();g.restore();
  }
  g.restore();
}
export function breezePlate({ground,box,solid,sign}){
  const y=ground(x,z)+.124;
  const metal=(h,w,H,d,c,offset=0)=>box('metal',x+Math.sin(yaw)*offset,y+h,z+Math.cos(yaw)*offset,w,H,d,c,yaw);
  metal(-.16,.174,2.41,.155,'#4bafce');
  metal(.04,.198,.18,.186,'#6d7981');
  metal(1.642,.18,.065,.16,'#8f999f');
  metal(2.167,2.852,.875,.101,'#55a6be');
  metal(2.152,2.86,.024,.108,'#c3c3b6');
  metal(2.145,.175,.296,.164,'#565c5d');
  for(let i=0;i<5;i++)metal(2.153+i*.061,.184,.048,.17,'#afb5b5');
  solid(x,z,.192,.17,yaw);
  const face=sign('',x+Math.sin(yaw)*.058,y+2.604,z+Math.cos(yaw)*.058,yaw,2.85,.869,
    {draw:lettering,streetPlate:true,pixelsPerMetre:238,glow:.16,day:0});
  // The west-facing enamel receives full sun. Attenuate only its reflected
  // light, keeping the lettering and arrows readable in the night pass.
  if(face?.material){
    face.material.roughness=1;
    face.material.color.setScalar(.32);
  }
}
