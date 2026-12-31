// 倚湖路 west bend, May 2017. Model only what can be seen from the
// estate. The door colours and louvre counts are estimates.
import {bendRoof,enclosure,approach,east,north,west,south} from './yihu-bend-plan.js';
import {herringbone} from './yihu-junction.js';
import {segmentDistance} from './navigation.js';

const ivory='#eeeee5',joint='#b9b7a9',bronze='#514e42',rail='#696454',shadow='#37362f';
const cream=['#b8af96','#c6bca2','#d6c9ab','#c9b895','#afac9d'];
const length=south-north,depth=east-west;
const doorRun=[[1.17,1.38],[4.32,2.46],[8.17,2.44],[12.02,2.44],[15.87,2.44],[19.72,2.44]];

function building(W,compact){
  const roof=bendRoof(W.ground),base=roof.lo+.85;
  W.tops.push(roof);
  for(const [j,p] of roof.p.entries())W.walls.push([...p,...roof.p[(j+1)%4]]);
  const block=(x,y,z,w,h,d,c,m='schoolTile')=>W.box(m,x,base+y,z,w,h,d,c);
  const mid=(north+south)/2,axis=(east+west)/2;
  // The wall beneath the canopy sits just behind the piers. A stepped
  // apron at every door follows the slope of the planting bed.
  block(axis-.127,-.89,mid,depth-.254,8.18,length,ivory);
  block(axis,7.22,mid,depth,.09,length,'#a29a88','plain');
  for(const x of [west+.094,east-.094])block(x,7.28,mid,.188,.26,length,ivory);
  for(const z of [north+.094,south-.094])block(axis,7.28,z,depth,.26,.188,ivory);
  for(const z of [north+.5,south-.5])block(east-.126,-.68,z,.252,7.96,1,ivory);
  for(const x of [west+.91,west+depth*.5,east-1]){
    block(x,7.31,north+.37,.034,.28,.034,bronze,'metal');
    block(x,7.31,south-.37,.034,.28,.034,bronze,'metal');
  }
  for(const x of [west+.31,east-.31]){
    for(let i=0;i<=8;i++)block(x,7.31,north+.37+(length-.74)*i/8,.03,.28,.03,rail,'metal');
    block(x,7.58,mid,.033,.03,length-.65,rail,'metal');
  }
  // Local coordinates run south on the long front and west on the
  // return. Louvres are inclined strips with a dark reveal behind.
  function face(front){
    const point=(a,h,b)=>front?[east+b,base+h,north+a]:[east-a,base+h,north-b];
    const box=(a,y,b,w,h,d,c=ivory,m='schoolTile')=>{
      const [x,,z]=point(a,y,b);block(x,y,z,front?d:w,h,front?w:d,c,m);
    };
    function slats(a,y,b,w,h,n,light=false){
      const step=h/n,B=W.buf('metal',east,north),N=front?[.861,.509,0]:[0,.509,-.861];
      const main=W.lin(light?'#b5b1a3':rail),accent=W.lin(light?'#c7c2b3':'#787364');
      box(a,y,b-.045,w,h,.04,shadow,'plain');
      for(let j=0;j<n;j++){
        const H=y+step*j;
        const q=[point(a+w/2,H,b+.031),point(a-w/2,H,b+.031),
          point(a-w/2,H+step*.73,b-.012),point(a+w/2,H+step*.73,b-.012)];
        if(!front)q.reverse();
        B.quad(...q,N,[[0,0],[1,0],[1,1],[0,1]],j%3?main:accent);
      }
    }
    return {point,box,slats};
  }
  const F=face(true),{box,slats}=F;
  // Flat ink on the yellow plates, facing the service walk. The small
  // lower marks are split into two groups, not legible text.
  const print=W.buf('plain',east,north),ink=W.lin('#493623');
  function mark(u,y,w,h){
    const at=(s,t)=>F.point(u+s,y+t,.046);
    print.quad(at(0,0),at(0,h),at(w,h),at(w,0),[1,0,0],
      [[0,0],[0,1],[1,1],[1,0]],ink);
  }
  // The long visor terminates beyond the small pair at the north end.
  box(length/2,3.623,.312,length-.69,.177,1.139,'#e2dfd1');
  box(length/2,3.578,.741,length-.67,.053,.176,joint);
  box(length/2+.72,3.966,.064,length-3.69,.168,.56);
  box(length/2+.72,4.1,.01,length-3.74,.074,.45,joint);
  for(const [i,[a,w]] of doorRun.entries()){
    const narrow=i===0,span=narrow?2.13:3.82;
    const slab=[.33,.45,.39,.36,.31,.25][i];
    box(a,-slab,.11,w+.24,slab+.045,.637,'#a29b8c','plain');
    box(a,.035,-.105,w+.098,3.579,.157,bronze,'metal');
    // Small pieces of buff stone alternate up the jambs.
    if(!narrow)for(let j=0;j<9;j++)for(const side of [-1,1])
      box(a+side*(w/2+.232),j*.402,-.136,.371,.398,.197,cream[(i+j*3+side+1)%5],'plain');
    for(const s of [-1,1]){
      const centre=a+s*w*.248,d=w*.485;
      box(centre,.057,-.013,d,3.533,.036,'#737061','metal');
      slats(centre,.112,.061,d-.073,.958,10,true);
      slats(centre,2.071,.061,d-.073,1.032,11);
      slats(centre,3.181,.061,d-.073,.342,4);
      for(const h of [.069,1.094,2.014,3.113,3.55])box(centre,h,.062,d,.044,.039,bronze,'metal');
    }
    for(const offset of [-w/2,0,w/2])box(a+offset,.044,.055,.044,3.552,.058,bronze,'metal');
    box(a,1.494,.142,.459,.045,.065,rail,'metal');
    box(a,1.399,.143,.065,.133,.065,shadow,'metal');
    box(a+.037,1.369,.18,.087,.103,.069,'#989282','metal');
    // Nearly square plate just above the latch, dark label opposite.
    const x=a+Math.min(.39,w*.23);
    box(x,1.51,.022,.56,.48,.038,'#dd9e30','plain');
    for(let k=0;k<5;k++){
      mark(x+.138-k*.067,1.884,.05,k%2?.049:.057);
      mark(x+.116-k*.069,1.739,.054,.061);
    }
    mark(x+.019,1.563,.208,.027);
    for(const y of [1.554,1.594])mark(x-.222,y,.183,.019);
    box(a-w*.253,1.875,.014,.359,.081,.026,shadow,'plain');
    // Recessed air inlets in two rows. The horizontal ledges shade
    // each bank and continue over the pilasters between doors.
    for(const y of [4.34,5.996]){
      const wide=narrow?.731:1.126;
      box(a,y-.048,-.089,wide+.103,.994,.141,bronze,'metal');
      slats(a,y,.022,wide,.88,10);
      if(!narrow){
        for(const s of [-1,1]){
          box(a+s*.848,y-.09,-.143,.46,1.036,.18,cream[(i+2)%5],'plain');
          box(a+s*1.098,y-.111,-.018,.066,1.09,.22);
        }
        box(a,y+.911,-.054,span-.23,.069,.4,joint);
      }
    }
    const p=a+span*.5;
    box(p,-.54,-.091,narrow?.64:.608,4.16,.391);
    box(p,3.8,-.127,.599,3.59,.288);
    box(p,1.781,.116,.289,.158,.022,'#5e6159','metal');
    if(!compact)for(let l=0;l<3;l++)box(p,1.815+l*.04,.136,.201,.008,.008,joint,'plain');
  }
  // A narrower return door faces the dogleg behind the perimeter wall.
  const R=face(false);
  R.box(depth/2,3.94,.061,depth,.114,.255);
  R.box(depth/2,4.14,.069,depth,.122,.239);
  for(let j=0;j<3;j++){
    const a=1.92+j*2.45;
    for(const s of [-1,1])R.box(a+s*.957,.062,.081,.179,3.53,.198);
    for(let i=0;i<9;i++)R.box(a,i*.4,.054,1.739,.393,.11,cream[(i+j*2)%5],'plain');
    R.box(a,4.36,.061,1.82,2.336,.15);
    R.box(a,4.34,.15,1.931,.087,.198,joint);
  }
  R.box(4.37,0,.137,1.12,2.72,.124,bronze,'metal');
  R.box(4.37,.05,.219,.977,2.61,.109,'#837e71','metal');
  R.slats(4.37,.16,.337,.846,.68,8);
  R.box(4.37,2.8,.464,1.9,.15,.973);
  R.box(4.79,1.14,.318,.049,.142,.061,shadow,'metal');
  R.box(4.37,-.35,.469,1.55,.443,.929,joint,'plain');
  for(const s of [-1,1])block(west+.24,-.1,mid+s*(length/2-.61),.14,7.62,.087,joint,'metal');
}

