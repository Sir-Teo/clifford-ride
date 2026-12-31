// South campus of Clifford School. The site overlay checks both source rings
// before these walls replace the classroom windows. See docs/academy-dorms.md.
import {westDorm as swDoor,eastDorm as seDoor,linkX,linkHalf,linkBack,linkLift} from './school-south-plan.js';
import {courtPassage} from './dorm-passage.js';
import {dormWalk,dormWalkLift,dormWalkPlant} from './dorm-walk.js';
import {makeTiledCourt,tileLift} from './school-tiled-court.js';
import {dormReturn} from './dorm-returns.js';
const chalk='#f4f3ed',lintel='#d9d9d0',sill='#c8c7bb',shade='#5e635f';
const warm='#e1dac8',frame='#ebeae2';
const tones=['#e9eeef','#f1ece3','#d0dadb','#e3e9e9','#fbfcfa'];
const uv=[[0,0],[1,0],[1,1],[0,1]];

// One mipmapped atlas keeps the fine safety bars and vent holes from
// sparkling as the rider passes the west trees. Four room variants, a
// stair screen, an outdoor condenser, a wall grille and a high-set sash.
function glazing({cv,tx,mats,night,compact}){
  if(!cv||!tx||!mats?.white)return 'foyer';
  if(mats.dormGlass)return 'dormGlass';
  const size=compact?128:256;
  const [c,g]=cv(size*4,size*2);
  if(compact)g.scale(.5,.5);
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const fan=(r,c)=>{g.beginPath();g.arc(87,128,r,0,Math.PI*2);g.fillStyle=c;g.fill()};
  for(let i=0;i<8;i++){
    g.save();g.translate(i%4*256,i>3?256:0);g.beginPath();g.rect(0,0,256,256);g.clip();
    if(i===4||i===6){
      rect(0,0,256,256,i===4?'#d7d7cb':'#b2b9b5');
      const size=i===4?16:24;
      for(let y=0;y<256;y+=size)for(let x=0;x<256;x+=size){
        rect(x+2,y+2,size-4,size-4,'#535959');
        rect(x+3,y+5,size-6,size-8,i===4?'#687470':'#2e3635');
      }
    }else if(i===5){
      // Photo 2 shows a square wire grille, a narrow service panel and
      // a diagonal sticker. The atlas square maps to a wide metal case.
      rect(0,0,256,256,'#dcded9');
      rect(9,12,158,232,'#858f8f');
      rect(11,15,154,226,'#b1b8b7');
      rect(173,12,76,232,'#a2aaa9');
      rect(175,15,72,226,'#d2d7d4');
      rect(182,31,7,9,'#496181');rect(192,32,38,7,'#6b787e');
      g.save();g.translate(204,237);g.rotate(-.78);
      rect(0,-16,54,5,'#b75f56');rect(0,-10,54,10,'#41587b');
      for(let x=8;x<54;x+=11)rect(x,-10,3,9,frame);
      g.restore();
      for(const x of [17,86,159,240])for(const y of [9,245])rect(x,y,2,4,shade);
      g.save();g.translate(0,128);g.scale(1,1.58);g.translate(0,-128);
      fan(71,'#424d50');
      for(let n=0;n<3;n++){
        g.save();g.translate(87,128);g.rotate(n*Math.PI*2/3);
        g.beginPath();g.ellipse(14,32,22,34,-.15,0,2*Math.PI);
        g.fillStyle='#788385';g.fill();g.restore();
      }
      fan(16,'#939d9c');
      g.restore();
      for(let x=13;x<164;x+=6)rect(x,15,1.5,226,'#a5aead');
      for(let y=20;y<241;y+=10)rect(11,y,154,2.2,'#a5aead');
    }else{
      const light=g.createLinearGradient(0,0,30,256);
      light.addColorStop(0,'#778890');light.addColorStop(.55,'#54636a');light.addColorStop(1,'#384949');
      rect(0,0,256,256,light);
      if(i===2)for(let j=4;j<111;j+=7)rect(j,7,7,244,j%2?'#a5a6a1':'#969b96');
      const offset=18*(i%4)-34;
      g.fillStyle='rgba(224,243,248,'+(.04+.012*(i%4))+')';
      g.beginPath();g.moveTo(177+offset,0);g.lineTo(226+offset,0);
      g.lineTo(128+offset,256);g.lineTo(65+offset,256);g.fill();
      if(i===1)rect(11,88,105,83,'#263336');
      // The outer sash and dark reveal projected onto the same pixel
      // during slow pans. Keep a broad midtone jamb on those edges.
      for(const x of [0,246])rect(x,0,10,256,'#909997');
      rect(125,2,6,252,frame);
      for(const y of [2,74,248])rect(0,y,256,6,frame);
      // Photo 2 resolves square guards and three panes up the outer
      // face of each fold. Retain the separate plain door glazing.
      if(i===3){
        rect(0,163,256,6,frame);
        const bar='#9cabad';
        g.strokeStyle=bar;g.lineWidth=2;
        for(const u of [29,148])for(const v of [95,185]){
          for(const y of [v,v+43])rect(u,y,76,2,bar);
          for(const x of [u,u+73])rect(x,v,2,45,bar);
          for(const x of [u,u+74])for(const y of [v,v+44]){
            g.beginPath();g.moveTo(x,y);
            g.lineTo(x+(x===u?-21:21),y+(y===v?-16:16));g.stroke();
          }
        }
      }
      if(i<3){
        for(let j=0;j<11;j++)rect(13+j*23,3,3.4,250,'rgba(207,210,200,.63)');
        for(const y of [118,188,224])rect(0,y,256,3,'#c0c3bf');
      }
      rect(0,0,256,16,'rgba(35,37,37,.38)');
    }
    g.restore();
  }
  const m=mats.dormGlass=mats.white.clone();
  m.map=tx(c);m.map.anisotropy=2;m.roughness=.43;
  if(night){
    // Only the rooms behind a few banks of grilles glow after dusk.
    const [mask,b]=cv(size*4,size*2);
    b.fillStyle='black';b.fillRect(0,0,size*4,size*2);
    for(const x of [0,3*size])b.drawImage(c,x,0,size,size,x,0,size,size);
    m.emissiveMap=tx(mask);m.emissive.set('#ffd399');m.emissiveIntensity=0;
    night.push([m,1.16]);
  }
  return 'dormGlass';
}

