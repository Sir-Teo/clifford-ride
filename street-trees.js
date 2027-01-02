// Broadleaf street trees. A tree owns a small set of continuous centre
// lines. The close mesh, the simplified branches and all three distant
// silhouettes use the same forks. All distances here are in metres.
import {BufferGeometry,Float32BufferAttribute,Vector3} from './lib/three.module.min.js';

const tau=Math.PI*2;
const V=(x,y,z)=>new Vector3(x,y,z);
const polar=(a,r,y)=>V(r*Math.cos(a),y,r*Math.sin(a));

// Outline of a mature roadside crown, as [foot, top, radius, widest] of its
// terminal twigs before planting scale. The broad kind stands for the
// camphors and figs, the upright one for the mangoes. The leaves reach about
// 0.6 m further. See docs/street-canopy.md for the views they come from.
export const outlines=[[4.1,7.85,3.3,.32],[3.6,8,2.8,.34]];
function envelope([foot,top,radius,widest],lobe,a,h){
  const up=Math.max(0,h-widest)/(1.02-widest),down=Math.max(0,widest-h)/widest;
  const round=Math.sqrt(Math.max(0,1-up*up))*(1-.2*down*down);
  // One side is heavier, and neither the skirt nor the top lies level.
  const swell=1+.17*Math.sin(a+lobe)+.1*Math.sin(2*a-lobe*.7)+.09*Math.sin(3*a-lobe*1.7+h*4);
  const tier=.5+.3*Math.sin(2*a+lobe*2.3)+.2*Math.sin(3*a+lobe);
  return polar(a,radius*round*swell,foot+(top-foot)*h+(1-h)*.95*tier-.45*h*(1-tier));
}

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
  const girth=(bloom?.224:upright?.125:.137)*(.94+r()*.15)*scale;


  // Two or three unequal leaders share the weight. Some of the scaffold
  // branches start partway up a leader instead of at its end.
  const counts=bloom?[2,2,1]:upright?(seed%2?[3,2,2]:[4,3]):seed%2?[3,2,1]:[3,3];
  const n=counts.reduce((a,b)=>a+b,0),m=bloom?n:n-1,lobe=seed*1.9;
  // The second form of each kind is the open one, with bare limbs in view.
  const open=!bloom&&seed%10===8;
  let start=0,highJoint;
  for(const count of counts){
    const a=bearing+tau*(start+(count-1)*.5)/m;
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
      const index=start+j,theta=bearing+tau*index/m+(r()-.5)*(bloom?.44:.3);
      const anchor=j===0&&count>1?bend:elbow;
      const top=index===n-1;
      const fork=bloom?polar(theta,scale*(top?.77:1.48+r()*.72),
        Math.max(anchor.y+.54*scale,(top?5.64:4.03+r()*1.03)*scale)):
        top?polar(theta,.42,5.75):polar(theta,outlines[kind][2]*(.5+.12*r()),
          Math.max(anchor.y+.5,4.1+r()*.95));
      const side=r()<.5?-1:1;
      const knuckle=between(anchor,fork,.46,theta+side*.79,.17+r()*.22,-.12*scale);
      const g=girth1/Math.sqrt(count);
      path(2,[anchor,knuckle,fork],[g*1.08,g*.78,g*.6]);
      for(let k=0;k<3;k++){
        if(!bloom){
          // Share the outline out evenly, so the crown closes over its own
          // forks: a drooping skirt, the shoulder and the upper slope.
          // Here and there a whole cluster is missing and the limb shows.
          if(!top&&(k===0&&index%3===1||open&&k===1&&index%3===2))continue;
          const sector=tau/m,at=k===0&&!top?knuckle:fork;
          const phi=top?k*2.1+lobe:theta+(k-1)*sector*.2+(r()-.5)*.2;
          const h=top?[.985,.9,.86][k]:[.03,.36,.68][k]+(r()-.5)*.12;
          const tip=envelope(outlines[kind],lobe,phi,Math.max(0,h));
          // The middle of each branch swells past its flanks, and here and
          // there a side shoot is missing. That leaves dark clefts and gaps.
          const swell=.98+.14*r();tip.x*=swell;tip.z*=swell;
          path(3,[at,tip],[g*.47,g*.24]);
          tips.push(tip);
          for(let l=-1;l<=1;l+=2){
            if(!top&&r()<(open?.4:.2))continue;
            const bud=envelope(outlines[kind],lobe,phi+l*(top?.8:sector*(.33+.07*r())),
              Math.max(0,Math.min(1,h+(r()-.5)*.24-(k?0:.02))));
            const t=.8+.2*r();bud.x*=t;bud.z*=t;
            path(4,[tip,bud],[g*.2,0]);
            tips.push(bud);
          }
          continue;
        }
        const at=k===0&&!top?knuckle:fork;
        const phi=theta+(k-1)*1.06+(r()-.5)*.64;
        const reach=scale*(top?1.17:1.14)*(.7+r()*.54);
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
    // Keep both shoulders at the main fork. Beyond the second fork
    // a single shoulder leaves room for the exposed bark at eye level.
    if(split&&level<2)add(i+1,.285);
    if(close&&!level&&!i)add(1,.54);
  }
  return rings;
}

