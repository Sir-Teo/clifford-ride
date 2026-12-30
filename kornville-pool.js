// Behind the south gate rail at 康怡雅园. Fit against the inside of
// the row H lane and keep one outline for the water, cope and map.
import * as T from './lib/three.module.min.js';
import {hydrant} from './lakeview-verges.js';
import {southRail,kornvillePanel} from './kangyi-stone.js';
import {border} from './huoli-greens.js';

const x0=-511.52,z0=530.61;
const arc=new T.CatmullRomCurve3([
  [-517.15,530.04],[-516.28,528.82],[-514.82,528.09],[-512.36,527.81],
  [-509.95,528.04],[-507.39,528.98],[-506.21,530.32],[-506.18,532.42],
  [-507.57,533.91],[-509.43,534.04],[-511.06,533.18],[-512.58,532.16],
  [-513.56,531.96],[-515.4,532.58],[-516.64,532.1]
].map(([x,z])=>new T.Vector3(x,0,z)),true);
const cm=v=>Math.round(v*100)/100;
export const kornvillePoolRing=arc.getPoints(60).slice(0,-1).map(({x,z})=>[cm(x),cm(z)]);
// The clipped corner leaves the rounded end of lane 1102 and the
// last house's approach outside the deck.
const deck=[[-517.69,527.29],[-502.43,527.29],[-502.43,535.35],[-511.47,535.35],
  [-512.29,533.42],[-517.69,533.42]];
const rim=kornvillePoolRing.map(([x,z],i,a)=>{
  const [p,q]=a[(i+a.length-1)%a.length],[u,v]=a[(i+1)%a.length];
  const t=.231/Math.hypot(u-p,v-q);
  return [x+(v-q)*t,z-(u-p)*t];
});

function basin({buf,lin,water,ground,walls}){
  const Y=Math.max(...deck.map(([x,z])=>ground(x,z)))+.106;
  const a=buf('plain',x0,z0),tiles=buf('pave',x0,z0);
  const planar=loop=>loop.map(([x,z])=>new T.Vector2(x,z));
  const faces=T.ShapeUtils.triangulateShape(planar(deck),[planar(rim)]);
  const start=tiles.nv,colour=lin('#d2c6af');
  for(const [x,z] of [...deck,...rim])tiles.v(x,Y,z,0,1,0,x*.551,z*.551,...colour);
  for(const f of faces)tiles.tri(...f.map(i=>i+start));
  const quad=(vertices,n,c)=>a.quad(...vertices,n,[[0,0],[1,0],[1,1],[0,1]],lin(c));
  const side=(p,y,q,h,c,dir)=>{
    const [x,z]=p,[X,Z]=q,t=dir/Math.hypot(X-x,Z-z);
    quad([[x,y,z],[X,y,Z],[X,h,Z],[x,h,z]],[(Z-z)*t,0,(x-X)*t],c);
  };
  for(const [i,p] of deck.entries()){
    const q=deck[(i+1)%deck.length];
    side(p,Y,q,Y-.847,'#af9f88',1);
    walls.push([...p,...q]);
  }
  const H=Y+.047,up=[0,1,0];
  const top=([x,z])=>[x,H,z];
  for(const [i,p] of kornvillePoolRing.entries()){
    const j=(i+1)%rim.length,q=kornvillePoolRing[j];
    quad([top(p),top(q),top(rim[j]),top(rim[i])],up,i%3?'#f4ebd6':'#e6dac4');
    side(p,H,q,Y-.011,'#e1d5bf',-1);
    side(p,Y-.011,q,Y-.154,i%4?'#354c79':'#2d4567',-1);
    side(rim[i],H,rim[j],Y,'#d8c5ae',1);
  }
  const shape=new T.Shape(kornvillePoolRing.map(([x,z])=>new T.Vector2(x-x0,z0-z)));
  const sheet=new T.ShapeGeometry(shape).rotateX(-Math.PI/2),uv=sheet.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/5,uv.getY(i)/5);
  water(sheet,x0,Y-.104,z0);
}

