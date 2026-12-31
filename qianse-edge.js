import {southOpening,southWalk,southPlants} from './qianse-south.js';
import {gardenRest} from './qianse-rest.js';
import {gardenFrames,framePlants} from './qianse-frames.js';
import {playCourt,playCourtPlants} from './qianse-playcourt.js';
import {mushroomGarden,mushroomPlants} from './qianse-mushrooms.js';
// West retaining wall of 千色园. Each range runs southwards. The
// recessed sections at the crossings have short returns on both sides.
import {roads,ground} from './world.js';
import {MeshStandardMaterial,DoubleSide,RepeatWrapping} from './lib/three.module.min.js';

export const northBay=[-524.42,-517.28,1.55];
export const sections=[
  [-573.92,-565.53],[-563,northBay[0]],northBay,[northBay[1],-417.8],
  [-417.8,-410.06,1.68],[-410.06,-372.3],
  [-372.3,-365.5,1.62],[-365.5,-295.17],
  [-280.64,-277.44],[-234.69,-168.55],[-157.28,southOpening[0]],[southOpening[1],-15.1],
  [-8.81,20.2],[20.2,39.03]
];
const clusters=[-492.4,-418.56,-399.2,-376.8,-332.5,-171.4,-156.31,-66.8,-8.34,28.63];
const bins=[-409.17,-363.52,-169.73,-152.87,-8.25];

export function eastKerb(z){
  // Interpolate the road centre using the actual 绿怡东路 vertices.
  const knots=roads[580].p;
  for(let i=1;i<knots.length;i++){
    const b=knots[i];
    if(b[1]<=z){
      const a=knots[i-1];
      return a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+6.08+(.12+.147*Math.max(0,Math.min(1,(z-42.7)/5.8)))*Math.max(0,Math.min(1,(z-16)/4.2));
    }
  }
}

export function edgeVerge(items){
  // Missing sections in the hedge at the bike bays and pedestrian gates.
  // Retain each plant's slot in the seeded tree and shrub lists.
  for(const t of items){
    southPlants(t);
    const {x,z,k}=t;
    if(k===3&&x===103.6&&z===-276.4)t.z=-274.2;
    if(k>2||z< -541||z>40)continue;
    if(x===111.5&&z===42.5){t.x=112.15;t.z=46.91;continue}
    if(x===109.5&&z===-330.8){t.x=114.41;t.z=-329.06;continue}
    if(x===111.9&&z===32.6){t.x=117.65;t.z=32.54;continue}
    if(x===106.1&&z===-406.5){t.z=-405.2;continue}
    if(x===107.2&&z===-408.9){t.x=108.87;continue}
    if(x===118.9&&z===-160.6){t.x=121.15;t.z=-159.8;continue}
    const offset=x-eastKerb(z);
    if(offset<-.3||offset>3.14)continue;
    if(z>=northBay[0]-.59&&z<=northBay[1]+.3&&offset<2.1)t.x+=2.09;
    else if((z>-417.98&&z<-410.02)||(z>-372.6&&z<-365.3)){
      if(offset<2.48)t.x+=2.42;
    }else if(z>-168.55&&z<-157.28||z>-15.1&&z<-8.81){
      t.z=(z<-100?-169.16:-15.88)-Math.abs(z*.36%4);
      t.x+=1.12;
    }else if(z>30.8&&z<39){
      t.z=27.3+(z-31)*.4;
      t.x=eastKerb(t.z)+1.03+.47*(x%4);
    }
  }
  mushroomPlants(items,ground);
  playCourtPlants(items);
  framePlants(items);
  items.push({x:106.12,z:-370.65,y:ground(eastKerb(-368.9)+.81,-368.9)+.196,k:5,s:.14,c:[.074,.023,.019]},
    {x:106.08,z:-368.02,y:ground(eastKerb(-368.9)+.81,-368.9)+.196,k:5,s:-.19,c:[.19,.059,.067]});
}