function facade(W,t,mat,[x,z],[X,Z]){
  const length=Math.hypot(X-x,Z-z),dx=(X-x)/length,dz=(Z-z)/length;
  const angle=Math.atan2(-dz,dx),normal=[-dz,0,dx];
  const plan=(u,d=0)=>[x+u*dx-d*dz,z+u*dz+d*dx];
  const point=(u,y,d)=>[x+u*dx-d*dz,t.lo+y,z+u*dz+d*dx];
  const box=(u,y,d,w,h,b,c,m='plain')=>W.box(m,...point(u,y,d),w,h,b,c,angle);
  const panel=(u,y,d,w,h,c,m='plain',tex=uv)=>{
    const a=u-w/2,b=u+w/2;
    W.buf(m,x,z).quad(point(a,y,d),point(b,y,d),point(b,y+h,d),point(a,y+h,d),normal,tex,W.lin(c));
  };
  const cell=(u,y,d,w,h,i,c)=>{
    const l=(i%4+.014)/4,r=l+.243,v=(i<4?.507:.007);
    panel(u,y,d,w,h,c,mat,[[l,v],[r,v],[r,v+.486],[l,v+.486]]);
  };
  // Faces drawn in front of the backing stucco. Angled bay fronts start at
  // depth zero on their own frame. Straight windows use a little more inset
  // allowance across the small changes of direction at the old survey seams.
  function window(u,y,w,h,i,d=.085,hood=false){
    panel(u,y-.045,d,w+.1,h+.09,shade);
    const k=Math.abs(Math.round(u*29+y*41+z*7));
    cell(u,y,d+.023,w,h,i??k%4,tones[k%5]);
    if(hood){
      // A thin double-sided plate with a folded front lip. The rear
      // edge disappears into the wall, including on a skewed frontage.
      const a=u-w/2-.16,b=u+w/2+.16,v=y+h+.064;
      W.buf('white',x,z).quad(point(a,v,d-.103),point(a,v,d+.337),
        point(b,v,d+.337),point(b,v,d-.103),[0,1,0],uv,W.lin(lintel));
      panel(u,v-.027,d+.335,w+.32,.086,lintel);
    }
  }
  const level=(u,d)=>W.ground(...plan(u,d))-t.lo;
  const H=t.top-t.lo,groundFloor=3.58;
  const roomH=(H-(t.academy===766?2.32:1.17)-groundFloor)/(t.floors-1);
  function rooms(draw){
    for(let j=0;j<t.floors-1;j++)draw(groundFloor+j*roomH,j);
  }
  return {W,t,mat,H,roomH,rooms,length,point,plan,level,angle,box,window,panel,cell,
    alongX:v=>(v-x)/dx,alongZ:v=>(v-z)/dz};
}

