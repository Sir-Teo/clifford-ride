// Shared school approach off 晋景路. The May 2017 panoramas show three
// distinct strips: separated walking lane, concrete drive, grass pavers.
import {forecourt,stage} from './yuxiu-grade.js';
const pi=Math.PI,steel='#afb6b7',white='#e5e7e5',dark='#292a2c',yellow='#eaa731',blue='#15417c';
export const center=x=>103+(x+1114)*.173;
const bay=(x,d)=>[x,center(x)+d];
export const parking=[bay(-1100,3.9),bay(-1100,9.3),bay(-1039,9.3),bay(-1039,3.9)];
export const drive=[[-1114.5,98],[-1114.5,108],[-1016,126],[-1005,126],[-1005,114.95],[-1010,114.95]];
export const eastWalk=[[-1005,112.05],[-1005,125.99],[-941,125.99],[-941,112.05]];

const scooters=Array.from({length:18},(_,j)=>({
  x:-993.55+1.27*j+(j>=11?2.6:0),z:122.63+.13*Math.sin(j*2),
  s:.36+.155*Math.cos(j*3.7)+(j%4===2?pi:0)
}));

// Bake contact into this same concrete sheet. The two dark centres
// match the tread offsets used by poseParkedCars, even for reversed bikes.
function scooterShade(g,x,z){
  const shade=g.createRadialGradient(0,0,0,0,0,1);
  shade.addColorStop(0,'rgba(22,22,24,.82)');
  shade.addColorStop(.5,'rgba(24,24,26,.43)');
  shade.addColorStop(1,'rgba(26,26,28,0)');
  g.fillStyle=shade;
  function mark(t,w,d,a){
    g.save();g.translate(0,t);g.scale(w,d);
    g.globalAlpha=a;g.fillRect(-1,-1,2,2);g.restore();
  }
  for(const bike of scooters){
    g.save();g.translate(bike.x-x,bike.z-z);g.rotate(-bike.s);
    mark(0,.58,1.3,.77);
    mark(.662,.174,.265,1);
    mark(-.57,.174,.265,1);
    g.restore();
  }
}

