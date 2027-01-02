// Between the south face of Lower Elementary and the dormitory oval.
// The two open yards and T-shaped paving are visible in the aerials.
// Tree cover hides the turn from Photo 2. See docs/rear-walk.md.
import {dormStone} from './dorm-walk.js';

const up=[0,1,0],shell='#e8e6da',jade='#70b7b1',grey='#797e7b';
import {paving} from './dorm-plan.js';
export function rearWalkLift(x,z){
  if(x<305.28||x>367.6||z< -32||z>21.94)return 0;
  for(const [a,b,c,d,type] of paving)if(x>=a&&x<=c&&z>=b&&z<=d)
    return type==='hall'?.081:.057;
  return 0;
}
export function rearWalkBlocked({x,z,k,s=1}){
  if(k>2||x<303||x>371||z< -60.5||z>24)return false;
  const r=s*(k===2?.8:1.55);
  if(x>338-r&&x<368.6+r&&z< -16.8)return true;
  if(x>331&&x<369&&z>=-16.8&&z<15)return true;
  return paving.some(([a,b,c,d])=>x>a-r&&x<c+r&&z>b-r&&z<d+r);
}

function floors(W){
  const tiles=dormStone(W),pink=W.lin('#be99a6'),blue=W.lin('#b5c1c8'),bone=W.lin('#d6cabb');
  for(const [a,b,c,d,type] of paving){
    const turn=type==='turn',long=type==='pink'||turn;
    const yard=type==='clay'||type==='sand';
    const Q=W.buf(yard?'pave':tiles,(a+c)/2,(b+d)/2);
    const h=type==='hall'?.081:.057;
    const paint=type==='clay'?'#c36f5e':'#e3c18d';
    const point=(x,z)=>[x,W.ground(x,z)+h,z];
    // Sixteen tiles to the sheet and fourteen across the walk, counted
    // from its edge, so the pink rows end on a joint.
    const pitch=1.92*16/14,uv=(x,z)=>[(x-a)/pitch,(z-b)/pitch];
    const panel=(x,z,X,Z,col)=>Q.quad(point(x,z),point(x,Z),point(X,Z),point(X,z),up,
      [uv(x,z),uv(x,Z),uv(X,Z),uv(X,z)],col);
    if(long){
      const end=turn?d:c,band=.96*2/7;
      const draw=(l,r,L,R,col)=>turn?panel(a+l,L,a+r,R,col):panel(L,b+l,R,b+r,col);
      for(let u=turn?b:a;u<end;u+=2.88){
        const v=Math.min(u+2.88-band,end);
        draw(0,band,u,v,pink);draw(band,1.92-band,u,v,blue);draw(1.92-band,1.92,u,v,pink);
        if(v<end)draw(0,1.92,v,Math.min(end,u+2.88),pink);
      }
    }else{
      // Follow the site grade, including the slope near the south doorway.
      const tint=yard?W.lin(paint):bone;
      for(let z=b;z<d;z+=2.4)panel(a,z,c,Math.min(z+2.4,d),tint);
    }
  }
}

