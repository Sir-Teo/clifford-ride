import {ShapeUtils,Vector2} from './lib/three.module.min.js';

// The 28-point outline already includes both projecting bedroom windows
// and the recessed balconies. Replace the canopy end of the slab with a
// pitched band, keeping the original 28 vertices and shared roof material.
export function hujingCompactRoof(R,s,t,lin){
  if(t.p.length!==28)return null;
  const {p,top}=t,flat=p.slice(0,9).concat(p.slice(19)),start=R.nv;
  const stone=lin(s.index%3===1?'#88837c':'#817d76');
  for(const [x,z] of flat)R.v(x,top,z,0,1,0,256,0,...stone);
  for(const [a,b,c] of ShapeUtils.triangulateShape(flat.map(q=>new Vector2(...q)),[]))
    R.tri(start+a,start+c,start+b);

  // Join the casements at the 6.9 m shoulder and drop the tile ends to
  // the outer balcony corners. Only the street walls end below the eave.
  const fall=.756,low=top-fall,eave=low-.092;
  const left=p[19],right=p[8],L=p[18],B=p[9];
  const rise=fall/(s.side*(L[1]-left[1])),n=Math.hypot(1,rise,s.slope*rise);
  const N=[-s.slope*s.side*rise/n,1/n,s.side*rise/n];
  const width=(right[0]-left[0])/2.45;
  const clay=lin(['#a24e39','#9f4737','#a9553d','#984733'][s.seed%4]);
  const topEdge=R.nv;
  for(const [[x,z],y,u,v] of [[left,top,0,.75],[L,low,0,0],[B,low,width,0],[right,top,width,.75]])
    R.v(x,y,z,...N,u,v,...clay);
  const tri=(i,j,k)=>s.side===1?R.tri(i,j,k):R.tri(i,k,j);
  tri(topEdge,topEdge+1,topEdge+2);
  tri(topEdge,topEdge+2,topEdge+3);

  // Close the space over the inset glazing and the two short side cheeks.
  const trim=lin('#f0e9db'),soffit=lin('#d1cbc0');
  const tip=([x,z],y)=>R.v(x,y,z,0,0,s.side,256,0,...trim);
  const a=tip(L,low),b=tip(B,low),c=tip(L,eave),d=tip(B,eave);
  const e=R.v(left[0],eave,left[1],0,-1,0,256,0,...soffit);
  const f=R.v(right[0],eave,right[1],0,-1,0,256,0,...soffit);
  tri(c,d,b);tri(c,b,a);
  tri(e,f,d);tri(e,d,c);
  tri(e,c,a);tri(e,a,start+9);
  tri(f,b,d);tri(f,start+8,b);
  return eave;
}
