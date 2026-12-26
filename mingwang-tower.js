// White piers and deep recessed balconies in the Fang gallery, January 2025.
// Each stack shares the ground-level axes from the mapped tower. The five
// labelled heights, including the stepped crowns, come from the city plan.
import {MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';
import {plazaLevel} from './mingwang-site.js';

// Aluminium frames, spandrel glass, drawn curtains and a mix of occupied
// and dark flats. A distinct light mask keeps daylight reflections unlit.
export function towerWindows({cv,tex,mats,night,rng}){
  const random=rng(75490),[sheet,g]=cv(1536,1024),[lights,l]=cv(1536,1024);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    for(const p of [g,l]){
      p.save();p.translate(i*192,j*128);
      p.fillStyle=p===l?'#000':'#1c2833';p.fillRect(0,0,192,128);
      p.beginPath();p.rect(0,0,192,128);p.clip();
    }
    const warm=random()>.22,lit=random()<.38;
    const n=i<3?3:4,span=188/n;
    const tint=['#47596a','#405166','#435668','#536577','#384956'][Math.floor(random()*5)];
    const curtain=['#a99c87','#b2b5b8','#8f9da6','#a3958c','#899397'][j%5];
    for(let k=0;k<n;k++){
      const x=3+span*k,w=span-3,bottom=k===0&&i===2?93:112;
      g.fillStyle=tint;g.fillRect(x,3,w,bottom-3);
      const glass=g.createLinearGradient(0,4,0,bottom);
      glass.addColorStop(0,'#131b29aa');glass.addColorStop(.3,'#96a8b621');
      glass.addColorStop(.84,'#11233555');glass.addColorStop(1,'#08101ba3');
      g.fillStyle=glass;g.fillRect(x,3,w,bottom-3);
      if(lit){
        l.fillStyle=warm?'#f7c695':'#c3ddec';l.globalAlpha=.36+random()*.4;
        l.fillRect(x,4,w,bottom-5);l.globalAlpha=1;
      }
      // Leave a glimpse of the room behind the glass.
      const folds=random()<.45?0:Math.ceil(random()*w/3.4);
      for(let m=0;m<folds;m++){
        const X=x+m*3.4;
        g.globalAlpha=.28+.4*random();g.fillStyle=curtain;
        g.fillRect(X,10,3.33,bottom-12);
        g.fillStyle='#141e2c72';g.fillRect(X,10,.9,bottom-14);
        l.fillStyle='#090c1334';l.fillRect(X,10,2,bottom-11);
      }
      g.globalAlpha=1;
      if(i>=5){
        g.fillStyle='#c5d1d342';
        for(let v=0;v<16+j*3;v++)g.fillRect(x,5+v*2.46,w,1.6);
      }
      g.fillStyle='#aec6cd4c';g.fillRect(x,5,1.5,bottom-6);
      g.fillStyle='#07142470';g.fillRect(x,3,w,8);
      for(const p of [g,l]){
        p.fillStyle=p===g?'#1d252d':'#000';
        if(i%3!==1)p.fillRect(x,79,w,3);
        p.fillRect(x,110,w,4);
      }
      if(i%3!==1){
        g.fillStyle='#94a3a6';g.fillRect(x,82,w,1);
      }
      g.fillStyle='#526270';g.fillRect(x,114,w,10);
    }
    g.fillStyle='#839094';g.fillRect(0,125,192,2);
    g.restore();l.restore();
  }
  const m=mats.mingWindows=new MeshStandardMaterial({map:tex(sheet,true,false),
    emissiveMap:tex(lights,true,false),emissive:0xffeddb,emissiveIntensity:0,
    vertexColors:true,roughness:.32,metalness:.19,envMapIntensity:1.1});
  night.push([m,.93,0]);
  mats.mingBalcony=new MeshStandardMaterial({vertexColors:true,side:DoubleSide,
    roughness:.38,metalness:.21,envMapIntensity:1.02});
}

