// The path steps west beside Administration, crosses under its existing
// portico, then turns east in the narrow gap behind Lower Elementary.
import {galleryColumn} from './field-gallery-middle.js';
import {dormStone} from './dorm-walk.js';
const ivory='#ecebe3',trim='#cac6b7';
const paving=[
  [335.7,-191.55,337.2,-190],[335.7,-190,340.4,-188.35],[335.7,-188.35,339,-161.18],
  [335.7,-145.38,339,-128.6],[335.7,-128.6,338,-125.85]
];
// Raised paving in front of the Administration stair, as painted in
// academy-plaza. Its full depth is between these two corners.
export const porch={l:335.7,r:339,z:-153.28,half:7.98};
export function southGalleryLift(x,z){
  if(x<335.7||x>340.4||z< -191.55||z> -125.85)return 0;
  return paving.some(([a,b,c,d])=>x>=a&&x<=c&&z>=b&&z<=d)?.057:0;
}

export function fieldGallerySouth(W){
  const {ground,box}=W,flags=dormStone(W),floor=W.lin('#e6ded2');
  // Subdivide across the shallow grade. The existing porch paving is
  // six centimetres higher and remains unbroken in front of the stair.
  for(const [a,b,c,d] of paving){
    const B=W.buf(flags,a,b),n=Math.ceil((d-b)/2);
    for(let i=0;i<n;i++){
      const p=(x,j)=>{
        const z=b+(d-b)*j/n;
        return [x,ground(x,z)+.057,z];
      };
      const row=[p(a,i),p(a,i+1),p(c,i+1),p(c,i)];
      B.quad(...row,[0,1,0],row.map(([x,,z])=>[x/1.92,z/1.92]),floor,undefined,[.94,.94,.67,.67]);
    }
  }
  // Close the small step up to the porch at both ends. The raised
  // pavers stop 8 cm past the corridor, over its first course.
  const edge=W.buf('plain',339,-153.28),tone=W.lin('#a9a49a');
  for(const s of [-1,1]){
    const z=porch.z+s*(porch.half-.02),q=(x,h)=>[x,ground(x,z)+h,z];
    for(let x=porch.l;x<porch.r-.01;x+=1.1){
      const p=[q(x,-.02),q(x+1.1,-.02),q(x+1.1,.115),q(x,.115)];
      edge.quad(...s<0?[p[1],p[0],p[3],p[2]]:p,[0,0,s],[[0,0],[1,0],[1,1],[0,1]],tone);
    }
  }
  const roof=(a,b,c,d,y)=>{
    box('plain',(a+c)/2,y,(b+d)/2,c-a,.235,d-b,ivory);
    box('white',(a+c)/2,y+.235,(b+d)/2,c-a+.066,.075,d-b,trim);
  };
  const column=(x,z,h)=>galleryColumn(W,x,z,ground(x,z)+.057,h);
  // Beam ends bear on the wall, leaving the cross paths open. The
  // first and last bays share their end supports with the next walk.
  function run(b,d,n){
    const y=ground(337.25,b)+3.5;
    roof(335.7,b,338.94,d,y);
    for(let j=0;j<=n;j++){
      const z=b+.38+(d-b-.76)*j/n;
      column(335.97,z,y);
      box('plain',337.33,y-.18,z,3.22,.18,.276,ivory);
      if(j%2)box('white',337.28,y-.222,z,.78,.044,.131,'#fff6db');
    }
    return y;
  }
  const upper=run(-188.35,-161.18,6);
  roof(335.7,-191.55,337.2,-190,upper);
  roof(335.7,-190,340.4,-188.35,upper);
  column(340.14,-188.6,upper);
  const lower=run(-145.38,-128.65,4);
  roof(335.7,-128.65,342.55,-125.85,lower);
  roof(338.44,-125.85,342.55,-120.7,lower);
  column(342.35,-126.14,lower);
  column(338.65,-126.14,lower);
  // The last turn under the turquoise band connects the gallery to
  // the opening into the blue court. Leave the entire turn post-free.
  const end=ground(340.4,-102)+3.5;
  roof(338.44,-83.3,342.55,-78.76,end);
  roof(342.55,-82.82,348.14,-78.76,end);
  column(347.87,-82.54,end);
}
