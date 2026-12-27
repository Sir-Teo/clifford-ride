// Traced clearing outlines in tools/places.py, including the island hole
// in the exported water polygon. Dimensions of the fittings are estimates.
import {SphereGeometry,TorusGeometry,ConeGeometry,CircleGeometry,MeshBasicMaterial,DoubleSide} from './lib/three.module.min.js';
import {lakePlaza} from './lake-plaza.js';
import {lakeMarina} from './lake-marina.js';

const tau=Math.PI*2,ivory='#f5ecd8',stone='#ad9778',wood='#885532';
const uv=[[0,0],[1,0],[1,1],[0,1]];
const beachEdge=[[352,526],[342,531],[333,542],[330,555],[336,569],[347,578]];
export function beachWidth(z){
  const j=beachEdge.findIndex(([x,t],i)=>i&&z<=t);
  const [x,a]=beachEdge[j-1],[X,b]=beachEdge[j];
  return [x+(X-x)*(z-a)/(b-a),Math.min(354,352+(z-526)/12)];
}

function beach({buf,lin,ground,cyl,pavilion,box},level){
  // The coarse terrain alternately rises above and drops below the lake
  // here. Lay sand against the slope, returning the wet edge underwater.
  const sheet=buf('plain',340,553);
  const row=(z,t)=>{
    const [a,b]=beachWidth(z),x=a+(b-a)*t;
    return [x,height(x,z),z];
  };
  const point=(z,i)=>{
    if(i>=0&&i<=16)return row(z,i/16);
    const [x,y]=row(z,i<0?0:1);
    return i<0?[x-.57,Math.min(y-.24,level-.24),z]:[x+.12,ground(x+.12,z)-.16,z];
  };
  function strip(a,b,c,d,col){
    const q=[a,b,c,d],u=b.map((v,i)=>v-a[i]),v=d.map((t,i)=>t-a[i]);
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const len=Math.hypot(...n);
    if(len<1e-6)return;
    sheet.quad(a,b,c,d,n.map(q=>q/len),q.map(([x,y,z])=>[x*.72,z*.72]),lin(col));
  }
  // The 12 m height grid splits along x+z=constant. Keep the same
  // diagonals in the sand, especially at the ridge through the south end.
  // Trim each 1 m triangle to the west and east edges of the mapped beach.
  function clip(p,edge){
    const q=[];
    p.forEach(([x,z],i)=>{
      const [X,Z]=p[(i+1)%p.length],a=edge(x,z),b=edge(X,Z);
      if(a>=0)q.push([x,z]);
      if(a*b<0)q.push([x+(X-x)*a/(a-b),z+(Z-z)*a/(a-b)]);
    });
    return q;
  }
  function height(x,z){
    const a=beachWidth(Math.max(526,Math.min(578,z)))[0];
    return Math.max(ground(x,z)+.085,level+.033+Math.min(.48,(x-a)*.104));
  }
  const colours=['#bc9f73','#d6bb8b','#dfc89e','#e8d7b5'].map(lin);
  function face(p){
    const q=clip(clip(p,(x,z)=>x-beachWidth(z)[0]),(x,z)=>beachWidth(z)[1]-x);
    if(q.length<3)return;
    const k=sheet.nv;
    for(const [x,z] of q){
      const d=x-beachWidth(z)[0],y=height(x,z);
      const a=height(x-.74,z)-height(x+.74,z),b=height(x,z-.74)-height(x,z+.74);
      const len=Math.hypot(a,1.48,b);
      sheet.v(x,y,z,a/len,1.48/len,b/len,x*.72,z*.72,...colours[Math.min(3,Math.round(d*.59))]);
    }
    for(let i=2;i<q.length;i++)sheet.tri(k,k+i-1,k+i);
  }
  for(let z=526;z<578;z++){
    for(let x=330;x<354;x++){
      face([[x,z],[x,z+1],[x+1,z]]);
      face([[x,z+1],[x+1,z+1],[x+1,z]]);
    }
    for(const i of [-1,16])strip(point(z,i),point(z+1,i),point(z+1,i+1),point(z,i+1),stone);
  }
  for(let i=0;i<16;i++){
    const a=point(578,i),b=point(578,i+1),low=([x])=>[x,ground(x,578)-.24,578];
    strip(a,low(a),low(b),b,stone);
  }
  for(let i=0;i<6;i++){
    const [x,y,z]=row(537+i*6.4,.4);
    const col=['#c84939','#e4aa30','#3282ab'][i%3];
    cyl('white',x,y-.17,z,.049,2.83,ivory,7);
    cyl('metal',x,y-.07,z,.17,.21,'#a59c84',9);
    const fan=buf('white',x,z);
    const P=(a,r,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)];
    for(let j=0;j<12;j++){
      const a=tau*j/12,b=tau*(j+1)/12,m=(a+b)*.5;
      const c=lin(j%2?ivory:col);
      fan.quad(P(a,.042,2.64),P(a,1.61,2.11),P(b,1.61,2.11),P(b,.042,2.64),
        [.32*Math.cos(m),.947,.32*Math.sin(m)],uv,c);
      fan.quad(P(a,1.61,2.11),P(a,1.61,1.98),P(b,1.61,1.98),P(b,1.61,2.11),
        [Math.cos(m),0,Math.sin(m)],uv,c);
    }
  }
  // Fit foundations to the local grade at the four corners. The ground
  // inside the island hole can be lower than the surrounding water.
  for(const [x,z,w,d,h,yaw,rise] of [[352.5,556.5,3.4,3.4,2.6,.2,1.4],[418,575,7,6,3.1,.1,2.2]]){
    const cos=Math.cos(yaw),sin=Math.sin(yaw),heights=[];
    for(const u of [-w/2,0,w/2])for(const v of [-d/2,0,d/2])
      heights.push(ground(x+u*cos+v*sin,z-u*sin+v*cos));
    const top=Math.max(...heights)+.095,low=Math.min(...heights)-.18;
    box('plain',x,low,z,w+.52,top+.02-low,d+.52,stone,yaw);
    pavilion(x,z,w,d,h,yaw,rise,top);
  }
}

