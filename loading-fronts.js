// Dispatch halls at the south end of road 1064. The numbering starts
// beside the red offices and continues round the corner to the hill.
import {MeshStandardMaterial,TorusGeometry} from './lib/three.module.min.js';
import {facadePaint} from './facade-paint.js';
import {freightPoint} from './freight-gate.js';

const rings=[
  [12584,-5280,12525,-4864,11416,-5020,11475,-5436],
  [13017,-5773,12690,-5131,12423,-5267,12750,-5909]
];

function dispatchApron([X,Z,k]){
  if(k<3&&((X===12381&&Z===-5896)||(X===11426&&Z===-5990)||(X===11304&&Z===-5882)))return true;
  if(k===3||X<11380||X>12770||Z< -6000||Z> -5180)return false;
  const inside=(x,z,a,b)=>{
    const dx=X/10-x,dz=Z/10-z,w=Math.hypot(a,b);
    const u=(dx*a+dz*b)/w,v=(dz*a-dx*b)/w;
    return u>=-2&&u<w+2&&v>=-2&&v<32;
  };
  return inside(1258.4,-528,-110.9,-15.6)||inside(1275,-590.9,-32.7,64.2);
}

export function loadingSite(data){
  if(data.loadingHalls||!data.warehouse)return data;
  const records=data.buildings.slice(5363,5365);
  if(!rings.every((p,i)=>records[i]?.[0]===4&&records[i][1]===2&&records[i][4].join()===p.join()))return data;
  return {...data,loadingHalls:records,items:data.items.filter(t=>!dispatchApron(t))};
}

export function loadingShell(t,data){
  return !!data?.loadingHalls&&t?.st===4&&t.floors===2&&t.p.length===4&&
    rings.some(r=>t.p.every(([x,z],i)=>x===r[6-2*i]/10&&z===r[7-2*i]/10));
}

// Both roofs take their datum from the actual loading yard. Using the
// highest terrain sample would put the doors several metres up the hill.
export function loadingTop(t,data,ground){
  if(!loadingShell(t,data))return;
  const y=.5*(ground(1147.5,-543.6)+ground(1258.4,-528));
  return {lo:y+.25,top:y+(t.p[0][0]===1147.5?10.25:8.26)};
}

function materials({mats,cv,tx,rng,night}){
  mats.dockSheet=facadePaint(cv,1215,-540,{vertexColors:true,
    roughness:.83},cv=>{
    const [c,g]=cv(512,448),random=rng(5363);
    const fill=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
    const gradient=g.createLinearGradient(0,0,0,255);
    for(const [y,col] of [[0,'#696563'],[.13,'#b5b4b1'],[.34,'#e3dfd5'],[.37,'#bfc5c6'],
      [.88,'#d2d4d2'],[.998,'#aba698']])gradient.addColorStop(y,col);
    fill(0,0,512,256,gradient);
    for(let i=0;i<512;i+=4){
      fill(i,0,1,256,'#12212c19');
      fill(i+1,0,1,256,'#faf9ed2c');
      if(!(i%32)){
        fill(i,0,1,256,'#2733384f');
        for(let j=22;j<256;j+=68)fill(i,j,1.5,1.5,'#34374188');
      }
    }
    for(let i=0;i<780;i++)
      fill(random()*512,256-random()**4*47,random()*1.5,random()*34,'#4b422f13');
    // The lower portion of the sheet packs the white bay discs and
    // red numerals into one batch for all 24 doors.
    fill(0,256,512,192,'#c8cdce');
    g.textAlign='center';g.textBaseline='middle';g.font='bold 40px sans-serif';
    for(let i=0;i<24;i++){
      const x=32+(i%8)*64,y=288+Math.floor(i/8)*64;
      g.beginPath();g.arc(x,y,30,0,Math.PI*2);g.fillStyle='#f6f1e8';g.fill();
      g.fillStyle='#a5322d';g.fillText(String(i+1).padStart(2,'0'),x,y+2,53);
    }
    return [c];
  });
  // A dim wash across the recessed strip, brightest at each tube.
  const [panel,lamp]=cv(128,64);
  lamp.fillStyle='#252429';lamp.fillRect(0,0,128,64);
  const falloff=lamp.createRadialGradient(64,12,1,64,12,59);
  falloff.addColorStop(0,'#e9d4ac5c');
  falloff.addColorStop(.62,'#ffe4ae0d');
  falloff.addColorStop(1,'#ffd19400');
  lamp.fillStyle=falloff;lamp.fillRect(0,0,128,64);
  lamp.fillStyle='#fff9dc';lamp.fillRect(54,10,20,3);
  const map=tx(panel);
  mats.dockStrip=new MeshStandardMaterial({map,emissiveMap:map,emissive:0xfff7eb,
    emissiveIntensity:0,roughness:.86});
  night.push([mats.dockStrip,.92]);
}

