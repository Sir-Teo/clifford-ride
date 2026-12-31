// The diagonal from the entrance pool to 五街. A positive offset is
// the apartment side with the tipper. Negative offsets face the court.
export const heading=Math.atan2(34.9,-25.5);
const u=Math.cos(heading),v=-Math.sin(heading),x0=-1163.4,z0=141.6;
export const linkPoint=(d,t)=>[x0+d*u-t*v,z0+d*v+t*u];
export const linkFrame=(x,z)=>[(x-x0)*u+(z-z0)*v,(z-z0)*u-(x-x0)*v];
export const pads=[[7.38,13.15,-1],[21.06,32.73,-1],[15.96,28.78,1]];
export const stair=17.7,foot=22.655,top=23.37;
// Lawn between the two streets at the foot of the diagonal.
const dx=Math.cos(.25),dz=-Math.sin(.25);
export const stoneRise=.022;
export const lawnStone=(d,t)=>[-1165.55+dx*d-dz*t,132.51+dz*d+dx*t];
function onStones(x,z,m){
  x+=1165.55;z-=132.51;
  const d=x*dx+z*dz;
  return d>-.21-m&&d<9.21+m&&Math.abs(z*dx-x*dz)<.53+m;
}
export const deck=[12.18,22.45,10.9,17.86];
export const pathWidth=t=>.948+.55*Math.max(0,1-(t-2.75)/2.82)**2;
export const stairY=(d,t,ground)=>{
  const i=Math.max(0,Math.min(1,(t-2.75)/2.86));
  if(t<=5.61)return (ground(...linkPoint(d,-2.75))+.14)*(1-i)+foot*i;
  return foot+(top-foot)*Math.min(1,(t-5.61)/1.66);
};

export function stepCars(){
  const silver=[.556,.531,.491],ink=[.049,.055,.062],white=[.874,.869,.853];
  return [[10.21,-4.31,2,white],[23.88,-4.31,0,ink],[29.86,-4.31,2,silver],
    [18.88,4.32,0,[.033,.039,.047]]].map(([d,t,parkModel,c])=>{
      const [x,z]=linkPoint(d,t);
      return {x,z,k:4,s:heading+Math.PI/2+(d<13?Math.PI:0),c,parkModel};
    });
}

export function stepCut(x,z){
  if(x< -1190||x> -1165||z<112||z>141)return false;
  const [d,t]=linkFrame(x,z);
  return pads.some(([a,b,s])=>t*s>0&&d>=a-.3&&d<=b+.3)||
    t<0&&Math.abs(d-stair)<1.63;
}

export function stepClear({x,z,k,s=1}){
  if(k===2&&x> -1168&&x< -1154&&z>128&&z<135&&onStones(x,z,.63*s))return true;
  if(x< -1195||x> -1164||z<111||z>149)return false;
  const [d,t]=linkFrame(x,z);
  if(k===4)return d>5&&d<35&&t<0&&t> -4.2;
  const m=k===2?s+.18:.48;
  return pads.some(([a,b,side])=>t*side>1.7&&t*side<6.06+m&&d>a-m&&d<b+m)||
    t< -1.92&&t> -11.1-m&&Math.abs(d-stair)<2.43+m||
    t< -9.46+m&&t> -18.61-m&&d>11.54-m&&d<23.1+m;
}

export function stepLift(x,z,ground){
  // A shoe spans the 18 cm grass joints between the stepping stones.
  if(x> -1166&&x< -1156&&z>129&&z<134&&onStones(x,z,0))return stoneRise;
  if(x< -1193||x> -1165||z<112||z>146)return 0;
  const [d,t]=linkFrame(x,z);
  if(pads.some(([a,b,s])=>d>=a&&d<=b&&t*s>=2.75&&t*s<=5.83))return .142;
  if(d>=deck[0]&&d<=deck[1]&&-t>=deck[2]&&-t<=deck[3])return top-ground(x,z);
  if(t<=-2.75&&t>=-deck[2]&&Math.abs(d-stair)<=pathWidth(-t))
    return stairY(d,-t,ground)-ground(x,z);
  return 0;
}