function paving({ground,buf,mats,rng,box,cyl}){
  mats.yihuBond??=herringbone(rng);
  // All three arms share one brick bond through the transition to the
  // west-facing ramp. Tile the actual slope instead of covering the corner
  // with a flat square.
  function panel(x,z,X,Z,w,y,mat,c){
    const len=Math.hypot(X-x,Z-z),u=(X-x)/len,v=(Z-z)/len;
    const q=(d,t)=>{
      const a=x+u*d-v*t,b=z+v*d+u*t;
      return [a,ground(a,b)+y,b];
    };
    const n=Math.ceil(len/1.34),m=Math.ceil(w/1.34),b=buf(mat,x,z);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const d=len*i/n,e=len*(i+1)/n,l=w*(j/m-.5),r=w*((j+1)/m-.5);
      const p=[q(d,l),q(d,r),q(e,r),q(e,l)];
      const uv=mat==='yihuBond'?p.map(([x,,z])=>[(x+z)/4.66,(z-x)/4.66]):p.map(([x,,z])=>[x*.34,z*.34]);
      const k=.948+.052*Math.cos(4.7*i-1.5*j+x);
      b.quad(...p,[0,1,0],uv,c.map(t=>t*k));
    }
  }
  const bond=[.98,.98,.98],path=[.59,.548,.493];
  panel(105.4,870.1,127,870.1,9,.192,'yihuBond',bond);
  panel(120.55,863,120.55,865.6,7.6,.192,'yihuBond',bond);
  panel(121.48,874.6,121.48,878.4,5.5,.192,'yihuBond',bond);
  panel(111.7,874.6,111.7,882.2,8.9,.101,'lane',path);
  panel(121.14,904.21,121.14,927.53,1.64,.104,'lane',path);
  panel(111.54,904.95,120.35,904.95,1.5,.104,'lane',path);
  panel(116.4,903.88,122.48,903.18,1.38,.107,'lane',path);
  for(let j=1;j<approach.length;j++){
    const [x,z]=approach[j-1],[X,Z]=approach[j];
    const d=.39/Math.hypot(X-x,Z-z);
    panel(x-(X-x)*d,z-(Z-z)*d,X,Z,2.1,.108+.002*j,'lane',path);
  }
  for(let j=0;j<21;j++){
    const x=107.38+j*.41,z=875.26;
    box('plain',x,ground(x,z)+.108,z,.411,.051,.48,j%2?'#343434':'#deaf35');
  }
  // Catch basin at the foot of the slope and the rectangular grass
  // access cover beside the black bollards.
  for(const [x,z,w,d] of [[111.76,874.99,8.7,.22],[132.3,924.59,1.99,1.16]]){
    const y=ground(x,z)+(z>900?.047:.121);
    box('plain',x,y-.18,z,w+.156,.18,d+.13,'#98947e');
    box('metal',x,y,z,w,.026,d,'#514f43');
    const n=Math.floor(w/.105);
    for(let j=0;j<n;j++)box('metal',x+w*((j+.5)/n-.5),y+.023,z,.036,.024,d,rail);
  }
  cyl('metal',135.3,ground(135.3,924.85),924.85,.37,.081,rail,16);
}

