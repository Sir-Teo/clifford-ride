import {facadePaint} from './facade-paint.js';

// West side of road 1064. Local s runs northeast, v east into the numbered yard.
const ring=[12440,-6932,12200,-6470,11810,-6674,12050,-7135];
const hut=[12140,-6377,12080,-6262,11912,-6350,11972,-6465];
const length=Math.hypot(105.3,202.2),a=105.3/length,b=-202.2/length,yaw=Math.atan2(-b,a);
const point=(s,v)=>[1196.5+a*s-b*v,-578.1+b*s+a*v];
const local=(x,z)=>[(x-1196.5)*a+(z+578.1)*b,(z+578.1)*a-(x-1196.5)*b];

export function warehouseWestSite(data){
  if(data.warehouseWest||!data.warehouse||data.buildings?.[5355]?.[4]?.join()!==
      '12782,-7495,12528,-6996,12118,-7205,12372,-7704')return data;
  const west=[4,5,1,'',ring,2,{height:18.66}],inspectionHut=[4,1,1,'',hut,2,{height:4.94}],items=[];
  let deckCount=0;
  function covered([x,z]){
    const [s,v]=local(x/10,z/10);
    return v<0&&((s>69&&s<127&&v> -56.5)||(s>39&&s<=69&&v> -9.5)||(s>45.4&&s<68&&v> -32.6));
  }
  for(const t of data.items){
    const [x,z,k]=t;
    if(k===4&&x>=11500&&x<=12600&&z>=-7200&&z<=-6050&&covered(t)){
      deckCount++;continue;
    }
    // Keep both displaced trees, with their original sizes, in the
    // clear gap between the truck yard and the inspection building.
    if(k===0&&x===12127&&z===-6487)items.push([11975,-6276,...t.slice(2)]);
    else if(k===0&&x===12215&&z===-6882)items.push([11895,-6318,...t.slice(2)]);
    else items.push(t);
  }
  return {...data,items,bays:data.bays.filter(t=>!covered(t)),
    buildings:[...data.buildings,west,inspectionHut],warehouseWest:west,inspectionHut,deckCount};
}

export function warehouseWestShell(t,data){
  const r=t?.floors===5?data?.warehouseWest:t?.floors===1?data?.inspectionHut:null;
  return !!r&&t.st===4&&t.p.length===4&&
    t.p.every(([x,z],i)=>x===r[4][6-2*i]/10&&z===r[4][7-2*i]/10);
}

// A road apron and the open court south of the building. Keep the raised
// road surfacing and the car tyre sampler on the same side of the kerb.
const yards=[[40,115,-7.1,-2.285],[40,72,-55,-7.4],[36,40,-55,-10],[72,115,-11,-7.4]];
export function warehouseWestLift(x,z,frame){
  if(!frame?.site||x<1150||x>1260||z< -720||z> -605)return 0;
  const [s,v]=local(x,z);
  if(s>=36&&s<40&&v>=-10&&v<=-10+.725*(s-36))return .112;
  for(const [l,r,d,f] of yards)if(s>=l&&s<=r&&v>=d&&v<=f)return .112;
  return 0;
}

const steel='#b9b9b5',dark='#363e41',white='#eeeae3',yellow='#dfab3d';
function frame(W){
  const p=(s,y,v)=>{const [x,z]=point(s,v);return [x,y,z]};
  const base=(s,v)=>W.ground(...point(s,v))+.112;
  const box=(s,y,v,w,h,d,c,m='plain')=>W.box(m,...p(s,y,v),w,h,d,c,yaw);
  const line=(s,y,v,S,Y,V,r,c,m='metal')=>W.beam(m,W.V(...p(s,y,v)),W.V(...p(S,Y,V)),r,r,c);
  function pad(s,S,v,V,color,h=0,floor=0){
    const q=[[s,v],[s,V],[S,V],[S,v]].map(([u,d])=>p(u,(floor||base(u,d))+h,d));
    W.buf(h?'white':'lane',...point(s,v)).quad(...q,[0,1,0],q.map(([x,,z])=>[x*.3,z*.3]),color);
  }
  return {W,p,base,box,line,pad};
}

