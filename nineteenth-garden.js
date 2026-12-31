// South edge of 第十九街. The aerial places the walk on x=735.
// d runs south in metres, measured from the sloping street centreline.
import {CircleGeometry} from './lib/three.module.min.js';
const centre=734.9;
export const palmBasin=[735.33,135.57,5.92,3.22];
export function palmPoint(u,d){
  const x=centre+u;
  return [x,axis(x)+d];
}
const axis=x=>88.8-(x-603.2)*6.2/254.9;
const core=(x,d,p=0)=>Math.abs(x-centre)<13+p&&d>6.89-p&&d<59+p&&
  (d<19+p||d>37.5-p||Math.abs(x-centre)<5.86+p);
export function nineteenthLift(x,z){
  if(x<721||x>749||z<91||z>145)return 0;
  const d=z-axis(x),u=Math.abs(x-centre);
  if(!core(x,d))return 0;
  for(let i=1;i<profile.length;i++){
    const [a,p]=profile[i-1],[b,q]=profile[i];
    if(d<=b)return u<=p+(q-p)*(d-a)/(b-a)?rise(d):0;
  }
  return 0;
}
const profile=[[6.89,12.1],[9.3,11.87],[12.6,10.54],[15.3,8.35],[18.66,5.86],
  [37.5,5.86],[40.3,6.35],[44,8.88],[47,10.27],[50,10.52],[54.1,9.76],[57,6.79],[59,3.7]];
const rise=d=>.102+.182*Math.min(1,Math.max(0,(15.6-d)/6.86));

// The two nearest planted strips in the draft map continue right
// across the entrance. Keep the shade of the grove beyond the walk.
export function nineteenthVerge(t){
  if(t.x<608||t.x>853||t.z<85||t.z>147)return false;
  const d=t.z-axis(t.x);
  if(t.k===4){
    if(t.x===723.7&&t.z===89.8){t.x=717.5;t.z=89.95}
    if(t.x===742.3&&t.z===89.3){t.x=760.9;t.z=88.85}
    return false;
  }
  if(t.k===3&&t.x===724.4&&t.z===91.3){t.x=719.4;t.z=91.42}
  if(t.k>2)return false;
  if(t.k===0&&Math.abs(d-7.47)<.14&&!core(t.x,d,1.1)){
    t.k=1;t.s=.99+.04*Math.sin(t.x);t.z+=.88;
    t.crownPose={stretch:1.09+.067*Math.sin(t.x*.89)};
    return false;
  }
  return core(t.x,d,1.38)||(t.k===2&&d>7.1&&d<10.25);
}

function avenue(W,plants){
  const {box,ground}=W;
  for(const [a,b] of [[610,722.56],[747.3,851.18]]){
    const n=Math.ceil((b-a)/2.74),len=(b-a)/n;
    for(let i=0;i<n;i++){
      const x=a+len*(i+.5),z=axis(x)+8.39,y=ground(x,z);
      box('hedge',x,y-.21,z,len+.024,.91,1.79,[1.28,1.22,.54],.0243);
      plants.push({x,z:z-.62,k:2,azimuth:i,c:[1.07,1.24,.59],s:.89,stretch:1,y:y+.22});
      if(i%3===1)plants.push({x,z:z+2.17,k:2,azimuth:i,c:[.68,.88,.71],s:1.65,stretch:1.09});
    }
  }
  // Keep the lawn immediately behind the avenue. The denser crowns
  // begin either side of the walk and continue round the oval.
  for(const s of [-1,1]){
    for(let i=0;i<9;i++){
      const x=centre+s*(i<5?9.4+1.47*Math.sin(i*1.4):15.8+2.63*Math.sin(i*5)),
        z=axis(x)+20.5+i*5.14;
      plants.push({x,z,k:1,s:.74+.04*Math.sin(i),stretch:.935,azimuth:i*1.62,c:[1,1,.9]});
    }
  }
  for(let j=-4;j<=4;j++){
    const x=centre+j*5.78,z=149+3.38*Math.sin(j*4.1);
    plants.push({x,z,k:0,s:1.46+.17*Math.sin(j*11),stretch:1.06,
      azimuth:j*3.24,crown:0,c:[.72,.83,.59]});
  }
}

