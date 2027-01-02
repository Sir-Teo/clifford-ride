// The square pergola beside 学院路 and the lawn in front of it. The front
// row was placed from two 2017 circles at z −61 and −36, which agree on
// x 254.4 and on posts 3.65 m apart. The depth is read off one circle, and
// the floor follows the bank of the map. See docs/street-view-school.md.
import {slabRuns} from './college-road.js';

const up=[0,1,0],rows=[254.4,258,261.5],posts=[-49.1,-45.45,-41.8,-38.2];
export const pergolaYard={from:-50,to:-38.4,lawn:-49.5,front:246.5,back:263.3};
export const pergolaFence=[[253.25,-50],[263.3,-50],[263.3,-36.9],[253.25,-36.9]];

// Road slabs up to a low kerb, and the strip of turf behind it.
export function slabShoulder(W,a,b){
  const {ground,buf,lin,compact}=W,f=pergolaYard.front,n=Math.ceil((b-a)/(compact?5:2.5)),d=(b-a)/n;
  const slab=lin('#d6cfc4'),pale=lin('#cfc8b8'),turf=lin('#7d8f4f');
  const p=(x,z,h)=>[x,ground(x,z)+h,z];
  const strip=(mat,x,X,h,H,z,c,s)=>buf(mat,x,z).quad(p(x,z,h),p(x,z+d,h),p(X,z+d,H),p(X,z,H),up,
    [[x,z],[x,z+d],[X,z+d],[X,z]].map(([a,b])=>[a*s,b*s]),c);
  for(let i=0;i<n;i++){
    const z=a+i*d;
    strip('lane',244.58,f,.143,.143,z,slab,.175);
    strip('kerb',f,f+.14,.245,.245,z,pale,.3);
    strip('hedge',f+.14,f+.95,.2,.03,z,turf,.8);
    buf('kerb',f,z).quad(p(f,z+d,.14),p(f,z,.14),p(f,z,.245),p(f,z+d,.245),[-1,0,0],[[0,0],[1,0],[1,.2],[0,.2]],pale);
  }
}

export function schoolPergola(W){
  for(const [a,b] of slabRuns)slabShoulder(W,a,b);
  const {ground,buf,box,cyl,solid,lin,compact,beam,V}=W,{from,to,front}=pergolaYard;
  const grass=lin('#7d8f4f'),soil=lin('#8a7c5c'),pale=lin('#cfc8b8'),slab=lin('#d6cfc4'),post='#c9c2b2';
  const p=(x,z,h)=>[x,ground(x,z)+h,z],mid=(from+to)/2;
  const strip=(mat,x,X,z,Z,h,c,s=.3)=>buf(mat,x,mid).quad(p(x,z,h),p(x,Z,h),p(X,Z,h),p(X,z,h),up,
    [[x,z],[x,Z],[X,Z],[X,z]].map(([a,b])=>[a*s,b*s]),c);
  for(let z=from;z<to-.01;z+=2.9){
    const Z=Math.min(to,z+2.9);
    strip('lane',244.58,front,z,Z,.143,slab,.175);
    // Worn turf: greener by the kerb, bare towards the posts.
    for(const [x,X,t] of [[front+.14,249,0],[249,251.4,.25],[251.4,253.5,.7]])
      strip('hedge',x,X,z,Z,.17,grass.map((v,i)=>v*(1-t)+soil[i]*t),.8);
    strip('kerb',front,front+.14,z,Z,.215,pale);
    buf('kerb',front,mid).quad(p(front,Z,.14),p(front,z,.14),p(front,z,.215),p(front,Z,.215),[-1,0,0],[[0,0],[1,0],[1,.2],[0,.2]],pale);
    for(const [x,X] of [[253.5,256.5],[256.5,259.5],[259.5,262.3]])strip('lane',x,X,z,Z,.12,pale,.175);
  }
  // Level ring beam on a dozen round posts, open in the middle.
  const top=ground(rows[0],-44)+4.1,[a,b]=[rows[0]-.55,rows[2]+.55],[c,d]=[posts[0]-.55,posts[3]+.55];
  for(const x of rows)for(const z of posts){
    const y=ground(x,z)+.1;
    cyl('plain',x,y,z,.19,top-y,post,compact?8:12);
    if(!compact)cyl('plain',x,y,z,.2,.3,'#b9a88c',12);
    solid(x,z,.4,.4);
  }
  for(const [x,X] of [[a,a+1.7],[b-1.7,b]])box('plain',(x+X)/2,top,(c+d)/2,X-x,.42,d-c,'#d5d0c4');
  for(const [z,Z] of [[c,c+1.7],[d-1.7,d]])box('plain',(a+b)/2,top,(z+Z)/2,b-a-3.4,.42,Z-z,'#d5d0c4');
  box('plain',(a+b)/2,top+.42,(c+d)/2,b-a+.3,.1,d-c+.3,'#bdb8ab');
  // Low white seats between the posts of the back and the south side.
  for(const [x,z,w,l] of [[rows[2],-47.3,.4,3.2],[rows[2],-40,.4,3.2],[256.2,-38.2,3.1,.4],[259.8,-38.2,3,.4]]){
    const y=Math.min(ground(x-w/2,z),ground(x+w/2,z));
    box('white',x,y+.02,z,w,.62,l,'#dddcd4');solid(x,z,w,l);
  }
  if(compact)return;
  // Three bicycles lean by the back posts.
  for(const [x,z,c] of [[257.3,-47.6,'#2c2f31'],[257.2,-42.4,'#3a4b3e'],[256.5,-42.3,'#30343a']]){
    const y=ground(x,z)+.13,q=(u,h)=>V(x+u*.25,y+h,z+u),line=(m,n,w=.03)=>beam('metal',q(...m),q(...n),w,w,c);
    for(const u of [-.5,.5])for(let i=0;i<8;i++){
      const f=t=>[u+.31*Math.cos(t*.7854),.32+.31*Math.sin(t*.7854)];line(f(i),f(i+1),.035);
    }
    line([-.5,.32],[-.12,.3]);line([-.12,.3],[.34,.78]);line([-.12,.3],[-.24,.85]);line([-.5,.32],[-.2,.72]);
    line([.5,.32],[.33,.95]);line([-.2,.72],[.34,.76]);line([-.36,.87],[-.12,.87],.07);
    solid(x,z,.5,1.5);
  }
}
