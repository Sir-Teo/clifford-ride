// Signed street photographs and the 2017 street panoramas. The compact
// atlas sits behind a separate street-facing layer of tile, trim and foliage.
import {wallSeed} from './architecture.js';
import {cquPoint} from './cqu-site.js';
import {plainFrom} from './cqu-gables.js';
import {faded} from './facade-kit.js';
// Front and underside of the portal round each stair entrance.
export const porchFront=12.42,porchHead=2.42;
export const photographedStreet=s=>s.road===261||s.road===686||s.road===4;

// On the flat-roofed rows between 三街 and 十街 a long, barred
// stair light separates square loggias. The eastern pitched rows
// retain their arches. Strip numbers skip 四 in street names.
export const slotStair=s=>!s.pitched&&s.n>=3&&s.n<=8;
export const streetRelief=s=>photographedStreet(s)||slotStair(s)||s.pitched;

// Matching faces in the two renderers. The dark interior glimpsed
// through the slot continues past the floor landings. Thin horizontal
// iron bars stand forward of the glass, under two stepped tile caps.
export function stairLight(front,v,bars){
  front(-.213,.213,v+.012,2.91,9.71,'#292b30','metal');
  if(bars)bars(-.224,.224,v+.043,2.91,9.71,'#555454',undefined,'rail',[[0,.07],[0,.91],[2,.91],[2,.07]]);
  else for(let i=1;i<=15;i++){
    const h=2.91+i*.419;
    front(-.224,.224,v+.043,h,h+.041,'#676561','metal');
  }
  for(const side of [-1,1]){
    const u=side*.36;
    if(bars){
      bars(u-.195,u+.195,v+.038,9.55,9.78,'#ecece7',[.47,.47,1,1]);
      continue;
    }
    front(u-.115,u+.115,v+.037,9.5,9.65,'#b6b5af','plain');
    front(u-.195,u+.195,v+.038,9.65,9.78,'#ecece7','plain');
  }
}

// Match the single stack of end casements on the free walls in
// cqu-block.js. The gable triangle still belongs to the roof.
export function cquCompactEnds({s,quad}){
  for(const d of [-1,1]){
    if(!(d<0?s.first:s.last))continue;
    const face=(m,v,V,y,Y,offset,c,uv,id)=>{
      const l=s.side===d?V:v,r=s.side===d?v:V,x=d*(s.width/2+offset);
      quad(m,[[x,y,l],[x,y,r],[x,Y,r],[x,Y,l]],c,uv,undefined,id);
    };
    face('plain',9.85,9.95,s.foundation,s.base+s.floors*3.12,.047,'#b0b0a4');
    for(let j=plainFrom(s,d);j<s.floors;j++){
      const y=s.base+j*3.12;
      face('compactHome',3.17,4.29,y+1.225,y+2.53,.024,'#d6d6d4',
        rect(.042,.046,.208,.147),wallSeed(s.seed,d+15,j));
      face('plain',3.14,4.32,y+1.153,y+1.24,.089,'#cecbbf');
    }
  }
}

// The broad northern homes put the bathroom lights beside the stair.
// In the south they move to the outside of the pair.
export function cquBay(s,d){
  const a=s.width/2,span=Math.min(4.19,(a-1.04)*(a>5.53?.657:.812));
  const u=s.n>=17?1.15:a-span-.18,U=u+span;
  return {u,U,l:d<0?-U:u,r:d<0?-u:U};
}

const bayDepth=(s,d)=>s.n>=17&&wallSeed(s.seed,d+11)%4?11.14:10.46;
export function compactBayGlass(s,B,n){
  if(!streetRelief(s))return false;
  for(const d of [-1,1]){
    const {l,r}=cquBay(s,d),seed=wallSeed(s.seed,d+11);
    const depth=bayDepth(s,d);
    const p=(u,y)=>{
      const [x,z]=cquPoint(s,u,depth);
      return [x,s.base+y,z];
    };
    // The physical jambs and soffit define the opening. Both the
    // arched and the rectangular loggias use a straight glass cell.
    const a=s.side>0?l:r,b=s.side>0?r:l,h=s.n>=17||s.pitched?3.12:6.24;
    const u=seed%3?.042:.54;
    B.quad(p(a,h+.89),p(b,h+.89),p(b,h+2.96),p(a,h+2.96),n,
      [[u,.046],[u+.17,.046],[u+.17,.149],[u,.149]], [.94,.98,1],seed,[.92,.97,.63,.61]);
  }
  return true;
}

