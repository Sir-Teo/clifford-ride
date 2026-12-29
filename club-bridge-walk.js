// West side of the clubhouse. Street surveys in docs/wonderland-bridges.md.
// South edges are the three returns of the clock entrance's granite fan.
import {bollard} from './wonderland-food.js';

const strips=[[621.93,629.39,-811.66],[629.39,631.62,-813.14],[631.62,635.46,-814.25]];
export function atClubWalk(x,z){
  return x>=621.93&&x<635.46&&z>=-835.7&&z<=strips[x<629.39?0:x<631.62?1:2][2];
}

function granite({buf,lin,ground}){
  const at=(x,z)=>[x,ground(x,z)+.099,z];
  for(const [left,right,end] of strips){
    const q=buf('plain',left,end),n=Math.ceil((right-left)/1.4);
    for(let i=0;i<n;i++){
      const x=left+(right-left)*i/n,u=left+(right-left)*(i+1)/n;
      for(let j=0;j<22;j++){
        const z=-835.7+j*1.11;
        if(z>=end)break;
        const v=Math.min(end,z+1.11);
        q.quad(at(x,z),at(x,v),at(u,v),at(u,z),[-.095,.995,0],
          [[0,0],[0,v-z],[u-x,v-z],[u-x,0]],lin(j%3===0?'#808584':'#bcbcb5'));
      }
    }
  }
}

// One painted panel for both wine-red door wraps. Promotional wording
// and pictures are omitted. The B1 descent remains behind the façade.
function doors(g,w,h){
  g.save();g.scale(w/620,h/345);
  for(const x of [0,331]){
    g.fillStyle='#522732';g.fillRect(x,0,289,345);
    for(let j=0;j<4;j++){
      g.fillStyle=['#793843','#aa6161','#dabf99','#faf4e4'][j];
      g.beginPath();g.moveTo(x+9,231-j*13);g.lineTo(x+200,62-j*13);
      g.lineTo(x+190,80-j*13);g.fill();
    }
    g.fillStyle='#fff3df';g.font='bold 102px sans-serif';
    g.fillText('B1',x+90,278);g.fillText('↗',x+207,141);
    g.fillStyle='#271c24';g.fillRect(x+144,0,2,345);
  }
  g.restore();
}

export function clubBridgeWalk(site){
  const {box,sign,solid,ground}=site;
  granite(site);
  const ink='#303339',ivory='#eae6dc',wine='#8b3029';
  const wall=(z,y,w,h,c)=>box('plain',635.19,y,z,.51,h,w,c);
  wall(-832,31.77,3.74,4.92,'#232427');
  for(const s of [-1,1]){
    wall(-832+s*2.06,31.75,.42,4.94,ivory);
    box('metal',634.89,32.27,-832+s*.83,.08,3.08,.058,'#8d9091');
  }
  wall(-824.14,31.75,10.67,5.11,ivory);
  box('plain',634.91,31.76,-827.79,.092,3.71,2.91,ink);
  sign('↓ B1',634.89,35.95,-827.79,-Math.PI/2,2.96,1.04,{bg:'#ac3935',fg:'#fff6e3',glow:.58});
  sign('',634.89,33.68,-822.81,-Math.PI/2,6.2,3.45,{bg:ivory,draw:doors,pixelsPerMetre:68});
  // Recessed poster fields between the bridge and the clock.
  for(const [i,c] of ['#b26149','#4699bb','#365585'].entries()){
    const z=-827.6+3.55*i;
    wall(z,37.21,3.47,3.28,ivory);
    box('plain',634.9,37.37,z,.1,2.96,3.13,c);
    for(let j=0;j<3;j++)box('plain',634.84,39.42-j*.24,z-.42+j*.19,.04,.09,1.78-j*.38,'#e3d9bb');
  }
  solid(635.15,-825.86,.46,16.52);

  const x=625.6,z=-820.9,y=ground(x,z)+.099;
  const part=(dx,dz,h,w,H,d,c)=>box('metal',x+dx,y+h,z+dz,w,H,d,c);
  part(0,0,2.78,2.2,.2,7.8,ink);
  part(0,0,2.734,2.06,.046,7.68,ivory);
  for(const s of [-1,1]){
    part(0,s*2.96,-.17,.7,2.91,1.43,ink);
    part(0,s*2.61,.47,.76,2.26,.77,wine);
    for(const side of [-1,1])part(side*.358,s*3.29,.5,.025,1.79,.57,ivory);
    solid(x,z+s*2.96,.74,1.43);
    for(let j=-1;j<=1;j++)part(s*.24,j*.78,-.04,.052,.494,.059,ink);
  }
  for(let j=-1;j<=1;j++)part(0,j*.78,.49,.53,.045,.067,ink);
  part(0,0,.45,.48,.04,2.31,'#878b88');
  solid(x,z,.49,2.31);
  for(const dz of [-5.56,5.56]){
    part(0,dz,-.15,1.93,.25,1.94,'#909086');
    part(0,dz,.1,1.76,.13,1.76,'#577342');
    solid(x,z+dz,1.89,1.89);
  }
  for(const v of [-833.8,-830.8])bollard(site,622.69,v);
  // Black and yellow island below the truss. Retain both routes
  // around the pier, including the gap on the building side.
  const base=ground(630,-832);
  box('plain',630,base-.13,-832,2.1,.46,3.77,ink);
  for(let j=-4;j<=4;j+=2)box('plain',628.945,base,-832+j*.41,.03,.32,.39,'#edb540');
  solid(630,-832,2.1,3.77);
  for(const s of [-1,1]){
    box('plain',630,base+.33,-832+s*1.27,1.9,.32,.95,'#55673c');
  }
  return [{x,z:z-5.56,k:1,s:.59,azimuth:3},
    {x,z:z+5.56,k:1,s:.64,c:[1.24,1.32,1.15],azimuth:1.52}];
}
