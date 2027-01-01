// Clifford School, three separate porticos around the circular lawn.
// Dimensions in metres. See docs/academy-plaza.md for the photo match.
import {classroomGlass,clippedLawns,creeper,galleryGarden,jointLines,lawnDrains,tiledColumn,vineSprig} from './academy-lawn.js';
import {lawnRoots} from './academy-lawn-trees.js';
import {RepeatWrapping} from './lib/three.module.min.js';
import {galleryPair,galleryTiles,galleryFittings,lawnArcade} from './academy-gallery.js';
import {upperPortal,upperReception} from './upper-entry.js';
import {forecourt} from './academy-forecourt.js';
import {walkAxis} from './academy-drive-grade.js';
import {theatreBounds} from './school-south-plan.js';
const X=307.65,Z=-152.45,PI=Math.PI;
const treeX=20.97,treeNorth=21.24,treeSouth=19.93;
// The Administration portal sits slightly north of the axis. Shorten
// its northern arc to clear the projecting corner of the outer pier.
const arcStart=(sx,sz)=>sz>0?.44:sx>0?.422:.4;
const adminX=330.14,adminZ=-153.28,adminDepth=342-adminX;
const planterOffset=5.83,planterInset=2.33;
const white='#edece7',stone='#d6cdb9',shade='#bcbcb4',teal='#568988',alloy='#b3babc';
const uv=[[0,0],[1,0],[1,1],[0,1]];
const lowerFront=-132.36,landing=.334,doorHeight=2.4,opening=.75;
const lowerShaft=2.12,lowerInset=.83;
// Distance culling controls mesh visibility. Keep one surface per label
// and change only its material when the historical view is selected.
let film2018=false,northSigns=[];
export function setPlaza2018(enabled){
  film2018=!!enabled;
  for(const [sign,today,film] of northSigns)sign.material=film2018?film:today;
}
// The surveyed wall runs at a slight angle to the portico. Split at
// world x, so the classroom jambs align on both sides of the masonry.
// The original wall segment remains in the bicycle collision list.
export function lowerDoorWall(batch,a,b,n,bottom,top,ground,paint,coords=uv,shade){
  // Below the light well, cut both partitions of the narrow return
  // between the courts as well as the wall behind the classroom.
  const court=a[1]===b[1]&&[-109.4,-95.8,-95.4].includes(a[1]);
  if(!court&&Math.max(a[1],b[1])>=-124||Math.min(a[0],b[0])>=X-opening||
    Math.max(a[0],b[0])<=X+opening)return false;
  const gap=court&&a[1]===-109.4?2.34:opening;
  const floor=ground(X,lowerFront)+.13+landing;
  const at=x=>[x,a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])];
  const direction=Math.sign(b[0]-a[0]),l=at(X-direction*gap),r=at(X+direction*gap);
  const panel=([x,z],[u,v],lo,hi)=>{
    if(hi>lo)batch.quad([x,lo,z],[u,lo,v],[u,hi,v],[x,hi,z],n,coords,paint,undefined,shade);
  };
  panel(a,l,bottom,top);
  panel(r,b,bottom,top);
  panel(l,r,bottom,Math.min(top,floor));
  panel(l,r,Math.max(bottom,floor+(court?3.23:doorHeight)),top);
  return true;
}

export function academyPlazaBlocked({x,z,k,s=1}){
  if(k>4||z< -198||z> -124)return false;
  const r=k<2?3.3*s:k===2?.8*s:.6;
  const corner=Math.hypot(Math.abs(x-X)-treeX,z-Z+(z<Z?treeNorth:-treeSouth));
  return Math.hypot(x-X,z-Z)<27.13+r||corner<2.5+r||
    (x>=297-r&&x<=318+r&&z>=-190&&z<=-125)||
    (x>=327-r&&x<=342&&z>=-166-r&&z<=-142+r);
}

