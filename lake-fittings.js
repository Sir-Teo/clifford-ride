// Fittings repeated round 祈福湖. The round pebble-dash bollards, their black
// drums and the iron rail with a row of rings are clear in the school's 2023
// run photograph. The older boat-landing picture shows the same posts standing
// close together on the south shore and under the twin sails.
import {lin as colour} from './mesh-buffer.js';
const tau=Math.PI*2;
const stone=['#a3947c','#b3a48b','#99896f','#ab9a80'],iron='#1b1f22';

// Open rings share their edges, so the drum never shows a gap from below.
function turned(mesh,lin,x,y,z,n,rows){
  const first=mesh.nv;
  for(const [r,h,colour,nr,ny] of rows)for(let i=0;i<n;i++){
    const a=i*tau/n,c=Math.cos(a),s=Math.sin(a);
    const f=.93+.07*Math.sin(i*2.7+x*3.1+z);
    mesh.v(x+r*c,y+h,z+r*s,nr*c,ny,nr*s,i/n*1.3,h*.9,...lin(colour).map(v=>v*f));
  }
  for(let j=1;j<rows.length;j++){
    if(rows[j][5])continue;
    for(let i=0;i<n;i++){
      const a=first+(j-1)*n+i,b=first+(j-1)*n+(i+1)%n;
      mesh.tri(a,b,b+n,a,b+n,a+n);
    }
  }
  const top=first+(rows.length-1)*n;
  for(let i=1;i<n-1;i++)mesh.tri(top,top+i,top+i+1);
}
export function bollard(mesh,lin,x,y,z,k=0,sides=16){
  const c=stone[k%4];
  turned(mesh,lin,x,y,z,sides,[
    [.2,-.07,'#5d5343',1,0],[.2,.09,c,1,0],[.196,.69,c,1,0],
    [.208,.69,iron,1,0,true],...sides<12?
      [[.208,.918,iron,1,0],[.193,.935,'#2b3033',.6,.8],[.193,.935,'#33383a',0,1,true]]:
      // A softened shoulder reads as cast metal at arm's length.
      [[.208,.9,iron,1,.1],[.196,.931,'#2b3033',.6,.8],[.165,.942,'#33383a',.12,1]]
  ]);
}

// A run of bollards along a list of points already at foot height. `bars` is
// left out for stretches nobody can walk up to.
export function bollardRun({buf,box,beam,V,compact,lin=colour},points,{pitch=1.2,mesh='plain',bars=true,first=true,last=true}={}){
  const lengths=[0];
  for(let i=1;i<points.length;i++)
    lengths.push(lengths[i-1]+Math.hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z));
  const L=lengths.at(-1),n=Math.max(1,Math.round(L/pitch));
  const at=d=>{
    let i=1;
    while(i<points.length-1&&lengths[i]<d)i++;
    const t=(d-lengths[i-1])/(lengths[i]-lengths[i-1]||1),a=points[i-1],b=points[i];
    return V(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t);
  };
  const posts=[];
  for(let i=0;i<=n;i++)posts.push(at(L*i/n));
  const body=buf(mesh,points[0].x,points[0].z),rings=buf('metal',points[0].x,points[0].z);
  const metal=lin(iron),lift=(p,h)=>V(p.x,p.y+h,p.z);
  posts.forEach((p,i)=>{
    if((i||first)&&(i<n||last))bollard(body,lin,p.x,p.y,p.z,i*7+Math.round(p.x),compact?10:16);
    if(!i)return;
    const a=posts[i-1],d=Math.hypot(p.x-a.x,p.z-a.z),u=(p.x-a.x)/d,v=(p.z-a.z)/d;
    beam('metal',lift(a,.885),lift(p,.885),.044,.05,iron);
    beam('metal',lift(a,.745),lift(p,.745),.03,.032,iron);
    beam('metal',lift(a,.13),lift(p,.13),.03,.034,iron);
    if(!bars||compact)return;
    const open=d-.4,m=Math.max(2,Math.round(open/.145));
    for(let j=1;j<m;j++){
      const t=(.2+open*j/m)/d;
      box('metal',a.x+(p.x-a.x)*t,a.y+(p.y-a.y)*t+.14,a.z+(p.z-a.z)*t,.017,.6,.017,iron,Math.atan2(-v,u));
    }
    // Cast rings between the two upper rails.
    const k=Math.max(2,Math.floor(open/.16));
    for(let j=0;j<k;j++){
      const t=(.2+open*(j+.5)/k)/d,cx=a.x+(p.x-a.x)*t,cy=a.y+(p.y-a.y)*t+.812,cz=a.z+(p.z-a.z)*t;
      const q=(r,e)=>[cx+u*r*Math.cos(e),cy+r*Math.sin(e),cz+v*r*Math.cos(e)];
      for(let e=0;e<7;e++){
        const A=e*tau/7,B=(e+1)*tau/7;
        rings.quad(q(.056,A),q(.056,B),q(.035,B),q(.035,A),[-v,0,u],[[0,0],[1,0],[1,1],[0,1]],metal);
      }
    }
  });
  return posts;
}