// Three variations on a six-light ribbon, and the taller showroom glazing.
// Corrugated silver siding fills the rest of a storey. Paint the profiles
// into one sheet so the far renderer doesn't need hundreds of thin slats.
function siding({cv,mats,rng,night}){
  const material=mats.garageBays=facadePaint(cv,1212,-680,{vertexColors:true,
    roughness:.61,metalness:.087,emissive:0xfff6e6,emissiveIntensity:.035},cv=>{
    const [sheet,g]=cv(512,1024),[lamp,e]=cv(256,512),rand=rng(106405);
    const rect=(x,y,w,h,c,p=g)=>{p.fillStyle=c;p.fillRect(x,y,w,h)};
    e.scale(.5,.5);
    rect(0,0,512,1024,'#d3d3d1');
    rect(0,0,512,1024,'#060809',e);
    for(let n=0;n<4;n++){
      const y=n*256,ground=n===3,L=ground?11:37,T=y+(ground?11:81),h=ground?234:100;
      for(let j=0;j<32;j++){
        rect(0,y+8*j,512,2,'#edece8');
        rect(0,y+8*j+5,512,2,'#949698');
        rect(0,y+8*j+7,512,1,'#616768');
      }
      rect(0,y,2,256,'#707778');
      rect(2,y,2,256,'#e5e2db');
      rect(L-2,T-2,516-2*L,h+5,'#525655');
      rect(L,T,512-2*L,h,'#191f23');
      const gradient=g.createLinearGradient(0,T,0,T+h);
      gradient.addColorStop(0,'#263339');gradient.addColorStop(.58,'#7d91a2');
      gradient.addColorStop(.76,'#596866');gradient.addColorStop(1,'#465054');
      const pitch=(512-2*L)/6;
      for(let i=0;i<6;i++){
        const x=L+i*pitch,open=i===5&&n===0||i===2&&n===1;
        if(!open){
          rect(x+2,T+5,pitch-5,h-8,gradient);
          rect(x+2,T+5,pitch-5,h-8,rand()>.6?'#ede3d427':'#1e34463b');
          rect(x+2,T+5,pitch-5,h-8,n===1||ground?'#ffdbad':'#26323c',e);
          if(n===2||ground){
            for(let j=3;j<pitch-3;j+=6)rect(x+j,T+5,3,h-8,'#ecdcca37');
          }
        }
        rect(x,T,3,h,'#c6c4bc');
        rect(x+3,T+3,2,h-3,'#2a3237');
      }
      if(ground)for(const p of [g,e])rect(L,T+57,512-2*L,5,'#3c4246',p);
      rect(L,T+h,512-2*L,3,'#ebe9db');
      rect(L,T+h+3,512-2*L,4,'#4c505771');
    }
    return [sheet,lamp];
  });
  night.push([material,.53,.035]);
}

function garage(f,site,deckY,compact){
  const {W,box,line,base}=f,top=site.top,first=site.lo;
  let bed=first;
  for(let d=0;d<=52;d++){
    for(const v of [-55,-11])bed=Math.min(bed,base(72+d,v));
    if(d<=44)for(const s of [72,124])bed=Math.min(bed,base(s,d-55));
  }
  // The north-west corner is almost four metres lower than the entrance.
  box(98,bed-.9,-33,52,first-bed+.91,44,'#ada9a1');
  box(98,first,-33,51.99,deckY-first-.12,43.99,dark);
  for(const s of [72,124])for(const v of [-55,-11])box(s,first,v,.24,top-first,.24,steel,'metal');
  box(98,deckY-.12,-33,52,.12,44,'#928c80');
  for(const v of [-54.87,-11.13])box(98,deckY,v,52,top-deckY,.26,steel);
  for(const s of [72.13,123.87])box(s,deckY,-33,.26,top-deckY,43.48,steel);

  for(let i=0;i<4;i++){
    const [x,z]=site.p[i],[X,Z]=site.p[(i+1)%4],w=Math.hypot(X-x,Z-z);
    const u=(X-x)/w,v=(Z-z)/w,street=i===2,n=street||i===0?6:5;
    const q=(d,y)=>[x+u*d-v*.09,y,z+v*d+u*.09];
    const span=(street?w-5.8:w)/n;
    const B=W.buf('garageBays',x,z);
    for(let j=0;j<n;j++){
      const l=span*j,r=l+span;
      for(let k=0;k<5;k++){
        const y=first+k*3.52,Y=k===4?top:y+3.52,id=k?(j+2*k+i)%3:3;
        const V=1-(256*id+1)/1024,U=V-254/1024;
        B.quad(q(l,y),q(r,y),q(r,Y),q(l,Y),[-v,0,u],
          [[.002,U],[.998,U],[.998,V],[.002,V]],[1,1,1]);
        if(!compact&&k)W.beam('metal',W.V(...q(l+span*.07,y+(Y-y)*.293)),
          W.V(...q(r-span*.07,y+(Y-y)*.293)),.13,.075,steel);
      }
    }
  }
  // Narrow glazing between the last window bay and the northern return.
  box(121.18,first,-13.9,5.91,top+.97-first,6.18,'#c1c3c1');
  for(let k=0;k<5;k++){
    const y=first+.22+k*3.52;
    box(121.17,y,-10.76,1.72,3.23,.13,dark,'metal');
    box(121.17,y+.06,-10.68,1.57,3.08,.055,'#586e7c','metal');
    line(120.42,y+.42,-10.639,121.9,y+1.63,-10.639,.13,steel);
    box(121.17,y+2.55,-10.63,1.67,.09,.06,steel,'metal');
  }
  // Small rooftop enclosures on the southern edge in the Wayback tiles.
  for(const [v,d,h] of [[-49.85,8.68,2.85],[-42.12,4.1,2.54],[-36.14,5.6,1.98]]){
    box(76.32,deckY,v,7.34,h,d,'#c6c2b8');
    box(76.32,deckY+h,v,7.63,.19,d+.23,steel);
    box(80.04,deckY,v, .14,h-.4,1.43,dark,'metal');
  }
  return bed-.9;
}