function courtyard({patch,ground,cyl,rng,compact,roads}){
  const rnd=rng(5777);
  // The approach road (409) sits 13 cm above the terrain. Cover the
  // narrow paths at 9 cm but leave the motor surface and its kerbs clear.
  const mesh=patch(254,-190,342,-125,compact?6:21,(g,w,d)=>{
    const x=X-254,z=Z+190,disc=(u,v,r,c)=>{
      g.beginPath();g.arc(u,v,r,0,PI*2);g.fillStyle=c;g.fill();
    };
    g.save();g.beginPath();g.ellipse(13,36,13.7,24,0,0,PI*2);g.clip();
    g.fillStyle='#99968c';g.fillRect(0,11,27,50);
    g.fillStyle='#635c5147';
    for(let x=1;x<=27;x+=3.2)g.fillRect(x,11,.058,50);
    for(let z=12;z<=60;z+=3.6)g.fillRect(0,z,27,.058);
    g.restore();
    g.fillStyle='#627e41';g.beginPath();g.ellipse(14,35,3.7,12,0,0,PI*2);g.fill();
    // A continuous pedestrian strip between the two halves of the drive.
    // The outer end picks up the same axis as the portico paving.
    g.save();g.translate(0,walkAxis(254)+190);g.rotate(Math.atan2(1.95,24.88));
    for(const [r,c] of [[1.76,'#74604c'],[1.64,'#c3ad91'],[1.42,'#b9ad98']]){
      g.fillStyle=c;g.fillRect(0,-r,24,2*r);
    }
    for(let i=0;i<5;i++){
      g.fillStyle='#77644d69';g.fillRect(1.71+i*5.21,-1.64,.133,3.28);
    }
    g.restore();
    g.save();g.translate(x,z);
    g.beginPath();g.arc(0,0,24.6,0,2*PI);g.moveTo(-27,-34);
    g.rect(-27,-34,54,58);g.rect(-30,-4,64,8);g.rect(-8,-37,16,64);g.clip();
    g.fillStyle='#c7bead';g.fillRect(-31,-38,w,d+2);
    // Four broad straight walks. Thin dark mortar joints remain visible
    // where the paving changes to concentric courses around the lawn.
    // The pink cross bands frame rectangular panels. At 01:37.9
    // there is no longitudinal stripe down the centre of the walk.
    for(let i=-8;i<=8;i++){
      g.fillStyle='#a35d506b';
      g.fillRect(i*4.4-.22,-38,.44,68);
      g.fillRect(-31,i*4.4-.22,66,.44);
    }
    for(let i=0;i<4;i++){
      g.save();g.rotate(i*PI/2);
      g.fillStyle='#cdc3b2';g.fillRect(-2.98,6.7,5.96,14.02);
      g.fillStyle='#b68c79';
      for(const a of [-2.53,2.2])g.fillRect(a,6.7,.33,14.02);
      for(let j=0;j<4;j++)g.fillRect(-2.53,7.26+4.29*j,5.06,.33);
      g.restore();
    }
    for(const a of [-1,1])for(const b of [-1,1]){
      g.save();g.scale(a,b);g.beginPath();
      g.moveTo(3.18,6.7);g.lineTo(3.18,20.18);g.arc(0,0,20.43,1.415,.16,true);
      g.lineTo(6.72,3.25);g.arc(0,0,7.46,.451,1.122);g.closePath();
      g.fillStyle='#657e42';g.fill();g.lineWidth=.22;g.strokeStyle='#a59886';g.stroke();g.restore();
    }
    // Both the rectangular and concentric joints are resolved in jointLines.
    for(const [r,c] of [[7.12,'#b99783'],[6.76,'#d2c9b5'],[4.01,'#b99783'],[3.79,'#d2c9b5']])
      disc(0,0,r,c);
    for(let i=0;i<8600;i++){
      g.fillStyle=i%2?'#47312712':'#fff9e51a';g.fillRect(rnd()*66-31,rnd()*67-38,.085,.064);
    }
    // Shaded mortar at the feet of the stone edging and the gallery.
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        g.save();g.scale(s,t);
        for(const [w,c] of [[.28,'#66523b45'],[.098,'#44372777']]){
          g.fillStyle=c;
          g.fillRect(3.21-w,6.79,w,13.4);g.fillRect(6.79,3.21-w,13.4,w);
        }
      for(let j=0;j<=6;j++){
        const lo=arcStart(s,t),a=lo+(1.205-lo)*j/6;
        for(const offset of [0,2.7]){
          const x=(23.81+offset)*Math.cos(a),z=((t<0?23.42:20.96)+offset)*Math.sin(a);
          for(let i=0;i<6;i++)disc(x,z,.29+.092*i,'#37241018');
        }
        }
        g.restore();
      }
    }
    g.restore();
    // Continue the tiled walk under the full width of the Administration
    // canopy. Both side bays used to expose grass past the lawn texture.
    // Use the courtyard mesh for the paving and the pale slivers
    // down the left of the passage in the school's entrance photograph.
    g.save();g.translate(adminX-254,adminZ+190);
    g.fillStyle='#bbb5a9';g.fillRect(0,-6.96,8.87,13.92);
    g.fillRect(8.86,-6.96,3,12.72);
    for(const s of [-1,1]){
      disc(planterInset,s*planterOffset,.626,'#372f2448');
      disc(planterInset,s*planterOffset,.463,'#372f2477');
    }
    g.fillStyle='#726e694d';g.fillRect(0,-2.32,adminDepth,.094);g.fillRect(0,2.23,adminDepth,.094);
    g.fillStyle='#fff2c0aa';
    for(let i=0;i<5;i++){
      const u=3.75+i*1.053;
      g.beginPath();g.moveTo(u,-2.17);g.lineTo(u+.32,-2.17);
      g.lineTo(u+.79,-1.73);g.lineTo(u+.47,-1.73);g.fill();
    }
    g.restore();
    // Photo 1. The finer rose paving stops at the reception floor.
    g.fillStyle='#ccc3bf';g.fillRect(X-254-3.45,2,6.9,6.14);
    // Broad, soft occlusion under each soffit, independent of time of
    // day or shadow-map quality. Paint on the same surface as the pavers.
    for(const [x,z,rotation,d] of [[adminX,adminZ,-PI/2,adminDepth],
      [X,lowerFront,PI,7.06],[X,-174.15,0,13.85]]){
      g.save();g.translate(x-254,z+190);g.rotate(-rotation);
      for(let i=0;i<7;i++){
        g.fillStyle='#362b2512';
        g.fillRect(-7.82+i*.22,-d,15.64-.44*i,d+.52-.36*i);
      }
      for(const s of [-1,1]){
        for(let k=0;k<5;k++){
          g.fillStyle='#3528171c';
          for(const a of [4.44,7.49])g.fillRect(s*a-.67-.096*k,-.52-.123*k,1.34+.192*k,1.04+.246*k);
          if(z===lowerFront)disc(s*lowerShaft,-lowerInset,.285+.091*k,'#3c281c1c');
          else disc(s*(x===adminX?2.39:2.83),x===adminX?0:-1.31,.304+.091*k,'#3c281c1c');
        }
      }
      g.restore();
    }
    // The courtyard and lane use different triangle spacings. At the
    // bends the court can otherwise break through the sloping drive.
    const lane=roads[409];
    g.save();g.globalCompositeOperation='destination-out';g.strokeStyle='#000';
    g.lineWidth=lane.w;g.lineJoin='round';g.beginPath();
    lane.p.forEach(([x,z],i)=>i?g.lineTo(x-254,z+190):g.moveTo(x-254,z+190));
    g.stroke();g.restore();
  },.116);
  jointLines(mesh);
  const y=ground(X,Z);
  cyl('plain',X,y+.04,Z,3.21,.175,'#b6ab98',80);
  cyl('white',X,y+.215,Z,3.2,.046,stone,80);
  cyl('hedge',X,y+.242,Z,3.045,.038,[.68,.84,.52],80);
}

// Local u increases to the viewer's right. v projects toward the plaza.
// Keep the windows normal to each surveyed wall, including the shallow arc.
function face(W,x,z,nx,nz,y){
  const yaw=Math.atan2(nx,nz),point=(u,h,v)=>[x+u*nz+v*nx,y+h,z-u*nx+v*nz];
  function block(u,h,v,w,H,d,c=white,m='plain',tilt=0){
    W.box(m,...point(u,h,v),w,H,d,c,yaw,0,tilt);
  }
  function pane(u,h,v,w,H,doors=false){
    const l=u-w/2,r=u+w/2;
    const curtain=!doors&&H<3;
    const light=.87+.115*Math.cos((x+z+u)*1.1+h*3.7);
    const glass=light>.927?'academyPane':'academyQuiet';
    W.buf(curtain&&W.mats?.[glass]?glass:'foyer',x,z).quad(point(l,h,v),point(r,h,v),point(r,h+H,v),point(l,h+H,v),
      [nx,0,nz],uv,doors?[.39,.46,.47]:[light,light,light],undefined,[.85,.85,.71,.71]);
    const n=doors?6:Math.max(3,Math.round(w/.86));
    for(let i=0;i<=n;i++)block(l+w*i/n,h,v+.038,i===0||i===n?.083:.047,H,.072,alloy,'metal');
    for(const t of [0,.76,1])block(u,h+t*H-.028,v+.045,w,.056,.082,alloy,'metal');
    if(doors){
      block(u,h+.35,v+.05,w,.072,.083,alloy,'metal');
      for(const a of [-1,1])block(u+a*.13,h+.85,v+.116,.042,.53,.07,stone,'metal');
    }else block(u,h-.136,v+.097,w+.22,.14,.31,shade);
  }
  function pier(u,v,w,d,H){
    const [a,,b]=point(u,0,v);
    block(u,-.43,v,w,H+.43,d);
    block(u,.03,v,w+.026,.19,d+.026,shade);
    W.solid(a,b,w,d,yaw);
  }
  function shaft(u,v,h,H,r){
    const [a,t,b]=point(u,h,v);
    W.cyl('plain',a,t,b,r,H,stone,14);
    W.cyl('white',a,t+H-.19,b,r+.046,.19,white,14);
    if(h<.1){
      W.cyl('plain',a,W.ground(a,b)+.097,b,r+.051,.124,shade,14);
      W.cyl('plain',a,W.ground(a,b)+.221,b,r+.045,.071,stone,14,r+.007);
    }
    if(h<.1)W.solid(a,b,2*r,2*r);
  }
  return {x,z,y,nx,nz,yaw,point,block,pane,pier,shaft};
}

