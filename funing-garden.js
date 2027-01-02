// Playground between 福华十七街 and 福华十八街, and the paved strips
// opposite. See docs/funing-garden.md for triangulation and estimates.
import {funingGardenCut} from './funing-garden-grade.js';

const pi=Math.PI,up=[0,1,0],uv=[[0,0],[0,1],[1,1],[1,0]];
const blue='#293e83',orange='#f5ac23',red='#d62f27',ivory='#f3dfb5';
// West edge follows both segments of 48 at its measured half width.
const edge=z=>z<=35.5?1173.85+(z+5.4)/409:1173.95+(z-35.5)/461;
const sand=(x,z)=>Math.hypot((x-1149.4)/5.58,(z-6.86)/4.6);
// Join the back of the parking strips to the wider walking line.
// Keep the extension level with the regular 26 cm pavement.
const returns=[[-1,0],[26.5,29.5],[39.5,42],[67.7,74.6]];
export function funingGardenLift(x,z){
  if(x>=1153.85&&x<=1163.53&&Math.abs(z-4.35)<=.57)return pathHeight(x);
  if(x>1173.8&&x<=1176.98&&funingGardenCut(x,z,48)&&x>=edge(z))return x<1176.26?.151:.222;
  if(x>1175.87&&x<=1176.98)for(const [a,b] of returns)if(z>=a&&z<=b)return .258;
  if(x>1143&&x<1156&&z>2&&z<12&&sand(x,z)<1.025)return .068;
  return 0;
}

// Pale slabs from the raised pavement to the north side of the sand.
const pathHeight=x=>.053+.211*Math.max(0,(x-1161.11)/2.42);
function sandPath({ground,buf,lin}){
  const B=buf('pave',1159,4.35),stone=lin('#c1b9a9');
  for(let i=0;i<12;i++){
    const a=1153.85+i*9.68/12,b=a+9.68/12;
    const P=(x,z,h=pathHeight(x))=>[x,ground(x,z)+h,z];
    B.quad(P(a,3.78),P(a,4.92),P(b,4.92),P(b,3.78),up,uv,stone);
    for(const [z,n] of [[3.78,-1],[4.92,1]]){
      const [x,X]=n<0?[a,b]:[b,a];
      B.quad(P(x,z,-.01),P(x,z),P(X,z),P(X,z,-.01),[0,0,n],uv,stone);
    }
  }
}

function shoulders({buf,ground,lin}){
  const B=buf('lane',1175,16),grey=lin('#b0aca6'),K=buf('pave',1176,20),slab=lin('#b9bbaa');
  for(const [start,end] of returns){
    const n=Math.ceil((end-start)/.9);
    const point=(x,z,h=.258)=>[x,ground(x,z)+h,z];
    for(let i=0;i<n;i++){
      const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n;
      K.quad(point(1175.87,a),point(1175.87,b),point(1176.98,b),point(1176.98,a),up,uv,slab);
      K.quad(point(1176.98,a),point(1176.98,b),point(1176.98,b,-.01),point(1176.98,a,-.01),[1,0,0],uv,slab);
    }
    for(const z of [start,end]){
      const [x,X]=z===start?[1175.87,1176.98]:[1176.98,1175.87];
      K.quad(point(x,z,-.01),point(x,z),point(X,z),point(X,z,-.01),[0,0,z===start?-1:1],uv,slab);
    }
  }
  for(const [start,end] of [[0,26.5],[42,67.7]]){
    const n=Math.ceil((end-start)/.8);
    const P=(x,z,h)=>[x,ground(x,z)+h,z];
    for(let i=0;i<n;i++){
      const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n;
      const tex=[[0,a/3],[0,b/3],[.8,b/3],[.8,a/3]];
      const road=z=>P(edge(z)-.048,z,.143),lip=(z,h)=>P(1176.26,z,h);
      B.quad(road(a),road(b),lip(b,.159),lip(a,.159),up,tex,grey);
      K.quad(lip(a,.156),lip(b,.156),lip(b,.222),lip(a,.222),[-1,0,0],tex,grey);
      K.quad(lip(a,.222),lip(b,.222),P(1176.98,b,.222),P(1176.98,a,.222),up,tex,slab);
      K.quad(P(1176.98,a,.222),P(1176.98,b,.222),P(1176.98,b,-.01),P(1176.98,a,-.01),[1,0,0],tex,grey);
    }
    for(const z of [start,end]){
      const sign=z===start?-1:1;
      for(const [x,X,h] of [[edge(z)-.048,1176.26,.159],[1176.26,1176.98,.222]]){
        const [a,b]=sign===1?[x,X]:[X,x];
        K.quad(P(a,z,-.01),P(b,z,-.01),P(b,z,h),P(a,z,h),[0,0,sign],uv,grey);
      }
    }
  }
}