function deck({W,pad},deckY){
  const rank=W.rng(106459),slots=[];
  for(const [i,v] of [-51.6,-40.25,-34.85,-23.52,-18.12].entries()){
    const count=i===4?14:16;
    for(let j=0;j<=count;j++){
      const s=80.84+2.61*j;
      pad(s,s+.081,v-2.48,v+2.48,[.83,.8,.72],.017,deckY);
      if(j===count)break;
      const [x,z]=point(s+1.35,v);
      slots.push({x,z,k:4,s:yaw+((i%2===0)!==(rank()<.15)?Math.PI:0),deckY,rank:rank()});
    }
    const t=v+(i%2===0?-2.46:2.4);
    pad(80.84,80.92+2.61*count,t,t+.084,[.83,.8,.72],.018,deckY);
  }
  return slots.sort((a,b)=>a.rank-b.rank).slice(0,W.D.deckCount).map(({rank,...item})=>item);
}

export function warehouseWest(W,compact){
  const site=W.tops.find(t=>t.floors===5&&warehouseWestShell(t,W.D));
  if(!site)return {cars:[]};
  const f=frame(W),deckY=site.top-1.08;
  siding(W);
  const bottom=garage(f,site,deckY,compact);
  const cement=W.lin('#c6c4c1');
  for(const [l,r,d,h] of yards)for(let s=l;s<r;s+=2)for(let v=d;v<h;v+=2)
    f.pad(s,Math.min(s+2,r),v,Math.min(v+2,h),cement);
  // Triangle between the flared freight apron and the start of the wall.
  const triangle=[[36,-10],[40,-7.1],[40,-10]].map(([s,v])=>f.p(s,f.base(s,v),v));
  const B=W.buf('lane',...point(38,-9)),offset=B.nv;
  for(const [x,y,z] of triangle)B.v(x,y,z,0,1,0,x*.3,z*.3,...cement);
  B.tri(offset,offset+1,offset+2);
  const hut=W.tops.find(t=>t.floors===1&&warehouseWestShell(t,W.D));
  if(hut)inspection(f,hut,compact);
  perimeter(f,compact);
  return {site,cars:deck(f,deckY),bottom};
}