function classrooms(W,id,t){
  const p=t.p,floors=t.floors,H=(t.top-t.lo-.85)/floors,upper=id===5776;
  for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[a,b]=p[(i+1)%p.length],L=Math.hypot(a-x,b-z);
    if(upper?Math.min(z,b)<-196||Math.max(z,b)>-188:Math.min(z,b)<-125.51||Math.max(z,b)>-125.09)continue;
    if(L<.45)continue;
    const nx=(z-b)/L,nz=(a-x)/L;
    if(upper?nz<.5:nz>0)continue;
    const wall=face(W,(x+a)/2,(z+b)/2,nx,nz,t.lo),{block,pane}=wall;
    // The compact export retains its shell. Cover the generic apartment
    // windows between the classroom bays, flush against that facade.
    // The lower portico already has a split plaster wall in compactBlocks.
    if(W.compact&&upper&&(Math.max(x,a)<X-1.015||Math.min(x,a)>X+1.015))block(0,-.9,.024,L+.01,t.top-t.lo+.89,.076,white);
    const n=Math.max(1,Math.round(L/4.65)),pitch=L/n;
    for(let j=0;j<n;j++){
      const u=(j+.5)*pitch-L/2,dist=Math.abs((x+a)/2+u*nz-X);
      if(upper&&dist<4.5)continue;
      if(!upper&&(x+a)/2+u*nz>X+12.5){
        lawnWindows(wall,u,pitch,H,j);
        continue;
      }
      const rows=upper?floors:floors-1;
      for(let f=0;f<rows;f++){
        if(!f&&dist<4.45)continue;
        const h=H*f;
        pane(u,h+.83,.112,pitch-.78,H-1.23);
        if(upper&&f)block(u,h-.42,.067,pitch-.74,1.105,.136,teal,'metal');
      }
      block(u-pitch/2+.14,.13,.11,.24,H*rows,.27);
    }
    if(upper)block(0,H*floors,.32,L+.15,.25,.74);
    block(0,t.top-t.lo-.12,.096,L+.04,.143,.29,shade);
  }
  if(upper){
    // Flat projecting centre stack above the shallow curve. Raised
    // square panels on each spandrel, matching the upper school photo.
    const front=face(W,X,-188,0,1,t.lo),{block,pane}=front;
    // Keep the central stack above the transom. Only the jambs
    // descend through the ground-floor opening.
    block(0,2.61,-.335,8.98,H*floors-2.04,.86);
    for(const s of [-1,1])block(s*2.75,.03,-.335,3.48,2.58,.86);
    for(let f=1;f<floors;f++){
      const h=f*H;
      pane(0,h+.74,.24,6.56,H-1.05);
      block(0,h-.4,.411,7.4,1.11,.45);
      block(0,h-.19,.667,.81,.81,.136,stone);
    }
    for(const a of [-1,1])block(3.45*a,3.2,.26,.36,H*floors-3.6,.27);
    // The central bay ends in a blue crest above the top window.
    block(0,H*floors-.12,.35,9.22,1.01,.88);
    block(0,H*floors-.17,.41,9.33,.13,.96,shade);
    block(0,H*floors+.79,.41,9.33,.12,.96,shade);
    emblem(W,front,H*floors+.356,.81,.81,true);
  }else{
    lowerCrown(W,face(W,X,-125.3,0,-1,t.lo+H*(floors-1)),H);
  }
}

// Photo 1. The raised middle frames stop below the upper sills.
// Keep all three rows on the surveyed wall, including its slight skew
// relative to the straight band over the entrance.
function lawnWindows({block,pane},u,pitch,H,j){
  const w=pitch*.68;
  block(u,-.75,.044,pitch,2*H+.75,.11,'#c6d1d3');
  block(u,2*H,.249,pitch,H,.17,'#ccd6da');
  block(u,3*H-.08,.74,pitch,.27,1.63);
  block(u-pitch/2+.084,-.75,.24,.168,3*H+.67,.51);
  for(let f=0;f<3;f++){
    const v=f===2?.35:.125,h=f*H+(f===2?.61:.73),height=f===2?H-1.56:H-1.47;
    pane(u,h,v,w,height);
    block(u,h+height*.43,v+.05,w,.046,.074,alloy,'metal');
    // Coloured papers inside individual lights, below the glazing bars.
    if((f===1&&j!==2)||(!f&&j%2)){
      const step=w/4;
      for(const k of [0,1]){
        const a=u+((j+k)%4-1.5)*step;
        block(a,h+.07,v+.013,step-.1,f?.28+.045*j:.72,.02,
          f?(k?'#d2ab59':'#e2dfc6'):'#408d90');
      }
    }
  }
  for(const side of [-1,1])block(u+side*(w/2+.245),H-.22,.282,.39,H+.58,.48);
  block(u,2*H-.68,.282,w+.1,1.04,.48);
  block(u,H-.22,.282,w+.1,.78,.48);
}

// The CA film at 01:42 and 01:52 shows paired square lights over a
// short railing, then a recessed bay under a thin projecting canopy.
function lowerCrown(W,{block,pane,point,x,z},H){
  const glass=W.buf(W.mats?.academyQuiet?'academyQuiet':'foyer',x,z);
  block(0,.005,.078,56,H+.536,.386);
  block(0,H+.03,.83,10.52,.37,2.15);
  block(0,H+.4,.83,10.64,.057,2.19,shade);
  for(const s of [-1,1]){
    block(3.8*s,0,.79,.34,H+.07,.37);
    pane(1.81*s,.84,.299,3.21,H-1.21);
    for(const [u,hood] of [[8.87,false],[16.28,true],[23.86,false]]){
      if(s<0&&u>12.5)continue; // Eastern bays share the lawn window grid.
      const x=u*s;
      if(hood){
        block(x,H-.17,1.07,7.74,.256,2.54);
        for(const k of [-1,0,1])block(x+k*2.94,.06,.81,.227,H-.2,.261);
      }else{
        block(x,-.05,.686,7.21,.761,1.41);
        for(const k of [-1,0,1])block(x+k*3.39,.71,1.314,.05,.414,.052,alloy,'metal');
        for(const h of [.889,1.093])block(x,h,1.314,6.83,.041,.05,alloy,'metal');
      }
      for(const k of [-1,1]){
        const a=x+k*1.496,w=hood?2.52:2.23;
        const l=a-w/2,r=a+w/2;
        glass.quad(point(l,1.058,.34),point(r,1.058,.34),point(r,2.665,.34),point(l,2.665,.34),
          [0,0,-1],uv,hood?[.27,.29,.31]:[.43,.46,.47],undefined,[1,1,.66,.66]);
        block(a,1.058,.356,.056,1.607,.041,alloy,'metal');
        block(a,1.869,.353,w,.053,.05,alloy,'metal');
        block(a,.984,.367,w+.116,.083,.224,stone);
      }
    }
  }
}

