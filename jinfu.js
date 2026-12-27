// Corrugated factory roofs north of 晋福路. The measured part is the
// horizontal plan. Factory fronts, pitches and equipment are illustrative.
import {RepeatWrapping,ShapeUtils,Vector2} from './lib/three.module.min.js';
import {jinfuRoofs} from './jinfu-plan.js';

const colours={rust:'#8c5a47',blue:'#5877a0',cream:'#decdaa',white:'#e7e0d4',
  silver:'#adbac0',warm:'#bfad95',sand:'#cab798',slate:'#807d75'};
const uv=(w=1,h=1,u=0,v=0)=>[[u,v],[u+w,v],[u+w,v+h],[u,v+h]];
const up=[0,1,0];
const times=(c,f)=>c.map(x=>x*f);
const mix=(a,b,t)=>a+t*(b-a);

// Corrugation is mipmapped, with a second, wider period of sheet laps,
// repaint strips and rain stains to retain variation at aerial distance.
function materials({cv,tx,rng,mats}){
  if(!cv||!tx||!mats?.white||mats.jinfuRoof)return;
  const r=rng(1989);
  const install=(name,c,rough)=>{
    const m=mats[name]=mats.white.clone();
    m.roughness=rough;
    m.map=tx(c);
    m.map.wrapS=m.map.wrapT=RepeatWrapping;
    m.map.anisotropy=4;
  };
  {
    const [c,g]=cv(1024,512);
    g.fillStyle='#ededea';g.fillRect(0,0,1024,512);
    for(let x=0;x<1024;x+=64){
      const d=212+40*r();
      g.fillStyle='rgb('+d+','+d+','+(d-2)+')';g.fillRect(x,0,64,512);
      g.fillStyle='#433e3673';g.fillRect(x,0,2.2,512);
      for(let j=0;j<4;j++){
        g.fillStyle='#73747367';g.fillRect(x+j*16,0,2,512);
        g.fillStyle='#ffffffc9';g.fillRect(x+j*16+3,0,2.5,512);
      }
      for(let j=0;j<7;j++){
        const y=72*j+26;
        g.fillStyle='#39332f7f';g.fillRect(x+2,y,2,2);
        g.fillStyle='#86786927';g.fillRect(x+2,y,1+r()*3,8+r()*29);
      }
    }
    for(let i=0;i<6600;i++){
      g.fillStyle=i%2?'#87693e0e':'#473d310b';
      g.fillRect(r()*1024,r()*512,r()*2+1,r()*42+2);
    }
    for(const y of [0,254]){
      g.fillStyle='#584d4363';g.fillRect(0,y,1024,2);
      g.fillStyle='#ffffff80';g.fillRect(0,y+2,1024,1);
    }
    install('jinfuRoof',c,.58);
  }
  {
    // Three bays per tile. The upper transoms are painted separately
    // from the lower glazing, with discoloured panes and steel frames.
    const [c,g]=cv(768,256);
    g.fillStyle='#d9d5ca';g.fillRect(0,0,768,256);
    for(let x=0;x<768;x+=8){
      g.fillStyle='#ffffff50';g.fillRect(x,0,2,246);
      g.fillStyle='#524c4323';g.fillRect(x+2,0,1,246);
    }
    for(let x=0;x<768;x+=256){
      g.fillStyle='#634c3d42';g.fillRect(x,0,12,256);
      g.fillStyle='#eae6df';g.fillRect(x,0,7,256);
      g.fillStyle='#797c74';g.fillRect(x+22,46,218,85);
      g.fillStyle='#2a383e';g.fillRect(x+24,47,214,79);
      for(let i=0;i<10;i++){
        const u=x+27+i*21,d=36*r();
        g.fillStyle='rgb('+(49+d)+','+(72+d)+','+(83+d)+')';
        g.fillRect(u,49,19,23);g.fillRect(u,75,19,48);
        g.fillStyle='#a5bec44c';g.fillRect(u,50,19,7);
        if(r()<.24){g.fillStyle='#172427aa';g.fillRect(u,75,19,44)}
      }
      g.fillStyle='#69544449';g.fillRect(x+20,131,220,5);
      for(let i=0;i<27;i++){
        g.fillStyle=i%3?'#46423c12':'#824f3c15';
        g.fillRect(x+20+r()*211,132,.7+r()*4,4+r()*46);
      }
    }
    g.fillStyle='#62686b';g.fillRect(0,232,768,24);
    g.fillStyle='#505b64';g.fillRect(0,226,768,3);
    install('jinfuWall',c,.81);
  }
}

