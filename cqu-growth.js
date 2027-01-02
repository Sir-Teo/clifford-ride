// What the residents of C区 have let grow: tall shrubs and small fruit trees
// behind the rails, climbers hanging over them, and planting against the
// blank gables. Kinds and heights follow the street views of 2 May 2017.
// Which home has which is illustrative. See docs/cqu-corners.md.
import {wallSeed} from './architecture.js';
import {cquPoint} from './cqu-site.js';
import {cquApproaches} from './cqu-gardens.js';
import {cquCars} from './cqu-parking.js';
import {looseCrown,looseStrip,tones} from './loose-planting.js';
import {gasRiser,wallFrame} from './facade-kit.js';

// Rows of bicycles at the corners of 五街 and 十四街 with 福荫路, along the
// south kerb. Stops 09004800121705021610441989B and 09004800121705021609071799B.
export const cornerBikes=[[418.2,-448.75,-.02,9],[418.6,-81.3,-.02,13]];

const leaf=[[.5,.72,.38],[.62,.86,.44],[.42,.62,.36],[.74,.94,.44],[.56,.7,.46]];
const bloom=[[2.3,.55,.5],[2.1,.5,1.05],[2.2,1.25,.5]];
// The clear glass roofs start at 2.97 m. Keep crowns below them.
export const sheltered=(s,side)=>wallSeed(s.seed,59+side)%100<(s.n>=17?17:29);