const dark='#292933',seam='#767b7c',skirt='#b2b5b1',chalk='#e7e3de';
function wall(W,t,i){
  const [x,z]=t.p[i],[X,Z]=t.p[(i+1)%4],w=Math.hypot(X-x,Z-z);
  const a=(X-x)/w,b=(Z-z)/w,yaw=Math.atan2(-b,a);
  const p=(u,y,v)=>[x+a*u-b*v,y,z+b*u+a*v];
  const ground=(u,v)=>W.ground(x+a*u-b*v,z+b*u+a*v);
  const box=(u,y,v,l,h,d,c,m='plain',rx=0)=>W.box(m,...p(u,y,v),l,h,d,c,yaw,rx);
  const line=(u,y,v,U,Y,V,d,c)=>W.beam('metal',W.V(...p(u,y,v)),W.V(...p(U,Y,V)),d,d,c);
  const obstacle=(u,v,l,d)=>W.solid(x+a*u-b*v,z+b*u+a*v,l,d,yaw);
  function sheet(u,y,v,l,h,X,Y,R,T,col=[1,1,1]){
    const left=(X+.5)/512,right=(R-.5)/512,top=1-(Y+.5)/448,bottom=1-(T-.5)/448;
    W.buf('dockSheet',x,z).quad(p(u,y,v),p(u+l,y,v),p(u+l,y+h,v),p(u,y+h,v),[-b,0,a],
      [[left,bottom],[right,bottom],[right,top],[left,top]],col);
  }
  function number(n,u,y){
    const X=(n-1)%8*64,Y=Math.floor((n-1)/8)*64+256;
    sheet(u-.36,y-.36,.061,.72,.72,X,Y,X+64,Y+64);
  }
  return {w,p,ground,box,line,obstacle,sheet,number,yaw};
}

function shell(W,t,front,compact){
  const f=wall(W,t,front),depth=wall(W,t,(front+1)%4).w;
  const {w,box,line}=f,top=t.top,rise=front?.92:.65,eave=top-rise,base=t.lo-.25;
  for(let i=0;i<4;i++){
    const end=wall(W,t,i),n=Math.ceil(end.w/17);
    const below=base-2.38;
    end.box(end.w/2,below,-.128,end.w,base+.64-below,.25,'#82796d');
    for(let j=0;j<n;j++)end.sheet(j*end.w/n,base+.59,0,end.w/n,eave-base-.59,0,0,512,256);
    if(i!==front&&i!==(front+2)%4){
      // Gable under the shallow metal roof.
      const b=W.buf('plain',...t.p[i]),k=b.nv;
      const n=[Math.sin(end.yaw),0,Math.cos(end.yaw)];
      for(const [u,Y] of [[0,eave],[end.w,eave],[end.w/2,top]])
        b.v(...end.p(u,Y,0),...n,u/3,Y/3,.58,.545,.51);
      b.tri(k,k+1,k+2);
    }
  }
  const slope=Math.atan2(rise,depth/2);
  for(const side of [-1,1]){
    const edge=side>0? -depth/4:-3*depth/4;
    box(w/2,eave+rise*.5-.158,edge,w+.72,.152,depth*.5/Math.cos(slope)+.18,'#b9b9b3','metal',side*slope);
    for(let i=0;i<w;i+=compact?9.6:4.8)
      box(i,eave+rise*.5-.026,edge,.062,.041,depth*.5/Math.cos(slope),'#d5d1c3','metal',side*slope);
  }
  const reach=front?3.48:2.95;
  box(w/2,eave-.27,reach/2,w+.34,.123,reach+.23,'#a3a299','metal',.057);
  box(w/2,eave-.39,reach,w+.32,.185,.119,'#aba99c','metal');
  box(w/2,base+(front?4.18:3.19),.057,w,.067,.094,skirt,'metal');
  for(let u=3;u<w;u+=6.42){
    line(u,eave-.282,.04,u,eave-.456,reach,.124,dark);
    line(u,eave-1.04,.063,u,eave-.418,reach*.73,.095,dark);
    if(!compact)box(u,eave-1.1,.075,.143,.94,.146,dark,'metal');
  }
  return {...f,eave,base};
}