function wadingPool({ground,mats,cyl,put,at,water,walls,buf}){
  const x=269,z=398;
  const heights=Array.from({length:40},(_,i)=>ground(x+9.3*Math.cos(i*tau/40),z+9.3*Math.sin(i*tau/40)));
  const y=Math.max(...heights)+.085,base=Math.min(...heights)-.21;
  cyl('plain',x,base,z,9.44,y-base-.03,stone,48);
  cyl('pave',x,y-.03,z,9.45,.087,ivory,48);
  water(new CircleGeometry(9.09,48).rotateX(-Math.PI/2),x,y+.067,z);
  put('plain',new TorusGeometry(9.26,.178,6,48).rotateX(Math.PI/2),at(x,y+.06,z),ivory);
  const point=(a,r)=>[x+r*Math.cos(a),z+r*Math.sin(a)];
  for(let i=0;i<32;i++)walls.push([...point(i*tau/32,9.44),...point((i+1)*tau/32,9.44)]);
  const dome=new SphereGeometry(1.08,14,6,0,tau,0,Math.PI/2);
  for(let i=0;i<5;i++){
    const [X,Z]=point(i*tau/5+.4,7);
    put('white',dome,at(X,y+.045,Z),['#e8b23a','#d9574a','#4f9d6a'][i%3]);
  }
  cyl('plain',x,y,z,3.42,.32,ivory,36);
  for(const [h,r] of [[.32,1.43],[1.61,1.02]]){
    cyl('plain',x,y+h,z,.34,1,ivory,12,.27);
    cyl('plain',x,y+h+.96,z,r*.45,.33,ivory,22,r);
  }
  // One batch of water ribbons for all twelve jets.
  mats.lakeSpray=new MeshBasicMaterial({color:0xf1fcff,transparent:true,opacity:.55,
    depthWrite:false,side:DoubleSide});
  const jets=buf('lakeSpray',x,z);
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    const P=(j,w)=>{
      const t=j/9,r=1.04+2.33*t;
      return [x+r*Math.cos(a)+w*Math.sin(a),y+1.62+.42*t-1.87*t*t,z+r*Math.sin(a)-w*Math.cos(a)];
    };
    for(let j=0;j<9;j++)jets.quad(P(j,-.032),P(j+1,-.032),P(j+1,.032),P(j,.032),
      [0,1,0],uv,[1,1,1]);
  }
}