// This end of the courtyard is reached under two storeys of classrooms.
// Keep the walk mesh open through the bridge, right up to the yard.
function passage(W,top){
  const {ground,box,cyl}=W,axis=362.45,roof=top.top,soffit=37.05;
  const lintel=(z,y,w,h,d,col=shell)=>box('plain',axis,y,z,w,h,d,col);
  // The bridge starts behind the south gallery of the blue court.
  lintel(-22.3,soffit,3.91,roof-soffit,11);
  box('white',axis,soffit-.016,-22.3,3.85,.03,10.98,'#f4f0e8');
  lintel(-16.8,roof-.21,4.05,.24,.6);
  for(const y of [soffit+.96,soffit+4.18]){
    lintel(-16.731,y-.59,3.86,.71,.16,jade);
    lintel(-16.71,y,2.91,1.92,.093,'#475f63');
    for(let i=-2;i<=2;i++)box('metal',axis+i*.721,y,-16.64,.053,1.94,.07,shell);
    for(const h of [0,1.27,1.91])lintel(-16.639,y+h,2.95,.052,.076);
  }
  // A shallow return, with the small paired openings and downpipe
  // visible beyond the crosswalk at 03:30 in the graduation film.
  box('plain',364.34,33.7,-12.8,.16,.33,7.97,'#b5aea1');
  box('plain',364.32,roof-.23,-12.8,.43,.23,8.05,shell);
  cyl('white',364.26,33.74,-10.09,.079,roof-33.84,'#cccbc1',8);
  for(const y of [35.59,39.21,42.83]){
    cyl('metal',364.26,y,-10.09,.092,.051,grey,8);
    for(const z of [-12.57,-14.71]){
      box('white',364.31,y,z,.2,1.17,1.25,shell);
      // 03:30.03–03:30.15. The lower left light projects from the wall.
      // Leave the pale backing exposed between the four panes.
      const quad=(l,r,b,t,col,slope=0,d=0)=>{
        const p=(u,v)=>[364.2-d+(v-.559)*slope,y+v,z+u],n=Math.hypot(1,slope);
        W.buf('metal',364.2,z).quad(p(l,b),p(r,b),p(r,t),p(l,t),
          [-1/n,slope/n,0],[[0,0],[1,0],[1,1],[0,1]],W.lin(col));
      };
      const open=y===35.59&&z===-12.57;
      for(const a of [-.545,.023]){
        quad(a,a+.522,.612,1.09,'#70838c');
        quad(a,a+.522,.09,.559,open&&a<0?'#243037':'#546b72');
      }
      if(open){
        quad(-.545,-.023,.09,.559,shell,.32,.006);
        quad(-.51,-.058,.126,.53,'#6e8089',.32,.01);
      }
      box('plain',364.14,y,z,.38,.072,1.29,'#cbcbc0');
    }
  }
  lintel(-16.42,soffit-.07,3.95,.18,1.1);
  for(const s of [-1,1]){
    const x=axis+s*1.917;
    // Tiled skirting, glazed top lights and narrow jambs on the inset doors.
    box('plain',x,33.7,-22.3,.094,.21,11,grey);
    box('plain',x,34.82,-22.3,.096,.087,11,jade);
    for(const z of [-20.2,-25.6]){
      box('plain',x-s*.045,ground(x,z)+.06,z,.087,2.54,1.78,shell);
      box('plain',x-s*.105,ground(x,z)+.078,z,.048,2.39,1.62,'#215b52');
      for(const dz of [-.39,.39]){
        box('metal',x-s*.14,35.25,z+dz,.033,.82,.68,'#567878');
        box('metal',x-s*.18,34.56,z+dz*.26,.068,.29,.04,'#c3c4bb');
      }
      box('plain',x-s*.141,33.85,z,.035,2.28,.024,grey);
    }
  }
  for(const z of [-27.6,-24.06,-20.52,-16.98]){
    lintel(z,soffit-.24,3.87,.25,.34);
    if(z< -17){
      cyl('metal',axis,soffit-.081,z+1.77,.168,.084,grey,8);
      cyl('white',axis,soffit-.102,z+1.77,.143,.026,'#fff6de',8);
    }
  }
}

