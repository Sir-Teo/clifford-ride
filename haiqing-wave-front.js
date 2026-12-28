// The entrances on garden walks 468 and 469, seen from the west approach.
// These are section indices, not street numbers. V faces the path.
import {wallSeed} from './architecture.js';
import {fourth} from './haiqing-fourth.js';
import {westCourt} from './haiqing-end-gardens.js';
import {frondBed} from './haiqing-fronds.js';

const trim='#e4e1d8',lip='#aea89a',rail='#383938',shade='#bab7ad';
const pane=[[.0015,.0015],[.2485,.0015],[.2485,.2485],[.0015,.2485]];
const tints=[[.046,.114,.123],[.056,.102,.094],[.071,.14,.145]];
const uv=l=>[[0,0],[l,0],[l,1],[0,1]];

export function waveFront(local,s){
  const large=fourth(s);
  if(!westCourt(s)&&!large)return;
  const {quad,block,windowBay,buf,rng,ground}=local,b=s.depth/2;
  const strip=(m,[x,z],[X,Z],y,Y,c,u,id)=>quad(m,[[x,y,z],[X,y,Z],[X,Y,Z],[x,Y,z]],c,u,id);
  const clear=(a,b,h,H)=>{
    strip('walkupIron',a,b,h,H,rail,uv(Math.hypot(b[0]-a[0],b[1]-a[1])/.98));
    strip('metal',a,b,H-.023,H+.03,rail);
  };
  for(const side of [-1,1]){
    const west=side===-s.dir,x=side*(large?5.014:4.109);
    bevel(side*(large?8.194:7.138),side<0?23:24);
    for(let i=0;i<6;i++){
      const y=i*2.95;
      windowBay(x,y+.085,b,2.476,2.307,3,i===2?'#767978':'#bfc5bd');
      if(i)bow(x,y);
    }
    if(west&&s.index===17){
      // Only the northern block shows an extra cover above the
      // west rail. The lower line is in the shade of the first slab.
      const p=(u,d)=>[x+u,17.377-d*.15,b+d];
      quad('plain',[p(-1.69,0),p(-1.69,1.596),p(1.69,1.596),p(1.69,0)],'#69685c');
      block(x,17.065,b+1.592,3.38,.083,.065,'#8b8b7c','metal');
      for(const u of [-1.46,1.46])block(x+u,14.75,b+1.179,.039,2.443,.039,rail,'metal');
      line(x,11.234,['#c2ab98','#a93c44','#747e80']);
      line(x,2.34,['#b94942','#dfb74d','#62747c','#cdba9f']);
    }
    court(local,s,side,clear,large,x);
  }
  if(large)return;
  const plant=frondBed(buf('dquFoliage',s.x,s.z),ground,rng(s.seed+707));
  if(s.index===17)plant(-778.431,182.341,2.77,.847);
  else plant(-777.825,202.563,1.362,.736);

  function bevel(x,k){
    const pts=[[x-1.115,b],[x-.694,b+.453],[x+.694,b+.453],[x+1.115,b]];
    const cap=h=>pts.map(([u,v])=>[u,h,v]);
    quad('plain',cap(17.49),trim);
    quad('plain',cap(.036).reverse(),shade);
    for(let i=0;i<3;i++){
      const [l,d]=pts[i],[r,D]=pts[i+1];
      strip('plain',pts[i],pts[i+1],.036,17.49,trim);
      const t=.038/Math.hypot(r-l,D-d),u=t*(r-l),v=t*(D-d);
      for(let j=0;j<6;j++){
        const y=.484+j*2.95,Y=y+2.022,id=wallSeed(s.seed,k,j);
        strip('dquPane',[l+u,d+v+.032],[r-u,D-v+.032],y,Y,tints[id%3],pane,id);
        strip('metal',[l,d+.052],[r,D+.052],Y-.397,Y-.352,trim);
        strip('plain',[l,d+.074],[r,D+.074],y-.115,y+.019,lip);
        strip('plain',[l,d+.074],[r,D+.074],Y-.012,Y+.064,shade);
        if(i===1){
          strip('metal',[x-.023,D+.053],[x+.023,D+.053],y,Y,trim);
          strip('metal',[l,D+.049],[r,D+.049],y+.319,y+.354,trim);
        }
      }
    }
  }

  function bow(x,y){
    const z=b+1.091,Z=b+1.48;
    const edge=[[x-1.59,b],[x-1.59,z],[x-.654,Z],[x+.654,Z],[x+1.59,z],[x+1.59,b]];
    const inset=edge.map(([u,v])=>[x+(u-x)*.956,b+(v-b)*.955]);
    for(let j=0;j<5;j++){
      const a=edge[j],c=edge[j+1],l=inset[j],r=inset[j+1];
      strip('plain',l,r,y-.228,y+.021,trim);
      const pt=([u,v])=>[u,y+.021,v];
      quad('plain',[pt(l),pt(r),pt(c),pt(a)],shade);
      strip('white',a,c,y+.021,y+.126,'#faf8ef');
      clear(l,r,y+.126,y+1.076);
      strip('metal',l,r,y+.947,y+.979,rail);
    }
    for(const top of [true,false]){
      const h=top?y+.126:y-.228;
      const outline=top?edge:inset;
      const slab=(...ids)=>quad('plain',ids.map(i=>[outline[i][0],h,outline[i][1]]),top?'#c9bcaa':shade);
      if(top){slab(0,1,4,5);slab(1,2,3,4)}
      else{slab(5,4,1,0);slab(4,3,2,1)}
    }
  }

  function line(x,y,tones){
    const v=b+1.003;
    strip('metal',[x-1.461,v],[x+1.461,v],y-.019,y+.015,rail);
    for(const u of [-1.427,1.427])block(x+u,y,v,.032,.438,.032,rail,'metal');
    tones.forEach((c,i)=>{
      const u=x+.479*(i-(tones.length-1)/2),l=y-.882+.106*i;
      quad('cloth',[[u-.218,l,v+.093],[u+.218,l,v+.093],[u+.218,y+.032,v],[u-.218,y+.032,v]],c,
        [[i/4+.002,.002],[i/4+.248,.002],[i/4+.248,.998],[i/4+.002,.998]]);
    });
  }
}