function concrete({patch,speck}){
  function paint(x,z,X,Z,shape,bays=false){
    const mesh=patch(x,z,X,Z,shape===drive?10:20,(g,w,d)=>{
      g.beginPath();
      for(const [u,v]of shape)g.lineTo(u-x,v-z);
      g.closePath();g.clip();
      g.save();
      g.fillStyle=bays?'#867e71':'#a59f99';g.fillRect(0,0,w,d);
      if(!bays){
        for(let i=0;i<w;i+=4.4)for(let j=0;j<d;j+=4){
          g.fillStyle=['#8b8986','#93918f','#92918e','#969493'][(i+j*2|0)%4];
          g.fillRect(i,j,4.4,4);
          g.strokeStyle='#545558';g.lineWidth=.083;g.strokeRect(i,j,4.4,4);
        }
        if(shape===drive){
          g.transform(1,.173,0,1,0,5);
          g.fillStyle='#a4a29f';g.fillRect(0,-6,95,3.1);
          for(let i=0;i<10;i++){
            g.fillStyle='rgba(54,50,47,.056)';
            g.fillRect(10,-1.2+i*.085,78,.6);g.fillRect(10,1.45+i*.085,78,.6);
          }
        }
        // Cast lids and paired drain grates along the walking lanes.
        function manhole(a,b,r){
          g.beginPath();g.arc(a,b,r,0,2*pi);
          g.fillStyle='#626263';g.fill();g.strokeStyle='#414140';g.lineWidth=.074;g.stroke();
          for(let i=-1;i<=1;i++){
            g.fillStyle='#505052';g.fillRect(a-r*.63,b-.04+i*.13,r*1.26,.075);
          }
        }
        if(shape===drive){
          for(const x of [3.8,54.14,93.5])manhole(x,1.76,.38);
          for(let i=0;i<10;i++){
            const x=3.75+i*9.2;
            g.fillStyle='#61605e';g.fillRect(x,-2.58,.94,.57);
            g.fillStyle='#343639';for(let j=0;j<5;j++)g.fillRect(x+.07+j*.175,-2.52,.09,.43);
          }
        }else manhole(7.4,5.83,.37);
        g.fillStyle='#edebe6';
        if(shape===drive)for(let i=0;i<10;i++)g.fillRect(.52,-4.9+i*.96,2.79,.52);
        else for(let i=0;i<9;i++)g.fillRect(.15,1+i*1.06,3.22,.5);
      }else{
        g.transform(1,.173,0,1,0,0);
        for(let i=0;i<61;i+=.38)for(let j=0;j<5.45;j+=.36){
          g.fillStyle=Math.cos(i*25+j*13)>.3?'#525444':'#594e43';
          g.fillRect(i,j,.23,.21);
        }
        g.fillStyle='#cda487';for(let i=0;i<61;i+=2.9)g.fillRect(i,0,.15,5.5);
      }
      g.restore();
      speck(g,w,d,Math.floor(w*d*7),.046);
      if(shape===eastWalk)scooterShade(g,x,z);
    },bays?.125:.105,.94,false);
    if(shape===eastWalk&&mesh?.userData)mesh.userData.parkingSurface=(x,z)=>
      x>=-1005&&x<=-941&&z>=112.05&&z<=125.99;
    if(bays&&mesh?.userData)mesh.userData.parkingSurface=(x,z)=>
      x>=-1100&&x<=-1039&&z>=center(x)+3.9&&z<=center(x)+9.3;
  }
  paint(-1114.5,98,-1005,126,drive);
  paint(-1005,112,-941,126,eastWalk);
  paint(-1100,109,-1039,126,parking,true);
}
function five({cyl,sign},x,z,y){
  cyl('metal',x,y,z,.042,2.61,steel,8);
  sign('',x-.09,y+2.36,z,-pi/2,.77,.77,{glow:0,draw(g,w,h){
    for(const [r,c]of [[.49,'#ad2823'],[.394,'#fff']]){
      g.fillStyle=c;g.beginPath();g.arc(w/2,h/2,r*w,0,2*pi);g.fill();
    }
    g.fillStyle='#24272b';g.font='bold '+h*.64+'px sans-serif';g.fillText('5',w/2,h*.537);
  }});
}

function schoolReturn(env,plants){
  const {box,ground,solid,lin}=env;
  // The far end of the concrete lane meets a low white wall. The
  // May photo shows a single line of two-wheelers below a lighter hedge.
  const end=-940.96,z=119,y=ground(end,z);
  box('plain',end,y-.76,z,.27,2.69,14.2,white);
  box('plain',end,y+1.93,z,.32,.1,14.28,'#f7f5ea');
  for(let i=0;i<5;i++)box('plain',end-.04,y-.15,112+i*3.5,.31,2.12,.34,white);
  solid(end,z,.34,14.2);
  five(env,-994.9,121.49,ground(-994.9,121.49)+.1);
  solid(-994.9,121.49,.1,.1);
  for(let j=0;j<10;j++){
    const x=-993.3+4.89*j,z=124.78;
    box('hedge',x,ground(x,z)+.11,z,4.93,.71+Math.sin(j)*.08,1.91,[.98,1.12,.7]);
    plants.push({k:0,x,z,s:.61+.06*Math.sin(j),growth:1.12});
  }
  solid(-971.3,124.78,48.9,1.91);
  const paints=['#383c43','#383c43','#603436','#e9e5da','#44587c','#2a2d34'];
  for(const [j,bike]of scooters.entries())plants.push({...bike,k:5,c:lin(paints[j%6])});
}