function bay(f,n,u,compact){
  const {box,number,line,base}=f;
  const high=n>=12,sealed=n===19||n===20,glass=n===2||n===3||n===6;
  const open=n===5||n===8||n===17,y=base+(high?1.22:.67);
  const h=sealed?3.112:glass?3.31:high?2.766:2.49,w=sealed?2.84:glass?2.75:2.294;
  box(u,y,.048,w+.172,h+.083,.09,'#464643');
  if(!open){
    box(u,y+.032,.121,w-.084,h-.028,.138,glass?'#989791':'#b6bec4','white');
    if(glass){
      for(let i=1;i<13;i++)box(u,y+i*h/13,.199,w-.091,.021,.033,seam,'metal');
      for(const s of [-1,1]){
        box(u+s*.61,y+1.439,.216,.805,.417,.073,dark,'metal');
        box(u+s*.61,y+1.47,.266,.726,.329,.042,'#5a6368','metal');
      }
    }else{
      box(u-w/2+.317,y+1.07,.219,.454,.059,.084,dark,'metal');
      box(u-w/2+.181,y+1.036,.244,.08,.163,.08,seam,'metal');
      if(!compact)for(const h of [.38,1.94])box(u+w/2-.06,y+h,.211,.061,.197,.071,seam,'metal');
    }
  }else{
    box(u,y,.122,w,.94*h,.09,'#18191e','metal');
    for(let i=0;i<4;i++)box(u,y+h-.066*(i+1),.178,w,.046,.055,'#6e6b61','metal');
  }
  for(const s of [-1,1])box(u+s*(w/2+.06),y,.145,.117,h+.11,.217,skirt,'metal');
  box(u,y+h+.05,.148,w+.232,.118,.237,skirt,'metal');
  if(sealed){
    for(const s of [-1,1]){
      box(u+s*1.442,y,.429,.378,3.51,.784,dark);
      line(u+s*1.35,y+.33,.83,u+s*1.44,y+3.37,.817,.068,'#574c4a');
    }
    box(u,y+3.02,.467,3.28,.563,.861,'#262535');
    box(u,y+3.18,.904,.545,.174,.048,'#cac6b3');
  }
  number(n,u,base+(high?5.32:4.61));
}

function platform(W,f,main,tire,compact){
  const {w,base,eave,box,line,obstacle,p}=f;
  const l=main?15.9:.18,r=main?w-.16:w-1.51;
  const height=main?1.22:.67,lip=base+height,depth=main?1.43:1.035;
  box((l+r)/2,base-1.03,depth/2,r-l,height+.971,depth,'#82776f');
  box((l+r)/2,lip-.07,depth/2,r-l,.07,depth+.063,'#94918e');
  obstacle((l+r)/2,depth/2,r-l,depth+.08);
  for(let u=main?17.42:3.63;u<r;u+=main?24.64:17.16){
    box(u,lip,.179,.14,eave-lip-.28,.16,skirt,'metal');
    line(u,eave-.52,.179,u,eave-.29,main?3.43:2.93,.142,skirt);
    if(!compact)for(let h=lip+.42;h<eave-.64;h+=2.16)
      box(u,h,.168,.183,.059,.206,seam,'metal');
  }
  // Short lengths of chain suspend tyre bumpers below the concrete lip.
  const hang=u=>{
    W.put('metal',tire,W.at(...p(u,lip-.352,depth+.118),f.yaw),'#302e30');
    if(!compact)for(const s of [-.146,.146])
      line(u+s,lip-.202,depth+.193,u+s*.81,lip-.024,depth+.026,.034,seam);
  };
  if(!main){hang(52.26);return}
  for(let i=0;i<13;i++){
    const u=20.5+6.16*i;
    for(const d of [-1.18,1.18])hang(u+d);
    if(i%4!==1)hang(u+2.09);
    if(i===7||i===8)for(const d of [-2.04,-.37,.36])hang(u+d);
  }

  // By late 2019 an open dark band appears over the middle bays.
  box(54.38,base+5.9,.09,49.37,2.86,.157,'#2a2a2b');
  box(54.38,base+5.88,.173,49.61,.18,.264,seam,'metal');
  for(let i=0;i<8;i++){
    const u=32.82+i*6.16;
    box(u-3.07,base+5.93,.197,.132,2.86,.093,'#514e47','metal');
    const b=W.buf('dockStrip',1190,-540);
    const pt=(a,h)=>p(u+a,base+h,.18);
    b.quad(pt(-3.03,6.06),pt(3.03,6.06),pt(3.03,8.76),pt(-3.03,8.76),
      [Math.sin(f.yaw),0,Math.cos(f.yaw)],[[0,0],[1,0],[1,1],[0,1]],[1,1,1]);
    if(!compact)line(u-.64,eave-1.11,.273,u+.54,eave-1.11,.273,.049,skirt);
  }
  // A mobile stair and the pallet stack sit at the edge of the deck.
  const stair=53.26;
  for(let i=0;i<6;i++)
    box(stair,base+.19*i+.194,depth+1.51-.271*i,1.012,.072,.299,'#665c53','metal');
  for(const side of [-.47,.47]){
    line(stair+side,base+.104,depth+1.645,stair+side,lip-.037,depth,.077,dark);
    line(stair+side,base+.124,depth+.15,stair+side,lip-.132,depth+.15,.065,dark);
  }
  obstacle(stair,depth+.82,1.01,1.65);
  const wood=['#94745e','#b5916e','#a67f5f'];
  for(let i=0;i<10;i++){
    const u=17.94+Math.sin(2*i)*.062,y=lip+i*.167;
    for(const k of [-.561,0,.561])box(u+k,y,.782,.103,.116,1.083,wood[i%3]);
    box(u,y+.116,.782,1.391,.051,1.083,wood[(i+1)%3]);
  }
}

