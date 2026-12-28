// The half cover wraps the front glass and mirror housings of the
// eastern yellow hatchback. Its origin is the fitted car, including
// the pitch and roll measured under its four tyres.
import {carCover} from './cuiyi-south-details.js';
import {BufferGeometry,Float32BufferAttribute,Mesh,MeshStandardMaterial}
  from './lib/three.module.min.js';

export function sunshade(){
  const positions=[],colours=[],indices=[];
  // Across the roof, down the glass, then over the windscreen seal.
  // Sections give the centre line height, half width and loose edge.
  const rows=[[-.16,1.451,.865,.949],[.08,1.449,.88,.91],
    [.28,1.41,.927,.87],[.48,1.318,.996,.883],[.64,1.241,1.004,.901],
    [.81,1.154,.931,.813],[1.00,1.083,.891,.77],[1.14,1.026,.851,.69]];
  const cols=27;
  for(const [i,[z,y,w,hem]] of rows.entries()){
    for(let j=0;j<cols;j++){
      const side=Math.sign(j-13),t=Math.abs(j-13)/13;
      const u=Math.max(0,(t-.69)/.31);
      const gather=Math.sin(2.76*j+.76*i);
      const x=side*w*(t<.69?t*.99:.683+.317*Math.sin(1.571*u));
      const h=y-.056*t*t+(hem-y+.056)*u*u+.015*gather*(.32+t);
      const v=z+.015*gather*u+(i===0?.083*u:0);
      positions.push(x,h,v);
      const shade=(i===0||i===rows.length-1||j===0||j===cols-1?.52:.95)+.072*gather;
      colours.push(.025*shade,.256*shade,.57*shade);
      if(i&&j){
        const b=i*cols+j,a=b-cols;
        indices.push(a-1,b-1,b,a-1,b,a);
      }
    }
  }
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new Float32BufferAttribute(colours,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return new Mesh(geo,new MeshStandardMaterial({vertexColors:true,roughness:.94}));
}

// Reuse the measured hatchback sections in the vehicle frame. The
// car's own matrix supplies the parking slope and suspension height.
export function silverCover({Buf,mats}){
  const b=new Buf();
  carCover({buf:()=>b,ground:()=>-.13},{x:0,z:0,s:0});
  // The canvas gathers around each mirror. Two short orange tapes
  // help the ends stand out under the tree canopy.
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  for(const side of [-1,1]){
    const at=(u,t)=>[side*(.938+.177*Math.sin(Math.PI*u)+.026*Math.cos(t*Math.PI/2)),
      .994+.128*t,.49+.335*u];
    for(let j=0;j<6;j++){
      const u=j/6,v=(j+1)/6;
      for(const [i,a] of [-1,-.31,-.095,.095,.31].entries()){
        const h=[-.31,-.095,.095,.31,1][i];
        const n=[side*Math.sin(Math.PI*u),a*.5,-Math.cos(Math.PI*u)],l=Math.hypot(...n);
        b.quad(at(u,a),at(v,a),at(v,h),at(u,h),n.map(t=>t/l),uv,
          i%2?[.918,.19,.048]:[.208,.223,.252]);
      }
    }
  }
  return new Mesh(b.geo(false),mats.white);
}
