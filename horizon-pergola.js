// 祈福天湖一街 between 9座 and 10座, from the residential side.
// The pergola has five round columns on a curve. The clipped beds stop
// at the concrete footway to the dark opening below 10座.
import {plaza,deck,circle,radius,sectors,steps,patioWay,towerWay,mouthStops,wayPoint,slices,
  vergePoint as verge,verge as walk} from './horizon-pergola-plan.js';
import {gardenPosts} from './horizon-pergola-posts.js';

const uv=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0],angle=Math.acos(.477);
const stone='#c6a482',cap='#d7bb9d',base='#ac8565';
const normal=([x,,z],[X,,Z])=>{
  const d=Math.hypot(X-x,Z-z);
  return [(Z-z)/d,0,(x-X)/d];
};
function paving({buf,lin,walls,ground}){
  const batch=buf('plain',1467,354),tile=buf('pave',1467,354);
  const p=([x,z],y)=>[x,y,z];
  function edge(a,b){
    const low=([x,,z])=>[x,ground(x,z)-.074,z];
    batch.quad(low(a),a,b,low(b),normal(a,b),uv,lin('#998670'));
  }
  const count=sectors,phi=i=>i*2*Math.PI/count;
  const ring=(i,r)=>{
    const q=circle(phi(i),r);
    return p(q,deck(...q));
  };
  const bands=[.477,2.631,2.817,4.456,radius];
  const tones=['#987b66','#a99484','#c9b69d','#d2c2ad','#b6997f'].map(lin);
  const rows=Array.from({length:count},(_,i)=>bands.map(r=>ring(i,r)));
  // Share the two radial sides until the stone colour changes.
  for(let j=1;j<bands.length;j++){
    let prev=-1;
    for(let i=0;i<count;i++){
      const a=rows[i],b=rows[(i+1)%count];
      const tone=j===2?0:j===4?1:i%4===0?3:2;
      const pair=row=>{
        for(const k of [j-1,j]){
          const [x,y,z]=row[k];
          tile.v(x,y,z,0,1,0,.72*x,.72*z,...tones[tone]);
        }
      };
      if(prev!==tone)pair(a);
      const v=tile.nv;
      pair(b);
      tile.tri(v-2,v,v+1,v-2,v+1,v-1);
      prev=tone;
    }
  }
  const centre=ring(0,0);
  for(let i=0;i<count;i++){
    if(i<36||i>=40)edge(rows[(i+1)%count][4],rows[i][4]);
    if(!(i%2))batch.quad(rows[(i+2)%count][0],rows[i+1][0],rows[i][0],centre,up,uv,tones[4]);
  }
  // A short line of separate stepping stones disappears into the trees.
  for(const j of steps.keys()){
    const at=(u,d)=>{
      const phi=-1.097,r=radius+.426+.713*j+d,[X,Z]=circle(phi,r);
      const a=X+Math.cos(phi-angle)*u,b=Z+Math.sin(phi-angle)*u;
      return [a,ground(a,b)+.069,b];
    };
    const q=[at(-.488,-.262),at(.488,-.262),at(.488,.262),at(-.488,.262)];
    batch.quad(...q,up,uv,lin(j%2?'#b7a38c':'#af9f8e'));
    for(let k=0;k<4;k++)edge(q[(k+1)%4],q[k]);
  }
  for(const [n,way] of [patioWay,towerWay].entries()){
    // Lower the two mouths at the road, meeting the brick pavement
    // exactly at the first section of each of the diverging paths.
    const grid=way.map((_,i)=>Array.from({length:slices+1},(_,t)=>wayPoint(way,i,t/slices,ground)));
    const path=(i,t)=>grid[i][t],last=way.length-1;
    const mouth=mouthStops(walk.gaps[n]);
    const start=(i,t)=>{
      const [x,z]=verge(mouth[i],2.563+.815*t);
      return [x,ground(x,z)+.067+t*.124,z];
    };
    for(let i=0;i<last;i++)for(let j=0;j<2;j++){
      const q=[start(i,j/2),start(i+1,j/2),start(i+1,(j+1)/2),start(i,(j+1)/2)];
      batch.quad(...q,up,uv,lin('#c0b9aa'));
    }
    for(let i=0;i<last;i++)for(let j=0;j<slices;j++){
      const a=path(i,j),b=path(i+1,j),c=path(i+1,j+1),d=path(i,j+1);
      const q=[a,b,c,d];
      batch.quad(...q,up,q.map(([x,,z])=>[.6*x,.6*z]),lin(!n&&(!i||i===last-1)?'#aaa49b':'#c6c1b5'));
      if(!i)edge(a,d);
      if(i===last-1)edge(c,b);
    }
    // The white cheek wall rises beside the door. Follow the crossfall
    // at its foot, then taper into the grass beside the inlet.
    if(n){
      const white=lin('#e4e0d2');
      const section=j=>{
        const a=path(last,j),b=path(last-1,j);
        const side=Math.hypot(a[0]-b[0],a[2]-b[2]);
        const x=a[0]+.155*(a[0]-b[0])/side,z=a[2]+.155*(a[2]-b[2])/side;
        const y=a[1]+.104+.582*(j-11)/6;
        return [a,[a[0],y,a[2]],[x,y,z],[x,ground(x,z)-.1,z]];
      };
      for(let j=12;j<=slices;j++){
        const [a,b,c,d]=section(j-1),[A,B,C,D]=section(j);
        batch.quad(a,b,B,A,normal(a,A),uv,white);
        batch.quad(b,c,C,B,up,uv,white);
        batch.quad(c,d,D,C,normal(C,c),uv,white);
        if(j===12)batch.quad(d,c,b,a,normal(d,a),uv,white);
      }
    }
    for(const i of [0,last]){
      const [a,b]=way[i];
      walls.push([...a,...b]);
    }
  }
}