function administration(W,t){
  const {block,pane}=face(W,339,-156.75,-1,0,t.lo);
  const {floors}=t,roof=t.top-t.lo,H=(roof-.95)/floors;
  for(const s of [-1,1]){
    const extent=s===1?27.75:27.25,w=(extent-9.25)/4;
    if(W.compact)block(s*(extent+9.25)/2,-.85,.022,extent-9.25,t.top-t.lo+.84,.078,white);
    for(let j=0;j<4;j++){
      const u=s*(9.25+w*(j+.5));
      for(let f=0;f<floors-1;f++)pane(u,.83+f*H,.14,w-1.06,H-1.38);
      // Turquoise spandrel on the short return behind the left tree.
      if(s>0&&j>=2)block(u,H-.62,.166,w-.55,1.31,.18,'#238b8c','metal');
      block(u-w/2+.24,.03,.18,.29,H*(floors-1),.37);
    }
    for(const h of [H,H*floors])block(s*(extent+9.25)/2,h,.46,extent-9.25,.262,1.05);
  }
  const rear=face(W,342,-156.75,-1,0,t.lo);
  if(W.compact){
    // The compact shell has a second facing over its window atlas.
    const u=adminZ+156.75,y=W.ground(adminX,adminZ)+.13+1.8-t.lo;
    for(const [a,b] of [[-9.25,u-.8],[u+.8,9.25]])
      rear.block((a+b)/2,-.85,.025,b-a,t.top-t.lo+.84,.075,white);
    rear.block(u,y+2.35,.025,1.6,t.top-t.lo-y-2.36,.075,white);
  }
  for(let j=-1;j<=1;j++)rear.pane(j*5.9,.82+H,.11,5.12,H-1.24);

  // The two stepped shoulders in the CA approach bracket the arch, offset
  // south of the irregular survey recess. A thin eave spans the gap.
  const front=face(W,339,adminZ,-1,0,t.lo);
  front.block(0,roof-.42,1.08,18.95,.29,4.11);
  rear.block(0,roof-.43,1.53,18.55,.27,3.17);
  for(const s of [-1,1]){
    const z=adminZ+12.5*s;
    W.box('plain',343.81,t.top-.98,z,7.54,2.84,6.14,white);
    W.box('plain',343.15,t.top-1.01,z+s*1.61,7.48,2.9,.38,white);
    front.block(13.61*s,2*H-.02,-1.82,8.8,roof-2*H+.081,5.13);
    front.block(11.05*s,2*H-.19,1.35,4.09,.27,2.61);
    front.block(9.26*s,2*H-.04,.71,.37,roof-2*H,3.1);
    front.block(5.79*s,2*H,.03,.31,roof-2*H-.4,5.95);
    front.block(5.79*s,roof-.62,1.21,.22,.29,4.41,shade);
    rear.pane(3.47+s*3.04,2*H+.66,.11,3.67,1.53);
    W.box('metal',346.15,t.top-1,adminZ+s*1.7,1.24,1.83,.73,s<0?'#41494e':'#777c77');
  }
  for(const z of [-23.94,-17.79,24.71])pane(z,2*H+.83,.14,4.28,H-1.38);
  rear.pane(-3.81,2*H+.66,.11,2.19,1.53);
  pane(10.51,2*H+.66,.14,1.93,1.53);
  W.box('metal',346.15,t.top-.89,adminZ-2.71,1.19,1.31,2.04,'#44494b');
}

function emblem(W,front,h,depth,size,blue=false){
  // Central mark is intentionally schematic. No image assets needed.
  W.sign('',...front.point(0,h,depth),front.yaw,size,size,{glow:.07,draw:(g,w)=>{
    const c=w/2;
    for(const [scale,col] of [[.95,'#b39852'],[.84,'#304981'],[.61,'#dbbc6c'],[.51,'#416288']]){
      g.fillStyle=blue?(scale===.95||scale===.61?'#bdc8ce':'#33638a'):col;g.beginPath();g.arc(c,c,c*scale,0,2*PI);g.fill();
    }
    g.fillStyle=blue?'#e9edeb':'#f9db81';g.font='bold '+w*.319+'px Georgia,serif';g.fillText('CS',c,c);
    g.beginPath();g.moveTo(w*.074,w*.848);g.quadraticCurveTo(c,w*.717,w*.926,w*.848);
    g.lineTo(w*.926,w*.946);g.quadraticCurveTo(c,w*.813,w*.074,w*.946);
    g.fillStyle=blue?'#aabbc7':'#d3ad53';g.fill();
  }});
}

// Shallow curved pediment at Administration, straight pitched lintels
// at both Elementary entrances. A simplified medallion separates the
// Chinese characters above the English lettering.
function pediment(W,F,admin,h,r){
  const {point,nx,nz,block,yaw}=F,n=admin?20:2,rise=admin?1.9:1.06;
  const q=W.buf('plain',F.x,F.z),p=u=>h+(admin?.03:.71)+rise*(admin?1-(u/r)**2:1-Math.abs(u/r));
  for(let i=0;i<n;i++){
    const l=-r+i*2*r/n,b=l+2*r/n,A=p(l),B=p(b);
    for(const v of [-.42,.62]){
      q.quad(point(l,h,v),point(b,h,v),point(b,B,v),point(l,A,v),
        [nx*Math.sign(v),0,nz*Math.sign(v)],uv,W.lin(white));
    }
    block((l+b)/2,(A+B)/2-.045,.1,Math.hypot(b-l,B-A)+.018,.12,1.18,shade,'plain',Math.atan2(B-A,b-l));
  }
  if(!admin)for(const s of [-1,1])block(s*r,h,.1,.066,.75,1.047);
  emblem(W,F,h+(admin?.749:.77),.693,admin?.746:1);
  const opts={serif:true,fg:admin?'#242428':'#33302e',fill:.8,glow:.12};
  const north=nz===1;
  if(north)northSigns=[];
  const label=(text,alt,...position)=>{
    const primary=W.sign(text,...position,opts);
    if(north&&alt&&primary?.isMesh)
      northSigns.push([primary,primary.material,W.sign(alt,...position,{...opts,materialOnly:true})]);
  };
  for(const s of [-1,1])label(admin?(s<0?'行 政':'大 楼'):(s<0?'小':'学'),s<0?'中':null,
    ...point((admin?1.1:.96)*s,h+.76,.676),yaw,admin?1.31:.81,admin?.574:.67);
  label(admin?'ADMINISTRATION':'ELEMENTARY','SECONDARY',...point(0,h+(admin?.115:-.09),.692),yaw,admin?4.4:5.76,admin?.531:.675);
  if(north)setPlaza2018(film2018);
}

