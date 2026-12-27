// The red crossing over the southeast slip road at 钟屏岔道.
// See docs/hospital-crossing.md for the three Baidu views.
import {RepeatWrapping} from './lib/three.module.min.js';
import {roadCell} from './road-surface.js';

const blue='#155294',white='#f5f5ed',steel='#9da5a6';
const up=[0,1,0];

function wheelchair(g,w,h){
  g.save();g.scale(w/100,h/133);
  g.fillStyle=white;g.fillRect(0,0,100,133);
  g.fillStyle=blue;g.beginPath();g.roundRect(2,2,96,101,7);g.fill();
  g.strokeStyle=g.fillStyle=white;
  g.beginPath();g.arc(38,21,8,0,2*Math.PI);g.fill();
  g.lineWidth=7;
  g.beginPath();g.arc(40,66,25,.22,4.41);g.stroke();
  g.lineWidth=9;g.lineJoin='round';
  g.beginPath();g.moveTo(39,30);g.lineTo(43,58);g.lineTo(69,58);
  g.lineTo(81,83);g.lineTo(90,79);g.stroke();
  g.fillRect(42,40,20,7);
  g.fillStyle='#202629';g.font='bold 18px "Noto Sans SC", sans-serif';
  g.fillText('无障碍通道',50,119);g.restore();
}

function pedestrian(g,w,h){
  g.save();g.scale(w/100,h/100);
  g.fillStyle=white;g.fillRect(0,0,100,100);
  g.fillStyle=blue;g.fillRect(2,2,96,96);
  g.fillStyle=white;g.beginPath();g.moveTo(50,9);g.lineTo(93,86);g.lineTo(7,86);g.fill();
  g.fillStyle=g.strokeStyle='#18242b';
  g.beginPath();g.arc(54,40,5,0,Math.PI*2);g.fill();
  g.lineWidth=5;g.lineJoin='round';
  g.beginPath();g.moveTo(37,59);g.lineTo(49,48);g.lineTo(63,59);
  g.moveTo(51,46);g.lineTo(46,60);g.lineTo(36,73);
  g.moveTo(46,60);g.lineTo(60,73);g.stroke();
  for(let i=0;i<7;i++)g.fillRect(23+8*i,76,5,6);
  g.restore();
}

function straight(back){
  return (g,w,h)=>{
    g.fillStyle=back?steel:blue;
    g.beginPath();g.arc(w/2,h/2,w/2,0,2*Math.PI);g.fill();
    if(back)return;
    g.fillStyle=white;g.beginPath();
    g.moveTo(w*.5,h*.135);
    for(const [u,v] of [[.67,.31],[.67,.45],[.55,.33],[.55,.84],
      [.45,.84],[.45,.33],[.33,.45],[.33,.31]])g.lineTo(w*u,h*v);
    g.fill();
  };
}

// Use adjacent strips of colour so the worn red ground stays flush
// with the nine pale bars. Split at the intermediate road ribbon row.
function zebra({ground,buf,lin},road,axis,y,compact){
  const paint=buf('plain',...road.p[0]);
  const red=lin('#bd5147'),ivory=lin('#e2ded0');
  const cells=[25.5,28.5].map(mid=>roadCell((u,v)=>axis(mid+u,v),road.w,
    (x,z)=>ground(x,z)+y,compact));
  function strip(a,b,l,r,c,mid){
    const cell=cells[mid===25.5?0:1];
    const p=(d,v)=>cell(d-mid,v,.013);
    const q=[p(a,l),p(a,r),p(b,r),p(b,l)];
    paint.quad(...q,up,q.map(([x,,z])=>[x*.55,z*.55]),c);
  }
  for(const [a,b,mid] of [[26.26,27,25.5],[27,29.86,28.5]]){
    let edge=-2.964;
    for(let i=-4;i<=4;i++){
      const v=i*.645,w=.146+.006*Math.cos(i*4);
      const fade=c=>c.map(t=>t*(i===4?.78:.95+.048*Math.cos(i*1.71+b)));
      strip(a,b,edge,v-w,fade(red),mid);
      strip(a,b,v-w,v+w,fade(ivory),mid);
      edge=v+w;
    }
    strip(a,b,edge,2.964,red,mid);
  }
  strip(24.95,25.21,.03,2.86,lin('#c7c4bc'),25.5);
}

