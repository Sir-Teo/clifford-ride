// Broadleaf street trees. A tree owns a small set of continuous centre
// lines. The close mesh, the simplified branches and all three distant
// silhouettes use the same forks. All distances here are in metres.
import {BufferGeometry,Float32BufferAttribute,Vector3} from './lib/three.module.min.js';

const tau=Math.PI*2;
const V=(x,y,z)=>new Vector3(x,y,z);
const polar=(a,r,y)=>V(r*Math.cos(a),y,r*Math.sin(a));

export function streetTree(seed,kind,rng){
  const r=rng(seed),upright=kind===1,bloom=kind===2;
  const W=[],tips=[],paths=[];
  const scale=bloom?.76:1;
  const path=(level,points,radii)=>{
    paths.push({level,points,radii});
    for(let i=1;i<points.length;i++)
      W.push([points[i-1],points[i],radii[i-1],radii[i],level]);
  };
  const between=(a,b,t,twist,radius,y)=>a.clone().lerp(b,t).add(polar(twist,radius,y));
  const bearing=r()*tau,lean=bearing+2.53,root=V(0,-.14,0);
  const split=(upright?1.72:1.96)+r()*.39+(seed%2?-.09:.32);
  const chest=polar(lean,.10+r()*.11,split*scale);
  const trunk=[root,polar(lean+.6,.026,.24),polar(lean-.52,.082,split*scale*.51),chest];
  const girth=(upright?.194:.224)*(.94+r()*.15)*scale;


  // Two or three unequal leaders share the weight. Some of the scaffold
  // branches start partway up a leader instead of at its end.
  const counts=bloom?[2,2,1]:upright?(seed%2?[3,2,2]:[4,3]):seed%2?[3,2,1]:[3,3];
  const n=counts.reduce((a,b)=>a+b,0);
  let start=0,highJoint;
  for(const count of counts){
    const a=bearing+tau*(start+(count-1)*.5)/n;
    const girth1=girth*Math.sqrt(count/n)*.99;
    const dir=a+r()*.7-.35;
    const height=(.96+r()*1.18)*scale;
    const spread=((upright?.31:.45)+r()*.44)*scale;
    const origin=start===0?chest:start===counts[0]?trunk[3]:highJoint;
    const elbow=origin.clone().add(polar(dir,spread,height));
    const bend=between(origin,elbow,.45,a+1.19,.155*scale,-.05);
    if(!start){
      // Continue the stem through its strongest leader. The two lesser
      // limbs take off below and above this turn on the same mesh.
      const low=trunk[2].clone().lerp(chest,.72);
      highJoint=chest.clone().lerp(bend,.54);
      trunk.splice(3,0,low);
      trunk.push(highJoint,bend,elbow);
      path(0,trunk,[1.65*girth,1.13*girth,.94*girth,girth,.89*girth,
        1.14*girth1,.94*girth1,.79*girth1]);
    }else path(1,[origin,bend,elbow],[girth1*1.16,girth1*.95,girth1*.81]);
    for(let j=0;j<count;j++){
      const index=start+j,theta=bearing+tau*index/n+(r()-.5)*.44;
      const anchor=j===0&&count>1?bend:elbow;
      const top=index===n-1;
      const fork=polar(theta,scale*(top?.77:(upright?1.08:1.48)+r()*.72),
        Math.max(anchor.y+.54*scale,(top?5.64:4.03+r()*1.03)*scale));
      const side=r()<.5?-1:1;
      const knuckle=between(anchor,fork,.46,theta+side*.79,.17+r()*.22,-.12*scale);
      const g=girth1/Math.sqrt(count);
      path(2,[anchor,knuckle,fork],[g*1.08,g*.78,g*.6]);
      for(let k=0;k<3;k++){
        const at=k===0&&!top?knuckle:fork;
        const phi=theta+(k-1)*1.06+(r()-.5)*.64;
        const reach=scale*(top?1.17:(upright?.8:1.14))*(.7+r()*.54);
        const tip=at.clone().add(polar(phi,reach,scale*(.64+r()*.98)));
        path(3,[at,tip],[g*.47,g*.275]);
        tips.push(tip);
        for(let l=-1;l<=1;l+=2){
          const bud=tip.clone().add(polar(phi+l*(.5+r()*.8),(.46+.44*r())*scale,
            scale*((top?.18:.09)+r()*.81)));
          path(4,[tip,bud],[g*.24,0]);
          tips.push(bud);
        }
      }
    }
    start+=count;
  }
  return {W,tips,paths,seed};
}

