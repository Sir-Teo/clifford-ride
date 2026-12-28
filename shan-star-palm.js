// 五街. The pleated fans and slim trunk are visible against the tower
// from two points on the approach. See docs/shan-star-palm.md.
import {BufferGeometry,Float32BufferAttribute,LatheGeometry,Vector2,CylinderGeometry} from './lib/three.module.min.js';
import {circle} from './shan-star-plan.js';
import {hydrant} from './lakeview-verges.js';

export const redPost=[-1323.36,112.97],southLamp=[-1317.5,130.86];
const greens=['#668641','#4d722f','#617f3b','#425e2e','#506e2b','#527735'];
const [cx,cz]=circle;
const fans=34;

// Each fan has a short folded web and narrow blades that part towards
// their ends. Only the outer third hangs down on mature leaves.
function frond({bar,mesh},y,i){
  const a=i*2.39996,s=Math.sin(a),c=Math.cos(a),age=i/(fans-1);
  const angle=1.42-1.93*age+.17*Math.cos(3.71*i);
  const u=Math.cos(angle),v=Math.sin(angle),h=5.28-.24*age;
  const stem=1.17+.42*Math.sin(i*.85)+.18*v,scale=1.61+.27*Math.cos(i*3.43);
  const x=cx+stem*c*u,z=cz+stem*s*u,base=y+h+stem*v;
  bar([cx,y+h-.147,cz],[x,base,z],.058,.047,i>28?'#766340':'#788649');
  const twist=.67*Math.sin(i*4.22);
  const pos=[],idx=[],n=19;
  function point(j,r,fold,drop){
    const b=(j/n-.5)*2.34;
    const along=r*Math.cos(b),width=r*Math.sin(b);
    const across=width*Math.cos(twist)-fold*Math.sin(twist);
    fold=width*Math.sin(twist)+fold*Math.cos(twist);
    const radial=u*along-v*fold;
    // The bottom fans arch above the stone edging. Curl the longest
    // blades back towards horizontal so they clear a rider at the rim.
    const level=base-y+v*along+u*fold-drop;
    const rise=level<3.12?2.47+.65*Math.exp((level-3.12)/.65):level;
    pos.push(c*radial-s*across,rise-(base-y),c*across+s*radial);
    return pos.length/3-1;
  }
  const start=point(n/2,0,0,0);
  let prev=point(0,scale*.58,0,0);
  for(let j=0;j<n;j++){
    const depth=scale*(.96+.06*Math.sin(3.36*j+i));
    const sag=(.14+.33*age*age+.061*Math.sin(3.81*i))*depth;
    const ridge=point(j+.5,scale*.63,.048,.01);
    const edge=point(j+1,scale*.58,0,0);
    const l=point(j+.13,depth*.84,0,sag*.43);
    const high=point(j+.51,depth*.87,.037,sag*.4);
    const r=point(j+.9,depth*.84,0,sag*.43);
    const tip=point(j+.5,depth,.011,sag);
    idx.push(start,prev,ridge,start,ridge,edge,
      prev,l,ridge,ridge,l,high,ridge,high,r,edge,ridge,r,
      l,tip,high,high,tip,r);
    prev=edge;
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(pos,3));
  g.setIndex(idx);
  g.computeVertexNormals();
  mesh(g,x,base,z,greens[(i*5)%greens.length]);
  g.dispose();
}

function trunk({mesh},y){
  const p=[[.288,.17],[.257,.47],[.207,1.06]];
  for(let j=0;j<28;j++){
    const h=1.09+.139*j,r=.173+.007*Math.sin(j);
    p.push([r,h],[r+.012,h+.109],[r+.012,h+.124]);
  }
  p.push([.249,5.08],[.139,5.36],[0,5.4]);
  const g=new LatheGeometry(p.map(t=>new Vector2(...t)),12);
  mesh(g,cx,y,cz,'#73624e');
  g.dispose();
  // Clipped leaf bases form a darker collar just below the live fans.
  for(let i=0;i<17;i++){
    const a=i*2.4,h=4.25+i*.042;
    const stub=new CylinderGeometry(.084,.062,.53,6).scale(1,1,.67)
      .rotateZ(-.63).rotateY(-a);
    mesh(stub,cx+.213*Math.cos(a),y+h,cz+.213*Math.sin(a),i%2?'#544531':'#615035');
    stub.dispose();
  }
  const soil=new CylinderGeometry(2.04,2.04,.27,48);
  mesh(soil,cx,y+.245,cz,'#604b37');
  soil.dispose();
}

// Keep the small palm behind the left bank. The green ring is raised
// to the soil level inside the low stone drum.
export function circlePlanting(){
  const plants=[{x:-1304.81,z:135.75,k:1,s:.65}];
  for(let i=0;i<18;i++){
    const a=2*Math.PI*i/18;
    plants.push({x:cx+1.4*Math.cos(a),z:cz+1.4*Math.sin(a),k:2,s:.79,
      lift:.375,c:[1.11+.21*Math.cos(2.3*i),1.51,.72],...(i>=10?{azimuth:a*7}:{})});
  }
  for(let i=0;i<6;i++){
    const a=2*Math.PI*i/6;
    plants.push({x:cx+.61*Math.cos(a),z:cz+.61*Math.sin(a),k:2,s:.83,
      lift:.38,c:[.94,1.29,.69],azimuth:a*2.7});
  }
  return plants;
}

function corners({ground,walls,mesh,box}){
  // Use the same red casting as the new corner on 绿怡南路. Each post
  // has an independent short collision line in the court wall list.
  const cyl=(m,x,y,z,r,h,c,n,top=r)=>{
    const g=new CylinderGeometry(top,r,h,n);
    mesh(g,x,y+h/2,z,c);
    g.dispose();
  };
  const solid=(x,z,w)=>walls.push([x-w/2,z,x+w/2,z]);
  hydrant({ground,box,cyl,solid},...redPost,.04);
  const [x,z]=southLamp,y=ground(x,z);
  cyl('metal',x,y-.14,z,.096,5.96,'#8e8f8c',10,.069);
  cyl('metal',x,y-.12,z,.142,1.08,'#b3b2a6',10,.133);
  box('metal',x,y+5.762,z-.45,.078,.078,.963,'#787975');
  box('metal',x,y+5.692,z-.92,.271,.143,.629,'#777970');
  box('white',x,y+5.657,z-.95,.205,.061,.476,'#ebe7d0');
  solid(x,z,.26);
}

export function starPalm(env){
  const y=env.ground(cx,cz);
  trunk(env,y);
  for(let i=0;i<fans;i++)frond(env,y,i);
  corners(env);
}
