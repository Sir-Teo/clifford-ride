// 环湖南路 → 713. The two roof lines fix the passage direction. The
// paving fans out between the hedge islands on the outside of the walk.
import {kerbFrame} from './kerb-frame.js';
import {shoreLamp} from './lake-access.js';

const a=.153,c=Math.cos(a),s=Math.sin(a);
const point=(u,v)=>[548.38+c*u+s*v,831+c*v-s*u];
export {point as galleryPoint};
export const galleryRoof=[-10,5,2.94];
const kerb=kerbFrame([[515.1,869.7],[528.8,867.6],[542.2,864],[555,858.8],
  [567.2,852.2],[578.5,844.2],[588.7,834.9],[597.9,824.6]]);
const bays=[[6,36],[49,72]],bed=.218;
const rise=v=>.121+.158*Math.max(0,Math.min(1,(v-12)/8));
const spread=v=>Math.min(1,Math.max(0,(v-6)/10));
// The east corner widens around the roadside tip of the sign bed.
const eastEdge=(v,t)=>2.68+2.1*t+1.95*Math.max(0,Math.min(1,(v-18)/2));
export function galleryRow(v){
  const t=spread(v);
  return [-2.68-1.64*t,eastEdge(v,t)];
}
export const galleryStation=(u,v)=>point(u,v< -16?v-.27*u:v>22?v-.28*u:v);
function inside(u,v,pad){
  const t=spread(v);
  return v>=-16.45-.27*u-pad&&v<=22.78-.28*u+pad&&
    u>=-2.68-1.64*t-pad&&u<=eastEdge(v,t)+pad;
}
export function galleryLift(x,z){
  if(x<515||x>580||z<812||z>864)return 0;
  const u=(x-548.38)*c-(z-831)*s,v=(x-548.38)*s+(z-831)*c;
  if(inside(u,v,0))return rise(v);
  const p=kerb.station(x,z,6.55,12.42);
  return p&&bays.some(([l,r])=>p[0]>=l&&p[0]<=r)?bed:0;
}

// Relocate the generated road-edge cars before the parked wheel fit.
// Empty stalls split the west row at the palms. The two eastern groups
// are separated by a short, clipped hedge.
const stalls=[8,11,14,20,23,26,31.5,34.5,50.5,53.5,56.5,61.5,64.5,67.5,70.5];
const paint=[[.51,.53,.51],[.045,.049,.055],[.057,.069,.084],[.54,.57,.59]];
export function galleryVerge(items){
  // Keep the map trees. Place the displaced row in the gaps between
  // groups of cars and in the planting behind the west row.
  const palms=[[4,9],[7,14],[11,15],[17,10],[22,14],[27,15],[28.7,10],
    [33,14],[37.2,8],[47.85,8],[59,10],[69,14],[74.5,10]];
  const beds=[[541.6,820.34],[541,843.1],[544.3,845.5],[553.9,836.1],
    [557.7,841.4],[564.2,837.1],[534.2,844.3],[542.8,818.6],[557.3,832.6],
    [529.2,846.7],[524,849.1],[531.2,850.4],[523.3,845.1]];
  // Identify each source by easting instead of relying on array order.
  const palmX=[5157,5232,5297,5350,5399,5469,5523,5588,5636,5700,5745,5799,5844];
  const treeX=[5454,5471,5533,5536,5601,5650,5505,5455,5526,5497,5300,5353,5473];
  let n=0;
  for(const t of items){
    const {x,z,k}=t;
    if(x>514&&x<586&&z>811&&z<869){
      if(k===4&&[5207,5384,5496,5604,5705,5756,5846].includes(Math.round(x*10)))continue;
      if(k<3){
        const u=(x-548.38)*c-(z-831)*s,v=(x-548.38)*s+(z-831)*c;
        if(inside(u,v,1.25)||kerb.station(x,z,5.7,13.19)){
          if(k===2)continue;
          const i=(k===1?palmX:treeX).indexOf(Math.round(x*10));
          if(i>=0)[t.x,t.z]=k===1?kerb.point(...palms[i]):beds[i];
        }
      }
    }
    items[n++]=t;
  }
  items.length=n;
  for(const [i,d] of stalls.entries()){
    const [x,z]=kerb.point(d,9.5),r=kerb.span(d);
    const c=d===50.5?[.39,.021,.014]:d===61.5||d===64.5||d===34.5?paint[0]:paint[i%4];
    items.push({x,z,k:4,s:Math.atan2(-r.v,r.u)+(d===61.5||d===64.5?Math.PI:0),c,parkModel:d===50.5?1:[11,20,23,31.5,53.5,70.5].includes(d)?7:0});
  }
  for(const side of [-1,1])for(let j=0;j<4;j++){
    const [x,z]=point(side*1.97,-6.1+j*2.28);
    items.push({x,z,k:5,s:a+side*.39,fitTyres:true});
  }
}