// Round yellowed globe on a fluted black post with a stepped foot.
export function globeMaterial({mats,night}){
  if(mats.lakeGlobe||!mats.white)return;
  const m=mats.lakeGlobe=mats.white.clone();
  m.roughness=.31;
  m.emissive.set(0xffd489);
  m.emissiveIntensity=0;
  night.push([m,1.5]);
}
export function globeLamp(site,x,y,z,h=3.35){
  const {cyl,solid,mats}=site;
  for(const [b,H,r,R] of [[-.1,.2,.17,.17],[.1,.3,.155,.125],[.4,.05,.15,.15],[.45,.36,.108,.088],[.81,.05,.118,.1]])
    cyl('metal',x,y+b,z,r,H,iron,8,R);
  cyl('metal',x,y+.86,z,.046,h-.86,iron,8,.037);
  cyl('metal',x,y+h-.02,z,.05,.09,iron,10,.096);
  globe(site,mats.lakeGlobe?'lakeGlobe':'white',x,y+h+.22,z,.185);
  cyl('metal',x,y+h+.385,z,.05,.05,iron,8,.012);
  solid(x,z,.32,.32);
}
function globe({buf,lin},name,x,y,z,r){
  const b=buf(name,x,z),n=12,m=7,first=b.nv;
  for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
    const t=-Math.PI/2+Math.PI*j/m,a=i*tau/n,c=Math.cos(t);
    const q=[c*Math.cos(a),Math.sin(t),c*Math.sin(a)];
    // Years of weather leave the lower half a deeper ochre.
    b.v(x+r*q[0],y+r*q[1],z+r*q[2],...q,0,0,...lin(j<3?'#c9a95d':j<5?'#dcc27c':'#e6d49a'));
  }
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const a=first+j*n+i,c=first+j*n+(i+1)%n;
    b.tri(a,c,c+n,a,c+n,a+n);
  }
}

// Speckled stone bench: a plain block under an overhanging slab, as in the
// 2024 run photograph. The back hedge belongs to the caller.
export function stoneBench({box,solid,lin,buf},x,y,z,yaw,w=1.78){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  box('plain',x,y-.14,z,w-.1,.5,.43,'#8d7b62',yaw);
  box('plain',x,y+.355,z,w,.105,.53,'#a5957c',yaw);
  // Flecks of dark and pale aggregate on the faces people see.
  const mesh=buf('plain',x,z),uv=[[0,0],[1,0],[1,1],[0,1]];
  const P=(u,h,v)=>[x+u*c+v*s,y+h,z-u*s+v*c];
  for(let i=0;i<64;i++){
    const t=(i*.618034)%1,h=.03+.3*((i*.7548777)%1),u=(t-.5)*(w-.16),r=.003+.005*((i*.43)%1);
    const col=lin(['#6a5b44','#b3a384','#584c3a'][i%3]);
    for(const side of [-1,1]){
      const v=side*.217,a=side>0?1:-1;
      mesh.quad(P(u-r*a,h-r,v),P(u+r*a,h-r,v),P(u+r*a,h+r,v),P(u-r*a,h+r,v),[side*s,0,side*c],uv,col);
    }
  }
  solid(x,z,w,.53,yaw);
}

// A clump of blades bending out from one root. `tone` scales the green.
export function tuft(mesh,x,y,z,h,n,seed,colour=[.19,.27,.075]){
  for(let i=0;i<n;i++){
    const a=seed+i*2.399,l=h*(.62+.38*Math.abs(Math.sin(seed*3.7+i*1.9)));
    const bend=.16+.34*Math.abs(Math.cos(seed+i*1.3)),w=.011+.012*((i*.37+seed)%1);
    const c=Math.cos(a),s=Math.sin(a),f=.72+.42*((i*.29+seed*.7)%1),first=mesh.nv;
    const r0=.05+.05*(i%3);
    for(const [t,k] of [[0,1],[.55,.8],[1,0]]){
      const d=r0+l*bend*t*t,H=l*(t-.17*bend*t*t),shade=f*(.45+.75*t);
      for(const e of k?[-1,1]:[0])
        mesh.v(x+c*d-s*w*k*e,y+H,z+s*d+c*w*k*e,-.45*c,.8,-.45*s,.1*e,t,...colour.map(v=>v*shade));
    }
    mesh.tri(first,first+1,first+3,first,first+3,first+2,first+2,first+3,first+4);
  }
}
