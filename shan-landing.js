// The pale south projection on the small hillside roof by 九街.
// See docs/shan-landing.md for the four views and limits of the fit.
import {ridgeRows} from './shan-ninth.js';

const door=-1256.5,front=345.5,half=1.52;
const cap='#eeeade',cement='#bcb6a8',iron='#575c59',alloy='#9b9f97';
const uv=[[0,0],[1,0],[1,1],[0,1]];

let cache;
export function landingRows(ground){
  if(cache?.ground===ground)return cache.rows;
  const level=ground(-1264.45,front)+.15;
  // Take actual ridge mesh vertices along the four nearest edge
  // segments. The last row follows its crossfall through the bend.
  const edge=ridgeRows(ground).filter(r=>Math.abs(r.xyz[0][0]-door)<1.38&&
    r.xyz[0][2]>351&&r.xyz[0][2]<354).map(r=>r.xyz[0]);
  const head=edge.map((_,j)=>[door+half*(2*j/(edge.length-1)-1),level,front]);
  const lip=head.map(([x,y,z])=>[x,y,z+1.47]);
  const rows=[head,lip];
  for(let i=1;i<7;i++)
    rows.push(lip.map((p,j)=>p.map((q,k)=>q+(edge[j][k]-q)*i/7)));
  rows.push(edge);
  cache={ground,rows};
  return rows;
}

// The new sloped apron joins a path raised above the DEM. Interpolate
// its real faces all the way to the lip instead of riding on the grass.
export function landingLift(x,z,ground){
  if(!ground||x<door-half-.001||x>door+half+.001||z<front||z>354)return 0;
  const rows=landingRows(ground);
  function lift(a,b,c){
    const u=b[0]-a[0],v=b[2]-a[2],U=c[0]-a[0],V=c[2]-a[2];
    const dx=x-a[0],dz=z-a[2],d=u*V-v*U;
    const i=(dx*V-dz*U)/d,j=(dz*u-dx*v)/d;
    if(i>=-1e-7&&j>=-1e-7&&i+j<=1.0000001)
      return a[1]+(b[1]-a[1])*i+(c[1]-a[1])*j-ground(x,z);
    return 0;
  }
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i];
    if(z<a[0][2]-.001||z>b.at(-1)[2]+.001)continue;
    for(let j=1;j<b.length;j++){
      const h=lift(a[j-1],b[j-1],b[j])||lift(a[j-1],b[j],a[j]);
      if(h)return h;
    }
  }
  return 0;
}

function paving({ground,buf,lin,box,walls}){
  const rows=landingRows(ground);
  const emit=(m,p,n,c)=>buf(m,door,front).quad(...p,n,uv,lin(c));
  const step=([x,y,z],dy,dx=0)=>[x+dx,y+dy,z];
  const base=([x,,z])=>[x,ground(x,z)-.34,z];
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i];
    for(let j=1;j<b.length;j++){
      const p=a[j-1],q=b[j-1],r=b[j];
      const u=q[0]-p[0],h=q[1]-p[1],v=q[2]-p[2];
      const U=r[0]-p[0],H=r[1]-p[1],V=r[2]-p[2];
      const n=[h*V-v*H,v*U-u*V,u*H-h*U],l=Math.hypot(...n);
      emit('pave',[p,q,r,a[j]],n.map(x=>x/l),i===1?'#d6d0c4':j===1||j===4?'#bfb5a6':'#d3c8b5');
    }
    // Solid retaining cheeks beneath the two outer paving courses.
    // Stop the rails one panel early to keep the path unobstructed.
    for(const t of [-1,1]){
      const j=t<0?0:a.length-1,p=a[j],q=b[j];
      const u=q[0]-p[0],v=q[2]-p[2],l=Math.hypot(u,v),n=[t*v/l,0,-t*u/l];
      const side=(m,points,c)=>emit(m,t<0?points.reverse():points,n,c);
      side('pave',[p,q,base(q),base(p)],'#a5a18e');
      side('white',[step(p,.025,.006*t),step(q,.025,.006*t),
        step(q,-.124,.006*t),step(p,-.124,.006*t)],cap);
      if(i===rows.length-1)continue;
      const beam=(h,c,w,H)=>{
        const slope=(q[1]-p[1])/v,norm=Math.hypot(1,slope);
        const top=[step(p,h+H,w),step(q,h+H,w),step(q,h+H,-w),step(p,h+H,-w)];
        emit('metal',top.reverse(),[0,1/norm,-slope/norm],c);
        for(const d of [-1,1]){
          const f=[step(p,h+H,d*w),step(q,h+H,d*w),step(q,h,d*w),step(p,h,d*w)];
          emit('metal',d<0?f.reverse():f,[d*v/l,0,-d*u/l],c);
        }
      };
      for(const [h,H,w] of [[0,.094,.062],[.258,.026,.014],[.561,.026,.014],[.925,.058,.034]])
        beam(h,h===0?cement:iron,w,H);
      for(const [x,y,z] of i===1?[p,q]:[q])box('metal',x,y-.13,z,.058,1.11,.061,iron);
      walls.push([p[0],p[2],q[0],q[2]]);
    }
  }
}