function entry({box,cyl,ground,sign,solid,walls}){
  // Open swing arms, paired manual pivots, 5 km/h disc.
  const x=-1103.7;
  for(const s of [-1,1]){
    const z=center(x)+3.66*s,y=ground(x,z)+.105;
    box('metal',x,y-.09,z,.47,.16,.6,dark);
    box('metal',x,y+.07,z,.26,.91,.32,yellow);
    solid(x,z,.42,.59);
    for(let i=0;i<3;i++)box('metal',x,y+.16+.31*i,z,.27,.12,.33,dark);
    for(let i=0;i<12;i++){
      const t=(i+.5)*.32,a=-s*.16;
      box('metal',x,y+.82+t*Math.cos(a)-.16,z+t*Math.sin(a),.085,.321,.105,
        i%3===0?'#782d25':i%3===1?yellow:dark,0,a);
    }
    box('metal',x,y+4.6,z-s*.61,.21,.04,.16,dark);
  }
  const z=center(x)+4.18,y=ground(x,z)+.1;
  five({cyl,sign},x,z,y);
  const a=-1110.82,b=-1018,d=-2.85,span=(b-a)/25;
  walls.push([...bay(a,d),...bay(b,d)]);
  for(let i=0;i<=25;i++){
    const x=a+i*span,z=center(x)+d,y=ground(x,z);
    cyl('metal',x,y,z,.057,.94,white,7);
    for(let j=0;j<3;j++)cyl('metal',x,y+.25+.28*j,z,.059,.114,'#973d31',7);
    if(i===25)break;
    const pt=t=>{const X=x+span*t,Z=center(X)+d;return [X,ground(X,Z)+.88-.19*4*t*(1-t),Z]};
    for(let j=0;j<4;j++){
      const [u,v,w]=pt(j/4),[U,V,W]=pt((j+1)/4);
      box('metal',(u+U)/2,(v+V)/2-.012,(w+W)/2,Math.hypot(U-u,V-v,W-w),.025,.025,
        dark,-Math.atan(.173),0,Math.atan2(V-v,Math.hypot(U-u,W-w)));
    }
  }
  for(const x of [-1096,-1024])for(let i=0;i<16;i++){
    const z=center(x)-2.62+.4*i;
    box('white',x,ground(x,z)+.085,z,.36,.076,.395,i%2?yellow:dark);
    for(const r of [-1,1])box('metal',x+r*.12,ground(x,z)+.16,z,.038,.008,.048,steel);
  }
  for(let i=0;i<4;i++){
    const x=-1101+1.03*i,z=center(x)-5.34,y=ground(x,z),c=i===0||i===3?'#434447':'#24578f';
    box('plain',x,y-.2,z,.73,1.29,.67,c);
    box('plain',x,y+1.09,z,.8,.1,.74,c);
    box('metal',x,y+.98,z+.36,.4,.084,.052,dark);solid(x,z,.73,.67);
  }
}

function badge(sign,x,y,z,a,d){
  sign('',x,y,z,a,d,d,{glow:0,draw(g,w,h){
    g.strokeStyle='#395d4e';g.lineWidth=w*.065;g.beginPath();g.arc(w/2,h/2,w*.445,0,pi*2);g.stroke();
    g.fillStyle='#395d4e';g.beginPath();g.moveTo(.18*w,.38*h);g.lineTo(.5*w,.76*h);g.lineTo(.82*w,.38*h);g.lineTo(.5*w,.53*h);g.fill();
  }});
}