// Light-framed grey louvres at the shaded end. The enclosure's
// function and the lower panels behind the shrubs are unresolved.
function screen({box,solid,ground,buf,lin}){
  const x=-519.7,z=531.21,y=ground(x,z)+.173;
  box('plain',x,y-.33,z,1.01,.383,2.216,'#aba99c');
  box('metal',x,y,z,.874,1.641,2.121,'#656d69');
  for(const s of [-1,0,1])box('white',x+.441,y,z+s*1.046,.112,1.632,.076,'#d9d4bc');
  // The backing closes the rear. Each angled blade and folded edge
  // sits behind the three light uprights without closed boxes.
  const blades=buf('metal',x,z),uv=[[0,0],[1,0],[1,1],[0,1]];
  for(let i=0;i<17;i++){
    const h=y+.097+i*.087;
    const end=(u,v,s)=>[x+u,h+v,z+s*1.046];
    blades.quad(end(.437,.025,1),end(.437,.025,-1),end(.481,-.008,-1),end(.481,-.008,1),
      [.6,.8,0],uv,lin('#8f9995'));
    blades.quad(end(.481,-.008,1),end(.481,-.008,-1),end(.481,-.021,-1),end(.481,-.021,1),
      [1,0,0],uv,lin('#737e7c'));
  }
  box('white',x,y+1.64,z,1.024,.128,2.274,'#c0bdb0');
  solid(x,z,1.024,2.274);
}

// Orange enclosure against the south rail, by the yellow strip on
// the return from the fountain. The labels are unreadable in both views.
function cabinet({box,solid,ground}){
  const x=-511.14,z=southRail-.29,y=ground(x,z)+.148;
  const face=(u,h,w,t,c)=>box('metal',x+u,y+h,z-.117,w,t,.013,c);
  box('plain',x,y-.22,z,1.22,.262,.248,'#a59983');
  box('metal',x,y+.042,z,1.15,1.74,.215,'#f08028');
  box('metal',x,y+1.782,z,1.21,.046,.245,'#b9541c');
  face(.064,.082,.017,1.659,'#83371a');
  face(.222,1.013,.204,.324,'#683d2a');
  face(-.391,1.292,.144,.316,'#e5dfc6');
  face(.281,.836,.11,.088,'#ead598');
  for(const h of [.203,.269,.335])face(-.225,h,.381,.022,'#82371e');
  solid(x,z,1.22,.248);
}

export function kornvillePool(W){
  basin(W);
  for(let i=1;i<=5;i++)kornvillePanel(W,-500.91,southRail+4.081*i,0,4.081);
  screen(W);
  cabinet(W);
  hydrant(W,-500.41,531.38,.021);
  const {box,cyl,ground,solid}=W;
  for(const [a,z,c] of [[-501.644,535.62,'#27608e'],[-501.644,536.23,'#335850']]){
    const h=ground(a,z)+.038;
    box('metal',a,h,z,.518,.826,.487,c);
    box('metal',a,h+.826,z,.559,.083,.528,'#364845');
    for(const s of [-1,1])cyl('metal',a-.171,h-.047,z+s*.237,.079,.141,'#252828',8);
    solid(a,z,.562,.548);
  }
  // A lime outer row below the darker hedge. Break at the hydrant
  // and finish before the 5号站 post and the litter bin on the footway.
  for(const [start,end] of [[527.23,530.71],[532.15,534.08]]){
    border(W,[[-500.609,start],[-500.609,end]],.312,.472,[.47,.69,.36]);
    const n=Math.ceil((end-start)/1.62),d=(end-start)/n;
    for(let i=0;i<n;i++){
      const z=start+d*(i+.5),x=-500.321;
      box('hedge',x,ground(x,z)-.08,z,.279,.464+.027*Math.sin(z*6),d+.017,[1.14,1.25,.47]);
    }
  }
  border(W,[[-505.4,542.66],[-503.79,541.36],[-502.14,540.66],[-501.636,538.33]],.82,.846);
}