// The hospital-side footway is laid in 2:1 herringbone brick. Continue
// the pattern past the tile edges so no line repeats across the bend.
function brick({cv,tx,mats}){
  if(!cv||!tx||!mats?.pave)return 'pave';
  const [sheet,g]=cv(128,128);
  g.fillStyle='#7b6c63';g.fillRect(0,0,128,128);
  for(let i=-1;i<16;i++)for(let j=-1;j<16;j++){
    const k=(i-j+16)%4;
    if(k!==0&&k!==3)continue;
    g.fillStyle=['#c49584','#b48979','#c6978a','#b38b82','#c7907e'][
      ((i&15)*3+(j&15)**2)%5];
    g.fillRect(i*8+.39,j*8+.39,(k===0?16:8)-.78,(k===3?16:8)-.78);
  }
  const m=mats.clinicBrick=mats.pave.clone();
  m.map=tx(sheet);m.map.wrapS=m.map.wrapT=RepeatWrapping;
  return 'clinicBrick';
}

export function hospitalCrossing(env,compact=false){
  const {roads,at,box,buf,ground,lin,cyl,sign,walls,roadY}=env;
  const r=roads[321],path=roads[801];
  if(r?.c!==4||r.w!==6||!r.one||r.s||path?.c!==9||path.w!==2||
    r.p.slice(0,4).flat().join()!=='-194.3,-881.3,-188.7,-878.8,-178.4,-872.8,-167.5,-863'||
    path.p.slice(0,2).flat().join()!=='-176.1,-860.6,-163.6,-874')return;
  const [x,z,tx,tz]=at(r,28.06),yaw=Math.atan2(-tx,-tz),y=roadY(r.c);
  // The entire painted area sits on one straight segment. Positive v
  // points right towards the hospital. The footpath runs across at 89°.
  const axis=(d,v)=>[x+(d-28.06)*tx-v*tz,z+(d-28.06)*tz+v*tx];
  zebra(env,r,axis,y,compact);

  // The export has kerbs here but no pavements. Return the edges of
  // the two landings to the terrain instead of exposing a floating slab.
  const top=y+.108,material=brick(env);
  const point=(d,v,h)=>{
    // Offset the actual polyline at both turns. Mitre the inside
    // corner instead of cutting diagonally through the carriageway.
    const [a,b]=at(r,d),[,,u,t]=at(r,d-.01),[,,U,T]=at(r,d+.01);
    const f=v/(1+u*U+t*T);
    const X=a-(t+T)*f,Z=b+(u+U)*f;
    return [X,ground(X,Z)+h,Z];
  };
  const edge=compact?3.07:3.165;
  function apron(a,b,side,width,tint){
    // The crossfall on the outer side meets the existing path. Let the
    // inner edge follow the unbroken kerb in the full-detail road mesh.
    const paving=buf(side>0?material:'pave',x,z);
    const profile=[[edge-.055,-.04],[edge,top],[width,top],[6.45,.085],[6.5,-.04]];
    if(side<0)profile.reverse();
    // Ease both ends into the verge away from the crossing itself.
    const rows=[a,b,...r.L.filter(d=>d>a&&d<b)];
    for(let d=a+1;d<b;d++)if(r.L.every(s=>Math.abs(s-d)>.75))rows.push(d);
    rows.sort((l,r)=>l-r);
    const surface=(d,v,h)=>{
      const u=side>0?Math.max(0,1-Math.min(d-a,b-d)/3):0;
      const t=v-Math.max(0,v-width)*.56*u*u;
      return point(d,t,h>0?h*(1-u)+.024*u:h);
    };
    for(let i=1;i<profile.length;i++){
      const [v,h]=profile[i-1],[V,H]=profile[i],l=v*side,r=V*side;
      for(let j=1;j<rows.length;j++){
        const d=rows[j-1],D=rows[j];
        const q=[surface(d,l,h),surface(d,r,H),surface(D,r,H),surface(D,l,h)];
        const slope=(q[1][1]-q[0][1])/(r-l),grade=(q[3][1]-q[0][1])/(D-d);
        const L=Math.hypot(slope,grade,1);
        const n=[(tz*slope-tx*grade)/L,1/L,(-tx*slope-tz*grade)/L];
        const uv=side>0&&material==='clinicBrick'
          ?q.map(([X,,Z])=>[(X*tx+Z*tz)/1.6,(Z*tx-X*tz)/1.6])
          :q.map(([X,,Z])=>[X*.45,Z*.45]);
        paving.quad(...q,n,uv,tint);
      }
      for(const [d,s] of [[rows[0],-1],[b,1]]){
        const q=[surface(d,l,h),surface(d,r,H),surface(d,r,-.10),surface(d,l,-.10)];
        if(s===-1)q.reverse();
        paving.quad(...q,[tx*s,0,tz*s],[[0,1],[1,1],[1,0],[0,0]],tint);
      }
    }
  }
  apron(8,52,1,5.38,material==='clinicBrick'?[1,.99,.99]:[1.15,.74,.63]);
  apron(25.4,30.4,-1,4.45,[.91,.94,.95]);

  // A narrow yellow guide turns towards the wheelchair plaque.
  const tactile=buf('kerb',x,z),ochre=lin('#ddb458');
  function guide(a,b,l,r){
    const p=(d,v)=>point(d,v,top+.012);
    tactile.quad(p(a,l),p(a,r),p(b,r),p(b,l),up,
      [[0,0],[0,.25],[.25,.25],[.25,0]],ochre);
  }
  for(let i=0;i<35;i++)guide(21.23+i*.3,21.52+i*.3,4.18,4.47);
  for(let i=0;i<3;i++)guide(27.83,28.12,3.28+i*.3,3.57+i*.3);

  function post(d,v,radius,h){
    const [X,Z]=axis(d,v),Y=ground(X,Z)+top;
    cyl('metal',X,Y-.05,Z,radius,h+.05,steel,12);
    cyl('metal',X,Y-.02,Z,radius+.04,.055,'#737979',12);
    walls.push([...axis(d-radius,v),...axis(d+radius,v)]);
    return [X,Y,Z];
  }
  // The short posts are offset so the whole two-metre path stays open.
  for(const d of [25.84,26.94,29.32]){
    const [X,Y,Z]=post(d,-3.88,.074,.565);
    for(const h of [.38,.477])cyl('white',X,Y+h,Z,.076,.049,'#e7b348',12);
    cyl('metal',X,Y+.565,Z,.074,.023,'#c6c9c9',12,.056);
  }

  const pixelsPerMetre=compact?210:390;
  function plates(d,v,height){
    const [X,Y,Z]=post(d,v,.042,height);
    const pos=(h,o)=>[X-tx*o,Y+h,Z-tz*o];
    return (h,w,H,draw,text='',round=false)=>{
      box('metal',...pos(h-.021,.02),w*.8,.042,.068,steel,yaw);
      if(!round)box('metal',...pos(h-H/2,.064),w,H,.024,steel,yaw);
      else sign('',...pos(h,.056),yaw+Math.PI,w,H,{draw:straight(true),glow:0});
      sign(text,...pos(h,.081),yaw,w,H,{draw,pixelsPerMetre,
        bg:text?blue:undefined,fg:white,glow:.16,fill:.78});
    };
  }
  const access=plates(25.2,3.65,2.69);
  access(2.495,.5,.665,wheelchair);
  const hospital=plates(24.73,5.13,3.71);
  hospital(2.42,.52,.52,pedestrian);
  hospital(2.848,.74,.266,null,['祈 福 医 院','Clifford Hospital']);
  hospital(3.43,.82,.82,straight(false),'',true);
}
