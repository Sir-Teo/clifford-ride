// Parking on the uphill rider's right, and the footway around the large
// ventilation house. See docs/yihu-utility.md for the sight lines.
import {courts,paths,yardPoint as at} from './yihu-utility-plan.js';
import {globe} from './lakeside-verge.js';

const up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]],iron='#282925';
function parking(W){
  const point=(x,z,y)=>[x,W.ground(x,z)+y,z];
  const surface=(a,b,c,d,pos,tint,h)=>{
    const B=W.buf('lane',...pos((a+b)/2,(c+d)/2));
    const cols=Math.ceil((b-a)/.795),rows=Math.ceil((d-c)/.805);
    const p=(i,j)=>point(...pos(a+(b-a)*i/cols,c+(d-c)*j/rows),h);
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const q=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];
      B.quad(...q,up,q.map(([x,,z])=>[x*.62,z*.62]),tint);
    }
  };
  for(const [a,b,d] of courts){
    const grass=d===8.49;
    surface(a,b,a===142.32?2.787:2.687,d,at,grass?[.329,.315,.275]:[.404,.394,.373],.12);
    if(!grass)continue;
    const B=W.buf('plain',...at((a+b)/2,5.56));
    for(let j=0;j<16;j++)for(let i=0;a+.412+i*.344<b;i++){
      const s=a+.19+i*.344+(j%2)*.109,r=2.956+j*.35;
      const p=(u,v)=>point(...at(s+u,r+v),.127);
      B.quad(p(-.118,0),p(0,.121),p(.118,0),p(0,-.121),up,uv,
        (i+2*j)%5?[.108,.119,.038]:[.162,.117,.078]);
    }
  }
  for(const path of paths)surface(...path,(x,z)=>[x,z],[.44,.414,.351],.137);
}

// Covered three-wheeler below the blue sign. Pitch the canopy and wheels
// together instead of burying the front tyre at the high end of the grade.
export function trike(W,[x,z]=at(196.55,4.328),a=2.48,cover){
  const c=Math.cos(a),s=Math.sin(a);
  const h=(u,v)=>W.ground(x+u*c+v*s,z-u*s+v*c)+.124;
  const y=h(0,0),grade=(h(0,.857)-h(0,-.857))/1.714,pitch=-Math.atan(grade);
  const pos=(u,v,H)=>[x+u*c+(v+H*Math.sin(pitch))*s,y+H+v*grade,z-u*s+(v+H*Math.sin(pitch))*c];
  const box=(u,v,H,w,d,t,col)=>W.box('metal',...pos(u,v,H),w,t,d,col,a,pitch);
  W.solid(x,z,1.257,2.684,a);
  box(0,-.142,.325,1.149,2.13,.192,'#534b3b');
  box(0,-.625,.495,1.164,1.083,.388,'#717259');
  box(0,-.412,.884,1.024,.466,.115,iron);
  box(0,-.614,.996,1.045,.083,.324,iron);
  box(0,.603,.514,1.021,.063,.893,'#625c4b');
  box(0,.606,1.407,1.032,.044,.596,'#516566');
  box(0,.189,1.216,.701,.043,.036,iron);
  box(0,.371,1.075,.039,.396,.174,'#544e3f');
  box(0,.591,1.393,1.128,.106,.036,'#514739');
  box(0,-.124,1.943,1.348,2.05,.158,cover||'#c6bca4');
  box(0,-.111,2.095,.818,1.242,.074,cover||'#b4aa90');
  if(cover){
    box(0,-1.05,.604,1.112,.041,1.35,cover);
    box(0,-1.074,1.288,.94,.012,.539,'#7f9189');
  }
  const Q=W.buf('metal',x,z);
  for(const t of [-1,1]){
    if(cover)box(t*.56,-.77,.894,.043,.573,1.058,cover);
    for(const v of [-1.021,.61])box(.546*t,v,.499,.045,.042,1.476,iron);
    box(.391*t,-.111,2.167,.021,1.287,.025,'#463d2e');
    box(.474*t,-1.18,.672,.142,.036,.103,'#b22c16');
    box(.081*t,.838,.218,.046,.073,.658,'#948977');
    // The small round mirror is on a rising stem. Angle the flat glass
    // back towards the rider and close the dark housing on the road side.
    W.box('metal',...pos(.617*t,.636,1.397),.20,.021,.022,iron,a,pitch,t*.711);
    const ring=(r,d)=>Array.from({length:8},(_,i)=>{
      const u=r*Math.cos(i*Math.PI/4);
      return pos(.696*t+u,d-t*.25*u,1.469+r*Math.sin(i*Math.PI/4));
    });
    const face=ring(.068,.618),back=ring(.083,.669),dark=[.051,.047,.042];
    const panel=(a,b,c,d,col=dark)=>{
      const [u,v,w]=b.map((q,i)=>q-a[i]),[U,V,W]=c.map((q,i)=>q-a[i]);
      const n=[v*W-w*V,w*U-u*W,u*V-v*U],l=Math.hypot(...n);
      Q.quad(a,b,c,d,n.map(q=>q/l),uv,col);
    };
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      panel(face[i],face[j],back[j],back[i]);
    }
    for(let i=1;i<7;i+=2){
      panel(back[0],back[i],back[i+1],back[i+2]);
      panel(face[0],face[i+2],face[i+1],face[i],[.35,.416,.421]);
    }
    box(.557*t,-.631,.826,.093,1.119,.038,'#aa9d7b');
    box(.601*t,-.788,.582,.044,.623,.037,'#373831');
    box(.535*t,-.18,1.053,.048,.75,.044,iron);
    box(.535*t,.182,.496,.043,.046,.581,iron);
  }
  box(0,.822,.779,.291,.309,.159,'#e4d6b6');
  box(0,1.112,.382,.536,.062,.106,'#a5a395');
  // The lateral wheel axes are in the local u direction.
  for(const [u,v] of [[-.534,-.769],[.534,-.769],[0,.882]]){
    const point=(d,r,j)=>pos(u+d,v+r*Math.sin(j),.269+r*Math.cos(j));
    for(let k=0;k<12;k++){
      const j=Math.PI*k/6,J=j+Math.PI/6;
      const A=point(-.086,.265,j),B=point(.086,.265,j),C=point(.086,.265,J),D=point(-.086,.265,J);
      Q.quad(A,D,C,B,[s*Math.sin((j+J)/2),Math.cos((j+J)/2),c*Math.sin((j+J)/2)],uv,[.017,.016,.014]);
      for(const t of [-1,1]){
        const l=t>0?j:J,r=t>0?J:j;
        for(const [d,R,col] of [[.265,.158,[.022,.021,.019]],[.158,.003,[.272,.242,.183]]]){
          const p=(a,y)=>point(t*.086,a,y);
          Q.quad(p(d,l),p(d,r),p(R,r),p(R,l),[t*c,0,-t*s],uv,col);
        }
      }
    }
  }
}