// Yellow hatch follows the south edge of the lane. The yellow and
// black posts stand outside both open routes around the middle bed.
function apron({ground,cyl,box,buf,lin,walls}){
  const paint=buf('white',centre,90);
  const mark=(a,b,c,d)=>{
    const l=Math.hypot(c-a,d-b),u=(b-d)*.034/l,v=(c-a)*.034/l;
    const p=(s,t)=>{const x=centre+s,z=axis(x)+t;return [x,ground(x,z)+.167,z]};
    paint.quad(p(a-u,b-v),p(a+u,b+v),p(c+u,d+v),p(c-u,d-v),
      [0,1,0],[[0,0],[1,0],[1,1],[0,1]],lin('#eac050'));
  };
  const a=11.68,n=26,w=2*a/n;
  for(let i=0;i<n;i++){
    const p=i*w-a,q=p+w;
    mark(p,3.97,q,4.88);mark(q,3.97,p,4.88);
    if(i%2===0)for(const t of [3.97,4.88])mark(p,t,q+w,t);
  }
  for(const u of [-9.64,-4.21,4.21,8.71]){
    const x=centre+u,z=axis(x)+4.84,y=ground(x,z)+.15;
    box('plain',x,y,z,.244,.089,.231,'#928a71');
    cyl('plain',x,y+.089,z,.044,.69,'#282522',6);
    for(let i=0;i<2;i++)
      cyl('plain',x,y+.089+i*.276,z,.048,.138,'#edbf4c',6);
    walls.push([x-.06,z,x+.06,z]);
  }
  // Keep the pair between the end bollard and the eastbound car's bumper.
  const bin=centre+9.55;
  for(const dir of [-1,1]){
    const x=bin+dir*.27,z=axis(x)+4.65,y=ground(x,z)+.15;
    const col=dir===1?'#303632':'#3764a6';
    box('plain',x,y+.04,z,.482,.857,.442,col);
    box('plain',x,y+.89,z,.51,.075,.48,col);
    box('plain',x,y+.074,z-.216,.126,.107,.052,'#151719');
    for(const s of [-1,1])cyl('plain',x+s*.175,y,z+.16,.058,.114,'#151719',6);
  }
  // Bins sit on the carriageway against the kerb, clear of the walk.
  for(const d of [4.45,4.85])walls.push([bin-.49,axis(bin-.49)+d,bin+.49,axis(bin+.49)+d]);
}

// The circular dog restriction and green panel stand together inside
// the crescent. Use the existing plain batch for both silhouettes.
function gardenNotice({ground,box,buf,lin}){
  const x=centre-1.92,z=axis(x)+9.94,y=ground(x,z)+rise(9.94)+1.36;
  const b=buf('plain',x,z),up=[0,0,-1],uv=[[0,0],[1,0],[1,1],[0,1]];
  const red=lin('#a52129'),ink=lin('#27292b'),white=lin('#faf7ed');
  box('plain',x,y-.73,z+.03,.035,.76,.034,'#848681');
  box('plain',x,y-.516,z,.554,.328,.043,'#3b6255');
  const quad=(a,c,d,e,col)=>b.quad(e,d,c,a,up,uv,col);
  const point=(u,v,h)=>[x-u,y+v,z-h];
  const stroke=(a,c,d,e,r,h,col)=>{
    const k=r/Math.hypot(d-a,e-c),u=(c-e)*k,v=(d-a)*k;
    quad(point(a+u,c+v,h),point(d+u,e+v,h),point(d-u,e-v,h),point(a-u,c-v,h),col);
  };
  // Horizontal slices give the two discs an opaque rim and centre.
  for(const [r,h,col] of [[.278,0,red],[.222,.006,white]]){
    const p=(i,s)=>point(s*r*Math.sin(i*Math.PI/12),r*Math.cos(i*Math.PI/12),h);
    for(let i=0;i<12;i++)quad(p(i,-1),p(i,1),p(i+1,1),p(i+1,-1),col);
  }
  stroke(-.11,0,.072,0,.049,.01,ink);
  stroke(.063,0,.108,.102,.033,.011,ink);
  stroke(.086,.103,.166,.089,.033,.012,ink);
  stroke(-.092,0,-.167,.073,.017,.011,ink);
  for(const u of [-.082,.053])stroke(u,0,u-.014,-.104,.019,.012,ink);
  stroke(-.218,.136,.218,-.136,.026,.019,red);
  const ring=i=>[.116*Math.cos(i*Math.PI/6),-.383+.116*Math.sin(i*Math.PI/6)];
  for(let i=0;i<12;i++){
    const a=ring(i),c=ring(i+1);
    stroke(...a,...c,.009,.026,white);
  }
  stroke(-.096,-.319,.096,-.447,.012,.028,white);
}

export function bedEdge(path,i,s,project=palmPoint,h){
  const [x,z]=path[i],[a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)];
  const l=Math.hypot(c-a,d-b);
  return project(x+(d-b)*s/l,z-(c-a)*s/l,h);
}

export function palmBeds(strip){
  strip([[-4.52,9.17],[-3.09,10.46],[-1.63,11.08],[0,11.29],[1.63,11.08],[3.09,10.46],[4.52,9.17]],
    1.28,[1.87,1.51,.23],.84,[[0,11.1,1.89]]);
  for(const s of [-1,1]){
    strip([[9.6,8.65],[8.98,10.73],[7.67,12.79],[5.61,14.42]].map(([x,d])=>[x*s,d]),
      1.07,[.86,.145,.53],.88,[[s*9.2,9.94,1.54],[s*6.37,13.53,1.32]]);
    strip([[3.18*s,19.23],[3.18*s,25.6],[3.18*s,31.3],[3.18*s,37.27]],
      1.42,[1.22,1.09,.61],.58,[20.51,25.36,30.01,35.49].map(d=>[s*3.18,d,1.56]));
  }
}