// A short cut branch on the lower stem, with a swollen collar and a
// recessed end. The collar starts inside the tree so it stays attached
// even on the narrow side of a flute. See the 福祥十一街 photograph.
function collar(tree,positions,normals,uv,colors,indices){
  const {points,radii}=tree.paths[0];
  const stem=points[2].clone().lerp(points[3],.48+.17*Math.sin(tree.seed));
  const angle=tree.seed*2.37,girth=radii[2];
  const dir=polar(angle,1,.56).normalize(),u=polar(angle+Math.PI/2,1,0);
  const v=dir.clone().cross(u);
  const segments=6,start=positions.length/3;
  for(const [length,width,turn,tone] of [[.59,.58,-.24,.63],[1.05,.4,.35,1],
    [1.27,.31,.58,.88],[1.26,.235,1,1.37]]){
    const first=positions.length/3;
    for(let i=0;i<=segments;i++){
      const a=i*tau/segments;
      const side=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a));
      const p=stem.clone().addScaledVector(dir,girth*length).addScaledVector(side,girth*width);
      positions.push(p.x,p.y,p.z);
      const n=side.lerp(dir,turn).normalize();
      normals.push(n.x,n.y,n.z);
      uv.push(.33+i/segments*.36,.22+.14*length);
      colors.push(.45*tone,.407*tone,.346*tone);
      if(first>start&&i){
        const a=first+i-segments-2,b=first+i-1;
        indices.push(a,a+1,b,a+1,b+1,b);
      }
    }
  }
  const tip=positions.length/3;
  positions.push(...stem.addScaledVector(dir,1.235*girth).toArray());
  normals.push(...dir.toArray());colors.push(.99,.73,.48);uv.push(.51,.38);
  for(let i=tip-segments-1;i<tip-1;i++)indices.push(i,i+1,tip);
}