function glazedTiles({cv,tx,mats,rng}){
  if(mats.parkTiles)return;
  const [c,g]=cv(512,256),r=rng(2438);
  g.fillStyle='#797668';g.fillRect(0,0,512,256);
  for(let i=0;i<16;i++)for(let j=0;j<8;j++){
    const x=i*32,y=j*32,a=195+31*r()-43*Math.pow(j/7,9);
    const b=r()<.033?4:1;
    g.fillStyle='rgb('+a+','+(a-3)+','+(a-14)+')';
    g.fillRect(x+b,y+1,31-b,30);
    g.fillStyle='#fff5';g.fillRect(x+b,y+1,30-b,1);
  }
  for(let i=0;i<7800;i++){
    g.fillStyle='rgba(43,39,20,'+r()*.19+')';g.fillRect(r()*512,r()*256,1+3*r(),1+3*r());
  }
  for(let i=0;i<95;i++){
    g.fillStyle='rgba(42,32,20,'+r()*.14+')';g.fillRect(i*5.4,0,r()*4,9+r()**3*67);
  }
  const map=tx(c);map.wrapS=RepeatWrapping;
  mats.parkTiles=new MeshStandardMaterial({map,side:DoubleSide,roughness:.83,vertexColors:true});
}

export function gardenLantern({ground,box,cyl,ball,solid},z){
  const x=eastKerb(z)-.32,y=ground(x,z)+.19,iron='#28312b';
  cyl('metal',x,y-.12,z,.073,2.91,iron,10,.044);
  cyl('metal',x,y-.058,z,.127,.21,'#6b6453',12,.108);
  cyl('metal',x,y+2.12,z,.103,.12,'#625d48',12,.133);
  for(let i=0;i<5;i++){
    const a=i*Math.PI/2+.27,r=i===4?0:.468,t=y+(i===4?2.943:2.52);
    const X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;
    if(r)box('metal',(X+x)*.5,t-.328,(Z+z)*.5,.039,.044,r,iron,a);
    cyl('metal',X,t-.314,Z,.039,.14,iron,8,.054);
    cyl('metal',X,t-.201,Z,.07,.062,iron,10,.105);
    ball('martPearl',X,t,Z,.175,'#ebe8e2');
  }
  solid(x,z,.17,.17);
}

function refuse({ground,box,cyl,solid},z){
  const x=eastKerb(z)-(z> -200?.37:.66),y=ground(x,z)+.195,blue=z===-152.87?'#205897':'#253033';
  box('white',x,y+.071,z,.53,.827,.52,blue);
  box('white',x,y+.839,z,.58,.074,.56,'#243031');
  box('white',x,y+.913,z,.573,.05,.581,blue);
  box('white',x-.268,y+.58,z,.012,.065,.19,'#c9c9b2');
  for(const s of [-1,1])cyl('metal',x+.163,y-.017,z+s*.213,.069,.145,'#141a1c',9);
  solid(x,z,.551,.53);
}

