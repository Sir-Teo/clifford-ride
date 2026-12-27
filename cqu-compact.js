// Street sections with signed photographs. Both passes keep the compact
// atlas behind a separate street-facing layer of tile, trim and foliage.
import {wallSeed} from './architecture.js';
import {cquPoint} from './cqu-site.js';
export const photographedStreet=s=>s.road===261||s.road===686;

// The broad northern homes put the bathroom lights beside the stair.
// In the south they move to the outside of the pair.
export function cquBay(s,d){
  const a=s.width/2,span=Math.min(4.19,(a-1.04)*(a>5.53?.657:.812));
  const u=s.n>=17?1.15:a-span-.18,U=u+span;
  return {u,U,l:d<0?-U:u,r:d<0?-u:U};
}

const bayDepth=(s,d)=>s.road===686&&wallSeed(s.seed,d+11)%4?11.14:10.46;
export function compactBayGlass(s,B,n){
  if(!photographedStreet(s))return false;
  for(const d of [-1,1]){
    const {l,r}=cquBay(s,d),seed=wallSeed(s.seed,d+11);
    const depth=bayDepth(s,d);
    const p=(u,y)=>{
      const [x,z]=cquPoint(s,u,depth);
      return [x,s.base+y,z];
    };
    // Cut an ordinary glass cell to the physical arch. Its jambs and
    // soffit, rather than a second painted arc, define the opening.
    const a=s.side>0?l:r,b=s.side>0?r:l,h=s.road===686?3.12:6.24;
    const u=seed%3?.042:.54;
    B.quad(p(a,h+.89),p(b,h+.89),p(b,h+2.96),p(a,h+2.96),n,
      [[u,.046],[u+.17,.046],[u+.17,.149],[u,.149]], [.94,.98,1],seed,[.92,.97,.63,.61]);
  }
  return true;
}

const wall='#e2e1d9',ledge='#ccc9bd',stone='#bbb9ae',ink='#3f4444';
const rect=(u,v,U,V)=>[[u,v],[U,v],[U,V],[u,V]];
export function compactLoggias({s,quad,at,gate}){
  const y=s.base,a=s.width/2,lip=11.4,south=s.road===686;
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
  const foot=s.foundation-y,shaft=11.335,top=11.33;
  face(-1.04,1.04,shaft,foot,top,wall,[.58,.62,.91,.91]);
  face(-.775,.775,shaft+.015,0,2.42,ink);
  face(-.71,.71,shaft+.024,.12,2.3,stone,undefined,'rail',rect(0,0,2,1));
  face(-.51,.51,shaft+.018,8.53,9.16,'#272f32');
  for(const h of [3.16,6.26]){
    face(-.51,.51,shaft+.016,h,h+1.14,'#9a9b99',undefined,'compactHome',
      rect(.032,.044,.209,.148),wallSeed(s.seed,5,Math.floor(h)));
  }
  quad('tile',[P(-1.22,2.97,shaft),P(-1.22,2.51,11.78),P(1.22,2.51,11.78),
    P(1.22,2.97,shaft)],'#efe8d8',rect(0,0,.23,.84));
  slab(-1.24,1.24,shaft,11.78,2.51,stone);
  face(-1.24,1.24,11.78,2.412,2.515,ledge);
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
    for(let j=0;j<3;j++){
      if(j===(south?1:2))continue;
      const id=wallSeed(s.seed,d+11,j),u=id%3?.545:.045;
      const h=j*3.12;
      face(L,R,Math.max(rear+.036,j?0:11.14),h+(j?.899:.21),h+2.97,
        j&&rear<10.5?'#b0afa8':'#eeece9',j?[.96,.92,.52,.52]:[.85,.89,.68,.68],
        'compactHome',rect(u,.046,u+.16,.148),id);
    }
    // In the open, third-floor arches a drying bar sits behind the lip.
    const rod=wallSeed(s.seed,d+9,4);
    if(!south&&rod%7<2){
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
      for(let j=0;j<3;j++){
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
    face(d*.878,d*.878+.084,shaft+.04,2.91,top,ledge);
    for(const x of [l,r])cheek(x,10.86,lip,foot,top,wall);
    for(const x of [L,R])cheek(x,rear,lip,0,9.33,ledge);
    face(l,L,lip,foot,top,wall,[.66,.73,.83,.96]);
    face(R,r,lip,foot,top,wall,[.73,.66,.96,.83]);
    face(L,R,lip,foot,.23,stone);
    for(let j=1;j<=3;j++){
      const h=j*3.12;
      face(L,R,lip,h-.166,h+(j<3?.903:1.97),wall,[.99,.99,age(d,j)+.2,age(d,j+1)+.2]);
      slab(L,R,rear,lip,h-.166,'#918c80');
      if(j<3)slab(L,R,rear,lip,h+.903,ledge);
    }
    const spring=(south?1:2)*3.12+1.48,mid=(L+R)/2;
    const arc=(i,v)=>P(mid-(R-L)*.5*Math.cos(i*Math.PI/9),spring+1.338*Math.sin(i*Math.PI/9),v);
    for(let i=0;i<9;i++){
      const p=arc(i,lip),q=arc(i+1,lip);
      const A=P(p[0],spring+1.474,lip),B=P(q[0],spring+1.474,lip);
      quad('plain',[p,q,B,A],wall,undefined,[.94,.96,.63+age(d,i+1)*.53,.63+age(d,i)*.53]);
      quad('plain',[arc(i,rear),arc(i+1,rear),q,p],stone,undefined,[.29,.29,.84,.84]);
    }
    // Five chords carry a bowed tile fascia in front of the sliders.
    const pt=(i,h,v=lip+.36*Math.sin(Math.PI*i/5)+.008)=>P(L+(R-L)*i/5,h,v);
    for(let i=0;i<5;i++){
      const j=i+1;
      quad('plain',[pt(i,2.83),pt(j,2.83),pt(j,3.18),pt(i,3.18)],ledge,
        undefined,[.66,.66,age(d,j),age(d,i)]);
      for(const h of [2.83,3.18])quad('plain',[pt(i,h,lip),pt(i,h),pt(j,h),pt(j,h,lip)],stone);
    }
    const base=at(d*1.27,gate)-y;
    face(d*1.27-.29,d*1.27+.29,gate+.022,base-.12,base+2.19,wall,[.37,.41,.99,.94]);
    for(const t of [-.29,.29])cheek(d*1.27+t,gate-.36,gate+.022,base-.12,base+2.19,wall);
    slab(d*1.27-.29,d*1.27+.29,gate-.36,gate+.022,base+2.19,ledge);
    face(d*1.27-.155,d*1.27+.155,gate+.041,base+1.83,base+2.01,'#174977');
  }
}