function gate({box,cyl,sign,ground,solid,buf,lin:colour},plants){
  // Tiled west lodge, repeat the transom pattern on its return.
  const x=-1018.2,z=124.13,y=forecourt+.17;
  box('plain',x,y-.9,z+1.91,4.64,4.74,3.82,white);
  box('plain',x,y+3.84,z+1.91,4.74,.095,3.92,'#c9c8bf');
  solid(x,z+1.91,4.64,3.82);
  for(const [X,Z,a]of [[x+.82,z,pi],[x-2.32,z+1.85,-pi/2],[x+2.32,z+1.85,pi/2]]){
    const part=(u,v,d,w,h,c,m='metal')=>box(m,X+u*Math.cos(a)+d*Math.sin(a),y+v,Z-u*Math.sin(a)+d*Math.cos(a),w,h,.065,c,a);
    part(0,.95,.045,2.22,1.87,'#344144','lobbyGlass');
    part(0,2.24,.125,2.26,.56,'#848e8b','plain');
    for(const t of [-1.1,0,1.1])part(t,.94,.17,.066,1.89,steel);
    for(const h of [.93,2.19,2.8])part(0,h,.17,2.29,.065,steel);
    part(0,.83,.135,2.4,.095,'#a4a59e');
  }
  sign(['晋景路','13'],x-1.38,y+3.03,z-.05,pi,.83,.6,{bg:'#1d3a76',fg:'#ffffff',fill:.93,glow:0});
  for(let i=0;i<5;i++)box('metal',x-.8-(i%2)*.55,y+1.89-.49*Math.floor(i/2),z-.036,.49,.405,.052,
    ['#b9a369','#b2a986','#988879','#395876','#b3aa9b'][i]);
  box('metal',x-1.34,y+.94,z-.073,.48,.44,.04,'#528294');
  // Glints and lines behind the opening, visible through the black slider.
  for(const t of [-1,1]){
    box('metal',x+.82+.47*t,y+1.71,z-.087,.028,.33,.028,steel);
    box('metal',x+.82+.54*t,y+1.05,z-.089,.92,.035,.014,'#786c5b');
  }
  const p=x-2.27;
  cyl('metal',p,y-.34,z-.56,.035,1.99,steel,7);
  sign('P',p,y+1.64,z-.66,pi,.63,1.05,{bg:blue,fg:'#ffffff',glow:0});
  // Fold a run of stainless lattice against each stop. Keep a lane
  // clear for the game even though the panorama shows a closed gate.
  for(const [start,delta,n]of [[-1015.84,.23,6],[-1005.32,-.23,13]]){
    const mid=start+delta*n/2;
    solid(mid,124.63,Math.abs(delta*n)+.16,.47);
    for(let i=0;i<=n;i++){
      const x=start+i*delta,Y=ground(x,124.63)+.103;
      box('metal',x,Y+.11,124.63,.055,1.59,.34,steel);
      box('metal',x,Y+1.69,124.63,.089,.052,.42,dark);
      if(i%2===0)box('metal',x,Y-.03,124.63,.11,.18,.21,dark);
      if(i<n)for(const j of [-1,1]){
        box('metal',x+delta/2,Y+.23,124.43+j*.025,.048,1.28,.048,'#dfe3e0',0,0,j*.18);
      }
    }
  }
  // Stepped name wall, school emblem disk and small palms at the back.
  for(let i=0;i<11;i++){
    const x=-1005.15+i*.48;
    box('plain',x,forecourt-.69,124.53,.481,2.82+.19*Math.cos(i*.62),.74,white);
  }
  solid(-1002.75,124.53,5.28,.74);
  sign('番禺毓秀小学',-1003.18,forecourt+1.33,124.12,pi,3.67,.69,{fg:'#7d292c',fill:.83,glow:0});
  sign('Panyu Yuxiu Primary School',-1003.18,forecourt+.91,124.12,pi,3.64,.25,{fg:'#28473c',glow:0});
  badge(sign,-1000.78,forecourt+1.25,124.11,pi,.67);
  for(const x of [-1001,-1003.7])plants.push({x,z:125.53,k:1,s:.51});
  box('hedge',-1019.53,forecourt-.03,123.64,5.93,.87,.72,[.54,.58,.48]);
  for(let x=-1022;x< -1016.5;x+=.76)plants.push({x,z:123.58,k:2,s:.65});
  // The glazed shelter is behind the concertina gate, over the threshold.
  for(const X of [-1015.57,-1005.54]){
    box('metal',X,forecourt-.15,127.3,.124,3.05,.124,steel);
    solid(X,127.3,.124,.124);
  }
  for(const s of [-1,1]){
    box('lobbyGlass',-1010.56,forecourt+2.95,127.3+s*.77,10.52,.093,1.61,'#417488',0,.23*s);
    for(let j=0;j<=7;j++)box('metal',-1015.81+j*1.5,forecourt+3.05,127.3+s*.77,.083,.08,1.61,steel,0,.23*s);
    box('metal',-1010.56,forecourt+2.72,127.3+s*1.55,10.67,.15,.094,steel);
  }
  // Yellow and purple parasol just outside the guard's window.
  const u=-1015.98,v=123.69,h=ground(u,v)+.1,sheet=buf('plain',u,v);
  cyl('metal',u,h,v,.037,2.74,steel,7);
  for(let i=0;i<8;i++){
    const a=i*pi/4;
    const tip=t=>[u+1.07*Math.cos(t),h+2.16,v+1.07*Math.sin(t)];
    const crown=t=>[u+.23*Math.cos(t),h+2.69,v+.23*Math.sin(t)];
    const b=a+pi/4;
    // Winding toward the upper surface.
    const points=[tip(b),tip(a),crown(a),crown(b)];
    const c=i%2?'#604475':'#debd33';
    parasol(points,a+pi/8,c);
  }
  cyl('metal',u,h+2.68,v,.24,.085,yellow,8,.067);
  function parasol(points,a,c){
    sheet.quad(...points,[.53*Math.cos(a),.848,.53*Math.sin(a)],[[0,0],[1,0],[1,1],[0,1]],colour(c));
  }
}