export function gardenWall(W){
  const {buf,walls,ground,box}=W;
  glazedTiles(W);
  function run(x,z,X,Z,hedge=true){
    const dx=X-x,dz=Z-z,d=Math.hypot(dx,dz),tx=dx/d,tz=dz/d;
    const n=Math.ceil(d/1.58),stone=buf('parkTiles',x,z);
    walls.push([x,z,X,Z]);
    for(let i=0;i<n;i++){
      const a=d*i/n,b=d*(i+1)/n;
      const point=(u,h,v=0)=>{
        const l=x+tx*u+tz*v,m=z+tz*u-tx*v;
        return [l,ground(l,m)+h,m];
      };
      for(const v of [0,.269]){
        const s=v?1:-1;
        stone.quad(point(a,-.062,v),point(b,-.062,v),point(b,1.32,v),point(a,1.32,v),
          [tz*s,0,-tx*s],[[a*.374,0],[b*.374,0],[b*.374,1],[a*.374,1]],[1,1,1],
          undefined,[.51,.51,.97,.96]);
      }
      const mid=(a+b)*.5,w=b-a+.009,[u,h,v]=point(mid,1.302,.132);
      const angle=Math.atan2(tx,tz);
      box('plain',u,h,v,.307,.075,w,'#928676',angle);
      if(hedge){
        const tex=buf('hedge',u,v),colour=[.94+.12*Math.sin(v),1.08,.82];
        // The short border just above the tiles leaves the sculpture
        // visible in both bearings on 绿怡东路.
        const top=t=>{
          const q=t+z,low=Math.min(1,Math.max(0,(q+517)/6),Math.max(0,(-482-q)/6));
          return 1.733-.289*low+.046*Math.sin(1.84*q)+.055*Math.sin(t*3.23+x);
        };
        for(const side of [-.065,.798]){
          const s=side>0?1:-1;
          tex.quad(point(a,1.291,side),point(b,1.291,side),point(b,top(b),side),point(a,top(a),side),
            [s*tz,0,-s*tx],[[a,0],[b,0],[b,.5],[a,.5]],colour,undefined,[.42,.42,.91,.91]);
        }
        tex.quad(point(a,top(a),-.065),point(b,top(b),-.065),point(b,top(b),.798),point(a,top(a),.798),
          [0,1,0],[[a,0],[b,0],[b,1],[a,1]],colour);
      }
    }
    for(const [u,v] of [[x,z],[X,Z]]){
      box('plain',u+.132*tz,ground(u,v)-.02,v-.132*tx,.27,1.343,.045,'#c1bcad',Math.atan2(tx,tz));
      if(hedge)box('hedge',u+.37*tz,ground(u,v)+1.32,v-.37*tx,.841,.39,.054,[.91,1.1,.88],Math.atan2(tx,tz));
    }
  }
  for(const [a,b,off=0] of sections){
    for(let z=a;z<b;z+=18){
      const end=Math.min(b,z+18);
      run(eastKerb(z)+off,z,eastKerb(end)+off,end,a!==northBay[0]);
    }
    if(off){
      // The south return at Fifteenth opens onto a short stair.
      for(const z of [a,b])if(z!==-410.06)run(eastKerb(z),z,eastKerb(z)+off,z,false);
      const mid=(a+b)/2,x=eastKerb(mid)+off/2;
      if(a!==-417.8&&a!==northBay[0])box('pave',x,ground(x,mid)-.13,mid,off,.325,b-a,[1.29,1.21,1.07]);
    }
  }
  // Pale narrow returns over the coping on both sides of the cascade.
  for(const z of [-15.49,-8.38]){
    const x=eastKerb(z),y=ground(x,z);
    box('plain',x-.023,y+.14,z,.029,1.244,.034,'#ece8da');
    box('plain',x+.12,y+1.377,z,.315,.026,.034,'#ece8da');
  }
  for(const z of clusters)gardenLantern(W,z);
  for(const z of bins)refuse(W,z);
  latticeEntrance(W);
  southWalk(W);gardenRest(W);
  shelter(W);mushroomGarden(W);playCourt(W);gardenFrames(W);
}

