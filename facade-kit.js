// Things residents and the weather add to a plain wall, for any block in
// the estate: condenser on a shelf with its drain and stain, eyebrow slab,
// loose mosaic, service riser, small tiled canopy over a side door.
// A caller gives one wallFrame per wall and then places parts on it.
// The gables of 福荫路 and 福华路 in May 2017 are the pattern.
import {DoubleSide,MeshStandardMaterial} from './lib/three.module.min.js';

export const ledge='#c9c5b8',faded='#dd958c',brown='#3b2a20';
const pipe='#aaa99f',iron='#6a6f6b',one=[1,1,1];

// u runs along the wall, o out of it, heights are world heights.
export function wallFrame(W,x,z,nx,nz){
  const tx=nz,tz=-nx,at=(u,o=0)=>[x+u*tx+o*nx,z+u*tz+o*nz],yaw=Math.atan2(-tz,tx);
  const block=(m,u,o,y,w,h,d,c)=>{const [X,Z]=at(u,o);W.box(m,X,y,Z,w,h,d,c,yaw)};
  const sheet=(m,u,U,y,Y,o,c,uv=[[0,0],[1,0],[1,1],[0,1]],O=o,shade)=>{
    const [a,b]=at(u,o),[A,B]=at(U,o),[e,f]=at(U,O),[E,F]=at(u,O);
    const n=Math.hypot(Y-y,O-o)||1,k=(Y-y)/n,v=(o-O)/n;
    W.buf(m,a,b).quad([a,y,b],[A,y,B],[e,Y,f],[E,Y,F],[nx*k,v,nz*k],uv,typeof c==='string'?W.lin(c):c,undefined,shade);
  };
  return {W,at,yaw,block,sheet,fan:Math.atan2(nx,nz)};
}

// 0 wide runoff, 1 narrow drip, 2 and 3 fields of missing 40 mm tiles.
const cell=[[0,0,128,256],[128,0,64,256],[192,0,160,256],[352,0,160,256]];
export function wearSheet({mats,cv,tx,rng,compact}){
  if(mats?.cquWear)return true;
  if(compact||!mats||!cv||!tx||!rng)return false;
  const [canvas,g]=cv(512,256),r=rng(71023);
  g.clearRect?.(0,0,512,256);
  for(const [x0,w,n] of [[4,120,26],[132,56,11]])for(let i=0;i<n;i++){
    const x=x0+w*(.5+(r()-.5)*(.25+.72*r())),y=4+r()*8,h=50+r()*190,t=1.5+r()*7,a=.2+.28*r();
    for(let k=0;k<12;k++){
      g.fillStyle='rgba(64,62,52,'+a*(1-k/12)**1.4+')';
      g.fillRect(x,y+h*k/12,t,h/12);
    }
  }
  // Tiles drop off in rows, thickest around a few centres.
  for(const c of [2,3]){
    const [x0,,w,h]=cell[c],m=Array.from({length:5},()=>[r()*.7+.15,r()*.7+.15,.1+r()*.2,.06+r()*.13]);
    for(let j=1;j<h/4-1;j++)for(let i=1;i<w/4-1;i++){
      const u=i*4/w,v=j*4/h;
      let p=0;
      for(const [a,b,s,t] of m)p=Math.max(p,1-Math.hypot((u-a)/s,(v-b)/t));
      if(r()>p*.62)continue;
      const d=70+r()*62|0;
      g.fillStyle='rgba('+d+','+(d-3)+','+(d-9)+',.55)';
      g.fillRect(x0+i*4,j*4,r()<.35?7.4:3.5,3.5);
    }
  }
  mats.cquWear=new MeshStandardMaterial({map:tx(canvas),transparent:true,depthWrite:false,roughness:.9,side:DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,vertexColors:true});
  return true;
}
export function wearUV(i,flip){
  const [x,y,w,h]=cell[i],u=flip?[x+w,x]:[x,x+w];
  return [[u[0],y+h],[u[1],y+h],[u[1],y],[u[0],y]].map(([a,b])=>[a/512,1-b/256]);
}
// Centred on u, hanging down from the height y.
export function wear(F,i,u,y,w,h,flip){
  if(wearSheet(F.W))F.sheet('cquWear',u-w/2,u+w/2,y-h,y,.012,one,wearUV(i,flip));
}

