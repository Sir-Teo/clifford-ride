// West verge of the lane behind the wire of 学院路: lawn strip, low clipped
// hedge and the spiked garden fence between white piers. Read off the 2017
// circles between z −493 and −160, carried on south in the same rhythm.
// See docs/street-view-school.md.
import {centre} from './xueyuan-edges.js';
import {serviceLane} from './college-road.js';
import {speed20} from './aqu-corner.js';
import {yardWalls,yardHalf} from './villa-garages.js';
import {CylinderGeometry} from './lib/three.module.min.js';

export const laneAxis=z=>centre(z)-12.6;
// Gaps for 十六街 … 一街 and the lattice gate at the north end.
const mouths=[-460.4,-395.8,-350.6,-305.4,-260.2,-215.1,-169.9,-124.7,-96.7,-68.6,-40.6,-12.5,15.5,43.6];
export const laneRuns=[[-496,-465],...mouths.slice(0,-1).map((z,i)=>[z+4.4,mouths[i+1]-4.4])];
// The lattice gate faces the north lane, so the first stretch ends early.
const discs=[[-455.9,224.2],[-345.9,224.1],[-264.6,224],[-246,224],
  [-46.4,223.5],[-38,223.5],[10.9,223.3],[18.2,223.3]],arrows=[[-515.3,225.1],[-301,224],[-243.4,223.8],[-65.4,223.5],[-8.5,223.4],[39.1,223.2],[47.5,223.2]];