// The double lattice is open in the centre. Trim every diagonal to
// the rails so none project into the footway.
function latticeEntrance({ground,box,buf,solid,walls,cyl,beam,V,lin}){
  const z=-162.9,x=eastKerb(z)+.71,base=ground(x,z)+.186;
  const brass='#a08347';
  for(const s of [-1,1]){
    const outside=z+5.64*s;
    for(let j=0;j<4;j++){
      const u=outside-j*1.1*s;
      box('metal',x,base-.146,u,.068,2.717,.065,brass);
      if(!j)continue;
      const a=Math.min(u,u+1.1*s);
      for(const h of [.27,2.53])box('metal',x,base+h,a+.55,.054,.052,1.1,brass);
      for(const d of [-1,1])for(let k=-3;k<6;k++){
        const h=.27+k*.474,b=1.41*d;
        const l=Math.max(0,Math.min((.27-h)/b,(2.53-h)/b));
        const r=Math.min(1.1,Math.max((.27-h)/b,(2.53-h)/b));
        if(r-l<.04)continue;
        beam('metal',V(x,base+h+b*l,a+l),V(x,base+h+b*r,a+r),.023,.035,brass);
      }
    }
    solid(x,outside-1.65*s,.095,3.38);
    box('hedge',x-.46,base-.17,outside-1.39*s,1.2,.648,3.68,[.83,.96,.65]);
  }
  const pave=buf('pave',x,z);
  for(let i=0;i<11;i++)for(let j=0;j<8;j++){
    const u=106.17+i*1.49,v=z-4+j,a=i<2&&Math.abs(j-3.5)>1.9;
    if(a)continue;
    const pts=[[u,v],[u+1.49,v],[u+1.49,v+1],[u,v+1]].map(([X,Z])=>[X,ground(X,Z)+.104,Z]);
    pave.quad(...pts,[0,1,0],pts.map(([X,,Z])=>[.343*X,.343*Z]),
      j===0||j===7?[.79,.62,.55]:[1.35,1.08,.93]);
  }
  // See docs/qianse-tree-seats.md. The thin stone cap projects over
  // a shaded drum. Share vertices around each band and leave the
  // underside of the drum and the centre behind the planting open.
  const stone=buf('plain',112,z);
  for(const u of [112,118.5]){
    const y=ground(u,z);
    function band(r,h,R,H,ny,inner,outer=inner){
      const a=lin(inner),b=lin(outer),start=stone.nv;
      for(let i=0;i<32;i++){
        const s=Math.sin(i*Math.PI/16),c=Math.cos(i*Math.PI/16);
        const nx=ny?0:s,nz=ny?0:c,k=start+i*2,j=start+(i+1)%32*2;
        stone.v(u+r*s,y+h,z+r*c,nx,ny,nz,r*s,r*c+h,...a);
        stone.v(u+R*s,y+H,z+R*c,nx,ny,nz,R*s,R*c+H,...b);
        stone.tri(k,j,j+1,k,j+1,k+1);
      }
    }
    band(1.83,-.12,1.83,.493,0,'#998d7e','#695a49');
    band(1.83,.493,1.945,.493,-1,'#594738');
    band(1.945,.493,1.945,.576,0,'#967960','#cdbca4');
    band(1.945,.576,1.34,.576,1,'#c9baa5','#928673');
    cyl('hedge',u,y+.574,z,1.394,u===112?.114:.246,[.85,1,.71],16,1.26);
    const pt=a=>[u+1.925*Math.sin(a),z+1.925*Math.cos(a)];
    for(let i=0;i<20;i++)walls.push([...pt(i*Math.PI/10),...pt((i+1)*Math.PI/10)]);
  }
}

function shelter({box,solid,ground}){
  const x=110.25,z=-330.77,y=ground(x,z)+.145;
  const stone='#e3e0ce',trim='#d4cbb1';
  box('plain',x,y-.37,z,3.76,.389,4.06,'#b5ab9c');
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const a=x+s*1.36,b=z+t*1.468;
      box('plain',a,y,b,.318,2.97,.315,stone);
      box('plain',a,y+2.71,b,.448,.252,.447,trim);
      solid(a,b,.35,.35);
    }
    box('plain',x,y+2.976,z+s*1.48,3.59,.204,.251,stone);
    box('plain',x+s*1.36,y+2.976,z,.284,.204,3.58,stone);
    box('white',x+s*.95,y+3.427,z,2.079,.102,4.29,'#ad967d',0,0,-s*.404);
    for(let i=-3;i<=3;i++){
      box('white',x+s*.957,y+3.527,z+i*.701,2.087,.112,.052,stone,0,0,-s*.404);
    }
  }
  box('white',x,y+3.89,z,.209,.13,4.37,trim);
}
