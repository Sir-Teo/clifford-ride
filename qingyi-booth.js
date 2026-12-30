// The southern entrance of 青怡居, facing 绿怡南路. Both arms are up
// in the May 2017 views. See docs/qingyi-entry.md for the roof fit.
import {yueFringe} from './yue-banks.js';
const cx=-313.5,cz=69.6;
const cream='#f7f5ec',stone='#c4bfae',shade='#dfdbcf',dark='#333432';

function kiosk({ground,box,solid,cyl,buf,lin}){
  const y=ground(cx,cz)+.281;
  const put=(m,x,h,z,w,H,d,c)=>box(m,cx+x,y+h,cz+z,w,H,d,c);
  solid(cx,cz,2.28,3.18);
  put('plain',0,-.4,0,2.28,.43,3.18,stone);
  put('plain',0,.021,0,2.16,.14,3.07,shade);
  put('white',0,.158,0,2.13,.74,3.02,cream);
  put('foyer',0,.88,0,2.072,1.324,2.985,'#354443');
  put('white',0,2.191,0,2.13,.478,3.02,cream);
  for(const s of [-1,1]){
    for(const u of [-1,1]){
      put('white',s*.883,.151,u*1.315,.399,2.285,.441,cream);
      put('plain',s*.89,2.358,u*1.33,.47,.094,.488,shade);
      put('metal',u*.39,.88,s*1.499,.041,1.324,.035,dark);
      put('metal',s*1.05,.88,u*.372,.031,1.324,.044,dark);
    }
    put('white',0,.829,s*1.52,1.493,.071,.162,cream);
    put('white',s*1.09,.829,0,.172,.071,2.37,cream);
    put('white',s*1.079,2.159,0,.196,.081,2.404,cream);
    put('metal',s*1.042,1.962,0,.046,.044,2.32,dark);
    put('metal',0,1.962,s*1.493,1.49,.044,.046,dark);
  }
  // Overhanging eaves with the narrow line of the darker cap above.
  const uv=[[0,0],[1,0],[1,1],[0,1]],corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  const eave=buf('plain',cx,cz);
  for(const [i,[x,z]] of corners.entries()){
    const [u,v]=corners[(i+1)%4];
    const edge=(a,b,f)=>[cx+a*(1.061+.437*f),y+2.638+.273*f,cz+b*(1.496+.434*f)];
    eave.quad(edge(x,z,0),edge(u,v,0),edge(u,v,1),edge(x,z,1),
      [(x+u)*.264,-.849,(z+v)*.264],uv,lin(cream));
  }
  put('white',0,2.909,0,3.035,.057,3.9,cream);
  put('metal',0,2.963,0,3.04,.043,3.9,'#8b8a83');
  put('plain',0,3,0,2.82,.069,3.68,'#b8b4aa');
  // Narrow red plaque under the hood. Its lettering is indistinct.
  put('metal',0,2.301,1.534,.41,.172,.053,'#913728');
  put('plain',0,2.547,1.57,1.71,.078,.261,shade);
  put('white',0,2.619,1.63,1.81,.116,.292,cream);
  put('metal',-1.113,2.281,.641,.101,.113,.158,dark);
  put('white',-1.162,2.305,.641,.018,.081,.106,'#fff3c8');
  // The west view shows the conduit descending from the corner
  // flashing to the small box beside the projecting window hood.
  put('metal',-1.102,2.19,.714,.027,.49,.026,'#887f70');
  put('plain',-1.144,2.127,.714,.132,.14,.122,stone);
  for(const s of [-1,1]){
    put('white',s*1.156,2.265,0,.26,.068,2.448,shade);
    put('metal',s*.846,2.019,1.54,.041,.044,.02,dark);
  }
  // Service door behind the planter, on the inside of the compound.
  put('metal',0,.062,-1.545,.911,2.141,.093,dark);
  put('white',0,.111,-1.602,.81,.705,.055,cream);
  put('foyer',0,.866,-1.602,.809,1.275,.055,'#495857');
  put('metal',.341,.833,-1.656,.031,.28,.073,stone);
  for(const s of [-1,1]){
    const x=cx+1.52*s,z=cz+.17,g=ground(x,z)+.13;
    box('plain',x,g-.035,z,.492,.085,.544,stone);
    box('metal',x,g+.049,z,.398,.898,.422,'#dd8839');
    box('metal',x,g+.94,z,.437,.073,.449,'#ef9a46');
    box('metal',x,g+.805,z+.217,.203,.031,.018,'#aa6034');
    cyl('metal',x,g+1.012,z,.077,.098,dark,12);
    solid(x,z,.492,.544);
    // Four short reflective patches leave white edges on the arm.
    box('white',x,g+1.08,z,.091,3.391,.127,cream);
    const paint=buf('metal',x,z),red=lin('#a74537');
    for(const dir of [-1,1])for(let j=0;j<4;j++){
      const h=g+1.181+j*1.011;
      const p=(u,v)=>[x+u*dir*.03,h+v,z+dir*.065];
      paint.quad(p(-1,0),p(1,0),p(1,.216),p(-1,.216),[0,0,dir],uv,red);
    }
  }
}

