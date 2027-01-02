// What the residents of C区 have let grow: tall shrubs and small fruit trees
// behind the rails, climbers hanging over them, and planting against the
// blank gables. Kinds and heights follow the street views of 2 May 2017.
// Which home has which is illustrative. See docs/cqu-corners.md.
import {wallSeed} from './architecture.js';
import {cquPoint,vergeKerb} from './cqu-site.js';
import {cquApproaches,frontLine,gasMeters,sheltered} from './cqu-gardens.js';
import {climber,looseStrip,smallTree,tones} from './loose-planting.js';
import {gasRiser,wallFrame} from './facade-kit.js';

// Rows of bicycles at the corners of 五街 and 十四街 with 福荫路, along the
// south kerb, and under the trees either side of the north gate on 一街. Stops
// 09004800121705021610441989B, 09004800121705021609071799B and 09004800121705021545261839B.
export const cornerBikes=[[418.4,-448.15,-.02,9],[419.4,-80.35,-.02,13],[583.4,-578.95,0,9],[613.2,-579.08,0,8]];

const leaf=[[.5,.72,.38],[.62,.86,.44],[.42,.62,.36],[.74,.94,.44],[.56,.7,.46]];
const bloom=[[2.3,.55,.5],[2.1,.5,1.05],[2.2,1.25,.5]];
// The clear glass roofs start at 2.97 m. Keep crowns below them.
export {sheltered};

export function gardenGrowth(W){
  const {D,ground,compact}=W,items=[],sites=D.cqu?.sites;
  if(!sites)return items;
  for(const {s,gate} of cquApproaches(sites,ground).entries)for(const side of [-1,1]){
    const k=wallSeed(s.seed,131+side),r=i=>(wallSeed(k,i,7)%1000)/999,a=s.width/2;
    const put=(u,v,y,size,tall,c,i)=>{
      const [x,z]=cquPoint(s,side*u,v);
      items.push({x,z,y,k:2,s:size,stretch:tall,azimuth:r(i+40)*6.28,c});
      return [x,z];
    };
    const out=[0,s.side],hue=i=>[tones.weed,tones.dark,tones.moss,tones.lime][(k>>5)+i&3];
    const line=(u,v,y)=>t=>{const [x,z]=cquPoint(s,side*(u+t),v);return [x,y,z]};
    const roof=sheltered(s,side),F=frontLine(s,gate,ground,side),kind=k%20;
    const green=i=>leaf[(k>>4)+i*3&7]??leaf[i%5],span=a-2.35;
    if(s.road!==4&&kind<6&&!roof){
      // One small tree, its crown a metre or so above the rail.
      const u=2.1+span*(.2+.6*r(1)),[x,z]=cquPoint(s,side*u,gate-.72);
      smallTree(W,x,s.base,z,{h:F.coping(side*u)+F.rail-s.base+.3+.6*r(2),r:.8+.3*r(3),
        crown:1.5+.6*r(4),girth:.05+.02*r(5),lean:[.3*r(6)-.15,0],tone:hue(0),seed:k%997});
      looseStrip(W,line(1.9,gate-.5,s.base-.05),span*.9,out,{h:1.2+.5*r(7),w:.5,tone:hue(2),seed:k+3,gaps:.15});
    }else if(s.road!==4&&kind<11){
      // A bank of shrubs pressing through the bars.
      // Most have long outgrown the fence.
      const h=(roof?1.5:2.05)+.75*r(1),l=(span+.3)*(.7+.3*r(2));
      looseStrip(W,line(1.9,gate-.75,s.base-.05),l,out,{h,w:.62,tone:hue(0),seed:k});
      if(!compact)looseStrip(W,line(1.95,gate-.35,s.base+.35),l*.85,out,{h:h*.62,w:.5,tone:hue(1),seed:k+5,gaps:.2});
      for(let i=0;i<(compact?1:2);i++)
        put(1.95+(l-.2)*(i+.25+.5*r(i+11))/2,gate-.62,s.base-.05,.66+.26*r(i+19),(roof?.9:1.2)+.5*r(i+23),green(i),i);
    }else if(kind<(s.pitched?17:16)){
      // Climbers root behind the wall, cover the bars and spill over them.
      const from=1.7+r(30)*.4,l=(a-.3-from)*(.7+.3*r(31));
      climber(W,t=>{const u=side*(from+t),[x,z]=cquPoint(s,u,F.v);return [x,F.coping(u)+F.rail+.02,z]},l,out,
        {soil:s.base,h:Math.min(F.rail+.25,.5+.35*r(32)),w:.3,tone:(k>>9)%11===0?tones.bougainvillea:hue(1),seed:k%997});
    }else if(!compact&&kind<18)
      put(2.1+span*r(1),gate-.66,s.base-.05,.6+.2*r(2),1.3+.5*r(3),green(1),1);
  }
  for(const {s,gate} of cquApproaches(sites,ground).entries)for(const side of [-1,1]){
    // Loose shoots and creepers along the face of the kerb hedge, and weeds
    // over the foot of the wall on 绿怡南路.
    const k=wallSeed(s.seed,151+side),a=s.width/2,verge=vergeKerb(s),gas=gasMeters(s,side);
    const u0=verge?gas?2.36:1.4:1.62,l=a-u0-.1,d=verge?.8:.12,up=verge?.2:.05;
    const n=[Math.sin(Math.atan(s.slope))*-s.side,s.side];
    looseStrip(W,t=>{const [x,z]=cquPoint(s,side*(u0+t),gate+d);return [x,ground(x,z)+up,z]},l,n,
      {h:(s.road===4?.78:.34)+.07*(k%5),w:verge?.3+.04*(k%4):.36+.05*(k%4),tone:[tones.weed,tones.moss,tones.dark,tones.weed,tones.lime][k%5],gaps:k%3?.05:.2,seed:k});
    // Gas risers stand in the planting beside a gate pier.
    if(gas){
      const [x,z]=cquPoint(s,side*1.93,gate+.06);
      gasRiser(wallFrame(W,x,z,0,s.side),0,ground(x,z)+(verge?.2:.05),2+k%3);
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
      const [x,z]=cquPoint(s,d*(s.width/2+.75+.3*r(i+50)),5.6+1.2*i+.5*r(i+55)),h=2+1.9*r(i+60);
      smallTree(W,x,ground(x,z),z,{h,r:.75+.25*r(i+70),crown:1.7,lean:[.25*r(i+65)*d,.1],tone:tones.moss,seed:(k+i)%997});
    }
  }
  return items;
}