// Moulded chute winding around a red centre post. The two high side
// walls follow the same radius as the floor, with a gold belt outside.
function spiral({buf,lin,cyl,box},x,y,z){
  const B=buf('plain',x,z),c=lin(red),trim=lin(orange);
  cyl('plain',x,y-.18,z,.121,1.49,red,10);
  // Tie the inner curve to the post and carry the low exit down to sand.
  box('plain',x,y+.12,z-.23,.128,.064,.46,red);
  box('plain',x,y+1.18,z+.23,.128,.069,.46,red);
  box('plain',x+.19,y-.08,z-.625,.19,.21,.32,red);
  // The low mouth points back towards the north ladder on 十七街.
  box('plain',x+.19,y+.11,z-.625,.44,.08,.51,red);
  for(const t of [-.86,-.39])box('plain',x+.19,y+.19,z+t,.44,.155,.04,red);
  box('plain',x+.21,y+1.18,z+.625,.48,.08,.51,red);
  const point=(i,r,h)=>{
    const a=pi*i/18;
    return [x-Math.sin(a)*r,y+.19+1.07*i/18+h,z-Math.cos(a)*r];
  };
  for(let i=0;i<18;i++){
    const p=(r,h)=>point(i,r,h),q=(r,h)=>point(i+1,r,h);
    B.quad(p(.37,0),p(.88,0),q(.88,0),q(.37,0),up,uv,c);
    B.quad(p(.37,-.055),q(.37,-.055),q(.88,-.055),p(.88,-.055),[0,-1,0],uv,c);
    for(const side of [1,-1]){
      const r=side===1?.88:.37,a=(i+.5)*pi/18,d=[-side*Math.sin(a),0,-side*Math.cos(a)];
      const S=side===1?q:p,T=side===1?p:q;
      B.quad(T(r,-.055),S(r,-.055),S(r,.19),T(r,.19),d,uv,trim);
      B.quad(T(r,.19),S(r,.19),S(r,.28),T(r,.28),d,uv,c);
      const inner=r-side*.037;
      B.quad(S(inner,0),T(inner,0),T(inner,.28),S(inner,.28),d.map(v=>-v),uv,c);
      B.quad(S(inner,.28),T(inner,.28),T(r,.28),S(r,.28),up,uv,c);
    }
  }
}

