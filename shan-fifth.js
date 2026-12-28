import {at} from './road-surface.js';
// The grey pedestrian lane and perforated verge share a light stone
// band. Use one repeating sheet so the joints stay aligned on bends.
import {DataTexture,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter,
  SRGBColorSpace,MeshStandardMaterial} from './lib/three.module.min.js';
import {paintRect} from './road-markings.js';
import {roadBrush} from './road-brush.js';
import {fifthZ} from './shan-fifth-plan.js';
import {endHome} from './shan-west-homes.js';
import {utility} from './shan-east-bays.js';
import {fitYue} from './yue-site.js';
import {hupanEnv} from './hupan-kit.js';
import {hanger,ovals,wheelie,lantern} from './shan-walk-kit.js';

function tile(){
  const w=264,h=288,pixels=new Uint8Array(w*h*4);
  for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++){
    const fleck=((i*j*27+37*i+83*j)%23)-11;
    let value=0,growth=0;
    if(i>=184){
      const u=(i-184)%6,v=j%6,a=Math.floor((i-184)/6),b=Math.floor(j/6);
      const stain=(a*61+b*11+a*b*7)%41-20;
      const hole=u>0&&u<5&&v>0&&v<5;
      value=(hole?73+(v===4?-18:0):u===0||v===0?122:146)+stain*.67;
      growth=hole?(.61+stain*.014):.085;
    }else if(i<15||i>=165||j<14){
      const along=j<14&&i>=15&&i<165;
      const joint=along?(i-15)%25===0:(j+6)%24===0;
      value=joint?137:174+5*Math.sin(Math.floor((along?i:j)/24)*9.79);
    }else{
      const a=Math.floor((i-15)/10),b=Math.floor((j-14)/10);
      const u=(i-15)%10,v=(j-14)%10;
      const joint=u===0||v===0||((a+b)%2?v===5:u===5);
      value=joint?94:130+(a*53+b*91+a*b*13)%29-14+(v===1?9:0);
    }
    pixels[k++]=value+fleck+5;
    pixels[k++]=value+fleck+13*growth;
    pixels[k++]=value+fleck-8-22*growth;
    pixels[k++]=255;
  }
  const map=new DataTexture(pixels,w,h);
  map.wrapT=RepeatWrapping;map.colorSpace=SRGBColorSpace;
  map.magFilter=LinearFilter;map.minFilter=LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
  map.onUpdate=()=>{map.image.data=null;map.onUpdate=null};
  return new MeshStandardMaterial({map,roughness:.93});
}

export function fifthPaving({buf,lin,mats},r,surface){
  const start=r.L[1]+3.92,end=r.len-2.13;
  const batch=buf('shanFifth',-1247,106),first=batch.nv;
  mats.shanFifth??=tile();
  // Project the brick strip onto the actual triangles of the road.
  // The relief correction and riding surface stay shared with road 12.
  paintRect(batch,surface,start,end,-2.75,2.75);
  const firstX=at(r,start)[0],lastX=at(r,end)[0],courses=Math.round((end-start)/6);
  for(let i=first;i<batch.nv;i++){
    const x=batch.P[3*i],z=batch.P[3*i+2];
    const lo=fifthZ(x,-2.75),hi=fifthZ(x,2.75);
    batch.U[i*2]=(hi-z)/(hi-lo);
    batch.U[i*2+1]=(firstX-x)*courses/(firstX-lastX);
  }
  // Turn down the outside edges. There is no high kerb between the
  // footpath, the planted verge and the short apartment approaches.
  const {batch:lane,stations,cols}=surface;
  for(const side of [-1,1]){
    const point=i=>{
      const k=(surface.first+i*cols.length+(side>0?cols.length-1:0))*3;
      return [lane.P[k],lane.P[k+1]+.009,lane.P[k+2]];
    };
    const lower=([x,y,z])=>[x,y-.25,z];
    for(let i=1;i<stations.length;i++){
      const d=stations[i-1],D=stations[i];
      if(D<=start||d>=end)continue;
      const a=point(i-1),b=point(i);
      const sample=t=>a.map((x,k)=>x+(b[k]-x)*(t-d)/(D-d));
      const l=sample(Math.max(d,start)),h=sample(Math.min(D,end));
      const [left,right]=side>0?[h,l]:[l,h];
      const [x,z,u,v]=at(r,(d+D)/2);
      buf('plain',x,z).quad(left,right,lower(right),lower(left),[-side*v,0,side*u],
        [[0,0],[1,0],[1,1],[0,1]],lin('#aaa399'));
    }
  }
  const line=roadBrush(surface,buf('plain',-1192,106.6),lin('#d7a63b'));
  const a=start-1.54,b=start-.21,l=-2.41,h=1.22;
  for(const d of [a,b])line(d,l,d,h);
  for(const t of [l,h])line(a,t,b,t);
  line(a,l,b,h);line(a,h,b,l);
}