// The two detached cargo bodies seen from the arch in 2019. Their
// double rear doors face the yard, with narrow legs below the chassis.
function freightBoxes(f,compact){
  const {box,ground,obstacle}=f;
  for(const [u,d,h] of [[88.26,5.91,2.63],[94.42,5.28,2.47]]){
    const face=1.91+d,y=ground(u,face)+deck+.796;
    box(u,y,face-d/2,2.54,h,d,'#dad8d3','white');
    box(u,y-.175,face-d/2,2.53,.183,d,'#494846','metal');
    box(u,y-.046,face+.013,2.57,h+.067,.049,seam,'metal');
    for(const side of [-1,1]){
      const x=u+.623*side;
      box(x,y+.026,face+.053,1.212,h-.071,.072,'#dad8d0','white');
      box(u+.23*side,y+.048,face+.12,.038,h-.12,.038,seam,'metal');
      box(u+.263*side,y+.669,face+.145,.42,.056,.036,dark,'metal');
      box(u+.878*side,y-.115,face+.021,.411,.097,.088,'#ac4038','metal');
      for(const z of [2.31,face-.462]){
        const base=ground(u+.922*side,z);
        box(u+.922*side,base,z,.171,y-base,.169,dark,'metal');
      }
      if(!compact){
        for(let i=0;i<4;i++)box(u+1.124*side,y+.39+i*.61,face+.112,.193,.066,.082,seam,'metal');
        for(let i=1;i<12;i++)
          box(u+1.274*side,y+.087,face-d*i/12,.027,h-.174,.026,'#b2b0aa','metal');
      }
    }
    obstacle(u,face-d/2,2.54,d);
  }
}

function staging(W,f){
  const {p,ground}=f;
  const paint=W.lin('#d0a845'),uv=[[0,0],[0,1],[1,1],[1,0]];
  const mark=(u,v,w,d)=>{
    const q=uv.map(([a,b])=>p(u+a*w,ground(u+a*w,v+b*d)+.096,v+b*d));
    W.buf(W.mats.flatpaint?'flatpaint':'plain',q[0][0],q[0][2]).quad(...q,[0,1,0],uv,paint);
  };
  for(let i=0;i<13;i++){
    const u=23.58+i*6.16;
    for(let j=0;j<5;j++)mark(u,1.83+2.04*j,.114,j===2&&u>60&&u<73?.63:1.26);
    mark(u-.39,11.48,.871,.121);
  }
  // Flush strip across the nose of the two sealed docks.
  const grate=W.buf('metal',1190,-546);
  const strip=(a,b,v,d,h,color)=>{
    const q=uv.map(([i,j])=>p(a+i*(b-a),ground(a+i*(b-a),v+j*d)+deck+h,v+j*d));
    grate.quad(...q,[0,1,0],uv,W.lin(color));
  };
  for(let i=0;i<8;i++)strip(60.78+i*1.5,62.28+i*1.5,6.66,.309,.006,'#413733');
  for(let i=0;i<60;i++)strip(60.79+i*.2,60.824+i*.2,6.667,.29,.011,'#594e46');
  // Road-facing stencil at the mouth of bay 20.
  for(let i=0;i<2;i++){
    const u=69.78+(i-1)*1.056+.091;
    for(const v of i?[0,1.48]:[0,.74,1.48])mark(u,9.62+v,.832,.14);
    if(i){mark(u,9.76,.132,1.34);mark(u+.7,9.76,.132,1.34)}
    else{mark(u+.7,9.76,.132,.6);mark(u,10.5,.132,.6)}
  }
}

