// South entrance on 鸿福路. The in-game grade is continuous through
// this recess. Source views and the limit of the survey are in estate-north-gaps.
import {parkingMouth} from './wonderland-parking.js';
const edge=x=>-622-(x-268.3)*2.9/295.5;
const recess=[[473.5,edge(473.5)],[473.5,-638],[470.3,-638],[470.3,-652],[465,-652],
  [465,-660],[470.3,-660],[470.3,-662],[485.6,-662],[485.6,-638],[481.8,-638],[481.8,edge(481.8)]];
const west=[268.3,-622],east=[563.8,-624.9];
const front=([x,z,X,Z])=>x===west[0]&&z===west[1]&&X===east[0]&&Z===east[1];

export function wonderCourtRing(p){
  return front([...p[4],...p[5]])?[...p.slice(0,5),...recess,...p.slice(5)]:p;
}

export function openWonderCourt(walls){
  const i=walls.findIndex(front);
  if(i<0)return;
  const line=[west,...recess,east];
  walls.splice(i,1,...line.slice(1).map((b,j)=>[...line[j],...b]));
}

export function wonderCourt({buf,box,lin,ground,sign,cyl,solid,plants},top){
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  const sheet=(a,b,low,high,c,mat='plain',tile=0)=>{
    const [x,z]=a,[X,Z]=b,l=Math.hypot(X-x,Z-z);
    buf(mat,(x+X)/2,(z+Z)/2).quad([x,low,z],[X,low,Z],[X,high,Z],[x,high,z],
      [(z-Z)/l,0,(X-x)/l],mat==='streetWindow'?
      [[tile+.003,0],[tile+.997,0],[tile+.997,1],[tile+.003,1]]:uv,lin(c));
  };
  sheet(west,recess[0],18,top,'#332e2b');
  sheet(recess.at(-1),east,18,top,'#332e2b');
  sheet(recess[0],recess.at(-1),31.49,top,'#332e2b');
  for(let i=1;i<recess.length;i++)sheet(recess[i-1],recess[i],23,top,'#cb976e');

  // A grey carriage strip with pale flanks continues past the soffit.
  const strip=(x,X,z,Z,c)=>{
    const pt=(a,b)=>[a,ground(a,b)+.098,b];
    buf('pave',x,z).quad(pt(x,z),pt(X,z),pt(X,Z),pt(x,Z),[0,1,0],
      [[0,0],[(X-x)/2,0],[(X-x)/2,(z-Z)/2],[0,(z-Z)/2]],lin(c));
  };
  for(let z=-624;z>-662;z-=2){
    if(z<=-652&&z>-660){
      strip(465,470.3,z,z-2,'#383434');
      strip(470.3,475,z,z-2,'#646568');
    }else strip(z>-638?473.5:470.3,475,z,z-2,'#dacaba');
    strip(475,480.45,z,z-2,'#646568');
    strip(480.45,z>-638?481.8:485.6,z,z-2,'#dacaba');
  }
  const beam=(x,y,z,w,h,d,col)=>box('plain',x,y,z,w,h,d,col,0);
  beam(477.65,31.48,-628,8.34,.28,8.2,'#af4437');
  beam(477.65,31.48,-635,8.34,.28,6.2,'#e1c4a3');
  for(const x of [473.72,481.58])for(const z of [-628,-636.8]){
    beam(x,26,z,.66,5.5,.75,'#b53831');
    solid(x,z,.66,.75);
  }
  const colors=['#f6ae37','#de5948','#62b4c8','#92be60'];
  for(let j=0;j<4;j++)for(let i=0;i<7;i++){
    const x=474.65+i,z=-625-j*1.78;
    cyl('plain',x,31.12,z,.13,.19,colors[(i+3*j)%4],8,.28);
    cyl('plain',x,31.31,z,.28,.17,colors[(i+3*j)%4],8,.14);
  }
  for(let i=0;i<6;i++){
    const x=476.06,z=-630-i*3.94,y=ground(x,z)+.098;
    for(let j=0;j<4;j++)beam(x,y+j*.126,z,.42-j*.036,.126,.42-j*.036,j%2?'#e9b533':'#302e30');
    solid(x,z,.42,.42);
  }
  // The east shop row continues past the west-facing parking turn.
  for(const side of [-1,1]){
    const x=side>0?485.6:470.3;
    const glass=(x,z,l,b,t,variant)=>sheet([x,z-side*l/2],[x,z+side*l/2],b,t,
      '#8c8684',variant==null?'storeUpper':'streetWindow',variant);
    for(let i=0;i<2;i++)glass(side>0?481.74:473.56,-630.42-3.83*i,3.55,26.82-.25*i,30.46,i+4);
    beam(x-side*.89,34.3,-646,1.82,.26,16,'#eddfca');
    for(let i=0;i<(side>0?6:4);i++){
      const z=-640-i*4;
      if(side<0&&i===3){
        glass(x+.12,-651,1.76,25.72,30.17,3);
        beam(x+.12,30.17,-651,.42,1.18,2,'#6a4739');
        continue;
      }
      glass(x-side*.12,z,3.62,26.5-i*.25,30.17,side>0?5:i);
      beam(x-side*.08,25.45,z,.18,4.84,.083,'#383634');
      beam(x-side*.12,30.17,z,.42,1.18,4,side>0?'#402e2c':'#6a4739');
      glass(x-side*.12,z,3.62,31.44,34.1);
    }
  }
  sheet([470.3,-652],[470.3,-660],29.5,top,'#cb976e');
  parkingMouth({sign,plants,ground,solid},sheet,beam);
  beam(478,31.4,-661.68,15.2,.24,.68,'#dfc6a1');
  for(let i=0;i<4;i++){
    const a=470.62+i*3.77;
    sheet([a,-661.88],[a+3.4,-661.88],25.21,30.12,'#847e75','streetWindow',i+2);
  }
  // Round ventilation ports on the ochre bridge face, west planting beds.
  beam(477.65,31.48,-638.17,8.45,1.14,.37,'#be8b53');
  for(let i=0;i<7;i++){
    const x=474.27+i*1.12;
    for(const [r,z,c] of [[.32,-638.37,'#e8c690'],[.23,-638.4,'#292529']]){
      const pt=j=>[x+r*Math.cos(j*Math.PI/4),32.07-r*Math.sin(j*Math.PI/4),z];
      for(let j=1;j<7;j+=2)buf('plain',x,z).quad(pt(0),pt(j),pt(j+1),pt(j+2),[0,0,-1],uv,lin(c));
    }
  }
  for(const z of [-642,-648]){
    const x=473.25,y=ground(x,z);
    beam(x,y-.1,z,1.44,.53,1.44,'#685747');
    solid(x,z,1.44,1.44);
    for(let j=0;j<5;j++)plants.push([x+.42*Math.cos(j*1.25),z+.42*Math.sin(j*1.25),y+.39,.64,[1.26,1.37,.77]]);
    plants.push([x,z,y+.4,1.65,[.88,1.14,.63]]);
  }
  sign('BURGER KING  汉堡王',485.23,30.75,-644,-Math.PI/2,9.6,.97,{fg:'#fff1d6',glow:1.15});
}

// Grade of the apron and the short return up onto the pavement.
export function wonderCourtLift(x,z){
  if(x>=465&&x<470.3&&z>=-660&&z<=-652)return .098;
  if(z< -662||z> -616.7||x<470.3||x>485.6)return 0;
  if(z> -638&&(x<473.5||x>481.8))return 0;
  return .098+.14*Math.max(0,Math.min(1,(z+617.68)*1.5));
}