export function streetBark(tree,close,compact=false){
  const positions=[],uv=[],colors=[],indices=[],normals=[];
  for(const {level,points,radii} of tree.paths){
    const twigs=close&&!compact;
    if(!twigs&&level===4)continue;
    const n=(twigs?[10,7,5,3,3]:close?[8,4,3,3]:[4,3,3,3])[level];
    const phase=(tree.seed+points.at(-1).x*11)%tau;
    const rings=stemRings({points,radii,level},close&&(!compact||level<2));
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
      const taper=last&&(twigs?level===4:level===3);
      if(i>0)arc+=rings[i-1][0].distanceTo(p);
      for(let j=0;j<=(taper?0:n);j++){
        const a=tau*j/n;
        const lobe=Math.sin(5*a+phase+.32*arc)+.45*Math.cos(3*a+phase);
        const relief=!level&&!i?.245:!level&&close&&i===1?.179:level<2?.064:.049;
        const rad=taper?0:Math.min(.499,radius*(1+relief*lobe+.045*Math.sin(2*a+phase)));
        const d=axis.clone().multiplyScalar(Math.cos(a)).addScaledVector(u,Math.sin(a));
        const vertex=p.clone().addScaledVector(d,rad);
        if(!i&&level)vertex.addScaledVector(tangent,-radius*.52);
        if(last&&!taper)vertex.addScaledVector(tangent,-radius*.35);
        positions.push(vertex.x,vertex.y,vertex.z);
        const normal=taper?tangent:d.addScaledVector(tangent,!level&&!i?.27:.047).normalize();
        normals.push(normal.x,normal.y,normal.z);
        uv.push(j/n,phase+arc/(level<2?1.66:1.13));
        const basal=level===0?Math.max(0,1-p.y/.8):0;
        const shade=(1+.092*lobe)*(level>2?.81:level&&!i?.75:1);
        colors.push((.51-.28*basal)*shade,(.517-.236*basal)*shade,(.52-.277*basal)*shade);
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
  if(close)collar(tree,positions,normals,uv,colors,indices);
  const g=new BufferGeometry();
  for(const [name,array,size] of [['position',positions,3],['uv',uv,2],['normal',normals,3],['color',colors,3]])
    g.setAttribute(name,new Float32BufferAttribute(array,size));
  g.setIndex(indices);
  return g;
}

// Young verge trees are slighter than the trees squeezed in by a house.
export const sapling=({s,growth,stretch})=>s<.75&&(stretch??growth??1)<1.2;

// Stable at the planting location, even when a new street is inserted.
// The open form suits a young tree, which has not filled out yet.
export function companionTree(t){
  const {x,z}=t;
  if(sapling(t))return 1;
  return Math.sin(x*38.119+z*61.531)>0?1:0;
}

// Derive relief from the colour photograph, including the folds painted
// onto it. A wrapped central difference gives both axes one common seam.
// Return rows from ground up, to match the canvas texture's UV convention.
export function barkNormals({data,width}){
  const size=Math.min(512,width),stride=width/size;
  const pixels=new Uint8Array(size*size*4),height=new Uint8Array(size*size);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const p=(j*width+i)*4*stride;
    height[j*size+i]=stride===1?data[p+1]:
      (data[p+1]+data[p+5]+data[p+1+width*4]+data[p+5+width*4])/4;
  }
  const value=(x,y)=>height[((x+size)%size)+size*((y+size)%size)];
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const dx=(value(x-1,y)-value(x+1,y))*.0063;
    const dy=(value(x,y+1)-value(x,y-1))*.0063;
    const n=127.5/Math.sqrt(1+dx*dx+dy*dy),k=((size-1-y)*size+x)*4;
    pixels[k]=Math.round(127.5+n*dx);
    pixels[k+1]=Math.round(127.5+n*dy);
    pixels[k+2]=Math.round(127.5+n);
    pixels[k+3]=255;
  }
  return {pixels,size};
}

// Carry the local phase of fissures and mottling round either UV seam.
export function barkGrain(canvas,rng){
  const r=rng(31),x=canvas.getContext('2d'),s=canvas.width/256;
  x.save();
  x.scale(s,s);
  x.lineCap='round';
  function repeat(draw){
    const u=r()*256,v=r()*256;
    const X=u<30?256:u>226?-256:0,Y=v<45?256:v>211?-256:0;
    draw(u,v);
    if(X)draw(u+X,v);
    if(Y)draw(u,v+Y);
    if(X&&Y)draw(u+X,v+Y);
  }
  for(let i=0;i<670;i++){
    const length=4+r()*35,d=r()*5-2.5,e=r()*5-2.5,width=.36+r()*1.08;
    x.globalAlpha=.25+r()*.32;
    repeat((u,v)=>{
      x.beginPath();
      x.moveTo(u,v);
      x.quadraticCurveTo(u+e,v+.52*length,u+d,v+length);
      x.lineWidth=width*1.6;x.strokeStyle='rgba(237,218,189,.42)';x.stroke();
      x.lineWidth=width;x.strokeStyle='rgba(26,19,14,.93)';x.stroke();
    });
  }
  for(let i=0;i<42;i++){
    x.fillStyle=i%3?'#c5c4a6':'#77784f';
    x.globalAlpha=.11+r()*.25;
    const dots=Array.from({length:24},()=>[r()*10-5,r()*19-9,.7+r()*1.8]);
    repeat((u,v)=>{
      x.beginPath();
      for(const [a,b,d] of dots){x.moveTo(u+a+d,v+b);x.arc(u+a,v+b,d,0,tau)}
      x.fill();
    });
  }
  x.restore();
}

// The first 54 m of 祈福天湖一街 runs south-west from the north circle.
// The same low fans flank the entry island and the vestibule.
export function horizonPalm({x,z,horizonEntry,hupanPlanter,fanBed}){
  if(horizonEntry||fanBed)return true;
  if(hupanPlanter&&x>159&&x<170&&z>355&&z<855&&Math.floor(z*.31)%3===1)return true;
  const along=(1296.1-x)*.92+(z-196.8)*.392;
  const across=(1296.1-x)*-.392+(z-196.8)*.92;
  return along>14&&along<55&&Math.abs(across)<5.2;
}

