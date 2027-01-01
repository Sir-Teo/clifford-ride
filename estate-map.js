// One drawing of the estate for the opening, the pause map and the little
// map in the corner. Everything is vector: tiles of Path2D in world metres.
import {streetName,districtName} from './explore-places.js';

export const ink={
  sea:'#0c1f1c',ground:'#16362e',green:'#21503f',lawn:'#2a5c45',court:'#3c6a5c',yard:'#2b4a42',
  water:'#2f8492',roof:'#b0654b',tower:'#c9b795',path:'#9f9a7c',lane:'#e9dcbd',road:'#fbe3ae',edge:'#0f2a24',
  text:'#fff6e2',quiet:'#c9dacb',lamp:'#ffcf7a',pin:'#ff8a5c',route:'#ff8a5c'
};
const areaInk=[ink.green,ink.green,ink.court,ink.yard,ink.water,ink.lawn,ink.yard];
const tile=320;

// Ring test shared by the boundary check and the tests.
export function inRing(ring,x,z){
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[c,d]=ring[j];
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside;
  }
  return inside;
}
// View {x,z,s}: the world point at the middle of the canvas and px per metre.
export const toScreen=(v,w,h,x,z)=>[w/2+(x-v.x)*v.s,h/2+(z-v.z)*v.s];
export const toWorld=(v,w,h,px,py)=>[v.x+(px-w/2)/v.s,v.z+(py-h/2)/v.s];
export function clampView(v,box,w,h,max=6){
  // The estate always covers the middle of the screen.
  const min=Math.min(w/(box[1]-box[0]),h/(box[3]-box[2]))*.6;
  v.s=Math.max(min,Math.min(max,v.s));
  v.x=Math.max(box[0],Math.min(box[1],v.x));
  v.z=Math.max(box[2],Math.min(box[3],v.z));
  return v;
}
// Scale about a point on the glass, keeping the ground under it still.
export function zoomAt(v,w,h,px,py,factor,box,max){
  const [x,z]=toWorld(v,w,h,px,py);
  v.s*=factor;clampView(v,box,w,h,max);
  v.x=x-(px-w/2)/v.s;v.z=z-(py-h/2)/v.s;
  return clampView(v,box,w,h,max);
}

// Roads come raw from the survey while the world is still loading, and
// from the finished street list afterwards.
const road=r=>Array.isArray(r)?{c:r[0],w:r[1],n:r[4],flat:r[5]}:r;
const bin=(c,w)=>c>=8?0:w>=11?3:w>=7.5?2:1;
const widths=[1.6,5,8,13];

export function estateMap({D,pts,roads=D.roads,roofs,make=()=>new Path2D()}){
  const estate=D.estate.map(r=>pts(r)),xs=estate[0].map(p=>p[0]),zs=estate[0].map(p=>p[1]);
  const box=[Math.min(...xs)-60,Math.max(...xs)+60,Math.min(...zs)-60,Math.max(...zs)+60];
  const draw=(path,p,close)=>{
    path.moveTo(p[0][0],p[0][1]);
    for(let i=1;i<p.length;i++)path.lineTo(p[i][0],p[i][1]);
    if(close)path.closePath();
  };
  const near=p=>p.some(([x,z])=>x>box[0]-240&&x<box[1]+240&&z>box[2]-240&&z<box[3]+240);
  const border=make();for(const r of estate)draw(border,r,true);
  // Tiles keyed by ink. Each grows its own bounds, so a wall across an
  // edge is never culled early.
  const tiles=[],index=new Map();
  function put(layer,p,close){
    const i=Math.floor(p[0][0]/tile),j=Math.floor(p[0][1]/tile),key=layer+i+','+j;
    let t=index.get(key);
    if(!t){index.set(key,t={layer,path:make(),l:1/0,r:-1/0,t:1/0,b:-1/0});tiles.push(t)}
    draw(t.path,p,close);
    for(const [x,z] of p){t.l=Math.min(t.l,x);t.r=Math.max(t.r,x);t.t=Math.min(t.t,z);t.b=Math.max(t.b,z)}
  }
  D.areas.forEach(([k,r])=>{const p=pts(r);if(near(p))put(areaInk[k]||ink.yard,p,true)});
  for(const [,ring,holes] of D.water){
    const p=pts(ring);if(!near(p))continue;
    put('water',p,true);
    for(const h of holes||[])put('water',pts(h),true);
  }
  for(const [x,z,X,Z] of D.pools||[])put('water',[[x,z],[X,z],[X,Z],[x,Z]],true);
  for(const r of roofs||D.buildings){
    const p=roofs?r.p||r:pts(r[4]);
    if(p.length>2&&near(p))put((roofs?r.tall:r[1]>6)?'tower':'roof',p,true);
  }
  const labels=new Map();
  for(const raw of roads){
    const r=road(raw),p=r.p||pts(r.flat);
    if(r.c>=11||p.length<2||!near(p))continue;
    put('road'+bin(r.c,r.w),p,false);
    if(!r.n||r.c>8)continue;
    let length=0;for(let i=1;i<p.length;i++)length+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
    const old=labels.get(r.n);
    if(!old||old.length<length){const m=p[p.length>>1],q=p[(p.length>>1)-1];
      labels.set(r.n,{zh:r.n,en:streetName(r.n),x:(m[0]+q[0])/2,z:(m[1]+q[1])/2,length,big:r.w>=8})}
  }
  const streets=[...labels.values()].filter(l=>inRing(estate[0],l.x,l.z)).sort((a,b)=>b.big-a.big||b.length-a.length);
  const zones=D.zones.filter(z=>inRing(estate[0],z[1],z[2])).map(([n,x,z])=>{
    const zh=n.replace(/^祈福新[村邨]/,'');return {zh,en:districtName(zh),x,z};
  });
  index.clear();
  const rank=l=>l==='water'?1:l.startsWith('road')?2+(+l[4])/10:l==='roof'||l==='tower'?3:0;
  tiles.sort((a,b)=>rank(a.layer)-rank(b.layer));
  // g is already in world metres. s is the scale, for hairlines only.
  function ground(g,l,r,t,b,s,from=0,to=9){
    g.lineCap=g.lineJoin='round';
    for(const a of tiles){
      const k=rank(a.layer);
      if(k<from||k>=to||a.l>r+8||a.r<l-8||a.t>b+8||a.b<t-8)continue;
      if(k>=2&&k<3){
        const n=+a.layer[4];
        if(!n&&s<.5)continue;
        g.strokeStyle=n?n>1?ink.road:ink.lane:ink.path;
        g.lineWidth=Math.max(widths[n]*.86,(n?n>1?1.5:.75:.7)/s);
        g.stroke(a.path);
      }else{
        g.fillStyle=ink[a.layer]||a.layer;
        g.fill(a.path,a.layer==='water'?'evenodd':'nonzero');
      }
    }
  }
  const inside=(x,z)=>estate.some(r=>inRing(r,x,z));
  return {box,border,ground,inside,streets,zones,get tiles(){return tiles.length}};
}