// The April 2025 open-day photo shows a pair of low easels, clipped
// sheets and a violet stacking chair on grass. Compose the drawings in
// the same opaque batch as the boards, without a new image or material.
function outdoorArt(W){
  const y=W.ground(343,-4.7),wood='#c28650',paper='#fffdf6';
  for(const [x,z,r] of [[342.43,-4.87,-.35],[343.97,-4.47,-.57]]){
    const a=Math.cos(r),b=Math.sin(r);
    const P=(u,h,d)=>[x+u*a+d*b,y+h,z-u*b+d*a];
    const bar=(u,h,d,w,H,D,c,p=0)=>W.box('white',...P(u,h,d),w,H,D,c,r,p);
    for(const s of [-1,1]){
      bar(s*.566,-.03,-.21,.056,1.43,.06,wood,.27);
      bar(s*.566,-.03,.006,.06,1.46,.057,wood);
    }
    bar(0,.183,.046,1.14,1.182,.043,'#e5e6dd');
    bar(0,.165,.09,1.16,.042,.1,wood);
    W.solid(x,z-.1,1.19,.59,r);
    const q=W.buf('white',x,z);
    function mark(u,h,w,H,angle,c,d=.092){
      const pt=(l,k)=>P(u+w*l*Math.cos(angle)-H*k*Math.sin(angle),h+w*l*Math.sin(angle)+H*k*Math.cos(angle),d);
      q.quad(pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1),[b,0,a],[[0,0],[1,0],[1,1],[0,1]],W.lin(c));
    }
    // Two landscape sheets, a shadow where they overlap and the open
    // eye of the spring clip visible in the April kindergarten photo.
    mark(0,.744,.31,.212,-.012,paper,.074);
    mark(0,.951,.31,.008,-.012,'#c6c7bd',.078);
    mark(0,1.158,.31,.211,-.012,paper,.081);
    mark(0,1.344,.084,.011,0,'#586360',.105);
    for(const s of [-1,1]){
      mark(s*.034,1.367,.044,.009,-s*.46,'#879391',.102);
      if(x<343)for(let j=0;j<4;j++)mark(s*.563,.308+.323*j,.006,.006,0,grey,.072);
    }
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      mark(.024*Math.sin(a),1.404+.024*Math.cos(a),.017,.006,-a,'#778381',.1);
    }
    const flower=(u,h,c)=>{
      mark(u-.037,h-.157,.012,.145,-.22,'#4d934e');
      mark(u+.012,h-.161,.078,.026,.63,'#79b948');
      for(let j=0;j<6;j++)mark(u+.068*Math.cos(j),h+.068*Math.sin(j),.06,.038,j,c,.093+j*.001);
      mark(u,h,.044,.042,.23,'#ffc42d',.1);
    };
    if(x<343){flower(-.098,1.126,'#258ed9');flower(.135,.965,'#e7597b')}
    else{
      for(let j=0;j<5;j++)mark(-.143,1.193,.115,.011,.627*j,'#f1a324',.093+j*.001);
      mark(-.143,1.193,.074,.068,.34,'#ffda13',.1);
      // Small red figure beside the sun. Preserve the loose loops.
      for(const s of [-1,1]){
        mark(.18+s*.046,1.13,.036,.016,s*.17,'#efac41');
        mark(.18+s*.015,1.049,.01,.044,-s*.04,'#edb645');
      }
      for(const h of [1.196,1.123]){
        mark(.18,h,.037,.04,.16,'#c32240',.096);
        mark(.18,h,.018,.022,.16,paper,.099);
      }
    }
  }
  const x=342.51,z=-3.99,violet='#8444a9';
  const chair=(u,h,d,w,H,D,t=0)=>W.box('white',x+u,y+h,z+d,w,H,D,violet,0,t);
  chair(0,.31,0,.425,.055,.36);
  // Broad curved back, with the gap between seat and shell visible
  // against the grass in the photo. Keep the curved lip above the legs.
  const back=W.buf('white',x,z),blank=[[0,0],[1,0],[1,1],[0,1]];
  const edge=(u,h,d)=>[x+.21*u,y+.463+.227*h+.022*(1-u*u),z+.163+.038*h-.025*u*u+d];
  const panel=(u,v,d,D,n)=>back.quad(edge(u,0,d),edge(v,0,D),
    edge(v,1,D),edge(u,1,d),n,blank,W.lin(violet));
  for(let i=0;i<3;i++){
    const a=(i-1.5)/1.5,b=(i-.5)/1.5;
    panel(a,b,.024,.024,[.12*(a+b),-.16,.98]);
    panel(b,a,0,0,[-.12*(a+b),.16,-.98]);
    for(const h of [0,1])back.quad(edge(a,h,0),edge(a,h,.024),
      edge(b,h,.024),edge(b,h,0),[0,2*h-1,0],blank,W.lin('#a064bf'));
  }
  for(const s of [-1,1])panel(s,s,.024,0,[s,0,0]);
  for(const i of [-1,1]){
    chair(i*.177,.346,.168,.048,.17,.043);
    for(const s of [-1,1])chair(i*.168,-.015,.166*s,.046,.34,.048,-s*.25);
  }
  W.solid(x,z,.436,.48);
  // Open colour pots in the grass. Share the easel batch and leave off
  // the unseen bases. Two crossed planes give each brush a slender shaft.
  const Q=W.buf('white',343.45,-3.94),uv=blank;
  for(const [i,c] of ['#d84837','#e5ae32','#68ad83'].entries()){
    const X=343.32+i*.14,Z=-3.94+(i===1?.065:0);
    const P=(j,r,h)=>[X+r*Math.cos(j*Math.PI/4),y+h,Z+r*Math.sin(j*Math.PI/4)];
    for(let j=0;j<8;j++){
      const a=(j+.5)*Math.PI/4;
      Q.quad(P(j,.047,0),P(j,.061,.097),P(j+1,.061,.097),P(j+1,.047,0),
        [Math.cos(a),0,Math.sin(a)],uv,W.lin(c));
      Q.quad(P(j,.061,.097),P(j,.05,.097),P(j+1,.05,.097),P(j+1,.061,.097),up,
        uv,W.lin('#dbd2ae'));
    }
    for(let j=1;j<=5;j+=2)Q.quad(P(0,.05,.097),P(j+2,.05,.097),P(j+1,.05,.097),P(j,.05,.097),
      up,uv,W.lin(['#9f1728','#ffcc12','#227e5b'][i]));
    if(i===1)continue;
    const tip=(u,v,h)=>[X+(i-1)*(h-.097)*.28+u,y+h,Z+v];
    for(const [u,v] of [[.009,0],[0,.009]])Q.quad(tip(-u,-v,.092),tip(u,v,.092),
      tip(u,v,.328),tip(-u,-v,.328),[-v/.009,0,u/.009],uv,W.lin('#b87839'));
  }
}