// Distinct white corner and blue/gold relief on the end of the north
// classroom wing. Interpret the open book and science motifs in paint.
function endWall({box,sign}){
  box('plain',-1000.43,stage+1.62,130.04,.44,17.67,8.1,white);
  sign('',-1000.69,stage+10.39,130.04,-pi/2,8.15,17.82,{glow:0,draw(g,w,h){
    g.scale(w/8,h/18);
    const line=(c,d,...points)=>{
      g.strokeStyle=c;g.lineWidth=d;g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.stroke();
    };
    for(let i=1;i<=4;i++)for(const a of [0,.31])line('#c8cdd3',.2,[0,3.5*i+a],[8,3.5*i+a]);
    for(let i=0;i<4;i++)line(['#426ab4','#5894d9','#73abe6','#98bee4'][i],.44,
      [3+i*.4,7],[4+i*.4,9.8],[3.49+i*.4,10.22],[4.41+i*.4,12.48],[4+i*.4,14.17]);
    const ring=(x,y,r,t,angle,c,d)=>{
      g.beginPath();g.ellipse(x,y,r,t,angle,0,2*pi);g.strokeStyle=c;g.lineWidth=d;g.stroke();
    };
    for(const a of [3.1,4.92])line('#3d9851',.7,[a-1,5.06],[a,5.14],[a+.23,5.57],[a-.13,6.59]);
    line('#64686c',.22,[3.66,4.53],[5.75,2.51]);
    line('#a4aaa7',.36,[4.4,3.83],[5.82,2.45]);
    ring(4.2,6.64,2.7,1.23,.27,'#c38c2b',.46);
    for(const x of [3.2,4.3,5])ring(4.17,5.84,1.73,Math.abs(x-4.1),0,'#548157',.18);
    for(const a of [0,1.04,2.08])ring(6.52,10.13,1.01,.43,a,'#b68134',.098);
    for(const s of [-1,1])for(let i=0;i<5;i++){
      const y=15.63+i*.24;
      line(i===4?'#6e4628':'#b88b46',.21,[4,y+.53],[4+s*1.1,y],[4+s*2.07,y],[4+s*2.73,y+.36]);
    }
    for(let i=0;i<16;i++){
      const a=i*pi/8;
      line('#d49c30',.105,[2+.5*Math.cos(a),2.37+.5*Math.sin(a)],[2+.91*Math.cos(a),2.37+.91*Math.sin(a)]);
    }
    ring(2,2.37,.32,.32,0,'#d49c30',.48);
  }});
  // Recessed shadow of the stair landing and a parapet sign facing west.
  for(let i=0;i<4;i++){
    const y=stage+4.24+3.56*i;
    box('plain',-1000.53,y,136,.29,3.56,3.92,'#373c3f');
    for(const t of [1.21,1.31])box('metal',-1000.72,y+t,136,.046,.045,3.85,'#2a2826');
    for(const t of [-1,1])box('plain',-1000.62,y,136+t*1.97,.18,3.56,.17,white);
    box('plain',-1000.69,y,136,.25,1.17,3.92,'#d4d6d7');
  }
  box('plain',-1000.51,stage+17.23,144.4,.45,2.44,13.29,white);
  sign('番禺毓秀小学',-1000.78,stage+18.62,145.4,-pi/2,9.65,1.37,{fg:'#ab692e',fill:.84,glow:0});
  badge(sign,-1000.78,stage+18.41,139.72,-pi/2,1.79);
  sign('Panyu Yuxiu Primary School',-1000.78,stage+17.72,145.4,-pi/2,10.3,.61,{fg:'#396047',glow:0});
}