// A triangular slab, triangulated from a common ridge on the backing wall.
// Include a downward-facing underside for the elevated stair landings.
function slab(F,c,r,d,y,h,col){
  const {W,point,plan}=F;
  const b=W.buf('plain',...plan(c)),k=b.nv;
  const q=[point(c-r,y,-.06),point(c+r,y,-.06),point(c,y,d)];
  const top=q.map(([x,Y,z])=>[x,Y+h,z]);
  const vertex=(p,n,tint)=>b.v(...p,0,n,0,p[0]/3,p[2]/3,...W.lin(tint));
  for(const p of q)vertex(p,-1,sill);
  for(const p of top)vertex(p,1,col);
  b.tri(k,k+1,k+2,k+3,k+5,k+4);
  for(const i of [0,1]){
    const j=i?2:0,l=i?1:2;
    const dx=q[l][0]-q[j][0],dz=q[l][2]-q[j][2],length=Math.hypot(dx,dz);
    b.quad(q[j],q[l],top[l],top[j],[-dz/length,0,dx/length],uv,W.lin(col));
  }
}

function projectingBay(F,c,r,d,kind){
  const {W,H,rooms,plan,roomH}=F;
  const stairs=kind==='stair',large=stairs||kind==='glass';
  const a=plan(c-r,-.02),b=plan(c,d),e=plan(c+r,-.02);
  const base=large?3.41:3.31;
  slab(F,c,r+.055,d+.073,base-.17,.2,lintel);
  if(stairs){
    // Mesh over a shaded stairwell, as in the school gallery. Horizontal
    // landings return into both jambs. Keep the wall side closed to avoid
    // bright daylight seams behind the folded parapets.
    F.panel(c,base,.035,2*r-.28,H-2.22-base,shade);
    for(const side of [-1,1])F.box(c+side*(r-.11),base,.068,.245,H-2.22-base,.158,chalk);
  }
  for(const [i,edge] of [[a,b],[b,e]].entries()){
    const face=facade(W,F.t,F.mat,...edge),m=face.length/2;
    if(stairs){
      rooms(y=>{
        face.cell(m+(i?-.067:.067),y+.903,-.04,m*2-.149,roomH-.956,4,'#696f74');
        face.panel(m,y-.145,0,m*2,1.126,chalk);
        face.box(m,y+.947,0,m*2,.097,.18,lintel);
        face.panel(m,y+1.052,.049,m*2,.055,shade);
      });
      face.panel(m,H-2.4,0,m*2,2.47,chalk);
      face.window(m,H-1.97,m*1.15,1.39,6,.027);
    }else{
      face.panel(m,base,0,m*2,H-base+.055,chalk);
      const broad=large||kind==='east';
      rooms((y,j)=>{
        const w=(broad?1.53:1.26)*m;
        if(broad||i===(kind==='left'?0:1))
          face.window(m,y+.84,w,1.74,large?(i+j)%4:3,.036);
        else face.window(m,y+1.43,m*.7,1.04,6,.037);
        if(kind==='left'&&i===0&&a[1]<0&&a[0]<289&&j===0){
          face.box(m,y-.052,.218,1.188,.091,.544,lintel);
          face.box(m,y+.038,.235,.943,.624,.381,chalk);
          face.cell(m,y+.062,.432,.903,.574,5,'#eeefeb');
        }
      });
      if(large)face.window(m,H-1.97,1.38*m,1.38,7,.037);
    }
  }
  if(stairs)rooms(y=>slab(F,c,r+.06,d+.065,y+roomH-.21,.185,lintel));
  slab(F,c,r+.15,d+.19,H+.025,large?.24:.154,chalk);
}