// Paired runs of pipe stop at the elbow just short of the 2022 barrier.
// Both wall faces follow the descent towards the showroom forecourt.
function perimeter({W,p,base,box,line,pad},compact){
  const wall=W.buf('plain',...point(78,-7.25)),y=s=>base(s,-7.25);
  for(let s=40;s<115;s+=2.5){
    const S=s+2.5,l=y(s),r=y(S),h=s<90?2.54:1.04;
    for(const [v,d] of [[-7.1,1],[-7.4,-1]]){
      const edge=(u,a,b)=>p(u,d===1?a:b,v);
      for(const [lo,hi,col] of [[-.49,h,s<90?'#b8b4b6':'#969aa0'],[h,3.46,white]]){
        wall.quad(edge(s,l+lo,l+hi),edge(S,r+lo,r+hi),edge(S,r+hi,r+lo),edge(s,l+hi,l+lo),
          [-d*b,0,d*a],[[0,0],[.83,0],[.83,(hi-lo)*d/3],[0,(hi-lo)*d/3]],W.lin(col));
      }
    }
    line(s,l+3.498,-7.25,S,r+3.498,-7.25,.176,'#b9b9b1','plain');
    wall.quad(p(s,l+3.46,-7.4),p(s,l+3.46,-7.1),p(S,r+3.46,-7.1),p(S,r+3.46,-7.4),
      [0,1,0],[[0,0],[0,.1],[.83,.1],[.83,0]],W.lin(steel));
  }
  for(const s of [40,115])box(s,y(s)-.32,-7.25,.13,3.91,.32,white);
  W.solid(...point(77.5,-7.25),75.15,.3,yaw);
  for(const h of [.098,1.19]){
    const v=h>.1?-6.93:-6.97;
    line(40,y(40)+h,v,75.52,y(75.52)+h,v,h>.1?.139:.066,'#d1cbbc');
    if(h>.1){
      line(75.52,y(75.52)+h,v,75.69,y(75.69)+1.02,v,.148,steel);
      box(75.69,y(75.69)-.043,v,.143,1.09,.143,'#cdc8b8','metal');
      for(let s=40.5;s<=75.5;s+=2.5)box(s,y(s)+1.096,-6.991,.057,.191,.297,'#706355','metal');
    }
  }
  for(let s=40;s<=75;s+=3.5)box(s,y(s)+3.53,-7.25,.047,.58,.05,dark,'metal');
  for(const h of [3.72,3.91,4.1])line(40,y(40)+h,-7.25,75,y(75)+h,-7.25,.021,dark);
  for(const s of [81.1,92.1,103.1]){
    box(s,y(s)+3.53,-7.25,.117,.214,.117,dark,'metal');
    W.ball('white',...p(s,y(s)+3.81,-7.25),.167,'#dfc277');
  }
  for(const s of compact?[72.8]:[49,61,72.8]){
    W.sign('严禁停车',...p(s,y(s)+.87,-7.074),yaw,.61,.18,
      {fg:'#8b352d',glow:.06,pixelsPerMetre:240});
  }
  W.sign('中创汇  U+ 创意园',...p(87.55,y(87.55)+1.57,-7.063),yaw,4.67,2.37,
    {fg:'#1e3041',bg:'#8bbac9',glow:.04,pixelsPerMetre:99});
  for(const s of [78.75,84.75,90.75])pad(s,s+.124,-5.08,-2.76,[.731,.478,.133],.019);
  for(const v of [-5.08,-2.87])pad(78.75,90.86,v,v+.11,[.731,.478,.133],.018);
  for(let i=0;i<6;i++){
    const s=78.04+i*2.1,v=i===0?-5.45:-5.16,Y=base(s+1.02,v);
    for(const d of [0,2.06]){
      const t=s+d;
      box(t,base(t,v)-.05,v,.041,Y+.77-base(t,v),.04,dark,'metal');
      box(t,base(t,v)-.012,v,.117,.055,.44,dark,'metal');
      box(t,Y+.33,v,.044,.144,.043,yellow);
      line(t,Y+.71,v,t+(d?-.18:.18),Y+.91,v,.039,dark);
    }
    for(const h of [.16,.54,.91]){
      const r=h>.8?.18:0;
      box(s+1.03,Y+h-.018,v,2.06-r*2,.038,.039,dark,'metal');
      if(h>.8||!compact)box(s+1.03,Y+h-.024,v,.243,.048,.049,yellow);
    }
    for(const d of [.51,1.03,1.55])box(s+d,Y+.16,v,.021,.74,.023,dark,'metal');
  }
  W.solid(...point(84.33,-5.21),12.6,.39,yaw);
  // Camera on the near side of the pole, two rectangular luminaires.
  const s=78.83,v=-6.53,Y=base(s,v);
  W.cyl('metal',...p(s,Y-.22,v),.121,6.19,steel,10,.083);
  W.solid(...point(s,v),.29,.29,yaw);
  for(let i=0;i<7;i++)W.cyl('metal',...p(s,Y+.77+i*.104,v),.124,.104,i%2?yellow:dark,10);
  line(s,Y+5.9,v,s,Y+6.67,-5.52,.168,steel);
  line(s,Y+6.67,-5.52,s,Y+7.07,-4.18,.168,steel);
  for(const d of [-.38,.38]){
    box(s+d,Y+7.03,-4.32,.68,.123,.51,dark,'metal');
    box(s+d,Y+7.002,-4.32,.58,.029,.443,white,'white');
  }
  box(s-.34,Y+5.67,-6.4,.52,.21,.235,dark,'metal');
  box(s-.165,Y+5.73,-6.49,.43,.145,.148,steel,'metal');
}