function canopy({box,cyl,solid,beam,V,ground,buf,lin,compact},plants){
  const tan='#c8ab82',warm='#ac8864',radius=4.093;
  const p=(j,r=radius)=>circle(-.633+j*.556,r);
  const y=14.349+3.219;
  // One turned profile per capital. The lower and upper ends sit
  // inside the shaft and the square block respectively.
  const B=buf('plain',1466,353),sides=compact?6:12;
  const rings=[[-.583,.145,base],[-.575,.224,stone],[-.496,.224,cap],
    [-.393,.184,base],[-.31,.208,stone],[-.143,.236,stone],[-.116,.253,cap],[-.056,.253,cap]]
    .map(([h,r,c])=>[h,r,lin(c)]);
  for(let i=0;i<=4;i++){
    const [x,z]=p(i),h=deck(x,z),ry=angle+.633-i*.556;
    box('plain',x,h-.096,z,.602,.547,.602,stone,ry);
    box('plain',x,h+.434,z,.699,.127,.699,base,ry);
    box('plain',x,h+.552,z,.714,.055,.714,cap,ry);
    cyl('plain',x,h+.591,z,.192,y-h-.65,tan,12,.171);
    const start=B.nv;
    for(let j=0;j<sides;j++){
      const a=j*2*Math.PI/sides,c=Math.cos(a),s=Math.sin(a);
      for(const [h,r,tint] of rings)B.v(x+r*c,y+h,z+r*s,c,0,s,r*c,h,...tint);
      const u=start+j*rings.length,v=start+(j+1)%sides*rings.length;
      for(let k=1;k<rings.length;k++)B.tri(u+k-1,u+k,v+k,v+k,v+k-1,u+k-1);
    }
    box('plain',x,y-.073,z,.513,.141,.513,cap,ry);
    solid(x,z,.645,.645,ry);
  }
  function rail(a,b,v,w,h,c){
    beam('plain',V(a[0],y+v,a[1]),V(b[0],y+v,b[1]),w,h,c);
  }
  for(let i=0;i<4;i++){
    // The lower tie is visible against the white wall behind the circle.
    rail(p(i),p(i+1),-.494,.158,.176,warm);
    for(const r of [3.102,4.998]){
      rail(p(i-.049,r),p(i+1.049,r),.236,.166,.224,warm);
      rail(p(i-.049,r),p(i+1.049,r),.333,.178,.038,cap);
    }
    for(let j=0;j<=5;j++)if(!i||j)rail(p(i+j/5,2.729),p(i+j/5,5.41),.411,.131,.155,tan);
  }
  for(let i=0;i<=4;i++)rail(p(i,2.941),p(i,5.17),.071,.198,.198,base);
  // Vine cover remains patchy, leaving the front run of rafters clear.
  for(let i=0;i<13;i++)for(const r of [3.35,4.12,4.817]){
    const [x,z]=p(i*.193+.079+.064*Math.sin(i*r),r+.13*Math.cos(i+r));
    plants.push({x,z,k:2,c:[.413,.674,.235],s:.83+.17*Math.sin(i*2.35+r),lift:y+.253+.116*Math.sin(3*i+r)-ground(x,z),
      stretch:.885,azimuth:i*.72});
  }
}