const title={fifth:{number:'五',street:'5TH STREET',side:1,bold:true}};
export function makeShanFifth(e,sites,compact=false){
  if(!sites?.length)return [];
  endHome(e,sites[14],compact);
  const home=fitYue(sites[14],e.ground);
  utility(hupanEnv(e,home),home);
  lantern(e,-1200.43,80.62);
  const {box,walls,ground}=e;
  ovals(e,title,'shanFifthPlate');
  // The east-facing plate catches direct sun at the top of the hill.
  if(e.mats.shanFifthPlate){
    e.mats.shanFifthPlate.color.setScalar(.64);
    e.mats.shanFifthPlate.roughness=.98;
  }
  hanger(e,'fifth',title,'shanFifthPlate',-1196.87,110.4);
  for(const [j,k] of ['blue','ink','blue'].entries())
    wheelie(e,-1195.42,110.18+j*.626,k,1);
  // Separate the scooter strip from the footway. The two inner posts
  // are shifted apart enough for the bike to ride the central line.
  for(const t of [-2.46,-1.21,1.21,1.97,2.6]){
    const x=-1194.85,z=fifthZ(x,t),y=ground(x,z);
    box('metal',x,y+.08,z,.076,.87,.076,'#b8b8af');
    box('metal',x,y+.95,z,.091,.037,.091,'#d1d1ce');
    walls.push([x-.051,z,x+.051,z]);
  }
  for(const t of [-2.74,2.74]){
    const x=-1193.17,z=fifthZ(x,t),y=ground(x,z)+.12;
    box('metal',x,y,z,.31,.107,.31,'#3c3830');
    for(let j=0;j<4;j++)
      box('metal',x,y+.107+j*.192,z,.124,.192,.124,j%2?'#282721':'#e3ad29');
    walls.push([x-.105,z,x+.105,z]);
  }
  const plants=[];
  // Low shrubs fill the strip between the parked cars and the three lights.
  for(let j=-5;j<=5;j++)plants.push({x:-1199.33+.135*Math.sin(j*1.73),
    z:home.z+j*.664,k:2,s:.752+.051*Math.cos(3.18*j),
    azimuth:j*1.93,c:j%3?[.96,1.23,.59]:[1.24,1.45,.79]});
  for(const [i,x] of [-1205.58,-1206.83,-1218.55,-1219.97,-1221.19,-1222.56,-1231.66,
    -1232.85,-1234.07,-1252.9,-1254.11,-1275.14,-1276.42,-1277.67,-1283.35,-1284.59].entries()){
    const bearing=Math.atan(fifthZ(x+.5)-fifthZ(x-.5));
    plants.push({x,z:fifthZ(x,-2.014),k:5,s:Math.PI-bearing-.58+Math.cos(i*1.6)*.081,
      c:i%6===0?[.35,.064,.049]:i%3?[.04,.044,.053]:[.12,.133,.16]});
  }
  for(const [i,x] of [-1199.88,-1207.39,-1222.23,-1232.31,-1245.14,-1257.71,-1264.07,
    -1274.16,-1284.8,-1290.15,-1299.07].entries()){
    const z=fifthZ(x,4.3+.74*Math.sin(i*2.09));
    plants.push({x,z,k:0,s:.99+.044*(i%4),stretch:1.12,azimuth:i*2.76,c:[.86,1.06,.89]});
    for(let j=-3;j<=3;j++){
      const a=x+.752*j;
      plants.push({x:a,z:fifthZ(a,3.74+.15*Math.sin(j*1.72)),k:2,s:.8+.04*Math.abs(j),
        azimuth:2.61*j,c:i%4?[1.11,1.32,.74]:[1.51,.47,.56]});
    }
  }
  // The bicycle footage shows a hedge behind the parked scooters.
  // Keep the path to each of the four w3 entrance flights unobstructed.
  for(const [i,x] of [-1206.44,-1224.58,-1235.23,-1249.64,-1263.39,
    -1276.19,-1287.93,-1301.22].entries()){
    plants.push({x,z:fifthZ(x,-5.46),k:0,s:.96+.07*(i%3),azimuth:i*2.37,
      stretch:1.18,c:[.8,1.02,.86]});
    for(let j=-4;j<=4;j++){
      const a=x+.73*j;
      plants.push({x:a,z:fifthZ(a,-3.89+.18*Math.sin(j*1.9)),k:2,
        s:.78+.032*(j+4),azimuth:j*1.93,c:i%3?[.84,1.13,.71]:[1.35,.52,.59]});
    }
  }
  return plants;
}
