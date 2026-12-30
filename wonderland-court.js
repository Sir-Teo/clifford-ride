// South entrance on 鸿福路. The in-game grade is continuous through
// this recess. Source views and the limit of the survey are in estate-north-gaps.
import {parkingMouth} from './wonderland-parking.js';
const edge=x=>-622-(x-268.3)*2.9/295.5;
const recess=[[473.5,edge(473.5)],[473.5,-638],[470.3,-638],[470.3,-652],[465,-652],
  [465,-660],[470.3,-660],[470.3,-662],[485.6,-662],[485.6,-638],[481.8,-638],[481.8,edge(481.8)]];
const west=[268.3,-622],east=[563.8,-624.9];
const front=([x,z,X,Z])=>x===west[0]&&z===west[1]&&X===east[0]&&Z===east[1];

// The two offers on the return in November 2019, drawn at sign resolution.
function takeaway(g,w,h,cones=false){
  g.scale(w/200,h/240);
  const oval=(x,y,rx,ry,c)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();
  };
  g.font='900 40px sans-serif';
  if(cones){
    g.fillStyle='#fff1d3';g.fillText('5元2个',100,48);
    for(const x of [62,138]){
      g.fillStyle='#df9033';g.beginPath();g.moveTo(x-32,154);g.lineTo(x+32,154);
      g.lineTo(x,248);g.fill();
      for(let i=0;i<6;i++)oval(x,150-i*12,37-i*6,13,i%2?'#fff9ec':'#f0dfcc');
    }
    return;
  }
  g.fillStyle='#482318';g.font='900 29px sans-serif';g.fillText('4件套',54,47);
  g.fillStyle='#c53c20';g.font='900 45px sans-serif';g.fillText('25元',144,43);
  for(const x of [39,140,88]){
    const y=x===88?170:130;
    oval(x,y,49,14,'#d7812a');oval(x,y-14,48,12,'#632c1a');
    oval(x,y-23,52,7,'#8baf28');oval(x,y-29,43,6,'#c4381e');
    oval(x,y-43,48,16,'#efac47');
    for(let i=0;i<6;i++)oval(x-31+12*i,y-47-5*(i%2),2,1,'#fff3cf');
  }
  ['#c82b52','#dd6428','#ef922e','#5285b0'].forEach((c,i)=>{
    g.fillStyle=c;g.fillRect(i*50,193,50,47);
    g.fillStyle='#fff7e5';g.fillRect(i*50+7,224,35,2);
  });
}

export function wonderCourtRing(p){
  return front([...p[4],...p[5]])?[...p.slice(0,5),...recess,...p.slice(5)]:p;
}

export function openWonderCourt(walls){
  const i=walls.findIndex(front);
  if(i<0)return;
  const line=[west,...recess,east];
  walls.splice(i,1,...line.slice(1).map((b,j)=>[...line[j],...b]));
}