const face='Outfit,"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
// A still, north-up picture with labels. Marks are drawn by the caller.
export function paintEstate(g,map,view,w,h,ratio,lang,clear=[]){
  const {x,z,s}=view,l=x-w/2/s,r=x+w/2/s,t=z-h/2/s,b=z+h/2/s;
  g.setTransform(ratio,0,0,ratio,0,0);
  g.fillStyle=ink.sea;g.fillRect(0,0,w,h);
  g.save();
  g.translate(w/2-x*s,h/2-z*s);g.scale(s,s);
  g.fillStyle=ink.ground;g.fill(map.border);
  map.ground(g,l,r,t,b,s);
  // Neighbouring land is there for bearings, but it isn't part of the game.
  const shade=new Path2D();shade.rect(l-9,t-9,r-l+18,b-t+18);shade.addPath(map.border);
  g.fillStyle='rgba(8,24,21,.72)';g.fill(shade,'evenodd');
  g.strokeStyle=ink.lamp;g.globalAlpha=.55;g.lineWidth=1.5/s;g.stroke(map.border);
  g.restore();
  const used=clear.slice();
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  const write=(list,size,weight,color,track)=>{
    g.font=weight+' '+size+'px '+face;
    for(const p of list){
      const a=w/2+(p.x-x)*s,c=h/2+(p.z-z)*s;
      if(a<0||a>w||c<0||c>h)continue;
      const word=p[lang],half=g.measureText(word).width/2+6,q=[a-half,c-size*.8,a+half,c+size*.8];
      if(q[0]<4||q[2]>w-4||used.some(u=>u[0]<q[2]&&u[2]>q[0]&&u[1]<q[3]&&u[3]>q[1]))continue;
      used.push(q);
      g.lineWidth=track;g.strokeStyle='rgba(9,28,24,.9)';g.strokeText(word,a,c);
      g.fillStyle=color;g.fillText(word,a,c);
    }
  };
  if(s<1.7)write(map.zones,s<.25?12:14,700,ink.text,4);
  if(s>=.55)write(s<1.1?map.streets.filter(p=>p.big):map.streets,12,600,ink.quiet,3.5);
}
export function paintPin(g,a,b,color=ink.pin,r=9){
  g.beginPath();g.moveTo(a,b);
  g.bezierCurveTo(a-r*.5,b-r*1.1,a-r*1.25,b-r*1.5,a-r*1.25,b-r*2.5);
  g.arc(a,b-r*2.5,r*1.25,Math.PI,0);
  g.bezierCurveTo(a+r*1.25,b-r*1.5,a+r*.5,b-r*1.1,a,b);
  g.closePath();
  g.fillStyle=color;g.strokeStyle='#fff6e2';g.lineWidth=2.5;g.fill();g.stroke();
  g.beginPath();g.arc(a,b-r*2.5,r*.48,0,7);g.fillStyle='#fff6e2';g.fill();
}