// Round the shoulder on each side of a bend. Limit the shift of the
// central ring to less than half its radius to keep offshoots attached.
function stemRings({points,radii,level},close){
  const rings=[];
  for(let i=0;i<points.length;i++){
    if(!close&&level===0&&(i===1||i===2||i===4))continue;
    const split=close&&i===points.length-2&&level<3;
    const p=points[i],r=radii[i];
    const add=(j,t)=>rings.push([p.clone().lerp(points[j],t),r+(radii[j]-r)*t]);
    if(split)add(i-1,.285);
    if(!split)rings.push([p,r]);
    else{
      const center=points[i-1].clone().lerp(points[i+1],.5).sub(p);
      center.clampLength(0,r*3.6).multiplyScalar(.13);
      rings.push([p.clone().add(center),r*1.08]);
    }
    if(split)add(i+1,.285);
  }
  return rings;
}

export function streetBark(tree,close){
  const positions=[],uv=[],colors=[],indices=[],normals=[];
  for(const {level,points,radii} of tree.paths){
    if(!close&&level===4)continue;
    const n=(close?[10,7,5,3,3]:[4,3,3,3])[level];
    const phase=(tree.seed+points.at(-1).x*11)%tau;
    const rings=stemRings({points,radii,level},close);
    const end=rings.length-1;
    let arc=0,prev,axis;
    for(let i=0;i<=end;i++){
      const [p,radius]=rings[i],last=i===end;
      const tangent=rings[last?i:i+1][0].clone().sub(rings[Math.max(0,i-1)][0]).normalize();
      // Transport one radial vector along the spine so the UV seam
      // and the flutes do not spin at every elbow.
      axis??=Math.abs(tangent.x)<.84?V(1,0,0):V(0,0,1);
      axis.addScaledVector(tangent,-axis.dot(tangent)).normalize();
      const u=axis.clone().crossVectors(tangent,axis);
      const base=positions.length/3;
      const taper=last&&(close?level===4:level===3);
      if(i>0)arc+=rings[i-1][0].distanceTo(p);
      for(let j=0;j<=(taper?0:n);j++){
        const a=tau*j/n;
        const lobe=Math.sin(5*a+phase+.32*arc)+.45*Math.cos(3*a+phase);
        const relief=level===0&&i===0?.245:level<2?.077:.049;
        const rad=taper?0:radius*(1+relief*lobe+.045*Math.sin(2*a+phase));
        const d=axis.clone().multiplyScalar(Math.cos(a)).addScaledVector(u,Math.sin(a));
        const vertex=p.clone().addScaledVector(d,rad);
        if(!i&&level)vertex.addScaledVector(tangent,-radius*.52);
        if(last&&!taper)vertex.addScaledVector(tangent,-radius*.35);
        positions.push(vertex.x,vertex.y,vertex.z);
        const normal=taper?tangent:d.addScaledVector(tangent,!level&&!i?.27:.047).normalize();
        normals.push(normal.x,normal.y,normal.z);
        uv.push(j/n,phase+arc/(level<2?1.66:1.13));
        const shade=(1+.073*lobe)*(p.y<.1?.60:level>2?.78:i===0?.91:1);
        colors.push(.48*shade,.471*shade,.46*shade);
      }
      if(i>0)for(let j=0;j<n;j++){
        const a=prev+j,b=taper?base:base+j;
        indices.push(a,a+1,b);
        if(!taper)indices.push(a+1,b+1,b);
      }
      if(last&&!taper&&(close||level<=1)){
        // A short rounded shoulder closes the exposed face between limbs.
        const tip=positions.length/3;
        positions.push(...p.clone().addScaledVector(tangent,radius*.85).toArray());
        normals.push(...tangent.toArray());
        colors.push(.43,.40,.39);
        uv.push(.5,phase+arc/(level<2?1.66:1.13)+.06);
        for(let j=0;j<n;j++)indices.push(base+j,base+j+1,tip);
      }
      prev=base;
    }
  }
  const g=new BufferGeometry();
  for(const [name,array,size] of [['position',positions,3],['uv',uv,2],['normal',normals,3],['color',colors,3]])
    g.setAttribute(name,new Float32BufferAttribute(array,size));
  g.setIndex(indices);
  return g;
}

// Stable at the planting location, even when a new street is inserted.
export function companionTree({x,z}){
  return Math.sin(x*38.119+z*61.531)>0?1:0;
}