function boundary({box,walls,ground,solid,cyl,ball,beam,V}){
  const wall=([x,z],[X,Z],h)=>{
    const w=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x);
    const n=Math.ceil(w/1.8);
    walls.push([x,z,X,Z]);
    const top=Math.max(ground(x,z),ground(X,Z))+h;
    for(let j=0;j<n;j++){
      const d=(j+.5)/n,l=x+(X-x)*d,r=z+(Z-z)*d;
      const y=ground(l,r)-.24;
      box('schoolTile',l,y,r,w/n+.003,top-y,.31,ivory,a);
    }
    box('plain',(x+X)/2,top,(z+Z)/2,w+.22,.112,.432,'#968575',a);
    box('plain',(x+X)/2,top+.104,(z+Z)/2,w+.21,.072,.343,'#ad9b89',a);
  };
  for(let j=1;j<enclosure.length;j++)wall(enclosure[j-1],enclosure[j],1.32);
  wall([116.41,882.2],[107.26,882.2],1.77);
  wall([107.26,882.2],[107.26,875.4],1.77);
  box('plain',107.26,ground(107.26,875.4)-.14,875.4,.46,2.1,.45,ivory);
  // Three black edge posts between the service walk and the apartments.
  for(const [x,z] of [[131.16,917.63],[137.39,921.04],[142.78,922.4]]){
    const y=ground(x,z);
    cyl('metal',x,y-.042,z,.089,.526,shadow,9);
    cyl('metal',x,y+.477,z,.088,.036,'#92855a',9);
    cyl('metal',x,y+.511,z,.089,.067,shadow,9,.021);
    solid(x,z,.21,.21);
  }
  const x=128.04,z=916.42,y=ground(x,z)+.008;
  box('plain',x,y,z,.436,.072,.437,shadow,.43);
  for(let j=0;j<5;j++)cyl('plain',x,y+.067+j*.117,z,.155-j*.027,.121,
    j%2?'#e6e1d2':'#ae3930',9,.128-j*.027);
  solid(x,z,.35,.35);
  // Globe on a bronze pedestal at the return of the low wall.
  const a=117.33,b=880.45,Y=ground(a,b);
  cyl('metal',a,Y,b,.111,.24,shadow,9,.081);
  cyl('metal',a,Y+.23,b,.065,2.73,bronze,9,.046);
  cyl('metal',a,Y+2.91,b,.065,.23,bronze,9,.206);
  ball('schoolLamp',a,Y+3.293,b,.212,ivory);
  for(const sign of [-1,1]){
    const q=V(a+sign*.24,Y+3.28,b);
    beam('metal',V(a,Y+2.996,b),q,.024,.024,bronze);
    beam('metal',q,V(a,Y+3.51,b),.024,.024,bronze);
  }
  solid(a,b,.22,.22);
}