export function schoolDrive(env,plants){
  concrete(env);entry(env);gate(env,plants);endWall(env);schoolReturn(env,plants);
  const {box,ground,solid,cyl}=env;
  for(const x of [-1107,-1074,-1041,-1017.42]){
    const z=x===-1017.42?123.34:center(x)-5.45,y=ground(x,z),s=x===-1017.42?-1:1;
    cyl('metal',x,y-.24,z,.111,7.36,'#858889',10,.063);
    box('metal',x,y+7.17,z+.66*s,.095,.094,1.43,'#92979b',0,-s*.21);
    box('metal',x,y+7.31,z+1.66*s,.45,.18,.81,'#6a7072');
    box('white',x,y+7.29,z+1.66*s,.36,.021,.71,white);
    solid(x,z,.16,.16);
  }
  for(const i of [4,9,15,19]){
    const x=-1100+2.9*(i+1),z=center(x)+6.73;
    plants.push({x,z,k:0,s:.84});
    box('hedge',x,ground(x,z)-.25,z,2.51,1.22,4.22,[.63,.72,.58],-Math.atan(.173));
    solid(x,z,2.51,4.22);
    for(let k=0;k<5;k++){
      for(const s of [-1,1])plants.push({x:x+s*1.28,z:z-1.86+.96*k,k:2,s:.88});
    }
  }
  for(let x=-1106;x<=-1022;x+=1.7){
    const z=center(x)-6.82;
    plants.push({x,z,k:2,s:1.13});
    if(Math.cos(x)>.34)plants.push({x,z:z-3.93,k:0,s:1.05+.28*Math.sin(x)});
  }
  // Cones line the south shoulder short of the school crossing.
  for(let i=0;i<7;i++){
    const x=-1034+i*1.87,z=center(x)+2.16+.17*Math.sin(i),y=ground(x,z)+.1;
    box('plain',x,y,z,.42,.064,.42,dark);
    cyl('plain',x,y+.06,z,.175,.57,blue,6,.055);
    cyl('plain',x,y+.4,z,.116,.086,white,6,.092);
  }
  // Screen outside the north corner, represented without a guessed message.
  const x=-999,z=122.41,y=ground(x,z);
  for(const s of [-1,1])cyl('metal',x+1.31*s,y-.1,z-.88*s,.065,1.71,steel,8);
  box('metal',x,y+1.38,z,4.25,2.75,.23,steel,.59);
  box('plain',x-.08,y+1.45,z-.12,4.09,2.61,.081,'#311a24',.59);
  for(let i=0;i<5;i++)for(let j=0;j<12-(3*i)%5;j++){
    const u=(j-5.5)*.313;
    box('white',x-.115+Math.cos(.59)*u,y+1.71+.445*i,z-.171-Math.sin(.59)*u,
      .245,.27,.034,(i+j)%4===0?'#702630':'#882332',.59);
  }
  box('hedge',x,y-.08,z,4.72,.74,1.6,[.65,.85,.51],.59);
  for(let i=0;i<9;i++)plants.push({x:x+(i-4)*.42,z:z-.6-(i-4)*.28,k:2,s:.88});
  solid(x,z,3.57,2.45);
}