// The round pillars on either side of the entrance extend two storeys.
// Keep one tile per facet, with the joints continuing past the beam.
function adminColumns(W,x,z,base){
  const n=18,b=W.buf(W.mats?.northTile?'northTile':'white',x,z),c=W.lin('#fff9f0');
  for(const s of [-1,1]){
    const u=z+s*2.39;
    W.solid(x,u,.492,.492);
    const at=(i,y)=>[x+.246*Math.cos(2*PI*i/n),base+y,u+.246*Math.sin(2*PI*i/n)];
    for(let i=0;i<n;i++){
      const a=2*PI*(i+.5)/n,v=i/6,w=(i+1)/6;
      for(const [y,Y,l,h] of [[-.08,.28,.46,.89],[.28,7.71,.89,1],[7.71,8.04,1,.62]])
        b.quad(at(i,y),at(i,Y),at(i+1,Y),at(i+1,y),[Math.cos(a),0,Math.sin(a)],
          [[v,y],[v,Y],[w,Y],[w,y]],c,undefined,[l,h,h,l]);
    }
  }
}

// Sloped stair walls frame a bright landing between two shaded openings.
// The bike stops at the foot. Walk up to the theatre between the returns.
function administrationStair(W,F,depth,count){
  const {block,point}=F;
  const foot=-depth+.32+count*.228,top=-depth+.226;
  const low=.936,high=low+(foot-top)*.163/.228;
  const B=W.buf('plain',F.x-depth*F.nx,F.z),slope=Math.atan2(high-low,foot-top);
  const wall=W.lin('#ecece7'),cap=W.lin('#fbfaf0');
  // The sloped walls cover the ends. Split the pale front edge out
  // of the tread itself so it stays visible when looking down.
  const strip=(h,v,H,V,n,c)=>B.quad(point(-1.16,h,v),point(1.16,h,v),
    point(1.16,H,V),point(-1.16,H,V),n,uv,c);
  for(let j=0;j<count;j++){
    const v=foot-j*.228,h=.17+j*.163;
    const tone=W.lin(j<3?'#b5a991':j<6?'#c4b79e':'#d0c4aa');
    strip(j?h-.163:-.09,v,h-.024,v,[-1,0,0],tone);
    strip(h-.024,v,h,v,[-1,0,0],cap);
    strip(h,v,h,v-.035,[0,1,0],cap);
    strip(h,v-.035,h,v-.228,[0,1,0],tone);
  }
  // Spend the buried landing faces on an open liner for views where
  // the walkable theatre is unloaded. Stay behind its finished surfaces.
  strip(1.8,-depth+.32,1.8,-depth,[0,1,0],W.lin(stone));
  const [,z,half,,length,height]=theatreBounds;
  const section=d=>{
    const l=z-F.z-.04,r=l+length+.08,h=1.8+height+.04;
    return [point(l,1.76,d),point(r,1.76,d),point(r,h,d),point(l,h,d)];
  };
  const near=section(-depth),far=section(-depth-2*half-.04);
  const timber=W.lin('#967051'),tile=W.lin('#858982');
  const normals=[[0,1,0],[0,0,-1],[0,-1,0],[0,0,1]];
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    B.quad(near[i],near[j],far[j],far[i],normals[i],uv,i?timber:tile,undefined,[.65,.65,.4,.4]);
  }
  B.quad(...far,[-1,0,0],uv,timber,undefined,[.36,.36,.58,.58]);
  for(const s of [-1,1]){
    const l=s*1.153,r=s*1.341;
    for(const u of [l,r]){
      const normal=[0,0,u===l?-s:s];
      B.quad(point(u,-.08,foot),point(u,-.08,top),point(u,high-.065,top),point(u,low-.065,foot),
        normal,uv,wall,undefined,[.66,.61,.88,1]);
      B.quad(point(u,low-.065,foot),point(u,high-.065,top),point(u,high,top),point(u,low,foot),
        normal,uv,cap);
    }
    B.quad(point(l,-.08,foot),point(r,-.08,foot),point(r,low,foot),point(l,low,foot),[-1,0,0],uv,wall);
    B.quad(point(l,low,foot),point(r,low,foot),point(r,high,top),point(l,high,top),
      [-Math.sin(slope),Math.cos(slope),0],uv,cap);
    // Dark side openings under white returns, behind the narrower walls.
    block(s*1.642,2.36,-depth+1.47,.608,.83,2.65,white);
    block(s*1.642,.017,-depth+.313,.605,2.345,.085,'#393734');
    block(s*1.642,-.025,-depth+1.47,.608,.084,2.65,shade);
    const [sx,,sz]=point(s*1.607,0,(foot+top)/2);
    W.solid(sx,sz,.927,foot-top,F.yaw);
    const [jx,,jz]=point(s*2.3,0,-depth+3.27);
    W.solid(jx,jz,.37,.6,F.yaw);
    // Rounded greenery appears in both outer openings, between the piers.
    const [x,y,z]=point(planterOffset*s,0,-planterInset);
    W.cyl('plain',x,y-.031,z,.333,.38,'#635849',12,.458);
    W.cyl('plain',x,y+.266,z,.477,.086,'#887664',12);
    // Use just the rounded foliage clusters here, without hanging vines.
    const shrub={buf:W.buf},rnd=W.rng(5777+s);
    creeper(shrub,x,y+.315,z,.581,.808,.537,rnd);
    creeper(shrub,x-.091,y+.589,z+.038,.465,.64,.448,rnd);
    W.solid(x,z,.949,.949);
  }
}

function lowerLanding({block},depth,clear){
  const head=landing+doorHeight,iron='#4e5353';
  // From the back of the second tread to the classroom floor. The 10 cm
  // reveals take the 1.50 m rough opening down to 1.30 m clear.
  block(0,-.06,-depth+.0575,3.72,landing+.06,.515,stone);
  for(const s of [-1,1]){
    const side=(half,y,v,h,d,c,m)=>block(s*(half+opening)/2,y,-depth+v,half-opening,h,d,c,m);
    side(3.44,-.12,.104,clear+.12,.16,'#2a3436','metal');
    side(1.915,0,.21,3.31,.035,'#867d73','white');
    block(s*.70,landing,-depth+.0525,.10,doorHeight,.505,alloy,'metal');
    block(s*.75,landing,-depth+.30,.056,doorHeight,.068,iron,'metal');
    block(s*1.78,landing,-depth+.27,.044,2.89,.065,iron,'metal');
  }
  block(0,head,-depth+.0525,1.5,clear-head,.505,white);
  block(0,head,-depth+.31,3.74,.059,.063,iron,'metal');
}