// Cross sections in road 1064's frame. Cut back to the gate apron in
// the middle. The southwest corner meets the shed at a shallow angle.
const deck=.085;
const bands=[
  [-70,-27.5,-53.5,-53.5,12.65],
  [-27.5,-8.5,-53.5,-46.76,12.65],
  [-8.5,5.2,-46.76,-41.9,-14],
  [5.2,64.75,-41.9,-20.8,49.8]
];

export function loadingLift(x,z,site){
  if(!site||x<1108||x>1280||z< -632||z> -521)return 0;
  if(x>1186&&x<1200&&z> -546&&z< -541){
    const dx=x-1258.4,dz=z+528;
    const u=dx*site.hx+dz*site.hz-60.78,d=dz*site.hx-dx*site.hz;
    if(u>=0&&u<=12&&d>=6.66&&d<=6.969)
      return d>=6.667&&d<=6.957&&u%.2>=.01&&u%.2<=.044?deck+.011:deck+.006;
  }
  const {a,b}=site;
  const s=(x-1196.5)*a+(z+578.1)*b,v=(z+578.1)*a-(x-1196.5)*b;
  for(const [l,r,start,end,limit] of bands)
    if(v>=l&&v<=r&&s<=limit&&s>=start+(end-start)*(v-l)/(r-l))return deck;
  return 0;
}

// Clip the two triangles of each terrain cell to the court. This keeps
// the concrete parallel to the precise wheel plane even at the west bank.
function clip(poly,signed){
  const out=[];
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],d=signed(...a),e=signed(...b);
    if(d>=0)out.push(a);
    if(d*e<0)out.push(a.map((x,j)=>x+(b[j]-x)*d/(d-e)));
  }
  return out;
}

function yard({buf,ground,lin,terr}){
  const [x,z]=freightPoint(1,0),length=Math.hypot(110.9,15.6);
  const site={a:x-1196.5,b:z+578.1,hx:-110.9/length,hz:-15.6/length};
  const step=terr.step,cement=lin('#c6c4c1');
  const point=(x,z)=>[x,ground(x,z)+deck,z];
  for(const [l,r,start,end,limit] of bands){
    const q=[freightPoint(start,l),freightPoint(end,r),freightPoint(limit,r),freightPoint(limit,l)];
    const sides=q.map(([x,z],i)=>{
      const [X,Z]=q[(i+1)%4];
      return (u,v)=>(u-x)*(Z-z)-(v-z)*(X-x);
    });
    // Same diagonal and grid origin as road-surface.js.
    const xs=q.map(p=>p[0]),zs=q.map(p=>p[1]);
    const first=(values,origin)=>origin+Math.floor((Math.min(...values)-origin)/step)*step;
    for(let X=first(xs,-2350);X<Math.max(...xs);X+=step)
      for(let Z=first(zs,-1900);Z<Math.max(...zs);Z+=step){
        const a=[X,Z],b=[X,Z+step],c=[X+step,Z+step],d=[X+step,Z];
        for(let p of [[a,b,d],[b,c,d]]){
          for(const side of sides)p=clip(p,side);
          if(p.length<3)continue;
          const lane=buf('lane',X,Z),k=lane.nv;
          for(const [x,z] of p)lane.v(...point(x,z),0,1,0,x*.32,z*.32,...cement);
          for(let j=2;j<p.length;j++)lane.tri(k,k+j-1,k+j);
        }
      }
  }
  return site;
}

export function loadingFronts(W,compact){
  if(!W.D.loadingHalls)return;
  const halls=W.tops.filter(t=>loadingShell(t,W.D));
  if(halls.length!==2)return;
  materials(W);
  const tire=new TorusGeometry(.243,.089,5,compact?9:13);
  for(const t of halls){
    const main=t.p[0][0]===1147.5;
    const f=shell(W,t,main?3:0,compact);
    platform(W,f,main,tire,compact);
    if(main){
      staging(W,f);
      freightBoxes(f,compact);
    }
    if(main)for(let i=12;i<=24;i++)bay(f,i,20.5+(i-12)*6.16,compact);
    else for(let i=1;i<=11;i++)bay(f,i,6.49+(i-1)*5.72,compact);
  }
  return yard(W);
}