// Solid garden walls flank the existing flight on the south side and
// the gently sloping approach on the north. Keep the railing off both.
function court({quad,point,walls,ground,block},s,side,clear,large,x){
  const b=s.depth/2,g=b+3.47;
  const floor=(u,v)=>{const [x,y,z]=point(u,0,v);return ground(x,z)-y};
  const inner=side*1.642,outer=side*(large?10.524:7.648);
  const top=large?-.614:s.index===17?.053:-.113,h=top+.271;
  if(large)for(let i=0;i<4;i++){
    const level=.081-i*.174;
    block(x,top,b+.156+i*.309,2.716,level-top,.312,shade);
  }
  const ring=[[side*(s.half+.104),b],[inner,g],[outer,g],[side*(s.width/2-.253),b]];
  const deck=ring.map(([u,v])=>[u,top,v]);
  quad('plain',side>0?deck:deck.reverse(),'#c8bdac');
  for(let i=0;i<3;i++){
    const a=ring[i],b=ring[i+1],[u,v]=a,[U,V]=b;
    const x=point(u,0,v),X=point(U,0,V);
    walls.push([x[0],x[2],X[0],X[2]]);
    const l=Math.hypot(U-u,V-v),theta=Math.atan2(v-V,U-u);
    const slab=(y,H,d,c)=>block((u+U)/2,y,(v+V)/2,l,H-y,d,c,'plain',theta);
    slab(Math.min(floor(u,v),floor(U,V))-.218,h,.166,trim);
    slab(h,h+.057,.201,lip);
    clear(side>0?a:b,side>0?b:a,h+.057,h+1.043);
  }
  for(const u of [inner,outer]){
    const y=floor(u,g)-.12,H=h+(u===outer?1.229:1.618);
    block(u,y,g,.389,H-y,.389,trim);
    block(u,H,g,.492,.095,.492,lip);
    block(u,H+.095,g,.437,.087,.437,trim);
  }
}