// A poster fills each of the two small openings in the lower-school
// photograph. The subjects are indistinct. Use original kite and valley
// studies, without people, text or any trace of the source image.
function schoolPrint(W,F,side,depth){
  const u=side*5.96,v=-depth+.58;
  F.block(u,-.31,v-.29,3.87,4.34,.517,'#e3dfd0');
  F.block(u,1.005,v,3.27,1.961,.123,'#97866e');
  W.sign('',...F.point(u,1.988,v+.072),F.yaw,3.186,1.878,{
    bg:'#e1c486',glow:.09,draw(g,w,h){
      g.scale(w/300,h/180);
      const polygon=(c,...pts)=>{
        g.beginPath();for(const pt of pts)g.lineTo(...pt);
        g.closePath();g.fillStyle=c;g.fill();
      };
      g.fillStyle=side<0?'#73acb5':'#e4a676';g.fillRect(0,0,300,180);
      g.fillStyle='#ffebab';g.beginPath();g.arc(side<0?239:75,49,29,0,2*PI);g.fill();
      for(let i=0;i<3;i++){
        const points=[];
        for(let j=0;j<=24;j++)points.push([12.5*j,97+25*i+19*Math.sin(j*.43+side+i*2)]);
        polygon(['#c87955','#5c9390','#236364'][i],...points,[300,180],[0,180]);
      }
      const x=side<0?91:203;
      g.lineWidth=2;g.strokeStyle='#ffefcd';g.beginPath();g.moveTo(x,82);
      g.bezierCurveTo(x+85,138,x-56,159,x+67,189);g.stroke();
      polygon('#bf3843',[x,12],[x+35,39],[x,87],[x-35,39]);
      polygon('#ffe990',[x,12],[x,87],[x-35,39]);
      polygon('#e69245',[x,12],[x+35,39],[x,39]);
    }
  });
}

// The photograph shows round fittings suspended between the pair of
// columns. Their positions also supply the game's existing light pool.
function soffit(W,F,depth,clear,admin){
  const {block,point}=F;
  for(const u of [-3.63,3.63]){
    block(u,clear-.218,-depth/2,.233,.226,depth-.55,'#dad4c5');
  }
  const rows=admin?[1.4,5.6,9.55]:depth>8?[1.7,6.6,11.5]:[1.7,5.12];
  for(const t of rows){
    block(0,clear-.143,-t+.58,7.36,.149,.224,'#d5cebe','white');
    const [x,y,z]=point(0,clear,-t);
    W.cyl('metal',x,y-.051,z,.156,.057,'#514c44',10);
    W.cyl('white',x,y-.062,z,.112,.023,'#ffebbf',10);
  }
}

// A single course of turned-down square tiles edges the north porch.
// The step and side displays appear close up at 00:12–00:13.
function northPorch(W,F,clear){
  const {mats,cv,tx}=W,{block,point}=F;
  if(mats?.white&&cv&&tx&&!mats.northTile){
    const [sheet,g]=cv(96,96),rnd=W.rng(20181130);
    g.fillStyle='#847460';g.fillRect(0,0,96,96);
    for(let i=0;i<6;i++)for(let j=0;j<6;j++){
      const light=Math.round(210+rnd()*19);
      g.fillStyle='rgb('+[light,light-9,light-25]+')';
      g.fillRect(i*16+.45,j*16+.32,15.1,15.36);
    }
    const m=mats.northTile=mats.white.clone();
    m.map=tx(sheet);m.map.wrapS=m.map.wrapT=RepeatWrapping;m.roughness=.89;
  }
  const floor=W.buf(mats?.northTile?'northTile':'plain',F.x,F.z),tone=W.lin('#f6efe9');
  const p=(u,h,v)=>point(u,h,v);
  for(let i=-12;i<12;i++){
    const u=.66*i,U=u+.66;
    for(let j=0;j<6;j++){
      const v=.56-.66*j,V=v-.66;
      const light=x=>(.94-j*.061)*(Math.abs(x)<3.76||Math.abs(Math.abs(x)-5.94)<.99?1:.66);
      floor.quad(p(u,.094,v),p(U,.094,v),p(U,.094,V),p(u,.094,V),[0,1,0],uv,
        tone,undefined,[light(u),light(U),light(U),light(u)]);
    }
    for(const s of [-1,1]){
      const v=s>0?.56:-3.4;
      floor.quad(p(u,-.033,v),p(U,-.033,v),p(U,.094,v),p(u,.094,v),[0,0,s],
        [[0,0],[1,0],[1,1/6],[0,1/6]],tone,undefined,[.36,.36,.75,.75]);
    }
  }
  for(const side of [-1,1]){
    block(side*7.91,-.025,-1.42,.032,.113,3.96,shade);
    const u=5.95*side,v=-2.75;
    block(u,-.081,v,3.43,4.45,.197,'#dfdbd1');
    W.solid(F.x+u,F.z+v,3.43,.197);
    block(u,1.015,v+.115,2.4,1.47,.066,'#655848','metal');
    W.sign('',...point(u,1.75,v+.155),0,2.296,1.362,{bg:'#fefdef',glow:.055,draw(g,w,h){
      // Original planting studies for the two framed posters.
      g.scale(w/240,h/140);
      g.fillStyle=side<0?'#8ccede':'#a3ccd1';g.fillRect(0,0,240,140);
      g.fillStyle='#eff6d9';g.beginPath();g.arc(188,36,18,0,2*PI);g.fill();
      for(const [x,y,c] of [[33,116,'#61964e'],[186,131,'#91b450'],[100,154,'#486c47']]){
        g.fillStyle=c;g.beginPath();g.ellipse(x,y,161,44,0,0,2*PI);g.fill();
      }
      g.lineWidth=5;g.strokeStyle='#795738';g.beginPath();
      g.moveTo(73,108);g.quadraticCurveTo(61,41,156,31);g.moveTo(78,68);g.lineTo(40,35);g.stroke();
      for(let i=0;i<9;i++){
        g.fillStyle=i%2?'#6a9738':'#9cc54e';
        g.beginPath();g.ellipse(32+16*i,31+10*Math.cos(i*1.8),19,9,i%2?.56:-.64,0,2*PI);g.fill();
      }
    }});
    const [x,y,z]=point(side*1.17,4.363,-.46);
    W.cyl('metal',x,y-.154,z,.137,.156,'#555047',12);
    W.cyl('white',x,y-.167,z,.108,.029,'#ffebc7',12);
  }
  // Return visit, 01:08. The central fitting faces the lawn, behind
  // the two downlights. Beam setback and moulding widths are estimated.
  block(0,clear-.624,-3.05,7.36,.63,.32,'#d8d3c7');
  for(const h of [.35,.428])block(0,clear-h,-2.875,7.36,.033,.048,white);
  beamLamp(W,point(0,clear-.171,-2.87),1);
  const r=W.rng(2018);
  for(let i=0;i<5;i++)creeper(W,F.x-7.94,F.y+3.26+i*.395,F.z+.22,.301,.675,.438,r);
}

