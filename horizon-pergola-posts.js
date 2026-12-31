// Split white posts and red convex mirror from the parking turn at 10座.
// Reuse the metal batches and draw the discs directly, including the 20.
import {noEntry,trafficDisc} from './garden-traffic.js';
import {vergePoint} from './horizon-pergola-plan.js';

const ivory='#edeee8',red='#cb3133',blue='#164c98',ink='#242629';
function curved(W,s,angle,code){
  const [x,z]=vergePoint(s,3.826),y=W.ground(x,z),c=Math.cos(angle),b=Math.sin(angle);
  const p=(u,h,v=0)=>[x+c*u+b*v,y+h,z-b*u+c*v];
  const side=code?1:-1,centre=side*.451;
  W.solid(x,z,.164,.118,angle);
  W.box('plain',x,y-.1,z,.25,.267,.22,'#aaa799',angle);
  for(const u of [-.052,.052])W.box('metal',...p(u,.111),.059,3.06,.064,ivory,angle);
  const arch=i=>W.V(...p((i*.109-.184)*side,2.953+.157*Math.sin(i*Math.PI/10)));
  for(let i=0;i<10;i++)W.beam('metal',arch(i),arch(i+1),.058,.056,ivory);
  const line=(a,b,w=.047,col=ivory)=>W.beam('metal',W.V(...a),W.V(...b),w,w,col);
  line(p(centre,code?1.867:2.596),p(centre,3.08));
  if(!code)return noEntry(W,...p(centre,2.63,.057),angle);
  const disk=(h,r,d,col)=>trafficDisc(W,...p(centre,h,d),angle,r,col);
  const arrow=disk(2.648,.354,.056,blue);
  const mark=(a,b,w)=>line(arrow(...a,.024),arrow(...b,.024),w);
  mark([-.118,-.205],[-.118,.045],.06);
  mark([-.118,.036],[-.068,.103],.06);
  mark([-.086,.102],[.16,.102],.06);
  for(const k of [-1,1])mark([.04,.102+.108*k],[.171,.102],.051);
  disk(1.892,.339,.056,red);
  const digits=disk(1.892,.284,.088,ivory);
  const font=(a,b)=>line(digits(...a,.017),digits(...b,.017),.038,ink);
  const glyph=points=>points.slice(1).forEach((p,i)=>font(points[i],p));
  glyph([[-.176,.093],[-.157,.144],[-.074,.144],[-.044,.115],[-.044,.048],[-.177,-.133],[-.028,-.133]]);
  const zero=Array.from({length:15},(_,i)=>[.111+.073*Math.cos(i*Math.PI/7),.143*Math.sin(i*Math.PI/7)]);
  glyph(zero);
}
function mirror({ground,solid,cyl,lin,buf}){
  const [x,z]=vergePoint(514.872,4.697),y=ground(x,z),B=buf('metal',x,z);
  cyl('metal',x,y-.127,z,.039,1.908,'#41748d',8);
  solid(x,z,.095,.095);
  const ring=[[.001,.136,'#bfcdd0'],[.202,.108,'#a0adb2'],[.39,.014,'#96a5a5'],
    [.398,.036,'#cb4c32'],[.43,.033,'#cd5035'],[.43,-.08,'#cd442d'],[.15,-.109,'#97332a'],[.001,-.122,'#852c1b']];
  const c=Math.cos(.746),s=Math.sin(.746);
  for(let i=0;i<=22;i++){
    const a=i*Math.PI/11,u=Math.cos(a),v=Math.sin(a);
    for(const [j,[r,d,col]] of ring.entries()){
      // The outer red lip turns from the front face onto the side.
      const k=j<=2?1.97*r:j===4?Math.SQRT1_2:j===5?1:0;
      const n=(j>5?-1:1)*Math.sqrt(1-k*k);
      const id=B.v(x+c*u*r+s*d,y+1.843+v*r,z-s*u*r+c*d,
        c*u*k+s*n,k*v,c*n-s*u*k,0,0,...lin(col));
      if(i&&j)B.tri(id-9,id-8,id,id-9,id,id-1);
    }
  }
}
export function gardenPosts(W){
  curved(W,517.627,2.237,true);
  curved(W,510.338,2.91,false);
  mirror(W);
}