const cream='#f5e9c7',metal='#514939';
export function galleryFront(part,west,d,sign,x,y,z,a){
  const v=d/2;
  if(west){
    for(let j=-2;j<=1;j++){
      const u=j*4.22-.42;
      part(u,v+.08,-.17,3.87,.13,3.31,'#415355','foyer');
      for(let k=-3;k<=3;k++)part(u+k*.533,v+.18,-.16,.058,.069,3.31,metal,'metal');
      part(u+2.11,v+.136,-.95,.35,.32,4.44,cream);
    }
    // Two bright strips show through the grille below the eave. The
    // projecting piers mask the joins between the four shop bays.
    const span=4*4.22-.35;
    for(const h of [2.64,2.93])part(-2.53,v+.15,h,span,.018,.155,'#e0d19c');
    for(const h of [.71,2.55,2.83,3.094])part(-2.53,v+.187,h,span,.08,.056,metal,'metal');
    // The blue roundel is set back from the corner. Retail glazing
    // turns into the passage behind the square pier.
    const u=8.93;
    sign?.('',x+u*Math.cos(a)+(v+.04)*Math.sin(a),y+1.38,
      z-u*Math.sin(a)+(v+.04)*Math.cos(a),a,1.78,1.78,{draw(g,w,h){
        g.fillStyle='#195586';
        g.beginPath();g.arc(w/2,h/2,.49*w,0,2*Math.PI);g.fill();
        // In both May 2017 views the centre character is raised.
        g.lineWidth=.035*w;g.strokeStyle='#c1ad62';
        g.beginPath();g.arc(w/2,h/2,.466*w,0,2*Math.PI);g.stroke();
        g.lineWidth=.055*w;
        g.beginPath();g.arc(w/2,h/2,.388*w,.23*Math.PI,.77*Math.PI);g.stroke();
        g.font='bold '+.268*w+'px sans-serif';
        ['#76c859','#ee7383','#ffd653'].forEach((color,i)=>{
          g.fillStyle=color;g.fillText('你我他'[i],w*(.22+.28*i),h*(i===1?.315:.407));
        });
        g.font='bold '+.235*w+'px sans-serif';
        g.fillStyle='#ffe158';g.fillText('24',w*.5,h*.66);
      }});
    for(let j=0;j<4;j++){
      part(11.53,5.18-j*2.68,-.77,.084,2.56,3.51,'#45575a','foyer');
      part(11.59,5.18-j*2.68,2.33,.12,2.61,.24,'#d7a232');
      part(11.59,5.18-j*2.68,.28,.12,2.61,.16,'#c04235');
      part(11.59,6.5-j*2.68,-.77,.12,.12,3.51,metal);
    }
    return;
  }
  part(-2.83,v+.07,-.82,1.77,.14,3.64,'#393c39','foyer');
  part(-2.83,v+.16,-.82,.068,.06,3.64,cream);
  for(const [h,t] of [[3.33,'#1e675d'],[3.04,'#355a56'],[2.87,'#857961']])
    part(0,v+.61,h,10.53,1.42,.175,t);
  for(let i=-4;i<=4;i++)part(i*1.22,v+1.32,2.92,.044,.04,.59,'#a39578','metal');
}

// The hedge islands carry two freestanding boards. The western arrow
// points along the road. No small lettering can be resolved.
function courtBoard({ground,box,buf,lin},d,yaw){
  const west=d===37.2,[x,z]=kerb.point(d,9.48),y=ground(x,z)+1.27;
  const u=Math.cos(yaw),v=Math.sin(yaw),board=buf('metal',x,z);
  const p=(a,h,w=.039)=>[x+a*u+w*v,y+h,z-a*v+w*u];
  box('metal',x,y-.61,z,.099,.63,.099,metal,yaw);
  box('metal',x,y,z,.89,1.32,.068,'#332f2a',yaw);
  const sheet=(a,b,h,H,col,w)=>board.quad(p(a,h,w),p(b,h,w),p(b,H,w),p(a,H,w),
    [v,0,u],[[0,0],[1,0],[1,1],[0,1]],lin(col));
  sheet(-.39,.39,.055,1.265,west?'#ab2838':'#5c9671');
  if(west){
    sheet(-.1,.266,.42,.535,cream,.047);
    sheet(.155,.266,.535,.694,cream,.047);
    const k=board.nv;
    for(const pos of [p(-.31,.48,.047),p(-.09,.265,.047),p(-.09,.695,.047)])
      board.v(...pos,v,0,u,0,0,...lin(cream));
    board.tri(k,k+1,k+2);
  }else{
    sheet(-.39,.39,.055,.493,'#215467',.047);
    sheet(-.23,.21,.507,.816,'#d6b360',.047);
  }
}