function northernShelter({cyl,put,at,solid,ground}){
  const x=388,z=400,y=ground(x,z)+.24;
  cyl('plain',x,y-.67,z,4.27,.67,stone,32);
  cyl('pave',x,y,z,4.28,.13,ivory,32);
  for(let i=0;i<8;i++){
    const a=i*tau/8,X=x+Math.cos(a)*3.2,Z=z+Math.sin(a)*3.2;
    cyl('white',X,y,Z,.2,3.68,ivory,10,.156);
    cyl('plain',X,y+.12,Z,.27,.25,stone,10);
    cyl('plain',X,y+3.12,Z,.18,.32,stone,10,.31);
    solid(X,Z,.4,.4);
  }
  put('white',new TorusGeometry(3.3,.3,6,32).rotateX(Math.PI/2),at(x,y+3.5,z),ivory);
  put('tile',new ConeGeometry(4.1,1.9,24),at(x,y+4.6,z),'#c9b8a8');
  cyl('metal',x,y+5.46,z,.16,.36,wood,8,.053);
}

// Hip-roofed buildings around the existing clearings. Keep the windows
// narrower than their bays on the two small buildings by the promenade.
function buildings({inBld,roadGap,ground,box,solid,hip}){
  for(const [x,z,w,d,yaw] of [[534,833,23,16,.18],[588,790,12,11,-.25],[555,824,9.5,13,.1],
    [329,820,7,7.5,0],[437.5,819.5,6,6,0],[525,477,10,7,0]]){
    if(inBld(x,z)||roadGap(x,z)<Math.max(w,d)*.5)continue;
    const y=ground(x,z),c=Math.cos(yaw),s=Math.sin(yaw);
    const part=(u,v,h,W,D,H,t,m='plain')=>box(m,x+u*c+v*s,y+h,z-u*s+v*c,W,H,D,t,yaw);
    part(0,0,-1.65,w,d,5.35,'#f1e4cc');
    part(0,0,3.51,w+.36,d+.36,.2,wood);
    part(0,0,3.66,w+1.12,d+1.12,.19,ivory);
    solid(x,z,w,d,yaw);
    const n=Math.max(3,2*Math.floor(w/6)+1),bay=w/n;
    for(const side of [-1,1])for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*bay,door=Math.abs(u)<.01;
      const span=Math.min(2.46,bay*.76),low=door?.02:.91;
      part(u,side*(d/2+.046),low,span+.21,.145,2.94-low,wood);
      part(u,side*(d/2+.128),low+.056,span,.045,2.76-low,'#8ea8a8','foyer');
      part(u,side*(d/2+.161),low,.07,.05,2.87-low,ivory,'metal');
      if(door)for(const q of [-.118,.118])part(q,side*(d/2+.196),.96,.034,.063,.55,wood,'metal');
      else part(u,side*(d/2+.11),low-.12,span+.31,.37,.15,ivory);
    }
    hip(x,y+3.82,z,w+2.4,d+2.4,3.4,yaw);
  }
}