const wall='#e0e3e4',ledge='#c8c9c5',stone='#bbb9ae',ink='#3f4444';
const rect=(u,v,U,V)=>[[u,v],[U,v],[U,V],[u,V]];
// The fascia runs continuously below four courses of clay tile on 十一街.
// The back is inset slightly into the stair, leaving no coplanar faces.
export function entryHood(s,panel,mosaic='bquTile'){
  // The flats have a deep tiled portal with a steep roof behind its lintel,
  // on every street from 五街 to 二十三街. The low homes keep a shallow hood.
  const deep=!s.pitched,back=11.326,lip=deep?porchFront+.02:12,w=deep?1.34:1.21;
  const low=deep?2.86:2.5,high=deep?3.72:2.91,foot=deep?porchHead:2.4;
  const a=[-w,high,back],b=[-w,low,lip],c=[w,low,lip],d=[w,high,back];
  const [A,B,C,D]=[a,b,c,d].map(([x,,v])=>[x,foot,v]);
  // Square clay tiles faded to pink on almost every door in May 2017.
  const k=s.seed%7;
  const W=deep?.209:.189,H=deep?.109:.0615;
  panel(mosaic,[a,b,c,d],deep?k===3?'#96594a':k===5?'#a9705f':'#a35f4f':k===3?'#cfa79a':k===5?'#c47a68':faded,
    [[0,H],[0,0],[W,0],[W,H]]);
  const t=1/2.56,skin=(p,f)=>panel(deep?mosaic:'plain',p,deep?'#e1e3e0':ledge,deep?p.map(f):undefined);
  skin([B,C,c,b],([x,y])=>[x*t,y*t]);
  for(const p of [[A,B,b,a],[C,D,d,c]])skin(p,([,y,v])=>[v*t,y*t]);
  for(const p of [[D,A,a,d],[D,C,B,A]])panel('plain',p,deep?'#a9a89f':ledge);
}

