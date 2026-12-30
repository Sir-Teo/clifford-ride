// West-facing street plate beside the palms. See docs/breeze-plate.md.
import {corner} from './breeze-kerb.js';

const [x,z]=corner(25.63,12.86);
const yaw=-Math.PI/2+Math.atan2(.8,148.9);
const blue='#58a4c4',white='#e7e5e2';
function lettering(g,w,h){
  g.save();
  g.scale(w/984,h/300);
  g.fillStyle=blue;g.fillRect(0,0,984,300);
  g.fillStyle=white;g.fillRect(0,205,984,95);
  // The glazed edge is visible at left and under the cream band.
  g.fillStyle='#24596d';g.fillRect(0,203,984,2);
  g.fillStyle='#b9c8c8';g.fillRect(0,0,4,300);g.fillRect(0,297,984,3);
  // Narrow nick inside the left edge of the enamel in Photo 2.
  g.fillStyle='#316e88';g.fillRect(39,29,3,34);g.fillRect(35,62,9,3);
  g.fillStyle='#b7d1d7';g.fillRect(37,30,2,30);
  g.fillStyle=white;
  g.textBaseline='middle';g.textAlign='center';
  const text=(s,u,v,size,stretch,face='sans-serif')=>{
    g.font='500 '+size+'px '+face;
    g.fillText(s,u,v,stretch);
  };
  g.shadowColor='rgba(0,28,42,.37)';
  g.shadowOffsetX=w/740;g.shadowOffsetY=h/175;
  // Both lines sit slightly right of the mast. A fixed pitch keeps the
  // narrow I and broad G in equal cells, like the lower captions.
  text('祈 福 迎 风 中 街',508,81,100,744);
  text('QIFU  YINGFENG  ZHONGJIE',508,168,51,730,'Menlo,Consolas,monospace');
  g.shadowColor='transparent';
  // In the photograph each lower Chinese line spans roughly a quarter
  // of the board, with a much narrower romanisation centred below.
  for(const s of [-1,1]){
    g.fillStyle='#205673';
    text('晋　　景　　路',492+s*228,236,39,258);
    text('JINJING  LU',492+s*228,276,25,158,'monospace');
    g.save();g.translate(492+s*433,252);g.scale(s,1);
    g.beginPath();g.arc(0,0,36,0,Math.PI*2);g.fill();
    g.fillStyle=blue;g.beginPath();g.arc(0,0,33.8,0,Math.PI*2);g.fill();
    g.fillStyle=white;g.beginPath();
    for(const [u,v] of [[-29,-8],[2,-8],[2,-17],[29,0],[2,17],[2,8],[-29,8]])g.lineTo(u,v);
    g.closePath();g.fill();g.restore();
  }
  g.restore();
}
export function breezePlate({ground,box,solid,sign,buf,lin}){
  const y=ground(x,z)+.124;
  const metal=(h,w,H,d,c,offset=0)=>box('metal',x+Math.sin(yaw)*offset,y+h,z+Math.cos(yaw)*offset,w,H,d,c,yaw);
  // The post and the five silver courses have the same forward fold.
  // Keep the dark seams continuous over the ridge. The backing boxes
  // stop at the outer edges of the front panels.
  const front=buf('metal',x,z),s=Math.sin(yaw),c=Math.cos(yaw);
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  const P=(u,v,h)=>[x+c*u+s*v,y+h,z-s*u+c*v];
  function fold(low,high,half,edge,col){
    const slope=(.085-edge)/half,k=1/Math.hypot(1,slope);
    for(const dir of [-1,1]){
      const A=P(dir*half,edge,low),B=P(dir*half,edge,high);
      const C=P(0,.085,low),D=P(0,.085,high);
      const normal=[(s+dir*slope*c)*k,0,(c-dir*slope*s)*k];
      front.quad(...(dir<0?[A,C,D,B]:[C,A,B,D]),normal,uv,lin(col));
    }
  }
  metal(-.16,.174,2.305,.137,'#4bafce',-.009);
  metal(.04,.198,.18,.186,'#6d7981');
  fold(.22,2.145,.087,.0595,'#4aafcd');
  metal(2.167,2.852,.875,.101,'#55a6be');
  metal(2.152,2.86,.024,.108,'#c3c3b6');
  metal(2.145,.184,.296,.15,'#696768',-.01);
  for(let i=0;i<5;i++){
    const h=2.145+i*.062;
    fold(h,h+.048,.092,.065,'#767477');
    if(i<4)fold(h+.048,h+.062,.092,.065,'#141416');
  }
  solid(x,z,.192,.17,yaw);
  const face=sign('',x+Math.sin(yaw)*.058,y+2.604,z+Math.cos(yaw)*.058,yaw,2.85,.869,
    {draw:lettering,streetPlate:true,pixelsPerMetre:238,glow:.16,day:.31});
  // Sunlight can hit this enamel directly or through the palm canopy.
  // Use the same face for diffuse daylight fill and night reflection.
  if(face?.material){
    face.material.roughness=1;
    face.material.color.setScalar(.275);
  }
}