// Two display stands just inside the west shop pier. The green
// board resolves to a large 7. Keep the red menu as rows of swatches.
function shopDisplays({ground,box,buf,lin,solid}){
  const yaw=1.16,u=Math.cos(yaw),v=Math.sin(yaw);
  for(const green of [true,false]){
    const [x,z]=point(-2.12,green?4.23:3.26),y=ground(x,z)+.13;
    const frame=buf('metal',x,z);
    box('metal',x,y-.04,z,.81,1.69,.083,metal,yaw);
    solid(x,z,.81,.19,yaw);
    const p=(a,h,d)=>[x+a*u+d*v,y+h,z-a*v+d*u];
    const ink=(l,r,b,t,color,d=.055,shift=0)=>frame.quad(
      p(l,b,d),p(r,b,d),p(r+shift,t,d),p(l+shift,t,d),
      [v,0,u],[[0,0],[1,0],[1,1],[0,1]],lin(color));
    ink(-.366,.366,.08,1.61,green?'#42842e':'#ad3d46',.045);
    if(green){
      ink(-.14,.255,1.095,1.19,'#ffdb7c');
      ink(-.047,.066,.66,1.095,'#ffdb7c',.055,.183);
      ink(-.29,.23,.48,.55,cream);
    }else{
      ink(-.25,.26,1.4,1.49,cream);
      for(let j=0;j<4;j++){
        const h=.33+j*.25;
        ink(-.33,.33,h,h+.235,cream);
        ink(-.29,-.105,h+.034,h+.2,j%2?'#b27243':'#bda442',.065);
        ink(-.05,.266,h+.088,h+.14,metal,.065);
      }
    }
  }
}