const uv=[[0,0],[1,0],[1,1],[0,1]];
// Recesses sit inside the line of the main piers. A closed ground skirt
// meets the commercial roofs, with no projecting residential parts.
export function towerFace({buf,lin,rng},id,i,a,b,lo,base,top,par){
  const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),c=dx/L,s=dz/L;
  const n=[-s,0,c],u=[c,0,s],up=[0,1,0],dn=[0,-1,0];
  const pt=(l,y,d)=>[a[0]+l*c-d*s,y,a[1]+l*s+d*c];
  const at=m=>buf(m,(a[0]+b[0])/2,(a[1]+b[1])/2);
  const light=at('plain'),glass=at('mingWindows'),panel=at('mingBalcony'),steel=at('metal');
  const ivory=lin('#efece3'),warm=lin('#dad9d1'),sill=lin('#b1b5b5'),dark=lin('#455058');
  const metal=lin('#343d45'),opaque=lin('#848d92'),white=[1,1,1];
  const front=(m,l,r,y,t,d,k,U=uv)=>m.quad(pt(l,y,d),pt(r,y,d),pt(r,t,d),pt(l,t,d),n,U,k);
  function side(m,l,y,t,d,D,k,sign){
    m.quad(pt(l,y,d),pt(l,y,D),pt(l,t,D),pt(l,t,d),u.map(x=>x*sign),uv,k);
  }
  function shelf(m,l,r,y,d,D,k,normal=up){
    m.quad(pt(l,y,d),pt(l,y,D),pt(r,y,D),pt(r,y,d),normal,uv,k);
  }
  function blade(l,r,y,t,d,col=ivory){
    front(light,l,r,y,t,d,col,[[0,y/4],[(r-l)/4,y/4],[(r-l)/4,t/4],[0,t/4]]);
    side(light,l,y,t,0,d,warm,-1);side(light,r,y,t,0,d,warm,1);
    shelf(light,l,r,t,0,d,col);shelf(light,l,r,y,0,d,warm,dn);
  }
  const random=rng(1013*id+61*i+99);
  function room(l,r,y,t,d,col=white){
    const x=Math.floor(random()*8),z=Math.floor(random()*8);
    const U=(x+.011)/8,V=(z+.015)/8,A=(x+.989)/8,B=(z+.985)/8;
    front(glass,l,r,y,t,d,col,[[U,V],[A,V],[A,B],[U,B]]);
  }
  const skirt=id>=105,fh=(top-base)/54,first=skirt?5:2;
  const floor=base+first*fh,grade=skirt?plazaLevel+11.5:base;
  const tower5=id===924;
  const main=tower5?(i===0||i===6):[2,5,8,11].includes(i);
  const recessed=main&&L>=15;
  front(light,0,L,lo,grade,-.04,warm);
  front(light,0,L,grade,floor,0,ivory);
  if(!skirt){
    const count=Math.max(1,Math.round(L/4.5));
    for(let j=0;j<count;j++){
      const l=j*L/count,r=(j+1)*L/count;
      room(l+.11,r-.11,base+.12,floor-.31,.024);
      blade(l,l+.29,base-.1,floor,.49,warm);
    }
    blade(0,L,floor-.3,floor,.88);
  }
  const head=top+par;
  front(light,0,L,top,head,0,ivory);
  blade(0,L,head-.23,head,.57);
  if(!main&&L<=7.75){
    // Narrow ends of the stair cores, with fine horizontal panel joints.
    blade(0,L,floor,head-.25,.22,warm);
    for(let j=first;j<54;j+=2)front(steel,.025,L-.025,base+j*fh,base+j*fh+.031,.231,sill);
    return;
  }

  // The broad centre well has a slab and a pair of recessed balconies.
  // The outer strips use full-height glazing set behind masonry fins.
  const edge=L>26?1.01:L>16?.68:.57,mid=L/2;
  const depth=tower5?1.63:1.34;
  const half=recessed?Math.min(6.26,L*.211):0;
  const p=mid-half,q=mid+half;
  blade(0,edge,floor,head-.21,.63);
  blade(L-edge,L,floor,head-.21,.63);
  function glazed(l,r){
    const flats=Math.max(1,Math.round((r-l)/4.18));
    const span=(r-l)/flats;
    for(let j=0;j<flats;j++){
      const a=l+j*span,b=a+span;
      for(let f=first;f<54;f++)room(a,b,base+fh*f,base+fh*(f+1),.031);
      if(j){
        if(span>3.12&&j%2)blade(a-.106,a+.106,floor,head-.22,.39);
        else front(steel,a-.052,a+.052,floor,top,.082,metal);
      }
    }
    for(let f=first;f<54;f++){
      const y=base+fh*f;
      front(steel,l,r,y,y+.099,.056,dark);
      front(light,l,r,y+.099,y+.139,.063,sill);
    }
  }
  if(!recessed){
    glazed(edge,L-edge);
    return;
  }
  const pier=tower5?.63:.42;
  glazed(edge,p-pier);
  glazed(q+pier,L-edge);
  blade(p-pier,p,floor,head-.21,depth+.12);
  blade(q,q+pier,floor,head-.21,depth+.12);
  blade(mid-.117,mid+.117,floor,head-.21,depth+.09);
  const shadow=[.54,.57,.61];
  for(let f=first;f<54;f++){
    const y=base+fh*f;
    room(p,mid,y,y+fh,.021,shadow);
    room(mid,q,y,y+fh,.021,shadow);
    const lip=y+.195,cap=lip+1.08;
    shelf(light,p,q,y,0,depth,warm,dn);
    shelf(light,p,q,lip,0,depth,sill);
    front(light,p,q,y,lip,depth,ivory);
    for(let j=0;j<2;j++){
      const left=p+half*j,right=left+half;
      const color=random()<.16?sill:opaque;
      front(panel,left,right,lip,cap,depth-.061,color);
      for(let k=1;k<4;k++){
        const t=left+half*k/4;
        front(steel,t-.024,t+.024,lip,cap,depth-.032,metal);
      }
      front(steel,left,right,cap-.067,cap+.017,depth-.008,metal);
      shelf(steel,left,right,cap+.017,depth-.124,depth,dark);
    }
  }
  blade(p,q,top,head-.22,depth+.08);
}