function garden(W){
  const {box,ground,walls}=W;
  // A clipped low border curves around the burgundy centre. Follow the
  // grade under the leaves, including the tip where the drive slopes away.
  const shape=[[cx-1.13,71.1],[cx+1.13,71.1],[cx+1.26,73.45]];
  for(let j=1;j<=10;j++){
    const a=j*Math.PI/10;
    shape.push([cx+1.26*Math.cos(a),73.45+1.35*Math.sin(a)]);
  }
  // A continuous pale curb stands proud of the low hedge. Share its
  // mitres around the semicircle so the apron never shows through.
  const curb=W.buf('plain',cx,cz),tint=W.lin(stone),cap=W.lin(shade);
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  const rim=shape.map(([x,z],j)=>{
    const a=shape[(j+shape.length-1)%shape.length],b=shape[(j+1)%shape.length];
    const u=Math.atan2(z-a[1],x-a[0]),v=Math.atan2(b[1]-z,b[0]-x);
    const m=(u+v)/2,c=Math.cos((u-v)/2);
    const point=(d,h)=>{
      const X=x+d*Math.sin(m)/c,Z=z-d*Math.cos(m)/c;
      return [X,ground(X,Z)+h,Z];
    };
    return [point(.26,.09),point(.26,.255),point(.15,.255)];
  });
  for(const [j,[x,z]] of shape.entries()){
    const [X,Z]=shape[(j+1)%shape.length],w=Math.hypot(X-x,Z-z),ry=Math.atan2(z-Z,X-x);
    const m=(x+X)/2,n=(z+Z)/2,y=ground(m,n);
    const [a,b,c]=rim[j],[d,e,f]=rim[(j+1)%rim.length];
    curb.quad(a,b,e,d,[(Z-z)/w,0,(x-X)/w],uv,tint);
    curb.quad(c,f,e,b,[0,1,0],uv,cap);
    box('hedge',m,y+.19,n,w+.12,.34,.419,'#b6d857',ry);
    walls.push([x,z,X,Z]);
  }
  for(let j=0;j<5;j++)for(let k=0;k<3;k++){
    const x=cx+(k-1)*.63,z=71.46+j*.622;
    yueFringe(W,x,z,j*1.77+k,.59,.76+(j+k)%3*.064,true,.171);
  }
}

function gates(W){
  const {ground,box,solid,beam,V,cyl}=W;
  for(const s of [-1,1]){
    const x=cx+s*6.815,z=66.58,y=ground(x,z);
    box('plain',x,y-.108,z,.437,2.6,.435,cream);
    box('plain',x,y+2.372,z,.491,.088,.489,stone);
    box('white',x,y+2.451,z,.566,.12,.566,cream);
    solid(x,z,.437,.435);
    // Two open iron leaves. Each slopes slightly up to the central crest.
    const a=x-.18*s,L=4.625,top=t=>y+2.123+.415*(1-(1-t)**2);
    const H=(t,h)=>V(a,h,z-.22-t*L);
    for(const h of [.426,.692,1.886])beam('metal',H(0,y+h),H(1,y+h),.051,.065,dark);
    for(let j=0;j<26;j++){
      const t=j/25,w=j===0||j===25?.072:.024;
      if(j)beam('metal',H(t,top(t)),H(t-.04,top(t-.04)),.049,.049,dark);
      box('metal',a,y+.416,z-.22-t*L,w,top(t)-y-.321,w,dark);
    }
    const b=z-.22-L;
    cyl('metal',a,ground(a,b)+.155,b,.064,.227,dark,10);
    solid(a,z-.22-L/2,.105,L);
    box('hedge',x+s*1.076,y-.082,z,1.924,1.32,.83,'#496331');
    box('hedge',x+s*.96,y+.036,z+.634,2.15,.514,.68,'#718638');
    for(let j=0;j<4;j++)yueFringe(W,x+s*(.19+j*.54),z+.41,s*1.86+j,.546,.873,true,.205);
    for(let j=0;j<3;j++)yueFringe(W,x+s*.47,72.1+j*.586,s*4+j,.56,.73);
  }
}

export function entryBooth(W){
  if(!W.D?.qiEntry)return;
  kiosk(W);
  garden(W);
  gates(W);
}