// A pale fan with an inset crescent and two curling side beds, then a
// narrower walk between two strips of planting. The water stays level.
export function nineteenthGarden(W){
  const {roads,ground,buf,lin,walls,water,compact}=W,r=roads[4],plants=[];
  if(r?.w!==10||r.p[5]?.[0]!==603.2||r.p[6]?.[1]!==82.6)return plants;
  avenue(W,plants);
  apron(W);
  gardenNotice(W);
  const P=(u,d,h=0)=>{
    const [x,z]=palmPoint(u,d);
    return [x,ground(x,z)+rise(d)+h,z];
  };
  const bed=buf('plain',centre,96),pave=buf('pave',centre,106);
  const pale=lin('#ece7d9'),cool=lin('#dadbd6'),warm=lin('#cebfa7');
  const top=(B,v,col,s=.4)=>B.quad(...v,[0,1,0],v.map(([x,y,z])=>[x*s,z*s]),col);
  const face=(p,q,A,B,col=warm)=>{
    const u=q[0]-p[0],v=q[2]-p[2],l=Math.hypot(u,v);
    bed.quad(p,A,B,q,[v/l,0,-u/l],[[0,0],[0,.23],[l*.32,.23],[l*.32,0]],col);
  };
  for(let i=1;i<profile.length;i++){
    const [a,p]=profile[i-1],[b,q]=profile[i],m=Math.ceil((b-a)/1.2),n=14;
    const at=(k,j,h=0)=>P((2*j/n-1)*(p+(q-p)*k/m),a+(b-a)*k/m,h);
    for(let k=0;k<m;k++){
      for(let j=0;j<n;j++)top(pave,[at(k,j),at(k+1,j),at(k+1,j+1),at(k,j+1)],
        j===0||j===n-1?cool:[1,1.23,1.63]);
      for(const edge of [0,n])face(at(k,edge,-.36),at(k+1,edge,-.36),at(k,edge),at(k+1,edge));
    }
  }

  // Follow the same survey outline for walls, foliage and collision.
  function strip(path,half,col,height,balls=[]){
    const leaf=buf('hedge',centre,101);
    const side=(i,s,h)=>bedEdge(path,i,s,P,h);
    for(let i=0;i<path.length-1;i++){
      for(const s of [-1,1]){
        const v=s*half;
        const a=side(i,v,.219),b=side(i+1,v,.219);
        face(side(i,v,-.1),side(i+1,v,-.1),a,b,cool);
        const c=side(i,v*.91,.219),d=side(i+1,v*.91,.219);
        top(bed,[a,b,d,c],pale);
        const l=side(i,v*.852,height),r=side(i+1,v*.852,height);
        if(s===1)top(leaf,[side(i,-v*.852,height),side(i+1,-v*.852,height),r,l],col,.65);
        const L=r[0]-l[0],D=r[2]-l[2],n=Math.hypot(L,D);
        leaf.quad(c,l,r,d,[s*D/n,.13,-s*L/n],[[0,0],[0,.6],[n*.6,.6],[n*.6,0]],col);
        walls.push([a[0],a[2],b[0],b[2]]);
      }
    }
    for(const i of [0,path.length-1]){
      const a=side(i,-half,.219),b=side(i,half,.219);
      face(side(i,-half,-.12),side(i,half,-.12),a,b,cool);
      const l=side(i,-half*.852,height),r=side(i,half*.852,height);
      const s=i?-1:1,n=Math.hypot(a[0]-b[0],a[2]-b[2]);
      leaf.quad(a,l,r,b,[s*(b[2]-a[2])/n,.06,s*(a[0]-b[0])/n],
        [[0,0],[0,.46],[1,.46],[1,0]],col);
      walls.push([a[0],a[2],b[0],b[2]]);
    }
    for(const [u,d,s] of balls){
      const [x,y,z]=P(u,d,height-.07);
      plants.push({x,y,z,k:2,s,stretch:.97,c:[.72,.88,.57],azimuth:d});
    }
  }
  palmBeds(strip);

  const [x,z,w,d]=palmBasin,h=ground(x,z)+.586,n=compact?32:60;
  const Q=(i,w,y)=>{
    const a=i*Math.PI*2/n;
    return [x+(5.88+w)*Math.cos(a),h+y,z+(3.2+w)*Math.sin(a)];
  };
  for(let i=0;i<n;i++){
    const a=Q(i,.33,0),b=Q(i+1,.33,0);
    face(Q(i,.33,-1.21),Q(i+1,.33,-1.21),a,b);
    face(Q(i,0,-.29),Q(i+1,0,-.29),Q(i,0,0),Q(i+1,0,0));
    top(bed,[Q(i,0,0),Q(i+1,0,0),b,a],i%5?cool:pale);
    walls.push([a[0],a[2],b[0],b[2]]);
  }
  water(new CircleGeometry(1,n).rotateX(-Math.PI/2).scale(w,1,d),x,h-.098,z);
  return plants;
}