function traffic({ground,buf,lin,sign,solid,cyl}){
  // The red-rimmed 20 faces the brick junction, on a mint-green pole.
  const x=126.68,z=875.59,y=ground(x,z),a=-2.24;
  cyl('metal',x,y,z,.046,2.85,'#75a998',10);
  solid(x,z,.11,.11);
  sign('',x+.056*Math.sin(a),y+2.51,z+.056*Math.cos(a),a,.63,.63,{
    glow:.026,draw(g,w,h){
      g.translate(w/2,h/2);g.scale(w/100,h/100);
      for(const [r,c] of [[49,'#b3352d'],[40,'#f2f1eb']]){
        g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();
      }
      g.fillStyle='#262525';g.font='bold 46px sans-serif';g.fillText('20',0,2);
    }
  });
  // White through arrow points towards 环湖南路. Following the very
  // shallow slope avoids a painted face floating above the concrete.
  const q=(u,t)=>{
    const x=121.54+.014*t+u,z=882.1+t;
    return [x,ground(x,z)+.141,z];
  };
  const B=buf('plain',121.5,882),tint=lin('#c6c7b8');
  const tail=[[-.133,.782],[-.133,2.67],[.133,2.67],[.133,.782]];
  B.quad(...tail.map(([u,t])=>q(u,t)),[0,1,0],tail,tint);
  const first=B.nv;
  for(const [u,t] of [[0,0],[-.465,.782],[.465,.782]])B.v(...q(u,t),0,1,0,u,t,...tint);
  B.tri(first,first+1,first+2);
}

export function bendGarden(){
  const items=[],colour=[[.43,.79,.39],[1.07,1.26,.63],[.62,.9,.36],[.76,1.25,.49]];
  function bed(x,z,s,i,red=false){
    items.push({x,z,k:2,s,c:red?[2.37,.18,.38]:colour[i%4],azimuth:2.4*i});
  }
  // The low red strip falls between the two masses of green shrubs.
  for(let j=0;j<11;j++)for(let i=0;i<8;i++){
    const x=122.51+i*.779+.124*Math.sin(j*4+i),z=907.6+j*.98+.16*Math.cos(i+j);
    if(x>121.57+(z-905)*.658||approach.slice(1).some((q,k)=>segmentDistance(x,z,approach[k],q)<1.95))continue;
    bed(x,z,.635+.136*Math.sin(i*4+j),i+5*j,i===3||j===8);
  }
  for(let i=0;i<12;i++)bed(122.47+i*.78,922.68+.36*Math.cos(i*.8),.82,i,i%4===2);
  for(const [x,z,s] of [[117.46,895.75,.67],[117.72,890.01,.52],[116.97,884.15,.62],
    [124.2,911.35,.42],[125.81,915.57,.48],[123.88,922.9,.61],
    [129.02,925.96,.81],[137.24,928.51,.89],[141.36,925.38,.57]]){
    items.push({x,z,k:0,s,stretch:1.15,azimuth:x*z});
  }
  for(const [x,z,s] of [[110.12,893.1,.95],[112.57,898.7,.72],[111.4,886.17,.9],
    [127.9,882.1,.68],[128.15,878.42,.57],[129.56,884.34,.56]])items.push({x,z,s,k:0});
  for(let i=0;i<19;i++)bed(117.44+i*.047,879.06+i*1.152,.72,i);
  // Keep the southern screen inside the estate's angled boundary.
  for(let i=0;i<12;i++){
    const x=116.5+i*2.82,z=932.5+Math.sin(i*.64);
    items.push({x,z,k:0,s:.75+.209*Math.sin(i*6.01),stretch:1.16,azimuth:x});
  }
  return items;
}

export function yihuBendSite(W,compact){
  building(W,compact);
  paving(W);
  boundary(W);
  traffic(W);
}