function acBank(F,c,y){
  const {W,box,cell,point,plan,angle}=F;
  box(c,y,.305,2.42,.137,.69,sill);
  // The entrance photo shows a short hood above each pair, breaking
  // the line of the long lintel. Its folded edge faces the garden.
  const sheet=W.buf('white',...plan(c));
  const plate=(u,h,w,d,col)=>sheet.quad(
    point(u-w,h,-.025),point(u-w,h,d),point(u+w,h,d),point(u+w,h,-.025),
    [0,1,0],uv,W.lin(col));
  plate(c,y+.972,1.21,.716,lintel);
  F.panel(c,y+.904,.715,2.42,.092,sill);
  for(const side of [-1,1]){
    const u=c+side*.556;
    // Seat the casing on its shelf. The wall closes the back and
    // the existing fan texture covers the whole front.
    plate(u,y+.804,.492,.529,'#dadbd2');
    cell(u,y+.137,.529,.984,.667,5,'#fffdf7');
    for(const s of [-1,1]){
      const v=u+s*.492,a=s>0?.529:-.025,b=s>0?-.025:.529;
      sheet.quad(point(v,y+.137,a),point(v,y+.137,b),point(v,y+.804,b),point(v,y+.804,a),
        [s*Math.cos(angle),0,-s*Math.sin(angle)],uv,W.lin('#dadbd2'));
    }
    F.panel(u,y-.145,.029,.093,.156,shade);
  }
}

// Each end of the southwest building has two 14 m groups. Orient the
// east wall in the opposite direction so the two aisle openings read
// left to right when viewed from the court, as in the gallery photo.
function endWall(F,east){
  const {box,window,rooms,alongZ,H}=F;
  for(const [z,Z] of [[-3.86,10.43],[35.55,49.64]]){
    const u=alongZ(z),v=alongZ(Z),c=(u+v)/2;
    projectingBay(F,Math.min(u,v),2.47,1.98,'glass');
    projectingBay(F,Math.max(u,v),2.47,1.86,'stair');
    rooms((y,f)=>{
      for(const s of [-1,1]){
        for(const k of [-1,1])window(c+s*2.48+k*.708,y+.866,1.236,1.727);
        box(c+s*2.48,y+.792,.15,2.94,.071,.28,sill);
      }
      acBank(F,c,y+2.226);
      box(c,y+2.664,.132,8.96,.123,.22,lintel);
    });
    for(const s of [-1,1]){
      window(c+s*2.54,H-1.96,2.76,1.46,4,.085,true);
      window(c+s*7.39,.94,2.94,1.9,6);
      if(!(east&&z>0))window(c+s*2.43,.88,3.09,1.95,7);
    }
    box(c-1.016,3.51,.162,.055,H-5.6,.08,'#bfc3bf','metal');
    box(c,H-.095,.115,10.12,.23,.49,chalk);
    for(const side of [-1,1]){
      const s=side<0?Math.min(u,v)-4.14:Math.max(u,v)+4.14;
      rooms(y=>window(s,y+1.35,1.25,1.01,7,.09,true));
    }
  }
  // The 10.3 m-wide middle court is connected by narrower utility wings.
  const q=alongZ(23.52);
  box(q,-.11,.15,3.18,H+.22,.34,chalk);
  window(q,.79,.66,H-1.79,7,.354);
  rooms(y=>box(q,y,.408,.77,.128,.15,lintel));
  for(const s of [-1,1])rooms(y=>window(q+s*3.33,y+1.28,1.18,1.02,7,.091,true));
}