export function lakeGallery(site){
  const {ground,buf,lin,box,beam,V,solid}=site;
  const pave=buf('pave',548,831),brick=lin('#ebc5b9'),edge=lin('#c7968b');
  // Share paving vertices along the slope. Only the two brick colour
  // breaks need separate vertices at the same point.
  function vertex([x,z],h,color){
    return pave.v(x,ground(x,z)+h,z,0,1,0,(x+z)*.57,(z-x)*.57,...color);
  }
  function strip(back,front,lanes){
    for(const i of lanes){
      const a=back+i,b=front+i;
      pave.tri(a,b,b+1,a,b+1,a+1);
    }
  }
  let last;
  for(const v of [-16.45,-15.2,-14,-11,-8,-5,-2,1,4,6,8,10,12,14,16,18,20,22.78]){
    const [l,r]=galleryRow(v),row=pave.nv;
    for(const [i,u] of [l,l+.21,l+.21,(l+r)/2,r-.21,r-.21,r].entries())
      vertex(galleryStation(u,v),rise(v)+.009,i<2||i>4?edge:brick);
    if(last!=null)strip(last,row,[0,2,3,5]);
    last=row;
  }
  const grass=lin('#999c84');
  for(const [l,r] of bays){
    for(let i=r;i>=l;i--){
      const row=pave.nv;
      for(const d of [12.42,9.5,6.55])vertex(kerb.point(i,d),bed,grass);
      if(i<r)strip(row-3,row,[0,1]);
    }
  }

  // The two globe lights bracket the court. The vertical banner
  // hangs on a taller standard on the west side.
  const lamp=shoreLamp(site,[]);
  const [X,Z]=kerb.point(37.2,11.24),Y=ground(X,Z);
  lamp(X,Z,true);
  box('metal',X+.36,Y+3.94,Z-.14,.84,.04,.05,metal,.387);
  const title=[...'老朋茶餐厅'];
  site.sign?.(title,X+.42,Y+2.86,Z-.15,.387,.59,2.13,
    {bg:'#943f65',fg:'#943f65',glow:.13,draw(g,w,h){
      // Pale piping and a round seal above the five vertical characters.
      // The tiny writing inside the seal is unresolved.
      g.strokeStyle='#f3d6d4';g.lineWidth=.027*w;
      g.strokeRect(.05*w,.05*w,.9*w,h-.1*w);
      g.fillStyle='#f3d6d4';
      g.beginPath();g.arc(.5*w,.48*w,.349*w,0,2*Math.PI);g.fill();
      g.strokeStyle='#aa6774';g.lineWidth=.024*w;
      g.beginPath();g.arc(.5*w,.48*w,.285*w,0,2*Math.PI);g.stroke();
      g.font='bold '+.47*w+'px sans-serif';
      for(const [j,t] of title.entries())g.fillText(t,.5*w,(.32+.139*j)*h);
    }});
  // Rounded ends beneath the two boards, continued along the car bays.
  // Share each outline between the clipped leaves and the low kerb.
  const leaves=buf('hedge',548,831);
  const green=lin('#abd36d'),grey=lin('#a8a59b');
  for(const d of [17,28.7,37.2,47.85,59]){
    const r=kerb.span(d),yaw=Math.atan2(-r.v,r.u);
    const [x,z]=kerb.point(d,9.48);
    const centre=leaves.v(x,ground(x,z)+.85,z,0,1,0,0,0,...green);
    let prevX,prevZ;
    for(let i=0;i<=10;i++){
      const t=(i%5)*Math.PI/4,side=i%10<5?1:-1;
      const a=side*Math.cos(t),b=side*Math.sin(t);
      const nx=r.u*a+r.v*b,nz=r.v*a-r.u*b;
      const u=x+side*1.97*r.v+.8*nx,v=z-side*1.97*r.u+.8*nz,h=ground(u,v);
      const U=Math.floor(i/5)*2.5+i%5*.25;
      const k=leaves.v(u,h+.85,v,nx,0,nz,U,.22,...green);
      leaves.v(u,h+.37,v,nx,0,nz,U,0,...green);
      leaves.v(u,h+.85,v,0,1,0,(u-x)/2.5,(v-z)/2.5,...green);
      const m=pave.v(u,h+.37,v,nx,0,nz,U,.25,...grey);
      pave.v(u,h-.06,v,nx,0,nz,U,0,...grey);
      if(i){
        site.walls.push([prevX,prevZ,u,v]);
        leaves.tri(k-3,k-2,k,k,k-2,k+1,centre,k-1,k+2);
        pave.tri(m-2,m-1,m,m,m-1,m+1);
      }
      prevX=u;prevZ=v;
    }
    if(d===37.2||d===47.85){
      lamp(...kerb.point(d,15.18));
      courtBoard(site,d,yaw);
    }
  }

  shopDisplays(site);

  // A double-sided shallow gable, open from the pavement to the lake.
  const roof=buf('plain',548,831),y=ground(548,831)+3.51,ochre='#b4883c';
  const pt=(u,v,h)=>{const [x,z]=point(u,v);return [x,y+h,z]};
  const bar=(p,q,w)=>beam('metal',V(...p),V(...q),w,w,ochre);
  const [b,f,w]=galleryRoof,frame=buf('metal',548,831),gold=lin(ochre);
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  bar(pt(0,b,1.2),pt(0,f,1.2),.12);
  for(const side of [-1,1]){
    const u=side*w,p=[pt(0,b,1.2),pt(0,f,1.2),pt(u,f,0),pt(u,b,0)];
    if(side<0)p.reverse();
    // The plaster material already draws both sides. Keep a single
    // sheet below the east shop tiles and run the ties beneath the ribs.
    const n=[side*c*.378,.926,-side*s*.378];
    roof.quad(...p,n,uv,lin('#f3d995'));
    bar(pt(u,b,0),pt(u,f,0),.13);
    bar(pt(u*.46,b,.542),pt(u*.46,f,.542),.061);
    for(const v of [b,f])bar(pt(0,v,1.18),pt(u,v,-.02),.134);
    // Open channels meet the ridge and eave bars at both ends.
    // An even number of bays puts a rib over the middle pair of posts.
    for(let i=1;i<14;i++){
      const v=b+(f-b)*i/14;
      const rib=(d,h)=>[pt(0,v+d,1.2+h),pt(u,v+d,h)];
      const [A,B]=rib(-.04,0),[C,D]=rib(-.04,-.09);
      const [E,F]=rib(.04,-.09),[G,H]=rib(.04,0);
      for(const [face,normal] of [[[A,B,D,C],[-s,0,-c]],[[C,D,F,E],n.map(t=>-t)],[[E,F,H,G],[s,0,c]]])
        frame.quad(...(side<0?face.reverse():face),normal,uv,gold);
    }
    for(const v of [b,(b+f)/2,f]){
      const [x,z]=point(side*2.58,v),g=ground(x,z);
      box('metal',x,g,z,.142,y+.114-g,.142,ochre,a);
      solid(x,z,.16,.16,a);
    }
  }
}