// A radial fan catches light on alternate pleats, opening out from
// the end of a long petiole. Draw this once for all nine trees.
export function palmFan(g,rng){
  const r=rng(900);
  g.strokeStyle='#596039';g.lineWidth=10;
  g.beginPath();g.moveTo(128,256);g.lineTo(128,179);g.stroke();
  for(let i=-15;i<=15;i++){
    const a=i*.081+(r()-.5)*.018,s=Math.sin(a),c=Math.cos(a);
    const len=(177-47*s*s)*(.84+r()*.18);
    const point=(d,w)=>[128+s*d+c*w,185-c*d+s*w];
    const h=87+r()*21,l=20+r()*8;
    for(const side of [-1,1]){
      g.fillStyle='hsl('+h+',36%,'+(l+(side>0?5:-4))+'%)';
      g.beginPath();g.moveTo(128,187);
      g.lineTo(...point(.55*len,side*5.8));
      g.lineTo(...point(.86*len,side*5.2));
      g.lineTo(...point(len,side*1.3));
      g.lineTo(...point(.87*len,0));g.closePath();g.fill();
    }
    g.strokeStyle='rgba(178,185,98,.5)';g.lineWidth=.85;
    g.beginPath();g.moveTo(128,185);g.lineTo(...point(.84*len,0));g.stroke();
  }
}

export function fanCrown(close,rng){
  const r=rng(372),P=[],N=[],U=[],C=[],I=[];
  const n=close?42:28,steps=close?4:2;
  for(let i=0;i<n;i++){
    const a=i*2.4+.26*r(),t=i/(n-1);
    const c=Math.cos(a),s=Math.sin(a),length=2.4+.36*r();
    const pitch=1.38-2.29*t+.32*(r()-.5),bend=.34+.52*r(),tone=.91-.58*t;
    // Lower, older leaves hang below the fan on both sides.
    for(let k=0;k<=steps;k++){
      const f=k/steps,angle=pitch-bend*f*.56;
      const d=.08+length*f*Math.cos(angle),h=4.86+length*f*Math.sin(angle);
      for(let side=-1;side<=1;side++){
        const w=side*(1.08+.13*f),H=h-Math.abs(side)*(.06+.27*f);
        const j=P.length/3;
        P.push(d*c-w*s,H,d*s+w*c);
        const normal=V(c-s*side*.24,.94-.53*t,c*side*.24+s).normalize();
        N.push(...normal.toArray());U.push((side+1)*.5,f);
        C.push(tone*(t>.87?1.86:.88+.36*t),tone*(t>.87?.71:1),tone*(1.02-.28*t));
        if(k&&side>-1)I.push(j-4,j-1,j,j-4,j,j-3);
      }
    }
  }
  const g=new BufferGeometry();
  for(const [key,array,size] of [['position',P,3],['normal',N,3],['uv',U,2],['color',C,3]])
    g.setAttribute(key,new Float32BufferAttribute(array,size));
  g.setIndex(I);
  return g;
}

// Diamond-shaped bases remain where the old fans were cut back.
export function fanBark(g,w,h,rng){
  const r=rng(3321);
  g.fillStyle='#30251f';g.fillRect(0,0,w,h);
  for(let i=-1;i<29;i++)for(let j=-1;j<=6;j++){
    const x=(j+(i&1)*.5)*w/6+6*r()-3,y=(i+.25)*h/28+8*r()-4;
    const L=15+r()*9;
    g.beginPath();g.moveTo(x,y+L*.53);
    g.lineTo(x-12,y);g.lineTo(x-8,y-L*.58);
    g.lineTo(x,y-L*.84);g.lineTo(x+11,y-L*.48);
    g.lineTo(x+12,y);g.closePath();
    const f=g.createLinearGradient(x,y-L,x,y+L*.51);
    f.addColorStop(0,'#32241f');f.addColorStop(.68,r()<.5?'#634535':'#563932');
    f.addColorStop(.84,'#906d53');f.addColorStop(1,'#362822');
    g.fillStyle=f;g.fill();
    for(let k=-9;k<10;k+=1.3){
      g.strokeStyle=r()<.48?'rgba(43,28,16,.38)':'rgba(235,192,132,.24)';
      g.lineWidth=.48+1.14*r();
      g.beginPath();g.moveTo(x+k,y-11);g.lineTo(x+k*(.37+.7*r()),y+L*(.22+.54*r()));g.stroke();
    }
  }
}