// Four close pairs on the outer fronts and two beside the covered walk.
function roomFront(F,limit=Infinity){
  const {rooms,window,alongX,box,H}=F;
  const north=F.plan(0)[1]<0;
  for(const x of [267.77,277.75,287.77,297.56]){
    if(x>limit)break;
    const u=alongX(x);
    projectingBay(F,u-1.28,1.061,1.18,'left');
    projectingBay(F,u+1.28,1.061,1.18,'right');
    // Photo 2 shows a tiled pier and smaller three-tier sashes below
    // the condensers. Keep the wider transoms on the court elevations.
    if(north&&x<289){
      for(const side of [-1,1])window(u+side*.914,.79,1.427,2.067,3);
    }else window(u,.79,3.31,2.067,7);
    box(u,2.95,.128,3.94,.115,.35,lintel);
    // Thin white sunshades project past the points. The condensers
    // occupy the V-shaped recesses above the saplings in Photo 2.
    if(north||F.plan(0)[1]>50){
      rooms((y,j)=>{
        for(const s of [-1,1])slab(F,u+1.28*s,1.405,1.657,y+2.694,.102,chalk);
        if(!north||x>=289||j!==0&&j!==2)return;
        box(u,y+.053,.588,.95,.622,.374,lintel);
        F.cell(u,y+.083,.788,.927,.558,5,'#e9ecea');
        // The end facing the path shows a dark square intake grid.
        const intake=facade(F.W,F.t,F.mat,F.plan(u-.48,.414),F.plan(u-.48,.762));
        // Sample only two columns of the shared grille on this narrow end.
        intake.panel(.174,y+.09,.002,.316,.547,'#dce2dd',F.mat,
          [[.501,.033],[.546,.033],[.546,.493],[.501,.493]]);
        box(u,y+.009,.412,1.208,.053,.979,sill);
      });
      for(const s of [-1,1])box(u+2.374*s,-.15,.062,.089,H-.118,.131,lintel);
    }
  }
  for(const x of [272.7,282.81,292.84]){
    if(x>limit)break;
    const u=alongX(x);
    for(const sign of [-1,1])rooms(y=>window(u+sign*1.08,y+.9,1.8,1.68));
    if(x!==linkX||F.plan(0)[1]>linkBack)window(u,1.32,1.98,1.02,6);
  }
  box(F.length/2,H-.23,.13,F.length,.21,.37,lintel);
}

function gallery(F,n){
  const {box,window,rooms,length}=F,w=length/n;
  rooms(y=>{
    for(let j=0;j<n;j++)window((j+.5)*w,y+1,w*.67,1.55,7);
    box(length/2,y+.86,.134,length-.08,.14,.36,lintel);
  });
  for(let i=0;i<n;i++)window((i+.5)*w,.91,w*.65,1.745,7);
}

// Entrance slabs remain outside the roof courts. Match the ground at
// either end of the garden path with three full-width steps.
const step=.31,rise=.343/3,half=3.87,treadHalf=1.93,nose=.012;
export function dormLift(x,z,ground){
  if(x>=264&&x<=301&&z>=18.4&&z<=28.7)return tileLift;
  if(z>=-13.6&&z<linkBack&&Math.abs(x-linkX)<=linkHalf)return linkLift(z);
  if(z< -11)return dormWalkLift(x,z,ground);
  if(x<304||x>346||z<38||z>50)return 0;
  const {x:X,z:Z,nx,nz,reach}=x<325?swDoor:seDoor;
  const d=(x-X)*nx+(z-Z)*nz,u=Math.abs((x-X)*nz-(z-Z)*nx),full=reach+3*step;
  if(d<0||d>full+2*nose||u>(d<=reach?half:treadHalf))return 0;
  // Smooth the ride through the three tread centres down to the walk.
  const j=Math.max(0,(d-reach-nose)/step-.5);
  const h=rise*(j<=2?3-j:(full+2*nose-d)/(.5*step+nose));
  return Math.max(0,ground(X+nx*full,Z+nz*full)+h-ground(x,z));
}