function beamLamp(W,[x,y,z],nz){
  // The lower porch shows dark round fittings at 01:50.4–01:51.6
  // in the CA film. Estimate a bevel and pale centre on both porches.
  const B=W.buf('white',x,z),rim=W.lin('#383532'),lens=W.lin('#d2c5a4');
  const p=(i,r=.074,d=.046)=>[x+nz*r*Math.cos(i*PI/4),y+r*Math.sin(i*PI/4),z+nz*d];
  for(let i=0;i<8;i++){
    const j=i+1,t=(i+.5)*PI/4,c=nz*Math.cos(t),s=Math.sin(t);
    B.quad(p(i,.121,-.036),p(j,.121,-.036),p(j,.121,.024),p(i,.121,.024),[c,s,0],uv,rim);
    B.quad(p(i,.121,.024),p(j,.121,.024),p(j),p(i),[.424*c,.424*s,.906*nz],uv,rim,
      undefined,[1.4,1.4,.61,.61]);
    if(i%2===0)B.quad(p(i,0),p(i),p(j),p(j+1),[0,0,nz],uv,lens,undefined,[1,.67,.67,.67]);
  }
}

// Close the gap under the pediment. A lower beam visible through the
// two columns carries three round dark fittings facing the lawn.
function lowerPorch(W,{block,point},clear){
  block(0,clear,.031,6.94,.449,1.113);
  block(0,clear-.593,-1.44,7.338,.61,.315,'#c3bbaa');
  for(const u of [-2.65,0,2.65])beamLamp(W,point(u,clear-.262,-1.264),-1);
  for(const s of [-1,1]){
    block(5.88*s,clear-.865,-.76,2.03,.872,.492,'#c9c1b2');
    block(5.88*s,clear-.862,-.721,2.06,.067,.668,stone);
    block(7.89*s,4.66,-3.565,.18,.606,6.297);
    block(7.89*s,5.266,-3.565,.248,.063,6.374,shade);
  }
}

function portal(W,id,x,z,nx,nz,depth){
  const admin=id===5777,base=W.ground(x,z)+.13;
  const F=face(W,x,z,nx,nz,base),{block,pane,pier,shaft}=F;
  const north=id===5776,lintel=admin?8.54:north?5.68:5.18,clear=admin?4.24:north?4.36:4.49;
  if(north){
    northPorch(W,F,clear);
    block(0,clear,-.11,7.74,lintel-clear-.49,1.32,white);
  }
  // Both elementary porticos open through to the classrooms.
  if(admin){
    // Leave the two round columns visible all the way up. The lintel
    // returns behind them and meets the narrower side bays.
    block(0,clear,-depth/2-.113,15.8,.29,depth-.906);
    for(const s of [-1,1])block(s*5.37,clear,-.148,5.02,.35,1.038);
  }else block(0,clear,-depth/2,15.8,.29,depth+.68,shade);
  block(0,clear+.29,-depth/2,15.92,.12,admin?depth:depth+.76);
  soffit(W,F,depth,clear,admin);
  if(id===767)lowerPorch(W,F,clear);
  for(const side of [-1,1]){
    if(id===767)pier(4.05*side,0,1.582,1.02,lintel+.16);
    else pier(4.44*side,0,1.25,1.02,lintel+.16);
    pier(7.49*side,0,1.39,1.02,lintel+.16);
    if(north)tiledColumn(W,x+1.99*side,z-.49,base+clear);
    else if(!admin)shaft(lowerShaft*side,-lowerInset,-.22,clear+.31,.246);
    if(depth>8)shaft(2.83*side,-depth+.92,-.21,clear+.2,.243);
    // Shaded returns and slender side lights frame the entrance.
    block(3.6*side,-.24,-depth+.45,.53,clear+.24,admin?.90:.98,stone);
    pane(2.59*side,.083,-depth+.28,1.21,3.21);
    if(!admin){
      const low=north?3.61:clear-.798;
      block((north?5.94:5.69)*side,low,.04,north?4.12:4.62,lintel+.12-low,1.08,white);
      // Diagonally divided reliefs above both pairs of poster bays.
      const q=W.buf('white',x,z),u=5.94*side;
      const at=(a,b,v)=>F.point(u+a*.53,lintel-.329+b*.493,v);
      block(u,lintel-.822,.602,1.06,.986,.099,white);
      q.quad(at(-1,-1,.656),at(1,-1,.656),at(1,1,.656),at(-1,1,.656),[0,0,nz],uv,W.lin('#e1e0dc'));
      q.quad(at(-1,-1,.742),at(1,-1,.742),at(0,0,.745),at(-1,1,.744),[0,0,nz],uv,W.lin(white));
      q.quad(at(-1,-1,.656),at(1,-1,.656),at(1,-1,.742),at(-1,-1,.742),[0,-1,0],uv,W.lin(shade));
      q.quad(at(-1,1,.656),at(1,-1,.656),at(1,-1,.742),at(-1,1,.744),[nz*.707,.707,0],uv,W.lin(stone));
      if(id===767)schoolPrint(W,F,side,depth);
    }
  }

  if(north){
    const rear=face(W,x,z-depth,0,1,base);
    upperPortal(rear);
    upperReception(W,rear);
  }
  else {
    const stairs=admin?11:2;
    for(const s of [-1,1]){
      block(s*1.94,-.1,-depth+1.45,.25,clear+.1,2.81,'#77766c');
      block(s*2.3,.05,-depth+3.27,.3,clear,.52,white);
      block(s*2.3,.03,-depth+3.27,.37,.21,.6,shade);
    }
    block(0,admin?3.6:3.19,-depth+2.92,4.86,.62,.36,white);
    if(admin){
      // The stair rises between the two dark recesses. Continue the
      // top tread to the maroon reveal without sealing the doorway.
      for(const s of [-1,1]){
        block(s*2.122,0,-depth+.104,2.634,clear,.16,'#2a3436','metal');
        block(s*1.359,0,-depth+.21,1.112,clear,.035,'#e5e4dd','white');
        block(s*.803,1.795,-depth+.175,.066,2.36,.374,'#793c39');
      }
      block(0,4.125,-depth+.175,1.67,.115,.374,'#793c39');
      administrationStair(W,F,depth,stairs);
    }else{
      lowerLanding(F,depth,clear);
      for(let j=0;j<stairs;j++){
        const v=-depth+.435+(stairs-1-j)*.228;
        block(0,-.09,v,3.72,j===1?landing+.09:.26,.24,stone);
        block(0,j*.163+.145,v+.105,3.72,.024,.063,white,'white');
      }
    }
    const [sx,,sz]=F.point(0,0,-depth+.32+stairs*.228);
    W.solid(sx,sz,admin?2.32:3.72,.16,F.yaw);
  }
  if(admin){
    // 00:05–00:08 in the CA flyover. The two square bays project past
    // the arch. Set the grilles outside the piers so the outer lights
    // and the open lower sash remain visible from across the lawn.
    for(const s of [-1,1]){
      const u=5.94*s;
      block(u,3.578,.067,4.325,5.012,1.66);
      pane(u,4.883,.913,2.021,2.044);
      for(const h of [5.382,5.883])block(u,h,.961,2.047,.047,.066,alloy,'metal');
      block(u,4.049,.934,.857,.726,.174,white);
      block(u,4.007,.934,.878,.047,.188,'#d6d5c9');
      block(u,8.296,.089,4.465,.12,1.834,'#d0ccc1');
      block(u,8.416,.089,4.501,.193,1.891,white);
      // Short transoms flank the taller central pair. The newspaper
      // photograph resolves separate projecting sills under these.
      pane(3.127*s,5.044,-1.471,1.033,2.817);
      block(3.127*s,6.864,-1.266,1.22,.426,.644,white);
      block(3.127*s,3.578,-1.344,1.21,1.379,.576,white);
      pane(1.144*s,5.045,-1.471,2.16,2.763);
      for(const h of [5.556,6.122])
        block(1.144*s,h,-1.404,2.181,.05,.073,alloy,'metal');
    }
    // A projecting light on the left catches the sun below its hinge.
    const u=-6.614;
    W.box('metal',...F.point(u,4.924,1.119),.638,.508,.043,'#738798',F.yaw,-.465);
    for(const s of [-1,1])W.box('metal',...F.point(u+s*.316,4.91,1.138),.039,.529,.044,alloy,F.yaw,-.465);
    block(u,4.915,1.242,.675,.046,.063,white,'metal');
    block(u,5.383,1.012,.674,.046,.063,alloy,'metal');
    block(0,4.11,-1.85,8.56,4.54,.68);
    block(0,3.578,-1.296,4.55,1.398,.496);
    block(0,3.566,-1.216,7.844,.058,.634,'#d7d3c8');
    block(0,4.93,-1.332,.164,2.91,.255);
    block(0,7.912,-.841,8.541,.136,1.884,shade);
    block(0,8.01,-.74,15.9,.43,2.57);
    // The cream shafts run uninterrupted past the first floor beam.
    adminColumns(W,x+.014,z,base);
    block(0,8.045,.65,7.76,.074,.183,'#c1bdb3');
    block(0,8.119,.652,7.767,.083,.223);
  }
  block(0,lintel-.54,.034,16.02,.68,1.12);
  if(!admin)for(const s of [-1,1])block(s*6.31,lintel+.124,.02,3.78,.18,1.27);
  block(0,lintel-.49,.586,9.48,.53,.077);
  pediment(W,F,admin,lintel,admin?5.64:4.91);
}