// A low, striped divider follows the inside of the parking bend.
// Triangular rails use the wall batch. The ends disappear into the posts.
function divider({ground,solid,buf,lin}){
  const points=Array.from({length:6},(_,i)=>[476.06,-630-i*3.94]);
  points.push([475.82,-651.65],[474.6,-653.1],[472.52,-653.66],[470.1,-653.66]);
  const uv=[[0,0],[1,0],[1,1],[0,1]],colors=['#302e30','#e9b533'];
  for(const [i,[x,z]] of points.entries()){
    const y=ground(x,z)+.098;
    const batch=buf('plain',x,z);
    // A tapered shell leaves out the two buried faces at each stripe.
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
    const corner=(j,k)=>{
      const [a,b]=corners[k%4],r=.21-.016*j;
      return [x+a*r,y+j*.126,z+b*r];
    };
    for(let j=0;j<4;j++)for(let k=0;k<4;k++){
      const [a,b]=corners[k],[c,d]=corners[(k+1)%4];
      batch.quad(corner(j,k),corner(j+1,k),corner(j+1,k+1),corner(j,k+1),
        [(a+c)/2,0,(b+d)/2],uv,lin(colors[j%2]));
    }
    batch.quad(corner(4,3),corner(4,2),corner(4,1),corner(4,0),[0,1,0],uv,lin(colors[1]));
    solid(x,z,.42,.42);
    if(!i)continue;
    const [a,b]=points[i-1],u=x-a,v=z-b,l=Math.hypot(u,v),h=ground(a,b)+.098;
    solid(a+u/2,b+v/2,.045,l,Math.atan2(u,v));
    const bands=l>3?5:3;
    const normal=r=>[-v/l*Math.cos(r),Math.sin(r),u/l*Math.cos(r)];
    const p=(t,r)=>{
      const [X,Y,Z]=normal(r);
      return [a+t*u+.028*X,h+(y-h)*t+.379+.028*Y-.22*t*(1-t),b+t*v+.028*Z];
    };
    for(let j=0;j<bands;j++)for(let k=0;k<3;k++){
      const A=j/bands,B=(j+1)/bands,r=k*2*Math.PI/3,R=(k+1)*2*Math.PI/3;
      batch.quad(p(A,r),p(B,r),p(B,R),p(A,R),normal((r+R)/2),uv,lin(colors[j%2]));
    }
  }
}