function entrance(F,{z,reach}){
  const {W,level,plan,box,panel,window}=F,c=F.alongZ(z),full=reach+step*3;
  const y=level(c,full)+3*rise;
  box(c,y-.81,(reach-.06)/2,2*half,.81,reach+.06,'#a6a59d');
  for(let j=0;j<3;j++){
    const h=y-j*rise;
    box(c,h-.78,reach+step*(j+.5),3.78,.722,step,sill);
    box(c,h-.059,reach+step*(j+.5)+nose,2*treadHalf,.059,step+2*nose,warm);
  }
  for(const s of [-1,1])for(const u of [1.96,3.56]){
    const pos=c+u*s;
    box(pos,y,reach-.32,.315,3.19-y,.35,warm);
    box(pos,y,reach-.32,.424,.234,.439,sill);
    box(pos,3.062,reach-.32,.434,.136,.431,frame);
    W.solid(...plan(pos,reach-.32),.424,.439,F.angle);
  }
  box(c,3.12,reach/2,7.91,.247,reach+.29,chalk);
  box(c,3.301,reach+.1,8.04,.132,.225,lintel);
  box(c,3.093,reach+.04,7.91,.048,.16,sill);
  for(const sign of [-1,1]){
    box(c+sign*half,3.31,reach/2,.156,.183,reach+.26,frame);
    box(c+sign*1.1,3.068,reach-.89,.422,.058,.302,'#d6d2bb');
    const [x,z]=plan(c+sign*1.1,reach-.89);
    W.canopyLamps?.push({x,z,h:F.t.lo+3.051-W.ground(x,z)});
    for(const u of [1.96,3.56])for(const h of [.71,1.33,1.95,2.57]){
      box(c+sign*u,y+h,reach-.32,.318,.016,.355,'#aea393');
    }
  }
  // Recessed sidelights and high transom in the facilities photographs.
  // Fold the two leaves outwards, keeping their handles off the clear path.
  for(const s of [-1,1]){
    const u=c+s*1.195;
    window(u,y+.065,.697,2.22,7,.114);
    for(const v of [.796,1.594])box(c+s*v,y,.113,.082,2.765,.144,frame);
    const x=c+s*.815;
    box(x,y,.52,.056,2.303,.78,'#305859');
    box(x-s*.032,y+.743,.52,.023,1.414,.616,'#91adb3');
    box(x-s*.047,y+.045,.52,.034,.132,.725,sill);
    box(x-s*.066,y+.889,.836,.061,.398,.035,'#dcbd80','metal');
  }
  panel(c,y+2.368,.12,3.151,.391,'#637877');
  box(c,y+2.309,.14,3.27,.079,.153,frame);
  box(c,y+2.731,.14,3.27,.069,.153,frame);
  box(c,y-.078,-.055,1.65,.08,.513,sill);
}

function southwest(W,t,mat){
  const F=(a,b)=>facade(W,t,mat,t.p[a],t.p[b]);
  endWall(F(0,25),false);
  const east=F(26,27);
  endWall(east,true);
  entrance(east,swDoor);
  for(const [a,b] of [[27,0],[25,26]])roomFront(F(a,b));
  roomFront(F(11,12),W.patch?281:Infinity);
  // Loop around the two small end courts. The west sides and the middle
  // garden are split at the hidden 20 cm roof-triangulation cuts.
  for(const i of [2,18]){
    gallery(F(i+4,i+1),3);
    for(let j=1;j<=3;j++)gallery(F(i+j,i+j+1),3);
  }
  gallery(F(14,11),3);
  if(W.patch)makeTiledCourt(W,t);
  else{
    gallery(F(12,13),3);
    gallery(F(13,14),10);
  }
}