export function lakeRecreation(site,level){
  const {patch,compact,speck,ground,box,cyl,solid,beam,V}=site;
  const slab=(a,b,c,d,draw)=>patch(a,b,c,d,compact?5:8,(g,w,h)=>{
    draw(g,w,h);
    g.globalCompositeOperation='source-atop';
    speck(g,w,h,Math.round(w*h*3),.06);
  },.06);
  const disk=(rim,inside,k=.6)=>(g,w,d)=>{
    for(const [colour,r] of [[rim,1],[inside,k]]){
      g.fillStyle=colour;g.beginPath();g.ellipse(w/2,d/2,w*r/2,d*r/2,0,0,tau);g.fill();
    }
  };
  lakeMarina(site,level);
  beach(site,level);
  lakePlaza(site,level);
  buildings(site);
  slab(258,387,280,409,disk('#cdbb95','#9fd0e4',.82));
  wadingPool(site);
  slab(407,384,427,397,disk('#cbb98f','#dcc99c'));
  slab(379,388,397,412,disk('#bfae8c','#cdbf9f'));
  northernShelter(site);

  slab(334,827.5,374,846.5,(g,w,d)=>{
    g.fillStyle='#c9814f';g.fillRect(0,2,9,14);
    g.fillStyle='#dcbc7c';g.beginPath();g.roundRect(4,0,w-4,d,2.5);g.fill();
    g.strokeStyle='#2f66a8';g.lineWidth=.14;g.strokeRect(12,5,16,8);
  });
  const y=Math.max(ground(354,831.5),ground(354,841.5))+2.49;
  for(const z of [831.5,841.5]){
    const h=ground(354,z);
    cyl('metal',354,h,z,.071,y-h+.13,ivory,8);
    solid(354,z,.2,.2);
  }
  box('rail',354,y-.96,836.5,.03,.93,10,[.36,.36,.35]);
  for(const h of [0,-.96])beam('white',V(354,y+h,831.5),V(354,y+h,841.5),.057,.063,ivory);
  slab(251,827,273,849,disk('#b98f6a','#3a4138',.72));
  for(let i=0;i<5;i++){
    const x=255.5+i*3.2,d=13-Math.abs(i-2)*3;
    for(let j=0;j<5;j++){
      const z=838+(j-2)*d/5;
      box('plain',x,ground(x,z)-.15,z,1.1,.52,d/5-.021,wood);
    }
  }
}

// Carry the promenade on a level retaining wall. The 12 m terrain grid
// projects into the water below the two banks before the bend at z=729.
// Pass just outside those ridges, then rejoin the traced edge. The wall
// ends before the doorway of the red shelter.
export function promenadeRail({ground,beam,V,box,buf,lin},a,b,level){
  const [x,z]=a,dx=b[0]-x,dz=b[1]-z,L=Math.hypot(dx,dz),nx=dz/L,nz=-dx/L;
  const n=Math.ceil(L/2.1),bank=buf('hedge',x,z),y=level+.61;
  function point(t){
    const Z=z+t*dz,k=Math.max(0,Math.min(1,(Z-703)/4,(746-Z)/16));
    return V(x+t*dx-3.6*k,y,Z+2.85*k);
  }
  const at=(q,h)=>V(q.x,q.y+h,q.z);
  const terrain=(q,d)=>{
    const u=q.x+d*nx,v=q.z+d*nz,g=ground(u,v)+.041;
    return [u,Math.max(g,level+.51-.093*d),v];
  };
  for(let i=0;i<n;i++){
    const A=point(i/n),B=point((i+1)/n);
    if(Math.hypot(A.x-562,A.z-795)<6.54)break;
    box('white',A.x,y-.065,A.z,.14,1.005,.14,ivory);
    if(Math.hypot(B.x-562,B.z-795)<6.54)break;
    beam('plain',at(A,-.46),at(B,-.46),.73,.95,stone);
    beam('plain',at(A,.031),at(B,.031),.79,.082,'#d4c9ad');
    for(const h of [.43,.88])beam('white',at(A,h),at(B,h),.083,.082,ivory);
    for(const [l,r] of [[.28,1.77],[1.77,3.5],[3.5,5.2]]){
      const q=[terrain(B,l),terrain(B,r),terrain(A,r),terrain(A,l)];
      bank.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.9,z*.9]),lin('#87956c'));
    }
  }
}