// A low double door below the observed hood. The glazed panels, braces
// and jamb positions are estimates. There is no evidence of a sign.
function threshold({box},y){
  const block=(u,h,v,w,H,d,c,m='plain')=>box(m,door+u,y+h,front+v,w,H,d,c);
  block(0,0,.038,2.31,2.46,.079,'#414a47','metal');
  block(0,2.154,.085,2.19,.221,.058,'#263b3d','metal');
  for(let i=0;i<3;i++)block(0,2.167+.078*i,.125,2.175,.025,.047,alloy,'metal');
  for(const t of [-1,1]){
    block(t*.544,.034,.075,1.066,2.084,.058,'#667670','metal');
    block(t*.544,1.086,.116,.881,.867,.037,'#364643','metal');
    block(t*.544,1.128,.142,.795,.783,.018,'#547572','foyer');
    block(t*.544,1.587,.163,.82,.033,.03,alloy,'metal');
    block(t*.115,.81,.177,.035,.362,.078,'#b9b49f','metal');
    block(t*1.207,.006,.082,.177,2.473,.197,cement);
    block(t*1.57,2.241,.305,.109,.372,.626,cap);
    block(t*1.57,2.401,.691,.109,.212,.289,cap);
  }
  block(0,2.592,.734,3.84,.154,1.53,cement);
  block(0,2.746,.742,3.923,.069,1.574,cap);
  block(0,2.562,.671,.865,.045,.255,'#f5edcf','white');
  block(0,2.792,.744,3.716,.034,1.359,'#aea899','metal');
}

export function makeLanding(env,s,base,h){
  paving(env);
  threshold(env,base);
  // Low, weathered flat roof. Two aerial epochs resolve the same pale
  // square near the east rim. Its purpose and height are unclear.
  const {box}=env,y=base+h+.069;
  const x=s.x+4.91,z=s.z+3.76;
  box('plain',x,y-.04,z,.889,.268,.924,cement);
  box('plain',x,y+.228,z,1.073,.071,1.108,cap);
  for(const d of [-1,1])for(const q of [-1,1]){
    box('metal',s.x+d*5.42,y,s.z+q*7.44,.246,.008,.312,iron);
    for(let i=-1;i<=1;i++)box('metal',s.x+d*5.42+i*.058,y+.008,s.z+q*7.44,.016,.01,.283,alloy);
  }
}

// The aerials show dense foliage at both ends, with most of the
// eastern wall still visible. Keep the earlier ridge planting intact.
export function landingPlants(){
  const beds=[[-1258.76,324.41,0,.601],[-1251.07,325.14,0,.464],
    [-1260.78,346.93,2,.72],[-1259.37,347.37,2,.75],
    [-1253.71,347.16,2,.75],[-1252.32,347.31,2,.86],[-1253.61,349.55,2,.94],
    [-1266.05,339.21,2,.79]];
  for(let j=0;j<7;j++)beds.push([-1249.93+.12*Math.sin(j),330.25+j*2.11,2,.82+j%2*.15]);
  const leaf=[[.85,1.11,.79],[1.07,1.18,.835],[.88,1.19,.94]];
  return beds.map(([x,z,k,s],j)=>({x,z,k,s,azimuth:2.4*j,
    stretch:k===0?1.31:1.14+.11*Math.cos(j),c:leaf[j%3]}));
}