export function compactLoggias({s,quad,at,gate,surface}){
  const y=s.base,a=s.width/2,lip=11.4,south=s.n>=17;
  const P=(x,h,v)=>[x,h+y,v];
  const face=(l,r,v,h,H,c=wall,shade,m='plain',uv,id)=>{
    const p=[P(l,h,v),P(r,h,v),P(r,H,v),P(l,H,v)];
    if(s.side<0)p.reverse();
    quad(m,p,c,s.side<0?uv?.slice().reverse():uv,s.side<0?shade?.slice().reverse():shade,id);
  };
  const slab=(l,r,v,V,h,c)=>quad('plain',[P(l,h,v),P(l,h,V),P(r,h,V),P(r,h,v)],c);
  const cheek=(x,v,V,h,H,c)=>quad('plain',[P(x,h,v),P(x,h,V),P(x,H,V),P(x,H,v)],c,
    undefined,[.39,.91,.95,.48]);
  const age=(d,i)=>.21+.48*(wallSeed(s.seed,d+29,i)%79)/78;
  const foot=s.foundation-y,shaft=11.335,top=s.pitched?6.53:11.33;
  const slot=slotStair(s);
  const centre=gate-.24;
  const pierTop=Math.max(1.85,(surface??at)(0,centre)-y+2.04);
  face(-1.04,1.04,shaft,foot,top,wall,[.58,.62,.91,.91]);
  const hw=s.pitched?.775:.94;
  face(-hw,hw,shaft+.015,0,2.42,ink);
  face(.065-hw,hw-.065,shaft+.024,.12,2.3,stone,undefined,'rail',rect(0,0,2,1));
  if(slot)stairLight((l,r,v,h,H,c,m)=>face(l,r,v,h,H,c,undefined,m),shaft,face);
  else if(s.pitched){
    face(-.58,.58,shaft+.017,3.64,5.09,'#c2c3be',undefined,'compactHome',
      rect(.036,.044,.209,.148),wallSeed(s.seed,5));
    face(-.54,.54,shaft+.44,5.12,5.22,ledge);
    slab(-.54,.54,shaft,shaft+.44,5.22,stone);
    if(s.seed%3)face(-.451,.451,shaft+.369,5.22,5.83,wall,undefined,
      'compactHome',rect(476/512,.225,505/512,.255));
    if(s.seed%4){
      face(-.715,.715,shaft+.032,2.235,2.39,'#9c291c');
      for(const d of [-1,1])face(d*.902-.062,d*.902+.062,shaft+.022,.17,2.34,'#9c291c');
    }
  }else{
    face(-.51,.51,shaft+.018,8.53,9.16,'#272f32');
    for(const h of [3.9,7.02]){
      face(-.51,.51,shaft+.016,h,h+1.14,'#9a9b99',undefined,'compactHome',
        rect(.032,.044,.209,.148),wallSeed(s.seed,5,Math.floor(h)));
    }
  }
  entryHood(s,(m,p,c,uv)=>{
    const q=p.map(a=>P(...a));
    if(s.side<0){q.reverse();uv?.reverse()}
    quad(m,q,c,uv);
  });
  if(south){
    quad('tile',[P(-1.16,10.27,11.66),P(-.04,10.76,shaft),P(.04,10.76,shaft),
      P(1.16,10.27,11.66)],'#f7eee9',rect(0,0,.78,.25));
    slab(-1.16,1.16,shaft,11.66,10.27,stone);
  }
  for(const d of [-1,1]){
    const {l,r,u,U}=cquBay(s,d),L=l+.175,R=r-.175;
    const rear=bayDepth(s,d)-.018;
    // Dark casements replace the generic arched print, preserving the
    // curtain and light variation across the six rooms of each stair.
    for(let j=0;j<s.floors;j++){
      if(j===(south||s.pitched?1:2))continue;
      const id=wallSeed(s.seed,d+11,j),u=id%3?.545:.045;
      const h=j*3.12;
      face(L,R,Math.max(rear+.036,j?0:11.14),h+(j?.899:.21),h+2.97,
        j&&rear<10.5?'#b0afa8':'#eeece9',j?[.96,.92,.52,.52]:[.85,.89,.68,.68],
        'compactHome',rect(u,.046,u+.16,.148),id);
    }
    // In the open, third-floor arches a drying bar sits behind the lip.
    const rod=wallSeed(s.seed,d+9,4);
    if(!south&&!s.pitched&&rod%7<2){
      const h=8.46,x=(L+R)/2;
      face(L,R,10.89,h-.035,h,ink,undefined,'metal');
      const colours=['#b2b5a8','#543f51','#c27768','#536681','#ddceb1'];
      const count=3+rod%3;
      for(let j=0;j<count;j++){
        const k=x+(j-(count-1)/2)*.419,u=wallSeed(s.seed,d+18,j)%4*.25;
        face(k-.19,k+.19,10.9,h-.9+.107*((rod+j)%3),h,colours[(j+rod)%5],undefined,
          'cloth',rect(u+.003,.02,u+.244,.98));
      }
    }
    for(const [A,B] of [[1.04,u],[U,a]]){
      const x=d<0?-B:A,X=d<0?-A:B;
      face(x,X,10.86,foot,top,wall,[.57,.62,.91,.87]);
      if(B-A<1)continue;
      const mid=(x+X)/2;
      for(let j=0;j<s.floors;j++){
        const h=j*3.12,seed=wallSeed(s.seed,d+8,j),ac=seed%5<3;
        face(mid-.56,mid+.56,10.88,h+.82,h+1.91,ink);
        face(mid-.027,mid+.027,10.89,h+.82,h+1.91,'#a7a6a4');
        const H=h+1.97;
        slab(mid-.522,mid+.522,10.86,11.36,H,stone);
        face(mid-.522,mid+.522,11.36,H-.091,H,ledge);
        if(ac){
          // Reuse the condenser panel from the narrow window atlas.
          face(mid-.454,mid+.454,11.265,H,H+.61,'#ffffff',undefined,'compactHome',
            rect(476/512,.225,505/512,.255));
          for(const sign of [-1,1])cheek(mid+sign*.454,10.86,11.265,H,H+.61,ledge);
          slab(mid-.454,mid+.454,10.86,11.265,H+.61,ledge);
        }
      }
    }
    cheek(d*1.04,10.86,shaft,foot,top,ledge);
    if(!s.pitched)face(d*.92-.042,d*.92+.042,shaft+.04,2.91,top,ledge);
    for(const x of [l,r])cheek(x,10.86,lip,foot,top,wall);
    for(const x of [L,R])cheek(x,rear,lip,0,3.12*s.floors-.03,ledge);
    face(l,L,lip,foot,top,wall,[.66,.73,.83,.96]);
    face(R,r,lip,foot,top,wall,[.73,.66,.96,.83]);
    face(L,R,lip,foot,.23,stone);
    for(let j=1;j<=s.floors;j++){
      const h=j*3.12;
      face(L,R,lip,h-.166,j<s.floors?h+.903:top,wall,[.99,.99,age(d,j)+.2,age(d,j+1)+.2]);
      slab(L,R,rear,lip,h-.166,'#918c80');
      if(j<s.floors)slab(L,R,rear,lip,h+.903,ledge);
    }
    const spring=(south||s.pitched?1:2)*3.12+1.48,mid=(L+R)/2;
    // Eight chords put a vertex at the crown instead of a flat segment.
    const arc=(i,v)=>P(mid-(R-L)*.5*Math.cos(i*Math.PI/8),spring+1.338*Math.sin(i*Math.PI/8),v);
    if(!slot)for(let i=0;i<8;i++){
      const p=arc(i,lip),q=arc(i+1,lip);
      const A=P(p[0],spring+1.474,lip),B=P(q[0],spring+1.474,lip);
      quad('plain',[p,q,B,A],wall,undefined,[.94,.96,.63+age(d,i+1)*.53,.63+age(d,i)*.53]);
      quad('plain',[arc(i,rear),arc(i+1,rear),q,p],stone,undefined,[.29,.29,.84,.84]);
    }
    // The narrower slot rows have straight ceramic ledges with
    // slim shadow lines above the openings.
    if(slot){
      for(const h of [2.97,6.09,9.21]){
        face(L,R,lip+.045,h,h+.07,stone);
      }
      continue;
    }
    if(s.pitched)continue;
    // Five chords carry a bowed tile fascia in front of the sliders.
    const pt=(i,h,v=lip+1.02*Math.sin(Math.PI*i/5)**.8+.008)=>P(L+(R-L)*i/5,h,v);
    for(let i=0;i<5;i++){
      const j=i+1;
      quad('plain',[pt(i,2.72),pt(j,2.72),pt(j,3.17),pt(i,3.17)],ledge,
        undefined,[.95,.95,age(d,j),age(d,i)]);
    }
    // Preserve the five curved edges with three quads on each flat face.
    for(const h of [2.72,3.17]){
      const rim=[pt(0,h,lip),...Array.from({length:6},(_,i)=>pt(i,h)),pt(5,h,lip)];
      if((h<3)===(s.side>0))rim.reverse();
      for(let j=1;j<7;j+=2)quad('plain',[rim[0],rim[j],rim[j+1],rim[j+2]],h<3?stone:'#77766f');
    }
    // Match the full opening and rear return. Bring the tiled face
    // just clear of the flush compact fence at the street edge.
    const x=d*1.26,low=at(x,centre)-y-.32,front=gate+.012,back=gate-.48;
    face(x-.30,x+.30,front,low,pierTop,wall,[.37,.41,.99,.94]);
    face(x+.30,x-.30,back,low,pierTop,wall,[.37,.41,.84,.82]);
    for(const t of [-.30,.30]){
      const left=t*s.side<0;
      cheek(x+t,left?back:front,left?front:back,low,pierTop,wall);
    }
    slab(x-.30,x+.30,s.side>0?back:front,s.side>0?front:back,pierTop,ledge);
    face(x-.154,x+.154,front+.008,pierTop-.32,pierTop-.128,'#174977');
  }
}