function fittings(W){
  const {box,ground,cyl,solid}=W;
  for(const s of [149.37,154.37,160.85,163.97,167.04]){
    const [x,z]=at(s,3.117),y=ground(x,z)+.086;
    for(let j=0;j<6;j++)cyl('metal',x,y+j*.132,z,.048,.133,j%2?'#efbb22':iron,8);
    solid(x,z,.113,.113);
  }
  // Viewed from the road, the uphill (left) bin bears the large pale mark.
  const yaw=1.084,C=Math.cos(yaw),S=Math.sin(yaw);
  for(let i=0;i<5;i++){
    const [x,z]=at(208.45+i*.628,3.552),y=ground(x,z)+.12;
    const c=i===4||i===2?'#292d2f':'#284e88';
    // Sink the skirt into the sloping paving. The raised panel sits on the lid.
    box('plain',x,y-.046,z,.501,.902,.539,c,yaw);
    box('plain',x,y+.856,z,.569,.069,.604,c,yaw);
    box('plain',x,y+.925,z,.394,.036,.411,c,yaw);
    if(i===4){
      const Q=W.buf('plain',x,z),n=[-S,0,-C],ink=[.49,.48,.421];
      const p=(u,h)=>[x+u*C-.274*S,y+h,z-u*S-.274*C];
      for(const h of [.39,.691])
        Q.quad(p(-.15,h),p(-.15,h+.052),p(.15,h+.052),p(.15,h),n,uv,ink);
      const corner=(i,r)=>p(r*Math.sin(i*2*Math.PI/3),.54+r*Math.cos(i*2*Math.PI/3));
      for(let j=0;j<3;j++)
        Q.quad(corner(j,.134),corner(j+1,.134),corner(j+1,.071),corner(j,.071),n,uv,ink);
    }
    solid(x,z,.528,.59,yaw);
  }
  const [x,z]=at(202.08,5.853),y=ground(x,z),angle=.911-Math.PI;
  box('metal',x,y+.566,z,.945,.628,.047,'#cfcbc4',angle);
  W.sign('请留路口',x-.026,y+.881,z-.021,angle,.924,.598,
    {bg:'#1e397f',fg:'#eee9df',fill:.425,weight:500,pixelsPerMetre:90,glow:0});
  for(const t of [-1,1]){
    const X=x+t*.281,Z=z-t*.361;
    cyl('metal',X,y-.145,Z,.024,.748,'#d7ccba',8);
    solid(X,Z,.062,.062);
  }
  for(const [s,d] of [[158.28,5.892],[173.93,7.83],[189.63,6.684],[202.21,6.683],
    [211.28,6.44],[217.7,3.83]])globe(W,...at(s,d));
}

export function utilityCourt(W){
  parking(W);
  fittings(W);
  trike(W);
  const items=[];
  for(const [x,z,s] of [[724.41,880.71,-.521],[731.16,878.31,-Math.PI/2]]){
    items.push({x,z,s,k:5,c:x<730?[.327,.023,.018]:[.018,.022,.023]});
  }
  for(const [s,d,k] of [[159.41,5.14,0],[168.29,7.29,0],[176.39,8.949,1],
    [189.38,9.534,0],[196.61,6.812,0],[204.77,7.645,0],[209.49,5.676,0],[213.03,6.874,0]]){
    const [x,z]=at(s,d);
    items.push({x,z,k,s:k?.693:.774,crown:1,azimuth:s});
  }
  for(const [a,b,d] of [[158.01,160.61,3.82],[167.63,171.52,6.448],
    [175.15,183.02,8.939],[185.54,188.67,9.032],[189.056,195.27,6.743],
    [203.54,209.14,6.426],[209.21,212.66,6.48]]){
    const n=Math.ceil((b-a)/.663);
    for(let j=0;j<n;j++){
      const [x,z]=at(a+(j+.5)*(b-a)/n,d+.112*Math.sin(j*2));
      items.push({k:2,x,z,s:.88+.1*Math.sin(j),c:j%3?[.672,.818,.374]:[.532,.663,.389]});
    }
  }
  return items;
}