// The pitch descends to the street. Keep each post down to the sand
// while the decks and the handrails above them remain level.
function play(W){
  const {ground,buf,lin,box,cyl,ball,beam,V,solid}=W;
  const x=1149.4,z=6.86,y=ground(x,z)+.068;
  const B=buf('plain',x,z),sandColour=lin('#dcc79f'),rim=lin('#a99c7c');
  const p=(i,r,h)=>{
    const a=i*pi/16,X=x+5.58*r*Math.cos(a),Z=z+4.6*r*Math.sin(a);
    return [X,ground(X,Z)+h,Z];
  };
  // Keep the five grade samples, sharing the centre and ring edges.
  const k=B.nv;
  B.v(x,y-.001,z,...up,0,0,...sandColour);
  for(let i=0;i<32;i++){
    for(let j=1;j<=5;j++){
      const [X,Y,Z]=p(i,j/5,.067);
      B.v(X,Y,Z,...up,(X-x)/3,(Z-z)/3,...sandColour);
    }
  }
  for(let i=0;i<32;i++){
    const a=k+1+5*i,b=k+1+5*((i+1)%32);
    B.tri(k,b,a);
    for(let j=0;j<4;j++)B.tri(a+j,b+j,b+j+1,a+j,b+j+1,a+j+1);
    B.quad(p(i,1,.067),p(i+1,1,.067),p(i+1,1.024,.103),p(i,1.024,.103),up,uv,rim);
    B.quad(p(i,1.024,.103),p(i+1,1.024,.103),p(i+1,1.024,-.02),p(i,1.024,-.02),
      [Math.cos(i*pi/16),0,Math.sin(i*pi/16)],uv,rim);
  }
  const bar=(a,b,w=.031,c=orange)=>beam('metal',V(x+a[0],y+a[1],z+a[2]),V(x+b[0],y+b[1],z+b[2]),w,w,c);
  const panel=(u,v,w,X,Y,Z,c)=>box('plain',x+u,y+v,z+w,X,Y,Z,c);
  for(const u of [-1.44,-.58,.47,1.31])for(const t of u===-1.44?[-.25,.25]:[-.45,.45]){
    const h=ground(x+u,z+t);
    cyl('metal',x+u,h,z+t,.039,y+2.18-h,blue,7);
  }
  panel(-.06,1.178,0,2.83,.1,.96,orange);
  for(let i=0;i<4;i++)panel(-.055,.16+.26*i,-.47,1.05,.046,.15,blue);
  for(const t of [-.46,.46]){
    for(let i=0;i<=6;i++)bar([-1.43+.139*i,1.28,t],[-1.43+.139*i,2.13,t]);
    bar([-1.48,2.13,t],[-.52,2.13,t],.054);
    for(let i=0;i<4;i++)bar([1.31,1.32+.24*i,t],[2.61,.09+.24*i,t]);
    bar([2.61,.02,t],[2.61,.84,t]);
    bar([1.32,1.12,t],[2.61,-.05,t],.073,blue);
  }
  for(let i=0;i<6;i++)panel(1.42+.207*i,1.04-.194*i,0,.22,.052,.86,orange);
  // Yellow barrel hood and palm relief facing 十七街.
  panel(-.05,1.28,-.46,1,.94,.064,ivory);
  panel(-.05,1.28,-.5,1,.118,.039,'#669b40');
  panel(-.05,2.16,0,1.08,.18,1.1,orange);
  for(const t of [-.55,.55]){
    ball('plain',x+1.04*t,y+2.18,z-.46,.13,blue);
    panel(t,1.38,-.49,.116,.79,.14,red);
  }
  const roof=(i,d)=>[x-.05+.54*Math.cos(i*pi/10),y+2.32+.35*Math.sin(i*pi/10),z+d];
  const trim=W.details?W.details.batch('plain',x,z,W.Buf):B;
  for(let i=0;i<10;i++){
    const a=(i+.5)*pi/10;
    B.quad(roof(i,-.55),roof(i+1,-.55),roof(i+1,.55),roof(i,.55),
      [Math.cos(a),Math.sin(a),0],uv,lin('#ffd451'));
  }
  const cap=lin(ivory);
  for(const d of [-.55,.55]){
    const k=trim.nv;
    for(let i=0;i<=10;i++){
      trim.v(...roof(d<0?10-i:i,d),0,0,Math.sign(d),i/10,0,...cap);
      if(i>1)trim.tri(k,k+i-1,k+i);
    }
  }
  // Layer the relief on the north panel. A single palette and the
  // existing trim batch also serve the dots on the red arch.
  function spot(u,v,r,d,c,arch=false){
    const k=trim.nv,rgb=lin(c),n=arch?13:8;
    for(let i=0;i<n;i++){
      const a=arch?pi*i/12:pi*i/4;
      trim.v(x+u+r*Math.cos(a),y+v+r*Math.sin(a),z-d,0,0,-1,.5,.5,...rgb);
      if(i>1)trim.tri(k,k+i,k+i-1);
    }
  }
  const dark='#332622',green='#437b30';
  spot(-.05,2.19,.44,.554,red,true);
  spot(-.05,2.19,.333,.558,ivory,true);
  spot(-.05,2.275,.139,.562,'#ae4127');
  for(const d of [-1,1])spot(-.05+.049*d,2.31,.022,.568,ivory);
  for(const u of [-.36,-.05,.26])spot(u,u===-.05?2.574:2.41,.032,.56,ivory);
  for(const u of [-.35,0,.35])spot(u,1.34,.036,.531,ivory);
  const stroke=(u,v,U,V,w,d,c)=>{
    const l=w/Math.hypot(U-u,V-v),a=(V-v)*l,b=(u-U)*l;
    const p=(X,Y,s)=>[x+X+s*a,y+Y+s*b,z-d];
    trim.quad(p(u,v,1),p(u,v,-1),p(U,V,-1),p(U,V,1),[0,0,-1],uv,lin(c));
  };
  stroke(-.344,1.405,-.26,1.69,.027,.501,'#714336');
  stroke(-.26,1.68,-.055,1.956,.027,.501,'#714336');
  for(const [u,v] of [[-.32,2.04],[-.285,1.835],[.23,2.048],[.2,1.82]])
    stroke(-.055,1.956,u,v,.044,.506,green);
  for(const d of [-1,1]){
    spot(-.089+.099*d,1.794,.049,.51,dark);
    spot(-.089+.066*d,1.474,.047,.51,dark);
  }
  spot(-.089,1.6,.104,.514,'#a96633');
  spot(-.089,1.71,.12,.518,'#ffedcb');
  spot(.226,1.55,.153,.522,blue);
  for(const d of [-1,1]){
    spot(-.089+d*.047,1.717,.021,.522,dark);
    spot(.226+d*.053,1.59,.043,.527,ivory);
    spot(.226+d*.053,1.59,.019,.532,dark);
  }
  spot(.226,1.492,.049,.527,red);
  bar([.91,.025,-.893],[.91,2.43,-.893],.046);
  bar([.91,2.43,-.893],[1.26,2.43,-.46],.046);
  bar([1.26,2.43,-.46],[1.26,1.27,-.46],.046);
  // One continuous rail replaces sixty individually capped beams.
  const tube=W.details?W.details.batch('metal',x,z,W.Buf,false):buf('metal',x,z);
  const start=tube.nv,colour=lin(orange);
  for(let i=0;i<=70;i++){
    const a=i*pi/7,c=Math.cos(a),s=Math.sin(a);
    for(const [r,h] of [[1,0],[0,1],[-1,0],[0,-1]]){
      const R=.223+r*.023;
      tube.v(x+.91+R*c,y+.134+1.11*i/70+.023*h,z-.893+R*s,r*c,h,r*s,0,0,...colour);
    }
    if(i)for(let j=0;j<4;j++){
      const a=start+4*(i-1)+j,b=j===3?a-3:a+1;
      tube.tri(a,b,b+4,a,b+4,a+4);
    }
  }
  const end=tube.nv-4;
  tube.tri(start,start+2,start+1,start,start+3,start+2,end,end+1,end+2,end,end+2,end+3);
  for(const h of [.134,1.244])bar([.91,h,-.893],[1.133,h,-.893],.034);
  spiral({buf,lin,cyl,box},x-1.44,y,z);
  solid(x+.13,z+.02,5.02,1.1);
  solid(x-1.7,z,1.28,1.76);
  solid(x+.91,z-.9,.47,.46);
}

