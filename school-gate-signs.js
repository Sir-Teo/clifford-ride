// The flag and light strip at the north gate of 学院路.
// Street views of 2017 and 2022. See docs/school-garage.md.
import {MeshStandardMaterial} from './lib/three.module.min.js';

function artwork({mats,cv,tx,night}){
  if(mats.gateStrip)return;
  const [c,g]=cv(484,32);
  // Red light strip: a row of matrix characters between dark ends.
  g.fillStyle='#170404';g.fillRect(0,0,484,32);
  g.fillStyle='#ff3a24';g.font='700 25px "Noto Sans CJK SC",sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText('欢 迎 光 临 祈 福 新 邨  请 减 速 慢 行',242,17);
  g.fillStyle='rgba(20,3,3,.55)';for(let x=0;x<484;x+=4)g.fillRect(x,0,1,32);
  const map=tx(c);
  mats.gateStrip=new MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.12,roughness:.55});
  night?.push([mats.gateStrip,.85,.12]);
}

export function gateSigns(env,centre,z0,north,soffit){
  artwork(env);
  const {buf,lin}=env,sheet=(p,[l,t,r,v],n)=>buf('gateStrip',p[0][0],p[0][2]).quad(...p,n,
    [[l,v],[r,v],[r,t],[l,t]].map(([u,v])=>[u/484,1-v/32]),[1,1,1]);
  // Along the lower lip of the canopy over the island.
  const y=soffit+.02,z=north-.23,L=centre+2.9,R=centre-2.9;
  sheet([[L,y,z],[R,y,z],[R,y+.23,z],[L,y+.23,z]],[1,1,483,31],[0,0,-1]);
  // National flag on its own staff above the booth roof, half furled as in
  // the 2022 views. Five steps in the cloth, hanging away from the staff.
  const X=centre-1.4,Z=z0+1.2,foot=soffit+.35,top=soffit+4.35,cloth=lin('#c3201f'),dark=lin('#8e1617');
  const staff=buf('metal',X,Z),grey=lin('#c9ccca');
  for(const [a,b] of [[.03,0],[0,.03]])staff.quad([X-a,foot,Z-b],[X+a,foot,Z+b],[X+a,top,Z+b],[X-a,top,Z-b],
    [b?1:0,0,a?-1:0],[[0,0],[.1,0],[.1,.1],[0,.1]],grey);
  const at=(i,k)=>{
    const t=i/5;
    return [X-.03-.95*t,top-.12-k*(1.45-.15*t)-.62*t*t,Z+.11*Math.sin(t*6.1+k*.9)];
  };
  const B=buf('plain',X,Z);
  for(let i=0;i<5;i++)for(let k=0;k<2;k++)
    B.quad(at(i,k/2),at(i+1,k/2),at(i+1,(k+1)/2),at(i,(k+1)/2),[0,0,-1],
      [[0,0],[.1,0],[.1,.1],[0,.1]],i%2?dark:cloth);
}