// Dark pointed canopies extend the short slatted roof links. Keep an
// opening between the two tips. The downward faces shade the walkway.
function canopy(W,t,west){
  const x=west?355:381.75,z=west?43.65:43.18,s=west?1:-1;
  const r=west?2.82:3.16,run=west?6.74:6.19;
  const V=(u,v,h)=>[x+u*s,t.top+h,z+v];
  const B=W.buf('metal',x,z);
  const sheet=(p,n,c)=>{
    const [a,b,d]=p;
    const cross=(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]);
    if(cross*n[1]<0)p.reverse();
    const k=B.nv;
    for(const q of p)B.v(...q,...n,q[0]*.5,q[2]*.5,...W.lin(c));
    B.tri(k,k+1,k+2);
    if(p.length===4)B.tri(k,k+2,k+3);
  };
  const height=.39,rise=.491;
  const normal=(dx,dz)=>{
    const len=Math.hypot(dx,1,dz);
    return [dx/len,1/len,dz/len];
  };
  for(const j of [-1,1]){
    const a=V(-.21,0,height+rise),b=V(run,0,height+rise),c=V(run,r*j,height),d=V(-.21,r*j,height);
    const tip=V(run+r,0,height);
    sheet([a,b,c,d],normal(0,j*rise/r),'#666762');
    sheet([tip,b,c],normal(s*rise/r,j*rise/r),'#666762');
    const v=[c,d,tip].map(([x,,z])=>[x,t.top+.276,z]);
    sheet([V(-.21,0,.276),v[1],v[0],v[2]],[0,-1,0],shade);
    const strip=(a,b,c,d,n)=>B.quad(a,b,c,d,n,uv,W.lin(sill));
    const N=[Math.SQRT1_2*s,0,Math.SQRT1_2*j];
    if(j===s){
      strip(v[1],v[0],c,d,[0,0,j]);
      strip(v[0],v[2],tip,c,N);
    }else{
      strip(v[0],v[1],d,c,[0,0,j]);
      strip(v[2],v[0],c,tip,N);
    }
    // The end cheeks rise toward the two slatted banks.
    const end=V(-.21,0,height);
    sheet(j===s?[d,a,end]:[a,d,end],[-s,0,0],shade);
    const post=x+s*(run-.37);
    W.box('plain',post,t.top-.09,z+j*(r-.29),.15,.39,.15,sill);
  }
  W.box('metal',x+s*(run-.37),t.top-.32,43.55,.23,.25,8.28,shade);
  W.box('metal',x+s*run/2,t.top+height+rise-.019,z,run+.4,.096,.146,'#878981');
}

function southeast(W,t,mat){
  const F=(a,b)=>facade(W,t,mat,t.p[a],t.p[b]);
  // Northern wings step out twice to meet the long eastern return.
  for(const [edge,centres] of [
    [11,[358,364,373,379]],[13,[386.72]],[15,[386.72]],
    [17,[379,373]],[19,[364,358]],[21,[350.02]]
  ]){
    const A=F(edge,(edge+1)%t.p.length);
    const {alongX,length,rooms,window,box,H}=A;
    const points=centres.map(alongX);
    for(const u of points){
      projectingBay(A,u,1.92,1.64,'east');
      rooms(y=>slab(A,u,2.054,1.864,y+2.695,.106,chalk));
      window(u,.92,2.74,1.66,7,.085,true);
    }
    const gaps=[-2,...points,length+2];
    for(let j=1;j<gaps.length;j++){
      const w=gaps[j]-gaps[j-1]-4;
      if(w<1.1)continue;
      const u=(gaps[j]+gaps[j-1])/2;
      rooms(y=>window(u,y+1.01,Math.min(w-.37,2.95),1.5,w>2?undefined:7));
    }
    box(length/2,H-.171,.09,length,.193,.35,chalk);
  }
  dormReturn(F(0,9),true);
  dormReturn(F(14,15),false);
  entrance(F(8,9),seDoor);
  const corner=F(9,10);
  for(const u of [1.97,5.29]){
    corner.rooms(y=>corner.window(u,y+1.17,1.81,1.4));
    corner.window(u,1.24,1.65,1.08,6);
  }
  gallery(F(6,3),2);
  gallery(F(3,4),7);
  gallery(F(4,5),2);
  gallery(F(5,6),7);
  canopy(W,t,true);
  canopy(W,t,false);
}

export function makeDormFacades(W,t){
  if(t?.academy===766){
    southwest(W,t,glazing(W));
    if(W.D?.academy){
      dormWalk(W);
      courtPassage(W);
    }
  }
  else if(t?.academy===765)southeast(W,t,glazing(W));
}

// Leave the straight row of avenue trees and the central planted islands.
export function dormBlocked({x,z,k,s=1}){
  if(k<=2&&dormWalkPlant(x,z))return true;
  if(k>2||x<253||x>397||z< -17||z>65)return false;
  const r=k===2?.78:2.31*s;
  return x>258-r&&x<307+r&&z> -12.9-r&&z<59.1+r||
    x>305&&x<310.22+r&&z>38.56-r&&z<46.43+r||
    x>345.4-r&&x<391.5+r&&z>25.32-r&&z<60.93+r||
    x>341-r&&x<346&&z>42.01-r&&z<49.99+r;
}