export function villaLane(W){
  if(!serviceLane(W.roads[635]))return;
  const {buf,ground,box,cyl,ball,put,at,lin,solid,compact}=W;
  const pale=lin('#8d9294'),stone='#dcd8cd',leaf=[.24,.37,.1],top=[.33,.47,.13],grass=lin('#8fa35a');
  const pier=(x,z,lamp)=>{
    const y=ground(x,z);
    box('plain',x,y-.1,z,.42,1.75,.42,stone);box('plain',x,y+1.65,z,.6,.14,.6,'#e9e5da');
    if(lamp){if(!compact)cyl('metal',x,y+1.79,z,.05,.16,'#55595a',5);ball('white',x,y+2.06,z,.19,'#f3efe2')}
    solid(x,z,.45,.45);
  };
  for(const [a,b] of laneRuns){
    const n=Math.ceil((b-a)/(compact?6:3)),step=(b-a)/n,built=a>-122;
    for(let i=0;i<n;i++){
      const z=a+i*step,Z=z+step,m=(z+Z)/2;
      const p=(o,h,v)=>{const x=laneAxis(v)-o;return [x,ground(x,v)+h,v]};
      const u=built?.78:0;
      const H=buf('hedge',p(4.1,0,m)[0],m),tone=1+.07*Math.sin(m*3.3),c=leaf.map(v=>v*tone),t=top.map(v=>v*tone);
      // Kerb with its lawn strip, then the hedge, .7 m high and wide.
      buf('kerb',p(2.9,0,m)[0],m).quad(p(2.88,.28,z),p(2.88,.28,Z),p(2.88,.1,Z),p(2.88,.1,z),[1,0,0],[[0,0],[1,0],[1,.2],[0,.2]],[.62,.6,.55]);
      buf('kerb',p(2.9,0,m)[0],m).quad(p(3.02,.28,z),p(3.02,.28,Z),p(2.88,.28,Z),p(2.88,.28,z),[0,1,0],[[0,0],[1,0],[1,.2],[0,.2]],[.62,.6,.55]);
      // The long extensions farther south leave room for the hedge alone.
      if(!built)H.quad(p(3.9,.3,z),p(3.9,.3,Z),p(3.02,.28,Z),p(3.02,.28,z),[0,1,0],[[z,0],[Z,0],[Z,.9],[z,.9]],grass);
      const h=(built?.82:.98)+.05*Math.sin(m*1.7),w=.07*Math.sin(m*2.3);
      H.quad(p(3.9+w-u,.2,Z),p(3.9+w-u,.2,z),p(3.95-u,h,z),p(3.95-u,h,Z),[.98,.18,0],[[Z,0],[z,0],[z,.8],[Z,.8]],c,undefined,[.5,.5,1,1]);
      H.quad(p(4.55-u,h,z),p(4.55-u,h,Z),p(3.95-u,h,Z),p(3.95-u,h,z),[0,1,0],[[z,0],[Z,0],[Z,.6],[z,.6]],t);
      if(built&&yardWalls.some(([v])=>Math.abs(v-m)<yardHalf+1))continue;
      // South of 十六街 a second, taller hedge stands in for the bars.
      if(m>-391.4&&m<-374){
        const T=1.72+.06*Math.sin(m*2.9);
        H.quad(p(4.66,.2,Z),p(4.66,.2,z),p(4.72,T,z),p(4.72,T,Z),[1,0,0],[[Z,0],[z,0],[z,1.5],[Z,1.5]],c.map(v=>v*.8),undefined,[.5,.5,1,1]);
        H.quad(p(5.4,T,z),p(5.4,T,Z),p(4.72,T,Z),p(4.72,T,z),[0,1,0],[[z,0],[Z,0],[Z,.7],[z,.7]],t);
        continue;
      }
      buf('rail',p(4.8,0,m)[0],m).quad(p(4.8,.45,Z),p(4.8,.45,z),p(4.8,1.72,z),p(4.8,1.72,Z),[1,0,0],[[Z/1.12,0],[z/1.12,0],[z/1.12,1],[Z/1.12,1]],pale);
      // A raised bar pair with a lozenge in every second panel.
      if(!compact&&i%2===0){
        const q=p(4.76,0,m),V=W.V;
        for(const s of [-1,1]){
          box('metal',q[0],q[1]+.45,m+s*.16,.03,1.5,.03,'#85898a');
          for(const u of [0,1])W.beam('metal',V(q[0]+.02,q[1]+1.12+.2*(2*u-1),m),V(q[0]+.02,q[1]+1.12,m+s*.14),.025,.025,'#85898a');
        }
      }
    }
    const x=laneAxis((a+b)/2)-4.35;
    solid(x,(a+b)/2,.95,b-a);
    for(const [z,s] of [[a,1],[b,-1]])pier(laneAxis(z)-4.8,z+s*.1,true);
    const mid=(a+b)/2;if(!built)pier(laneAxis(mid)-4.8,mid,false);
  }
  // Clipped balls in clay pots on two piers of the taller hedge.
  for(const z of [-378.1,-373.7]){
    const x=laneAxis(z)-4.72,y=ground(x,z);
    box('plain',x,y,z,.42,1.72,.42,stone);box('plain',x,y+1.72,z,.56,.1,.56,'#e9e5da');
    cyl('plain',x,y+1.82,z,.2,.26,'#b5794f',compact?6:9,.26);ball('hedge',x,y+2.3,z,.32,[.3,.45,.14]);
  }
  // Three piers with bowls of pink flowers and a brown slatted gate.
  for(const z of [-428.3,-424.7,-420.9]){
    const x=laneAxis(z)-4.8,y=ground(x,z);
    pier(x,z,false);
    cyl('plain',x,y+1.79,z,.16,.24,'#9a6a4c',compact?6:9,.3);ball('hedge',x,y+2.12,z,.3,[.52,.14,.16]);
  }
  {
    const z=-426.5,x=laneAxis(z)-4.95,y=ground(x,z);
    for(let i=0;i<8;i++)box('plain',x,y+.28+.2*i,z,.05,.16,3.1,i%2?'#6b4130':'#734837');
  }
  const post=(x,z,face,colour)=>{
    const y=ground(x,z);
    for(const s of [-1,1])cyl('metal',x,y-.1,z+s*.12,.03,2.25,'#2c2f31',5);
    solid(x,z,.15,.3);
    put('white',new CylinderGeometry(.3,.3,.03,compact?10:16),at(x+.05,y+1.98,z,0,0,Math.PI/2),colour);
    face(x+.07,y+1.98,z);
  };
  for(const [z,x] of discs)post(x,z,(X,y)=>box('white',X,y-.045,z,.02,.1,.44,'#f4f1ea'),'#c3282b');
  for(const [z,x] of arrows)post(x,z,(X,y)=>{
    box('white',X,y-.16,z,.02,.27,.07,'#f2f4f4');
    for(const s of [-1,1])W.beam('white',W.V(X,y+.17,z),W.V(X,y+.02,z+s*.13),.02,.06,'#f2f4f4');
    // The southern streets carry the small 20 plate below the arrow.
    if(z>-70)W.sign('',X-.01,y-.56,z,Math.PI/2,.48,.48,{draw:speed20,streetPlate:true,pixelsPerMetre:150,glow:.08});
  },'#1f56a8');
}