// Open bays between concentric beams are visible looking down on the
// east arc. The two western runs carry dense planting on the crossbars.
function galleries(W){
  const rnd=W.rng(408),plants=[];
  const top=W.ground(X,Z)+3.63;
  galleryFittings(W,top);
  lawnArcade(W,top,creeper);
  const beam=([x,z],[u,v],h,d,H,c,m='plain')=>{
    const yaw=Math.atan2(z-v,u-x),len=Math.hypot(u-x,v-z);
    W.box(m,(x+u)/2,top+h,(z+v)/2,len+.12,H,d,c,yaw);
  };
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const n=6,points=[];
    galleryTiles(W,sx,sz>0);
    for(let i=0;i<=n;i++)points.push(galleryPair(sx,i,sz>0));
    for(let i=0;i<=n;i++){
      const [inner,outer]=points[i];
      for(const [x,z] of [inner,outer])tiledColumn(W,x,z,top);
      beam(inner,outer,.033,.307,.291,white);
      if(i===n||i===0&&sx===1){
        for(const [x,z] of [inner,outer]){
          const edge=i===n?[X+sx*7.86,z]:[x,adminZ+sz*7.71];
          beam([x,z],edge,.021,.34,.354,white);
        }
      }
      if(i===n)continue;
      const next=points[i+1];
      for(let j=0;j<2;j++){
        beam(points[i][j],next[j],0,.326,.302,white);
        beam(points[i][j],next[j],.301,.388,.065,stone);
      }
      const between=(a,b,t)=>[a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t];
      // Narrow wires under the west canopy, seen through the leaves.
      if(sx<0){
        for(let j=1;j<6;j++)beam(between(inner,next[0],j/6),between(outer,next[1],j/6),
          .259,.042,.073,'#938e82','white');
        beam(between(inner,outer,.5),between(...next,.5),.334,2.67,.138,[.49,.67,.43],'hedge');
      }
      if(sx>0&&sz>0)continue; // Sparse runners on the Lower Elementary return.
      const count=sx<0?4:6;
      for(let k=0;k<count;k++){
        const p=(k+.5)/count,r=sx<0?.168+rnd()*.41:.3+rnd()*.56;
        const [x,z]=between(inner,next[0],p);
        if(sx<0&&sz>0)creeper(W,x,top+.336-.13*r,z,.48,.11+.13*r,.33,rnd);
        else creeper(W,x,top+.37-r,z,.671,r+.215,.649,rnd);
      }
    }
    const x=X+sx*treeX,z=Z+(sz<0?-treeNorth:treeSouth);
    galleryGarden(W,x,z,sx,sz);
    // In the CA fly-through the northeast canopies reach above the
    // Administration roof. Two much narrower palms frame the SW return.
    if(sx<0&&sz>0){
      plants.push({x,z,k:1,s:1.28},{x:x-3.68,z:z-3.92,k:1,s:1.17});
    }else if(sx<0)plants.push({x,z,k:0,s:1.08});
    else{
      // In the flyover at 00:05–00:07 the crowns overlap behind
      // the gallery and mask the side walls. Keep all six trunk sites.
      const north=sz<0,cluster=[
        {x,z,k:0,s:north?2.19:1.92,crown:0,crownPose:{stretch:.86,azimuth:.47}},
        {x:335.35,z:Z+sz*18.39,k:0,s:north?2.03:1.94,crown:1,crownPose:{stretch:.81,azimuth:1.85}},
        {x:323.72,z:Z+sz*(north?25.42:23.53),k:0,s:north?2.02:1.79,crown:1,crownPose:{stretch:.87,azimuth:3.61}}
      ];
      plants.push(...cluster);
      if(!north)for(const tree of cluster)lawnRoots(W,tree);
    }
  }
  for(const s of [-1,1]){
    // The tendrils obscure the join between the gallery and the portico.
    const h=W.ground(X,Z)+3.74;
    for(let i=0;i<(s<0?13:4);i++)creeper(W,329.41+.19*Math.sin(i),h-.39+i*.36,
      -153.28+s*(7.91+.16*Math.cos(i)),.42,.82,.71,rnd);
    for(let j=0;j<4;j++)creeper(W,330.77+j*1.05,h-.3,-153.28+s*8.73,.93,.75,.79,rnd);
  }
  return plants;
}

export function makeAcademyPlaza(W){
  const tops=[5776,767,5777].map(id=>W.tops.find(t=>t.academy===id));
  if(tops.some(t=>!t))return [];
  classroomGlass(W);
  vineSprig(W);
  courtyard(W);
  forecourt(W);
  clippedLawns(W);
  lawnDrains(W);
  classrooms(W,5776,tops[0]);
  classrooms(W,767,tops[1]);
  administration(W,tops[2]);
  portal(W,5776,X,-174.15,0,1,13.85);
  portal(W,767,X,lowerFront,0,-1,7.06);
  portal(W,5777,adminX,adminZ,-1,0,adminDepth);
  return galleries(W);
}
