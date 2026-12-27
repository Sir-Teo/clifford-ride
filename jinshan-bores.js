// The paired Guangtai expressway cut, visible from Jinshan West and
// the aerial view. Traffic on the Hongfu ramp passes to its east.
// Six daylight openings separated by deep cross-members match the aerial.
import {MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';

const up=[0,1,0],uv=[[0,0],[0,1],[1,1],[1,0]];
const rails=[.66,1.67,5.28,8.87,12.48,13.67];
const crossbeams=[1.3,28.1,55.25,80.2];
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=f=>Math.min(1,Math.max(0,f));

export function jinshanBores(W,cut,compact){
  if(!cut)return;
  const {buf,ground,lin,mats,walls}=W,{nodes,section,length}=cut;
  mats.expressBed=new MeshStandardMaterial({map:mats.road.map,
    roughness:.87,vertexColors:true,side:DoubleSide});
  const grade=(s,y)=>{
    // Follow the two road crossfalls into the open section at the north.
    const t=clamp((s-175)/(length-175));
    return mix(14.1+.014*s,y+.21,t*t*(3-2*t));
  };
  function row(s){
    const q=section(s),{x,z,u,v}=q;
    const p=(o,h,top=false)=>{
      const X=x-o*v,Z=z+o*u,Y=ground(X,Z);
      return [X,(top?Y:grade(s,Y))+h,Z];
    };
    return {...q,p};
  }
  const points=new Set([...nodes.map(n=>n.s),...crossbeams,0,length]);
  for(let s=3;s<length;s+=3)points.add(s);
  const rows=[...points].sort((a,b)=>a-b).map(row);
  function band(a,b,l,r,h,H,m,c,normal=up,top=false,roof=false){
    const p=[a.p(l,h,top),a.p(r,H,top||roof),b.p(r,H,top||roof),b.p(l,h,top)];
    const B=buf(m,a.x,a.z);
    B.quad(...p,normal,[[a.s/6,l/6],[a.s/6,r/6],[b.s/6,r/6],[b.s/6,l/6]],lin(c));
    return p;
  }
  function edge(a,b,o){
    const p=a.p(o,0),q=b.p(o,0);
    walls.push([p[0],p[2],q[0],q[2]]);
  }
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i],s=(a.s+b.s)/2;
    const deep=s<80.2;
    for(const j of [-1,1]){
      const inward=[j*a.v,0,-j*a.u];
      for(let k=1;k<rails.length;k++){
        band(a,b,j*rails[k-1],j*rails[k],0,0,'expressBed',deep?'#9c9a93':'#dfdfdb');
      }
      band(a,b,j*.63,j*13.92,-.055,-.055,'expressBed','#999995');
      band(a,b,j*1.54,j*1.68,.02,.02,'white','#e7e4d7');
      band(a,b,j*12.47,j*12.61,.02,.02,'white','#e8e6db');
      // Graded retaining wall, pale coping and thin longitudinal joint.
      band(a,b,j*13.61,j*13.74,-.09,.76,'plain','#b4afa3',inward);
      band(a,b,j*13.74,j*14.04,.76,.76,'white','#c7c1b3');
      band(a,b,j*13.97,j*13.97,.52,.81,'plain','#d8d3c5',inward,false,true);
      band(a,b,j*13.97,j*14.41,.81,.81,'white','#d1ccc0',up,true);
      band(a,b,j*14.41,j*14.41,-.34,.81,'plain','#a8a396',inward,true);
      band(a,b,j*13.93,j*13.93,.33,.39,'metal','#494d4c',inward,true);
      edge(a,b,j*14.35);
      // The spine only reaches street level along the covered galleries.
      const outward=inward.map(c=>-c);
      band(a,b,j*.75,j*.59,-.12,.82,'plain','#bfb7aa',outward,false,deep);
      if(deep)band(a,b,0,j*.59,.82,.82,'plain','#aba89a',up,true);
      else band(a,b,0,j*.59,.82,.82,'plain','#acaa9d');
    }
  }
  for(let s=1;s<length-4;s+=8.1)for(const j of [-1,1]){
    const a=row(s),b=row(s+3.8);
    for(const o of [5.28,8.87])band(a,b,j*(o-.087),j*(o+.087),.022,.022,'white','#f5f2e2');
  }
  // At the mouths, the deep shadows recede beneath the edge beams.
  for(const s of crossbeams){
    const a=row(s-1.25),b=row(s+1.25);
    for(const j of [-1,1]){
      for(const [l,r] of [[0,7],[7,14.24]]){
        band(a,b,l*j,r*j,.8,.8,'plain','#b9b4aa',up,true);
        band(a,b,l*j,r*j,-.54,-.54,'plain','#868275',[0,-1,0],true);
        for(const p of [a,b]){
          const dir=p===a?-1:1;
          buf('white',p.x,p.z).quad(p.p(l*j,-.54,true),p.p(r*j,-.54,true),
            p.p(r*j,.8,true),p.p(l*j,.8,true),[dir*p.u,0,dir*p.v],uv,lin('#bdb7ab'));
        }
      }
      for(const [o,sign] of [[.58,1],[13.98,-1]]){
        const corners=[];
        for(let i=0;i<=6;i++){
          const t=i*Math.PI/12;
          corners.push(o+sign*1.7*(1-Math.cos(t)));
        }
        for(const dir of [-1,1])for(let i=1;i<corners.length;i++){
          const l=corners[i-1],r=corners[i];
          const x=row(Math.max(0,s+dir*(1.24+1.7*(1-Math.sin((i-1)*Math.PI/12)))));
          const y=row(Math.max(0,s+dir*(1.24+1.7*(1-Math.sin(i*Math.PI/12)))));
          buf('white',a.x,a.z).quad(x.p(j*o,.805,true),x.p(j*l,.805,true),y.p(j*r,.805,true),
            y.p(j*o,.805,true),up,uv,lin('#c5bfb5'));
          buf('white',a.x,a.z).quad(x.p(j*l,-.54,true),x.p(j*l,.805,true),y.p(j*r,.805,true),
            y.p(j*r,-.54,true),[j*a.v*sign,0,-j*a.u*sign],uv,lin('#afa99d'));
        }
      }
    }
  }
  // Continue the median into the low barrier beyond the last lintel.
  const cap=row(crossbeams.at(-1)+1.25);
  buf('plain',cap.x,cap.z).quad(cap.p(-.6,.8),cap.p(.6,.8),cap.p(.6,.81,true),
    cap.p(-.6,.81,true),[cap.u,0,cap.v],uv,lin('#a6a296'));
  for(const j of [-1,1]){
    const a=row(0);
    // Recessed acoustic lining at the dark end of each opening.
    const B=buf('boreLight',a.x,a.z);
    B.quad(a.p(0,-.4),a.p(14.2*j,-.4),a.p(14.2*j,.8,true),a.p(0,.8,true),
      [a.u,0,a.v],uv,lin('#101114'));
    const first=a.p(0,0),last=a.p(14.38*j,0);
    walls.push([first[0],first[2],last[0],last[2]]);
    for(let s=6;s<length-3;s+=compact?15:9){
      const q=row(s);
      W.box('metal',...q.p(j*13.72,.86),.083,.25,.12,'#787966',-Math.atan2(q.u,-q.v));
      W.box('white',...q.p(j*13.65,.91),.07,.088,.1,'#f0c258',-Math.atan2(q.u,-q.v));
    }
  }
}