// Fit the white crosswalk on the T behind the trees. In the films the
// flat beams overhang round supports, with clipped shrubs on both sides.
function shade(W){
  const {box,cyl,solid,ground}=W,X=340.4,Y=ground(X,-1.6);
  for(const side of [-1,1]){
    const z=-1.6+side*1.36;
    box('plain',X,Y+2.94,z,19.84,.277,.294,shell);
    for(let i=-2;i<=2;i++){
      const x=X+4.71*i;
      // Both ends sit inside the foot and beam. Keep the UV seam.
      const shaft=W.buf('plain',x,z),c=W.lin('#dfd2c1');
      for(let j=0;j<=9;j++){
        const a=j*2*Math.PI/9,u=Math.sin(a),v=Math.cos(a),k=shaft.nv;
        for(const t of [0,1])shaft.v(x+.147*u,Y+(t?2.97:.136),z+.147*v,u,0,v,j/9,t,...c);
        if(j)shaft.tri(k-2,k,k-1,k,k+1,k-1);
      }
      cyl('plain',x,Y+.017,z,.164,.14,'#bcb4a9',8);
      solid(x,z,.291,.291);
      if(side<0)box('plain',x,Y+2.95,-1.6,.24,.246,3.69,shell);
    }
  }
  // CA film 01:45.26–01:46, main lawn. Carry the uneven trailing
  // greenery over one edge here, using the avenue's two leaf sprays.
  const leaves=W.buf('vergeSprays',X,-2.96);
  for(let i=0;i<31;i++){
    const x=X+(i-15)*.626,u=i%2?.004:.504;
    const drop=.34+.107*Math.cos(2.4*i)+(i%7===3?.36:0);
    const p=(s,t)=>[x+s*(.5-.19*t)+t*.17*Math.sin(i),Y+3.21-drop*t,-2.816+t*(.061+.036*s*Math.cos(i))];
    for(const d of [-1,1])leaves.quad(p(-1,0),p(1,0),p(1,1),p(-1,1),
      [0,.15*d,.989*d],[[u,.507],[u+.49,.507],[u+.49,.994],[u,.994]],[.14,.28,.061]);
  }
  // Shallow paired battens cast alternating shadows on the crosswalk.
  for(let j=-16;j<=16;j++)box('plain',X+j*.59,Y+3.188,-1.6,.119,.181,3.76,shell);
}

function yard(W){
  const plants=[];
  // Two dark centres persist across the archives. Treat them as planted
  // seating islands. Their exact use cannot be read from overhead.
  for(const [x,z,r] of [[356.64,9.27,.78],[359.91,7.38,1.07]]){
    const y=W.ground(x,z)+.057;
    W.cyl('plain',x,y-.06,z,r,.406,'#b5997c',12);
    W.cyl('plain',x,y+.346,z,r+.083,.077,'#906345',12);
    W.cyl('plain',x,y+.423,z,r-.235,.01,'#654531',12);
    W.solid(x,z,r*1.68,r*1.68);
    plants.push({x,z,k:0,s:r*.788,crown:r<1?1:0,lift:.472});
  }
  // Preserve the break in the canopy seen in the older overheads.
  for(const [x,z,s] of [[336.7,-8.3,1.18],[345.5,-7.5,1],[334.92,5.29,.94],
    [349.2,9.72,.85],[367.7,-2.8,1.2],[368,5.24,1.24],[364,14.72,.86]]){
    plants.push({x,z,s,k:0,crown:x>360?0:1});
  }
  for(const [x,z,n] of [[330.52,-3.67,10],[331.4,.46,12],[340.6,-5.99,8],[343.25,.49,7],[363.8,14.34,5]]){
    for(let j=0;j<n;j++)plants.push({x:x+j*.848,z,k:2,s:.83+.105*Math.cos(j+.4*x)});
  }
  return plants;
}

export function makeRearWalk(W,top){
  if(!top)return [];
  floors(W);
  passage(W,top);
  shade(W);
  outdoorArt(W);
  return yard(W);
}