// Clip each triangle in the roof frame against both sides of a fold.
// This also handles the re-entrant corners of W2 and S7 without spanning
// the open space between their wings.
function clip(q,edge,s){
  const out=[];
  for(let i=0;i<q.length;i++){
    const a=q[i],b=q[(i+1)%q.length];
    const A=s*(a[1]-edge)>=0,B=s*(b[1]-edge)>=0;
    if(A)out.push(a);
    if(A!==B)out.push([mix(a[0],b[0],(edge-a[1])/(b[1]-a[1])),edge]);
  }
  return out;
}

function hall(env,trace,seed){
  const {lin,buf,ground,rng,walls,tops,mats}=env;
  const {p,axis,id,spans,height,colour}=trace;
  const [x,z]=p[axis],[X,Z]=p[(axis+1)%p.length];
  const length=Math.hypot(X-x,Z-z),c=(X-x)/length,s=(Z-z)/length,r=rng(53092+seed*397);
  const local=p.map(([a,b])=>[(a-x)*c+(b-z)*s,(b-z)*c-(a-x)*s]);
  const vertex=(u,v,y)=>[x+u*c-v*s,y,z+u*s+v*c];
  const U=local.map(t=>t[0]),V=local.map(t=>t[1]);
  const left=Math.min(...U),right=Math.max(...U);
  const low=Math.min(...V),high=Math.max(...V),half=(high-low)/(2*spans);
  const rise=Math.min(1.91,half*(.094+r()*.037)),pitch=rise/half;
  const ridges=Array.from({length:2*spans+1},(_,i)=>low+i*half);
  let bottom=Infinity,top=-Infinity;
  for(let i=0;i<p.length;i++){
    const [a,b]=p[i],[A,B]=p[(i+1)%p.length],n=Math.ceil(Math.hypot(A-a,B-b));
    for(let j=0;j<=n;j++){
      const y=ground(mix(a,A,j/n),mix(b,B,j/n));
      bottom=Math.min(bottom,y);top=Math.max(top,y);
    }
    walls.push([a,b,A,B]);
  }
  const base=top+.11,eave=base+height,lo=bottom-.32;
  const H=v=>eave+rise*(1-Math.abs((Math.max(0,(v-low)/half)%2)-1));
  const normal=i=>{
    const k=(i%2?-1:1)*pitch,d=Math.hypot(1,k);
    return [s*k/d,1/d,-c*k/d];
  };
  const roofMat=mats?.jinfuRoof?'jinfuRoof':'white',wallMat=mats?.jinfuWall?'jinfuWall':'plain';
  const roof=buf(roofMat,x,z),wall=buf(wallMat,x,z),plain=buf('plain',x,z),metal=buf('metal',x,z);
  const roofTint=times(lin(colours[colour]),.955+.165*r());
  const trim=times(roofTint,.66),sill=lin('#8c8b84');
  const pal=lin(['#e8e1d2','#e8e9e6','#e2e4e1','#e8dfcd'][seed%4]);
  const phase=r(),offset=r(),triangles=ShapeUtils.triangulateShape(local.map(([u,v])=>new Vector2(u,v)),[]);
  for(let i=0;i<2*spans;i++){
    const n=normal(i),tint=times(roofTint,.978+r()*.062);
    for(const t of triangles){
      const points=clip(clip(t.map(k=>local[k]),ridges[i],1),ridges[i+1],-1);
      for(let j=2;j<points.length;j++){
        const [a,b,d]=[points[0],points[j-1],points[j]];
        if(Math.abs((a[0]-d[0])*(b[1]-d[1])-(b[0]-d[0])*(a[1]-d[1]))<.00005)continue;
        const k=roof.nv;
        for(const [u,v] of [a,b,d])
          roof.v(...vertex(u,v,H(v)),...n,u/25.6+phase,v/12.8+offset,...tint);
        roof.tri(k,k+2,k+1);
      }
    }
  }
  // The shorter returns share the same roof and footing as the long
  // façades. Split the upper flashing only at actual slope changes.
  for(let i=0;i<p.length;i++){
    const j=(i+1)%p.length,[a,b]=p[i],[A,B]=p[j];
    const L=Math.hypot(A-a,B-b),dx=(A-a)/L,dz=(B-b)/L,n=[-dz,0,dx];
    const P=(u,y,d=0)=>[a+dx*u-dz*d,y,b+dz*u+dx*d];
    const panel=(mesh,l,h,y,Y,d,col,map,shade)=>mesh.quad(P(l,y,d),P(h,y,d),P(h,Y,d),P(l,Y,d),n,
      map??uv((h-l)/4,(Y-y)/4),col,undefined,shade);
    const wallTop=eave-.23;
    panel(plain,0,L,lo,base+.84,0,sill,undefined,[.42,.42,.9,.9]);
    if(L>7.7){
      const bays=Math.max(1,Math.round(L/6.5));
      panel(wall,0,L,base+.84,wallTop,0,pal,uv(bays/3,1,Math.floor(r()*3)/3),[.79,.79,.72,.72]);
      // Scuppers and exposed leaders on the long road-facing bays.
      if((id==='S7'&&i<7||id==='E5'&&dz<0||id==='S2'&&i===2)&&L>18){
        const slate=lin('#6d777c'),gray=lin('#a3a8a4');
        panel(metal,0,L,wallTop-.16,wallTop,.084,slate);
        for(let j=1;j<bays;j+=3){
          const u=j*L/bays+.065;
          panel(metal,u-.077,u+.077,lo,wallTop,.18,gray);
          for(const t of [-1,1]){
            const l=u+.077*t,h=t<0?0:.18;
            metal.quad(P(l,lo,h),P(l,lo,.18-h),P(l,wallTop,.18-h),P(l,wallTop,h),
              [t*dx,0,t*dz],uv(),slate);
          }
          for(const y of [base+1,wallTop-1.02])
            panel(metal,u-.105,u+.105,y,y+.105,.195,slate);
          panel(metal,u-.23,u+.23,wallTop-.33,wallTop,.21,slate);
        }
      }
      // Delivery shutters are restricted to the wide internal yards.
      const south=id==='M2'&&i===0||id==='S2'&&i===0;
      const north=id==='S2'&&i===2;
      if(south||north){
        for(let u=12+r()*4;u<L-6;u+=22+r()*11){
          const y=ground(a+dx*u,b+dz*u)+.065,Y=y+4.31;
          panel(metal,u-2.68,u+2.68,y-.14,Y+.18,.033,lin('#404744'));
          panel(plain,u-2.45,u+2.45,y,Y,.051,lin(r()<.5?'#7d898e':'#697780'));
          for(let l=1;l<10;l++)panel(metal,u-2.45,u+2.45,y+l*.42,y+l*.42+.048,.065,lin('#546069'));
          const canopy=[P(u-3,Y+.59,.08),P(u+3,Y+.59,.08),P(u+3,Y+.33,2.1),P(u-3,Y+.33,2.1)];
          metal.quad(...canopy.reverse(),up,uv(),lin('#748793'));
          panel(metal,u-3,u+3,Y+.16,Y+.33,2.1,lin('#5a6a73'));
        }
      }
    }else panel(plain,0,L,base+.84,wallTop,0,pal);
    const cuts=[0,1];
    for(const v of ridges.slice(1,-1)){
      const t=(v-V[i])/(V[j]-V[i]);
      if(t>.0001&&t<.9999)cuts.push(t);
    }
    cuts.sort((a,b)=>a-b);
    for(let k=1;k<cuts.length;k++){
      const t=cuts[k-1],T=cuts[k],u=t*L,v=T*L;
      const h=H(mix(V[i],V[j],t)),g=H(mix(V[i],V[j],T));
      plain.quad(P(u,wallTop),P(v,wallTop),P(v,g-.14),P(u,h-.14),n,uv((v-u)/5,.35),pal);
      metal.quad(P(u,h-.14),P(v,g-.14),P(v,g+.018),P(u,h+.018),n,uv(),trim);
    }
  }

  // Small raised skylights or weathered translucent panels. Follow the
  // local pitch and leave the ridge and eave clear.
  function panel(u,v,w,d,col){
    const i=Math.min(spans*2-1,Math.floor((v-low)/half)),n=normal(i);
    const a=u-w*.5,b=u+w*.5,l=v-d*.5,h=v+d*.5;
    if(a<left+.1||b>right-.1||l<ridges[i]+.02||h>ridges[i+1]-.02)return;
    const edge=(x,z,y)=>vertex(x,z,H(z)+y);
    const A=edge(a,l,.127),B=edge(b,l,.127),C=edge(b,h,.127),D=edge(a,h,.127);
    metal.quad(D,C,B,A,n,uv(),col);
    for(const [X,Y,x1,z1,x2,z2,N] of [[A,B,a,l,b,l,[s,0,-c]],[C,D,b,h,a,h,[-s,0,c]],
        [D,A,a,h,a,l,[-c,0,-s]],[B,C,b,l,b,h,[c,0,s]]])
      metal.quad(X,Y,edge(x2,z2,0),edge(x1,z1,0),N,uv(),trim);
  }
  if(id==='M2'||id==='E5'){
    for(let i=0;i<2*spans;i++)for(let row=0;row<2;row++){
      const v=ridges[i]+half*(row?.71:.29);
      for(let u=left+(id==='M2'?11:4);u<right-3;u+=id==='M2'?5.7:5.1)
        if(id!=='M2'||r()>(u<left+41?.58:.17))
          panel(u,v,.76,1.6,lin(r()<.71?'#92a1a0':'#b1b6a9'));
    }
  }
  const monitor=id==='N4'||id==='N1'||id==='W4'||id==='S2';
  if(monitor){
    const v=ridges[id==='N1'?3:1],w=Math.min(2.8,half*.48),start=left+(id==='N4'?29:5);
    const end=id==='S2'?left+18:right-7;
    // Roof monitor ridge centred on the long axis.
    const y=eave+rise;
    for(const k of [-1,1]){
      const d=v+k*w*.5,n=[-s*k,0,c*k];
      const [a,b]=k>0?[start,end]:[end,start];
      metal.quad(vertex(a,d,H(d)),vertex(b,d,H(d)),vertex(b,d,y+.56),vertex(a,d,y+.56),
        n,uv(),lin('#504b40'));
    }
    for(const u of [start,end]){
      const t=u===start?-1:1;
      const a=v+t*w*.5,b=v-t*w*.5;
      metal.quad(vertex(u,a,H(a)),vertex(u,b,H(b)),
        vertex(u,b,y+.56),vertex(u,a,y+.56),[c*t,0,s*t],uv(),trim);
    }
    roof.quad(vertex(start,v+w*.5,y+.56),vertex(end,v+w*.5,y+.56),vertex(end,v-w*.5,y+.56),
      vertex(start,v-w*.5,y+.56),up,uv((end-start)/25.6,w/12.8),times(roofTint,.83));
  }
  if(id==='E8'||id==='W5'||id==='S4'){
    for(let u=left+9;u<right-6;u+=5.6)panel(u,low+half*1.4,.98,.82,lin('#738285'));
  }
  tops.push({p,st:5,floors:1,lo:base,top:eave+rise+(monitor?.56:.018),name:'',jinfu:id});
}

export function makeJinfu(env){
  materials(env);
  jinfuRoofs.forEach((roof,i)=>hall(env,roof,i));
}