export function cycad(W,x,z,h){
  const {ground,solid,cyl,buf,lin}=W;
  const y=ground(x,z),B=W.details?W.details.batch('plain',x,z,W.Buf):buf('plain',x,z);
  cyl('plain',x,y-.06,z,.168,h+.06,'#66503b',9,.23);
  solid(x,z,.32,.32);
  for(let i=0;i<27;i++){
    const a=i*2.4,c=Math.cos(a),s=Math.sin(a),l=.95+.13*Math.sin(i*2.1),v=(i%5)*.114;
    const colour=lin(['#365326','#547530','#6c8138'][i%3]);
    const point=(d,t,w)=>[x+l*(d*c-w*s),y+h+t,z+l*(d*s+w*c)];
    const base=point(.04,-.01,0),tip=point(1,v-.3,0);
    const a1=point(.36,v+.164,.094),a2=point(.36,v+.164,-.094);
    const b1=point(.8,v+.086,.076),b2=point(.8,v+.086,-.076);
    const k=B.nv;
    for(const p of [base,a1,b1,b2,a2,tip])B.v(...p,...up,p[0]-x,p[2]-z,...colour);
    B.tri(k,k+1,k+2,k,k+2,k+3,k,k+3,k+4,k+3,k+2,k+5);
  }
}

export function funingGarden(W){
  const {box,ground,cyl,ball,solid}=W;
  shoulders(W);
  sandPath(W);
  play(W);
  for(const [x,z,a] of [[1162.81,18.76,pi/2],[1154.08,1.09,0],[1142.9,1.6,.24],[1155.16,30,0]]){
    const y=ground(x,z)+.483;
    box('plain',x,y-.108,z,2.04,.108,.59,'#d6cfbd',a);
    for(const d of [-.714,.714]){
      const X=x+d*Math.cos(a),Z=z-d*Math.sin(a),b=ground(X,Z)-.05;
      box('plain',X,b,Z,.166,y-.108-b,.46,'#9d9283',a);
    }
    solid(x,z,2.04,.59,a);
  }
  for(const [x,z] of [[1158.93,-.51],[1159.08,7.01],[1148.04,30.22]]){
    const y=ground(x,z),iron='#384441';
    cyl('metal',x,y-.05,z,.072,.56,iron,8);
    cyl('metal',x,y+.51,z,.036,2.22,iron,8);
    cyl('metal',x,y+2.72,z,.069,.12,iron,8,.149);
    ball('white',x,y+2.988,z,.185,'#e6e9d9');
    solid(x,z,.16,.16);
  }
  for(const [x,z,h] of [[1160.64,8.64,.94],[1157.21,8.66,.68],[1160.58,26.24,.92],[1157.07,26.36,.75]])cycad(W,x,z,h);
  const items=[];
  for(let i=0;i<55;i++){
    const t=2*pi*i/55;
    items.push({x:1150.78+6.25*Math.cos(t),z:18.62+5.76*Math.sin(t),k:2,s:.88+.06*Math.cos(1.3*i),
      c:[1.76,.058,.36],azimuth:t,stretch:1.1});
  }
  for(const [x,z,s] of [[1149.6,17,.99],[1150.9,18.87,1.15],[1152.38,16.87,.88]])
    items.push({x,z,s,k:1,azimuth:(x-z)*1.81,stretch:1,c:[.81,.94,.68]});
  return items;
}