export function gardenGrowth(W){
  const {D,ground,buf,lin,compact}=W,items=[],sites=D.cqu?.sites;
  if(!sites)return items;
  const cars=cquCars();
  const bark=['#5d5244','#6b6255','#4b4238'].map(lin),uv=[[0,0],[.1,0],[.1,.6],[0,.6]];
  // A forked stem of three flat sides, mostly hidden in its own leaves.
  const stem=(x,y,z,X,Y,Z,r,c)=>{
    const B=buf('plain',x,z);
    for(let i=0;i<3;i++){
      const a=i*2.094,b=a+2.094,m=a+1.047,p=(t,k,x,y,z)=>[x+r*k*Math.cos(t),y,z+r*k*Math.sin(t)];
      B.quad(p(b,1,x,y,z),p(a,1,x,y,z),p(a,.6,X,Y,Z),p(b,.6,X,Y,Z),[Math.cos(m),0,Math.sin(m)],uv,c);
    }
  };
  for(const {s,gate} of cquApproaches(sites,ground).entries)for(const side of [-1,1]){
    const k=wallSeed(s.seed,131+side),r=i=>(wallSeed(k,i,7)%1000)/999,a=s.width/2;
    const put=(u,v,y,size,tall,c,i)=>{
      const [x,z]=cquPoint(s,side*u,v);
      items.push({x,z,y,k:2,s:size,stretch:tall,azimuth:r(i+40)*6.28,c});
      return [x,z];
    };
    const out=[0,s.side],hue=i=>[tones.weed,tones.dark,tones.moss,tones.lime][(k>>5)+i&3];
    const line=(u,v,y)=>t=>{const [x,z]=cquPoint(s,side*(u+t),v);return [x,y,z]};
    const roof=sheltered(s,side),top=s.base+(s.pitched?1.05:1.72),kind=k%20;
    const green=i=>leaf[(k>>4)+i*3&7]??leaf[i%5],span=a-2.35;
    if(s.road!==4&&kind<6&&!roof){
      // One small tree, its crown a metre or so above the rail.
      const u=2.1+span*(.2+.6*r(1)),v=gate-.72,h=s.base+(s.pitched?1.5:2.05)+.65*r(2);
      const [x,z]=cquPoint(s,side*u,v),R=.8+.3*r(3);
      stem(x+.05,s.base-.1,z,x,h+.5,z,.05+.02*r(5),bark[k%3]);
      looseCrown(W,x,h-.35,z,R,1.5+.6*r(4),hue(0),k);
      if(!compact)put(u-.5+r(10),v,s.base-.05,.55,1.3,green(2),4);
    }else if(s.road!==4&&kind<11){
      // A bank of shrubs pressing through the bars.
      const h=(roof?1.25:1.5)+.6*r(1),l=(span+.3)*(.6+.4*r(2));
      looseStrip(W,line(1.9,gate-.62,s.base-.05),l,out,{h,w:.42,tone:hue(0),seed:k});
      for(let i=0;i<(compact?1:2);i++)
        put(1.95+(l-.2)*(i+.25+.5*r(i+11))/2,gate-.62,s.base-.05,.66+.26*r(i+19),(roof?.9:1.2)+.5*r(i+23),green(i),i);
    }else if(kind<(s.pitched?17:16)){
      // Climbers lie along the rail and hang down the street side.
      const from=1.7+r(30)*.4,l=(a-.3-from)*(.7+.3*r(31));
      looseStrip(W,line(from,gate-.1,top-.1),l,out,{h:.55+.35*r(32),w:.34,hang:true,
        tone:(k>>9)%11===0?tones.bougainvillea:hue(1),seed:k});
    }else if(!compact&&kind<18)
      put(2.1+span*r(1),gate-.66,s.base-.05,.6+.2*r(2),1.3+.5*r(3),green(1),1);
  }
  for(const {s,gate} of cquApproaches(sites,ground).entries)for(const side of [-1,1]){
    // Weeds and creeping shrubs over the foot of the garden wall. A parked
    // car holds them back to the wall.
    const k=wallSeed(s.seed,151+side),a=s.width/2,u0=1.62,l=a-u0-.1,[cx,cz]=cquPoint(s,side*(u0+l/2),gate+1.2);
    const car=cars.some(c=>Math.abs(c.x-cx)<l/2+2.3&&Math.abs(c.z-cz)<1.9);
    const n=[Math.sin(Math.atan(s.slope))*-s.side,s.side];
    looseStrip(W,t=>{const [x,z]=cquPoint(s,side*(u0+t),gate+.12);return [x,ground(x,z)+.05,z]},l,n,
      {h:(s.road===4?.78:.36)+.07*(k%5),w:car?.2:.36+.05*(k%4),tone:[tones.weed,tones.moss,tones.dark,tones.weed,tones.lime][k%5],gaps:k%3?.05:.2,seed:k});
    // Gas risers stand in the planting beside a gate pier.
    if(side<0&&k%4===0){
      const [x,z]=cquPoint(s,side*1.95,gate+.06);
      gasRiser(wallFrame(W,x,z,0,s.side),0,ground(x,z)+.05,2+k%3);
    }
  }
  // Against the free ends. Shrubs along the foot, and thin clumps such as
  // the palms and the papaya in the gap on 五街 on about one gable in three.
  for(const s of sites)for(const d of [-1,1]){
    if(!(d<0?s.first:s.last))continue;
    const k=wallSeed(s.seed,173+d),r=i=>(wallSeed(k,i,11)%1000)/999,narrow=d>0&&s.x+s.width/2>590||d<0&&s.x-s.width/2<424;
    const o=s.width/2+.1;
    // Both avenues already have a clipped hedge along the gables.
    if(!narrow)looseStrip(W,t=>{const [x,z]=cquPoint(s,d*o,.5+t);return [x,ground(x,z)-.03,z]},10.2,[d,0],
      {h:.5+.35*r(1),w:.5,tone:[tones.dark,tones.moss,tones.weed][k%3],gaps:.25,seed:k});
    if(narrow||k%3)continue;
    for(let i=0;i<(compact?2:3);i++){
      const [x,z]=cquPoint(s,d*(s.width/2+.75+.3*r(i+50)),5.6+1.2*i+.5*r(i+55)),y=ground(x,z),h=2.5+1.9*r(i+60);
      stem(x,y-.1,z,x+.25*r(i+65)*d,y+h+.3,z+.1,.055,bark[(k+i)%3]);
      looseCrown(W,x+.15*d,y+h-.6,z,.75+.25*r(i+70),1.7,tones.moss,k+i);
    }
  }
  return items;
}