const laneCars=[[-228.6,'#dcdcd8'],[-212.4,'#16181a'],[-202,'#1b1d20'],[-182,'#a9adaf'],[-176.5,'#e2e2de'],
  [-163,'#b4b7b8'],[-157,'#6a5a4c'],[-119.5,'#17191c'],[-111.9,'#b2b5b6'],[-103.5,'#1c1e22'],[-92.5,'#4e4136'],
  [-87,'#e0e0dc'],[-81.3,'#6d1f22'],[-63.4,'#e4e4e0'],[-35.9,'#17191b'],[-29.5,'#dedfdb'],[-9.4,'#25282b'],
  [2.6,'#dcdcd8'],[24.3,'#8f9495'],[29.7,'#1b1d20'],[35.2,'#141618']];
const rgb=c=>[1,3,5].map(i=>(parseInt(c.slice(i,i+2),16)/255)**2.2);

// Shrubs and trees of the imported lane edge. The bushes give way to the
// clipped hedge, trees step back into the gardens, and about every second
// car of the row stays, now at the kerb of the lane.
export function laneItems(items,roads){
  if(!serviceLane(roads[635]))return;
  let n=0,write=0;
  const south=t=>t.z>-234;
  const drop=new Set(),ghosts=[0,0,0];
  for(const t of items){
    if(t.z<-500||t.z>(t.k===4?58:46)||t.x<216.6||t.x>229.6||t.y!==undefined)continue;
    const o=laneAxis(t.z)-t.x,open=mouths.some(z=>Math.abs(z-t.z)<7.2);
    if(t.k===2&&o<5.6||t.k===0&&o<1)drop.add(t);
    else if(t.k===0&&o<5.2){t.x=laneAxis(t.z)-6.3;delete t.crownPose}
    else if(t.k===4&&t.x>222&&!t.c&&!t.vehicle){
      if(south(t)||open||n++%2||items.some(q=>q!==t&&q.k===4&&q.c&&Math.abs(q.z-t.z)<6&&Math.abs(q.x-t.x)<4))t.gone=true;
      else{t.x=laneAxis(t.z)-1.62;delete t.lift}
    }
  }
  // Keep every later random draw, as vergeItems does.
  for(const t of items){
    if(drop.has(t)){if(!t.c&&t.azimuth===undefined)ghosts[t.k]+=1+(t.ghosts||0);continue}
    if(ghosts[t.k]){t.ghosts=(t.ghosts||0)+ghosts[t.k];ghosts[t.k]=0}
    items[write++]=t;
  }
  items.length=write;
  // Cars seen through the gaps of the bushes from z −215 southwards. Those
  // passing a mouth stood there in 2017 as well.
  for(const [i,[z,c]] of laneCars.entries())
    items.push({x:laneAxis(z)-1.62,z,k:4,s:i%3===1?Math.PI:0,parkModel:i%4===2?4:1,c:rgb(c)});
}