// Project each run separately onto the cross-slope. The foliage keeps
// a narrow bevel both sides, with a shadow along the foot of each row.
function clipped({ground,buf,walls},points,width=.636,height=.759){
  const B=buf('hedge',1470,350);
  const c=[.643,.815,.577],tone=[.32,.9,.98,.98,.9,.32];
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i],l=Math.hypot(X-x,Z-z),dx=(X-x)/l,dz=(Z-z)/l;
    const steps=Math.ceil(l/1.14);
    const v=(k)=>{
      const a=l*k/steps+(i>1&&k===0?-.183:i+1<points.length&&k===steps?.196:0);
      const p=(b,h)=>{
        const u=x+dx*a-dz*b,d=z+dz*a+dx*b;
        return [u,ground(u,d)+h,d];
      };
      const r=width*.5+.012*Math.sin(3.73*k+X),h=height+.013*Math.sin(7.91*k+Z);
      return [p(-r,-.09),p(-r,h-.076),p(-r+.081,h),p(r-.081,h),p(r,h-.076),p(r,-.09)];
    };
    const end=(p,d)=>{
      for(const ids of [[0,1,4,5],[1,2,3,4]]){
        if(d<0)ids.reverse();
        B.quad(...ids.map(k=>p[k]),[dx*d,0,dz*d],uv,c,undefined,ids.map(k=>tone[k]));
      }
    };
    let p=v(0);
    end(p,-1);
    for(let j=1;j<=steps;j++){
      const q=v(j),u=(j-1)*l/steps,U=j*l/steps;
      for(let k=0;k<5;k++){
        const a=k*Math.PI/4,C=Math.cos(a),b=k*.409,D=b+.409;
        B.quad(p[k],p[k+1],q[k+1],q[k],[dz*C,Math.sin(a),-dx*C],
          [[u,b],[u,D],[U,D],[U,b]],c,undefined,[tone[k],tone[k+1],tone[k+1],tone[k]]);
      }
      p=q;
    }
    end(p,1);
    walls.push([x,z,X,Z]);
  }
}

function hydrant({buf,lin,cyl,solid,ground}){
  const [x,z]=plaza(-8.783,8.286),y=ground(x,z);
  const B=buf('plain',x,z),red=lin('#b83129'),cap=lin('#8d2921');
  cyl('metal',x,y-.07,z,.155,.14,'#9e3026',8,.128);
  cyl('metal',x,y+.063,z,.093,.651,'#b83129',8);
  cyl('metal',x,y+.684,z,.121,.102,'#c84032',8,.066);
  cyl('metal',x,y+.78,z,.046,.057,'#493934',6);
  // The transverse fitting has a dark cap on each side.
  const c=Math.cos(angle),s=Math.sin(angle),start=B.nv;
  for(let j=0;j<8;j++){
    const a=Math.PI*j/4,u=Math.cos(a),v=Math.sin(a);
    for(const side of [-1,1]){
      const r=.195*side;
      B.v(x+c*r+s*u*.079,y+.588+.079*v,z-s*r+c*u*.079,s*u,v,c*u,u,v,...red);
      B.v(x+c*r+s*u*.079,y+.588+.079*v,z-s*r+c*u*.079,c*side,0,-s*side,u,v,...cap);
    }
    const k=start+4*j,l=start+4*((j+1)%8);
    B.tri(k,k+2,l+2,k,l+2,l);
    if(j&&j<7)B.tri(start+1,k+1,l+1,start+3,l+3,k+3);
  }
  solid(x,z,.367,.279,angle);
}

