// Blank ends of the C区 terraces, dressed with the shared wall parts.
// Filmed along 福荫路 and 福华路 on 2 May 2017. See docs/cqu-corners.md.
import {wallSeed} from './architecture.js';
import {cquPoint} from './cqu-site.js';
import {looseStrip,tones} from './loose-planting.js';
import {condenser,eyebrow,gasRiser,ledge,sideDoor,wallFrame,wear} from './facade-kit.js';

// Ground floor of the gables on 福华路 north of 七街, by strip and side.
// World z of each opening: door [z, canopy width], meters, window [z, width,
// frame], a post box and a pair of lanterns. Measured from the stops in
// docs/fuhua-courts.md. The door of 3:1 is inferred from its neighbours.
const ends={
  '2:-1':{door:[-522.2,2.3],meters:-523.55,unit:[[-523.5,4.75],[-523.5,7.9]],win:[-518.9,1.66,'#3b3d3c',2.15,1.15],
    up:[[-520.3,.55,'#3b3d3c',7.2,1],[-522.1,1.33,'#3b3d3c',4.05,1.5]]},
  '2:1':{door:[-506.2,2.35],meters:-504.95,win:[-509.6,1.95,'#e6e8e6']},
  '3:-1':{unit:[[-484.4,2.35]],vine:-483},
  '3:1':{door:[-466.2,2.6],meters:-464.9},
  '4:-1':{door:[-442.2,2.8],unit:[[-437.2,2.35]]},
  '4:1':{door:[-424.9,3.1],meters:-423.6,post:-423.55,win:[-428.9,1.95,'#4a3a22']},
  '5:-1':{win:[-400.6,1.9,'#4a3a22']},
  '9:-1':{high:-242.3},
  '5:1':{door:[-383.6,2.8],lanterns:true},
  // 09004800121705021546076249B. Two units one over the other, then singles.
  '6:1':{unit:[[-359.3,2.75,1],[-359.5,5.85],[-359.5,8.97]],up:[[-357.5,.5,'#4b3f36',1.85,1.05],[-357.5,.5,'#4b3f36',3.2,.5],
    ...[4.8,7.92,11.04].map(y=>[-357.7,.8,'#4b3f36',y,.95])]},
};
export const gableEnds=(s,d)=>d>0&&s.x+s.width/2>590&&ends[s.n+':'+s.side]||null;
// The first storey with the usual gable casement.
export const plainFrom=(s,d)=>{const e=gableEnds(s,d);return e?e.high||e.up?s.floors:1:0};

export function cquGables(W){
  const {D,compact}=W,sites=D.cqu?.sites;
  if(!sites)return;
  for(const s of sites)for(const d of [-1,1]){
    if(!(d<0?s.first:s.last))continue;
    const k=wallSeed(s.seed,191+d),a=s.width/2,[x,z]=cquPoint(s,d*a,0),F=wallFrame(W,x,z,d,0);
    // Along the frame, v metres behind the back wall line.
    const t=-d*s.side,street=x>590||x<424,busy=x>590,own=gableEnds(s,d);
    for(let j=plainFrom(s,d);j<s.floors;j++){
      const y=s.base+j*3.12,q=wallSeed(k,j,3);
      // Concrete eyebrow over each casement and a deeper lip on its sill.
      eyebrow(F,t*3.73,y+2.6);
      if(!compact)F.block('plain',t*3.73,.23,y+1.16,1.24,.07,.2,ledge);
      wear(F,1,t*(3.73+.2*(k>>j&1)),y+1.15,1.1,j?1.5:1.1,k>>j&1);
      // Most gables along the avenues carry a unit on every other floor.
      if(!j||q%5>(street?2:0))continue;
      condenser(F,t*(busy?1.9:q%2?5.5:1.9),y+.82,{foot:Math.max(s.foundation,s.base-.2),
        hood:q%3>0,stack:q%4<2&&j<s.floors-1?1:0,tone:q%7<4?[.77,.78,.74]:[.62,.63,.58],flip:k&1});
    }
    // Runs from the coping.
    const top=s.base+s.floors*3.12;
    wear(F,0,t*(1.6+(k>>3)%3),top-.03,2.9,4.2,k&2);wear(F,0,t*(7.4+(k>>5)%3),top-.03,3,4.6,k&4);
    if(!compact&&k%4===1){
      F.block('plain',t*.95,.1,s.base+1.05,.44,.62,.2,'#a5a69c');
      F.block('metal',t*.95,.05,s.base+1.67,.05,2.2,.05,'#aaa99f');
    }
    if(k%4===2)gasRiser(F,t*9.1,W.ground(x+d*.2,z+s.side*9.1));
    if(own)fittings(W,F,x,q=>z-q,own);
  }
}

// The frame runs north from the back wall line on this side.
function fittings(W,F,x,u,{door,meters,win,up=[],unit,post,vine,lanterns,high}){
  const g=z=>W.ground(x+.1,z)+.12;
  if(door)sideDoor(F,u(door[0]),g(door[0]),{width:door[1],lanterns,tint:'#54413a',bronze:true});
  if(meters)for(const [i,c] of ['#b9bdb9','#8d9a92'].entries())
    F.block('plain',u(meters)+(i-.5)*.42,.07,g(meters)+1.5+.05*i,.32,.4,.15,c);
  if(post)F.block('plain',u(post),.1,g(post)+.72,.42,.26,.2,'#a68f5e');
  for(const q of win?[win,...up]:up){
    const [z,w,c,lift=1.15,h=1.38]=q,y=g(z)+lift,at=u(z);
    F.block('metal',at,.01,y,w,h,.05,c);
    for(const k of [-.25,.25]){
      const l=at+k*w-w/4+.05,r=at+k*w+w/4-.03;
      F.sheet(W.mats?.dquPane?'dquPane':'plain',l,r,y+.06,y+h-.06,.04,W.mats?.dquPane?[.012,.012,.013]:'#2f3436',[[.0015,.0015],[.248,.0015],[.248,.248],[.0015,.248]]);
      if(c[1]!=='e')F.block('metal',(l+r)/2,.045,y+.06,.03,h-.12,.02,c);
    }
    eyebrow(F,at,y+h+.06,w+.5,.34);F.block('plain',at,.1,y-.07,w+.12,.07,.2,ledge);
    wear(F,1,at,y-.08,w*.8,1.05,z&1);
  }
  for(const [z,y,stack=0] of unit??[])condenser(F,u(z),g(z)+y,{foot:g(z),stack});
  if(high){
    const at=u(high),y=g(high)+2.55;
    F.block('metal',at,.01,y,.72,.62,.05,'#3c3e3c');F.sheet('plain',at-.32,at+.32,y+.04,y+.58,.04,'#23282a');
    for(let i=0;i<4;i++)F.block('metal',at-.27+i*.18,.14,y-.02,.016,.66,.016,'#4d4f4c');
    eyebrow(F,at,y+.7,1.1,.34);F.block('plain',at,.1,y-.07,.85,.07,.2,ledge);wear(F,1,at,y-.08,.7,1.5,0);
  }
  if(vine)for(let i=0;i<3;i++)looseStrip(W,t=>{const z=vine-1.5+t;return [x+.06,g(z)+.5+i*.9,z]},3.2-i*.7,[1,0],{h:1.2,w:.16,tone:tones.dark,seed:77+i});
}