export function wonderCourt({buf,box,lin,ground,sign,cyl,solid,plants},top){
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  const sheet=(a,b,low,high,c,mat='plain',tile=0)=>{
    const [x,z]=a,[X,Z]=b,l=Math.hypot(X-x,Z-z);
    buf(mat,(x+X)/2,(z+Z)/2).quad([x,low,z],[X,low,Z],[X,high,Z],[x,high,z],
      [(z-Z)/l,0,(X-x)/l],mat==='streetWindow'?
      [[tile+.003,0],[tile+.997,0],[tile+.997,1],[tile+.003,1]]:uv,lin(c));
  };
  sheet(west,recess[0],18,top,'#332e2b');
  sheet(recess.at(-1),east,18,top,'#332e2b');
  sheet(recess[0],recess.at(-1),31.49,top,'#332e2b');
  for(let i=1;i<recess.length;i++)sheet(recess[i-1],recess[i],23,top,'#cb976e');

  // A grey carriage strip with pale flanks continues past the soffit.
  const strip=(x,X,z,Z,c)=>{
    const pt=(a,b)=>[a,ground(a,b)+.098,b];
    buf('pave',x,z).quad(pt(x,z),pt(X,z),pt(X,Z),pt(x,Z),[0,1,0],
      [[0,0],[(X-x)/2,0],[(X-x)/2,(z-Z)/2],[0,(z-Z)/2]],lin(c));
  };
  for(let z=-624;z>-662;z-=2){
    if(z<=-652&&z>-660){
      strip(465,470.3,z,z-2,'#383434');
      strip(470.3,475,z,z-2,'#646568');
    }else strip(z>-638?473.5:470.3,475,z,z-2,'#dacaba');
    strip(475,480.45,z,z-2,'#646568');
    strip(480.45,z>-638?481.8:485.6,z,z-2,'#dacaba');
  }
  const beam=(x,y,z,w,h,d,col)=>box('plain',x,y,z,w,h,d,col,0);
  beam(477.65,31.48,-628,8.34,.28,8.2,'#af4437');
  beam(477.65,31.48,-635,8.34,.28,6.2,'#e1c4a3');
  for(const x of [473.72,481.58])for(const z of [-628,-636.8]){
    beam(x,26,z,.66,5.5,.75,'#b53831');
    solid(x,z,.66,.75);
  }
  const colors=['#f6ae37','#de5948','#62b4c8','#92be60'];
  for(let j=0;j<4;j++)for(let i=0;i<7;i++){
    const x=474.65+i,z=-625-j*1.78;
    cyl('plain',x,31.12,z,.13,.19,colors[(i+3*j)%4],8,.28);
    cyl('plain',x,31.31,z,.28,.17,colors[(i+3*j)%4],8,.14);
  }
  divider({ground,solid,buf,lin});
  // The east shop row continues past the west-facing parking turn.
  for(const side of [-1,1]){
    const x=side>0?485.6:470.3;
    const glass=(x,z,l,b,t,variant)=>sheet([x,z-side*l/2],[x,z+side*l/2],b,t,
      '#8c8684',variant==null?'storeUpper':'streetWindow',variant);
    for(let i=0;i<2;i++)glass(side>0?481.74:473.56,-630.42-3.83*i,3.55,26.82-.25*i,30.46,side>0?i:i+4);
    beam(x-side*.89,34.3,-646,1.82,.26,16,'#eddfca');
    for(let i=0;i<(side>0?6:4);i++){
      const z=-640-i*4;
      if(side<0&&i===3){
        glass(x+.12,-651,1.76,25.72,30.17,3);
        beam(x+.12,30.17,-651,.42,1.18,2,'#6a4739');
        continue;
      }
      glass(x-side*.12,z,3.62,26.5-i*.25,30.17,side>0&&i>=3?5:i);
      beam(x-side*.08,25.45,z,.18,4.84,.083,'#383634');
      beam(x-side*.12,30.17,z,.42,1.18,4,side>0?'#402e2c':'#6a4739');
      glass(x-side*.12,z,3.62,31.44,34.1);
    }
  }
  sheet([470.3,-652],[470.3,-660],29.5,top,'#cb976e');
  parkingMouth({sign,plants,ground,solid,buf,lin},sheet,beam);
  beam(478,31.4,-661.68,15.2,.24,.68,'#dfc6a1');
  for(let i=0;i<4;i++){
    const a=470.62+i*3.77;
    sheet([a,-661.88],[a+3.4,-661.88],25.21,30.12,'#847e75','streetWindow',i+2);
  }
  // Round ventilation ports on the ochre bridge face, west planting beds.
  beam(477.65,31.48,-638.17,8.45,1.14,.37,'#be8b53');
  sheet([481.8,-638.38],[473.5,-638.38],32.56,35.12,'#525967','storeUpper');
  for(let x=473.6;x<481.8;x+=.33)sheet([x+.069,-638.41],[x,-638.41],32.56,35.12,'#544c4b');
  beam(477.65,35.12,-638.28,8.38,.15,.32,'#ac4031');
  for(let i=0;i<7;i++){
    const x=474.27+i*1.12;
    for(const [r,z,c] of [[.32,-638.37,'#e8c690'],[.23,-638.4,'#292529']]){
      const pt=j=>[x+r*Math.cos(j*Math.PI/4),32.07-r*Math.sin(j*Math.PI/4),z];
      for(let j=1;j<7;j+=2)buf('plain',x,z).quad(pt(0),pt(j),pt(j+1),pt(j+2),[0,0,-1],uv,lin(c));
    }
  }
  for(const z of [-642,-648]){
    const x=473.25,y=ground(x,z);
    beam(x,y-.1,z,1.44,.53,1.44,'#685747');
    solid(x,z,1.44,1.44);
    for(let j=0;j<5;j++)plants.push([x+.42*Math.cos(j*1.25),z+.42*Math.sin(j*1.25),y+.39,.64,[1.26,1.37,.77]]);
    plants.push([x,z,y+.4,1.65,[.88,1.14,.63]]);
  }
  // Panel joints and suspended coloured spokes under the east soffit.
  const down=(x,z,a,b,c,d,col)=>buf('plain',x,z).quad(a,b,c,d,[0,-1,0],uv,lin(col));
  for(let x=474.5;x<481.8;x++)down(x,-635,[x,31.445,-638],[x+.025,31.445,-638],
    [x+.025,31.445,-632],[x,31.445,-632],'#807065');
  for(let z=-637;z<=-632;z++)down(477,z,[473.5,31.445,z],[481.8,31.445,z],
    [481.8,31.445,z+.025],[473.5,31.445,z+.025],'#807065');
  for(let z=-639;z>=-653;z--)down(484,z,[483.8,34.265,z],[485.6,34.265,z],
    [485.6,34.265,z+.025],[483.8,34.265,z+.025],'#83736b');
  for(const z of [-643,-651]){
    const x=484.66,y=33.14;
    beam(x,y,z,.035,1.19,.035,'#7f7a6f');
    cyl('metal',x,y-.07,z,.108,.14,'#8f8579',8,.12);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      const tip=(r,d)=>[x+r*Math.cos(a)-d*Math.sin(a),y,z+r*Math.sin(a)+d*Math.cos(a)];
      down(x,z,tip(.05,-.015),tip(.84,-.06),tip(.84,.06),tip(.05,.015),colors[i%4]);
    }
  }

  // The doors and their fascia wrap onto the short face under the bridge.
  sheet([485.46,-638.13],[482.37,-638.13],26.58,30.24,'#8c8684','streetWindow',2);
  beam(483.78,30.17,-638.14,3.65,1.18,.42,'#402e2c');
  beam(482.31,26.49,-638.19,.42,3.74,.42,'#884426');
  for(const x of [483.13,484.4])beam(x,26.59,-638.23,.065,3.58,.16,'#342e2b');
  sheet([485.46,-638.32],[482.55,-638.32],27.89,27.93,'#ecead9','white');
  for(const z of [-646.26,-642])beam(485.41,26.14,z,.49,3.92,.48,'#884426');
  beam(485.46,25.88,-650,.44,8.44,.57,'#c7885d');
  for(const z of [-645.91,-644.89,-643.33,-642.34])beam(485.41,26.25,z,.06,3.35,.056,'#342e2b');
  for(const y of [27.56,27.62])sheet([485.37,-646],[485.37,-642.25],y,y+.032,'#ecead9','white');
  sign('BURGER KING  汉堡王',485.23,30.75,-644,-Math.PI/2,9.6,.97,{fg:'#fff1d6',glow:1.15});
  beam(485.35,29.7,-644,.43,.47,8.03,'#352827');
  sign('FLAME GRILLING SINCE 1954',485.12,29.94,-644,-Math.PI/2,7.98,.45,{fg:'#e54932',glow:.8});
  for(const [n,x,z] of [['15',485.22,-650],['17',485.15,-646.26],['19',485.15,-642]])
    sign(n,x,ground(x,z)+1.74,z,-Math.PI/2,.36,.23,{bg:'#264c97',fg:'#ffffff'});
  sign('',485.35,27.92,-648.1,-Math.PI/2,3.04,3.3,{bg:'#f5e1c8',glow:.25,draw:takeaway,pixelsPerMetre:64});
  sign('',485.35,27.99,-644.11,-Math.PI/2,1.52,3.02,
    {bg:'#4b2219',glow:.25,draw:(g,w,h)=>takeaway(g,w,h,true),pixelsPerMetre:68});
}

// Grade of the apron and the short return up onto the pavement.
export function wonderCourtLift(x,z){
  if(x>=465&&x<470.3&&z>=-660&&z<=-652)return .098;
  if(z< -662||z> -616.7||x<470.3||x>485.6)return 0;
  if(z> -638&&(x<473.5||x>481.8))return 0;
  // Smooth foot contact on the striped metal lip in parkingReader.
  if(z> -621&&z< -619&&x>473.5&&x<481.5)
    return .098+.076*Math.max(0,Math.min(1,(.36-Math.abs(z+620.086))/.23));
  return .098+.14*Math.max(0,Math.min(1,(z+617.68)*1.5));
}