function maze(W,plants){
  const hedge=(...p)=>clipped(W,p.map(q=>plaza(...q)));
  // Short inner runs turn back around three stone seats. Leave the
  // break beside the mirror open onto the grass.
  clipped(W,[493.93,497,501.178,505,509,510.86].map(s=>verge(s,3.972)));
  clipped(W,[513.18,515.68,517.457].map(s=>verge(s,4.029)));
  hedge([-5.08,10.542],[-3.084,6.28],[-.97,6.28],[-.97,8.69],[-2.23,8.69]);
  hedge([1.41,11.146],[1.41,8.469],[3.726,8.469],[3.726,6.013],[.194,6.013]);
  hedge([4.802,10.815],[4.802,8.43],[6.345,8.43],[6.345,5.44],[4.32,5.44]);
  hedge([9.495,10.13],[9.495,7.738],[8.603,7.738],[8.603,4.845],[6.84,4.845]);
  hedge([5.245,-.454],[5.245,2.63],[10.718,2.63],[10.718,5.099],[13.712,5.099],
    [13.712,7.314],[11.787,7.314]);
  hedge([14.991,8.297],[14.991,5.134],[16.08,5.134],[16.08,2.86],[13.274,-.538]);
  hedge([16.79,7.745],[16.79,4.91],[17.736,6.074]);
  const seat=(u,d,ry=angle)=>{
    const [x,z]=plaza(u,d),h=W.ground(x,z);
    W.box('plain',x,h+.343,z,1.347,.133,.479,'#aaa499',ry);
    for(const k of [-1,1])W.box('plain',x+k*.593*Math.cos(ry),h-.113,z-k*.593*Math.sin(ry),.152,.46,.479,'#99948b',ry);
    W.solid(x,z,1.344,.474,ry);
  };
  seat(-.287,10.026);seat(7.777,9.053);seat(18.198,6.846,1.45);
  const plant=(u,d,k,s,c)=>{
    const [x,z]=plaza(u,d);
    plants.push({x,z,k,s,c,azimuth:u*.611,stretch:.95});
  };
  for(const [u,d,s] of [[-6.555,1.88,.945],[-4.93,-5.1,.873],[7.633,.611,.94],[21.71,2.48,.92]])
    plant(u,d,0,s,[.784,.92,.652]);
  for(const [u,d] of [[-7.311,3.332],[-6.484,3.823],[-5.837,2.794],[7.144,-1.714],[8.514,-1.394]])
    plant(u,d,1,.477,[.593,.72,.364]);
  for(let j=0;j<10;j++)for(let i=0;i<2;i++){
    const u=-7.224+.056*j+.529*i;
    plant(u,1.366+j*.49,2,.723,[.452,.739,.314]);
  }
  for(let j=0;j<12;j++)for(let i=0;i<2;i++)
    plant(5.97+.409*j,-2.29+.579*i+.339*j,2,.715,[.419,.697,.347]);
  // A row of low planting behind the white retaining edge and a thin
  // dark fence to the left, visible when approaching the side opening.
  for(let j=0;j<12;j++)for(let i=0;i<2;i++)
    plant(14.72+.48*j+.41*i,-2.372+.376*j-.328*i,2,.737,[.485,.724,.353]);
  for(let j=0;j<10;j++)plant(8.017+.47*j,-1.73+.357*j,2,.729,[.535,.797,.378]);
  for(const [u,d] of [[15.963,-2.34],[16.934,-1.885],[9.865,-1.956]])
    plant(u,d,1,.42,[.647,.767,.354]);
  for(const [u,d] of [[-8.17,7.787],[-7.798,7.224],[-7.366,6.687],[-7.656,7.815]])
    plant(u,d,2,.801,[.443,.721,.323]);
  const posts=(u,d)=>W.ground(...plaza(u,d));
  const a=plaza(6.06,-2.832),b=plaza(10.943,.255);
  const [x,z]=a,[X,Z]=b,black='#344134';
  for(let i=0;i<=24;i++){
    const u=x+(X-x)*i/24,v=z+(Z-z)*i/24;
    W.box('metal',u,W.ground(u,v)-.108,v,.048,1.619,.048,black,angle);
  }
  for(const h of [.326,1.274])W.beam('metal',W.V(x,posts(6.06,-2.832)+h,z),
    W.V(X,posts(10.943,.255)+h,Z),.068,.078,black);
  W.walls.push([...a,...b]);
}

export function pergolaGarden(W,plants){
  paving(W);
  canopy(W,plants);
  maze(W,plants);
  hydrant(W);
  gardenPosts(W);
}