// 查验区 is on the low building across the alley. Its bowed roof extends
// towards the five-storey block, leaving the north-south returns open.
function inspection(f,t,compact){
  const {W,p,base,box,line,pad}=f,Y=t.top;
  box(54.5,t.lo-1.53,-21.5,13,Y-t.lo+1.4,19,'#d2cec6');
  box(54.5,Y-.15,-21.5,13.4,.15,19.44,'#c4bca8','metal');
  for(let i=0;i<12;i++)box(48.16+1.14*i,Y,-21.5,.058,.047,19.36,'#d8cfb9','metal');
  for(const v of [-30.88,-12.12]){
    for(let i=0;i<3;i++){
      const s=50.39+4.1*i;
      box(s,Y-3.26,v,3.43,1.85,.34,dark,'metal');
      box(s,Y-3.17,v,3.29,1.67,.37,'#61808d','metal');
      for(const d of [-.85,0,.85])box(s+d,Y-3.2,v,.061,1.79,.41,white,'metal');
      box(s,Y-1.93,v,3.37,.06,.411,white,'metal');
    }
  }
  const lo=base(61,-23);
  box(61.04,lo-.32,-22.9,.12,3.8,11.95,white);
  for(const [v,w] of [[-14.54,4.11],[-29.96,1.57]]){
    box(61.01,lo+.4,v,.154,3.15,w,dark,'metal');
    box(61.09,lo+.46,v,.047,2.98,w-.14,'#867f6e','metal');
    for(let d=0;d<w;d+=1.06)box(61.12,lo+.45,v-w/2+d,.066,3.03,.066,steel,'metal');
    box(61.12,lo+2.56,v,.074,.075,w,steel,'metal');
  }
  W.sign('查  验  区',...p(61.13,lo+1.68,-22.9),yaw+Math.PI/2,5.75,.97,
    {fg:'#252a33',glow:.04,pixelsPerMetre:83});
  pad(61.02,66.42,-28.93,-16.87,[.089,.232,.175],.012);
  for(const s of [61.49,65.53])pad(s,s+.13,-28.32,-17.48,[.902,.551,.133],.029);
  for(const v of [-28.32,-17.58])pad(61.49,65.66,v,v+.13,[.902,.551,.133],.029);
  const h=v=>lo+4.48-.022*(v+22.9)**2;
  for(let i=0;i<10;i++){
    const v=-29.15+1.25*i,V=v+1.25;
    const q=[p(60.92,h(v),v),p(60.92,h(V),V),p(66.51,h(V),V),p(66.51,h(v),v)];
    const d=(h(v)-h(V))/1.25,n=Math.hypot(1,d);
    W.buf('metal',...point(64,v)).quad(...q,[-b*d/n,1/n,a*d/n],
      [[0,0],[0,1],[1,1],[1,0]],W.lin('#8d9aa0'));
    line(66.46,h(v),v,66.46,h(V),V,.166,steel);
    if(!compact||!(i%2))line(61,h(v)-.048,v,66.5,h(v)-.048,v,.099,dark);
  }
  for(const v of [-28.93,-16.87]){
    const y=base(66.13,v);
    box(66.13,y-.19,v,.137,h(v)-y+.19,.137,steel,'metal');
    W.solid(...point(66.13,v),.19,.19,yaw);
    for(let i=0;i<5;i++)box(66.13,y+.25+i*.22,v,.141,.22,.141,i%2?white:'#be473d');
    for(const z of [.06,.55])line(61,h(v)-z,v,66.13,h(v)-z,v,.074,dark);
    for(let i=0;i<6;i++)line(61+i*.85,h(v)-(i%2?.55:.06),v,61.85+i*.85,h(v)-(i%2?.06:.55),v,.042,dark);
  }
}