// y is the top of the shelf. foot is where the drain ends.
export function condenser(F,u,y,{foot=y-3,hood=true,tone=[.77,.78,.74],flip=false}={}){
  const {block,at,W}=F;
  if(W.compact||!W.fits)return;
  block('plain',u,.25,y-.1,1.03,.1,.52,ledge);
  for(const o of [-.36,.36])block('metal',u+o,.2,y-.2,.035,.035,.42,iron);
  if(hood)block('plain',u,.24,y+.85,1.08,.075,.5,'#d6d3c9');
  const [x,z]=at(u,.01);
  W.fits.push([3,x,y+.355,z,F.fan,1,1,tone]);
  block('metal',u+.62,.03,foot,.035,y+.4-foot,.04,pipe);
  wear(F,0,u,y-.12,1.15,1.9,flip);
}
export function eyebrow(F,u,y,w=1.3,d=.32){F.block('plain',u,d/2-.01,y,w,.075,d,ledge)}

// Meter tree at a garden wall: three thin risers, a header and its cocks.
export function gasRiser(F,u,y,n=3){
  const {block,W}=F;
  if(W.compact)return;
  for(let i=0;i<n;i++){
    const t=u+(i-(n-1)/2)*.17,h=.34+.13*(i*7%3);
    block('metal',t,.11,y-.1,.035,h+.1,.035,'#9b9a86');
    block('metal',t,.11,y+h*.55,.075,.055,.07,i%2?'#7d3a2c':'#55584f');
    block('metal',t,.06,y+h,.035,.035,.13,'#9b9a86');
  }
  block('metal',u,.11,y+.1,n*.17+.1,.045,.045,'#8a8a78');
}

// Square clay tiles, pale with age. Uses the mosaic sheet at five times
// its pitch, so the joints come out at 20 cm as in the photographs.
export const awningUV=(w,d)=>[[0,0],[w/12.8,0],[w/12.8,d/12.8],[0,d/12.8]];
export function tiledAwning(F,u,y,w,{drop=.38,reach=.62,tint=faded}={}){
  const {W,block,sheet}=F,m=W.mats?.bquTile?'bquTile':'plain';
  sheet(m,u-w/2,u+w/2,y,y+drop,reach,tint,awningUV(w,Math.hypot(drop,reach)),0);
  block('plain',u,reach-.03,y-.07,w,.075,.06,'#d9d3c8');
  for(const s of [-1,1])block('plain',u+s*(w/2-.03),reach/2,y-.05,.06,.07,reach,'#cbc6ba');
}
// Barred street door under a wide canopy of dark tiles, as on the gables of
// 福华路. lanterns hangs a red pair from its edge.
export function sideDoor(F,u,y,{width=2.8,tint='#6b5a50',lanterns=false,bronze=false}={}){
  F.block('metal',u,.02,y,1.02,2.14,.06,bronze?'#5e4a3a':'#77776f');
  F.block('metal',u,.045,y+.05,.9,2.02,.04,bronze?'#3b2a22':'#2b2523');
  if(bronze)for(const h of [.08,1.02,1.9])F.block('metal',u,.08,y+h,.84,.13,.03,'#6a5342');
  F.block('metal',u+.33,.075,y+1,.04,.13,.03,'#b9b8ae');
  for(let i=-3;i<=3;i++)F.block('metal',u+i*.12,.075,y+.12,.022,1.86,.022,'#a9a8a0');
  tiledAwning(F,u,y+2.42,width,{tint,drop:.42,reach:.85});
  if(lanterns)for(const s of [-.8,.8]){
    F.block('metal',u+s,.72,y+1.98,.2,.26,.2,'#a8231b');F.block('metal',u+s,.72,y+2.24,.02,.13,.02,'#3a2a20');
    F.block('metal',u+s,.72,y+1.82,.05,.16,.05,'#c99a3a');
  }
}
