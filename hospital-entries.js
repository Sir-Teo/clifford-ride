// Two parking controls on the south edge of the hospital. The western
// driveway has two curved blue awnings. The eastern pair is in tree shade.
import {westDrives} from './hospital-west-drive.js';

const west=-374.82,east=-301.16,blue='#185591',cream='#f1e9d7',white='#e9ebea';
const iron='#25282c',steel='#4a5052',yellow='#e8af32',red='#b72a2b';
const uv=[[0,0],[1,0],[1,1],[0,1]];
const gates=[
  {x:west,z:-615.3,from:-625.2,to:-597.61,hinge:-608.3,half:7.65,covered:true},
  {x:east,z:-606.18,from:-611.08,to:-597.56,hinge:-603.5,half:6.2,covered:false}
];

export function entranceBlocked(x,z){
  if(z< -625.65||z> -597)return false;
  return gates.some(g=>Math.abs(x-g.x)<g.half+2.1&&z>g.from-.45);
}
export function entranceLift(x,z){
  if(z< -625.2||z> -597.56)return 0;
  for(const g of gates){
    if(z<g.from||z>g.to)continue;
    const a=Math.abs(x-g.x);
    if(a<2.65||a>g.half)continue;
    return a>g.half-1.62?.213:.114;
  }
  return 0;
}

function drive(W,{x,z,half,from,to,covered}){
  const pave=W.buf('pave',x,z),lane=W.buf('kerb',x,z),paint=W.buf('white',x,z);
  function strip(buf,a,b,l,r,h,c){
    const n=Math.ceil((r-l)/1.6);
    for(let i=0;i<n;i++){
      const A=l+(r-l)*i/n,B=l+(r-l)*(i+1)/n;
      const p=[[a,A],[a,B],[b,B],[b,A]].map(([u,v])=>[x+u,W.ground(x+u,v)+h,v]);
      buf.quad(...p,[0,1,0],p.map(([X,,Z])=>[X/2.8,Z/2.8]),W.lin(c));
    }
  }
  for(const s of [-1,1]){
    const d=half-1.62;
    strip(lane,s*2.62,s*d,from,to,.114,'#bab6a9');
    strip(pave,s*d,s*half,from,to,.213,'#a16c59');
    strip(pave,s*(d+.58),s*(d+.9),from,to,.223,'#ddb559');
    const n=Math.ceil(to-from);
    for(let i=0;i<n;i++){
      const a=from+(to-from)*(i+.5)/n,X=x+(d+.058)*s;
      W.box('kerb',X,W.ground(X,a)+.061,a,.125,.17,(to-from)/n,i%2?iron:yellow);
    }
  }
  // Only the eastern gate has a zebra outside its leaves. Keep the bands
  // on their respective surfaces as the drive falls away to the east.
  if(!covered)for(let i=-4;i<=4;i++){
    const q=i*.98;
    strip(paint,q-.235,q+.235,-601.86,-598.59,Math.abs(i)<3?.142:.128,'#e1dbcc');
  }
  if(covered)for(const s of [-1,1]){
    const a=s*1.42,b=s*1.28,Z=z-s*1.55;
    strip(paint,b,a,Z-1.25,Z+1.25,.142,'#ede9d9');
    const p=[[1.35,-2],[.94,-1],[1.35,-1.22],[1.76,-1]].map(([u,v])=>
      [x+s*u,W.ground(x+s*u,Z+s*v)+.142,Z+s*v]);
    paint.quad(...p,[0,1,0],uv,W.lin('#ede9d9'));
  }
}

function awning(W,x,z,y,foot){
  const out=W.buf('white',x,z),edge=W.lin(blue);
  const point=(a,b,d=0)=>[x+a,y+4.55-.57*(a/1.79)**2+d,z+b];
  function rib([a,h,u],[b,H],w,t){
    W.box('metal',(a+b)/2,(h+H-t)/2,u,Math.hypot(b-a,H-h),t,w,white,0,0,Math.atan2(H-h,b-a));
  }
  const n=W.compact?10:16;
  for(let i=0;i<n;i++){
    const a=-1.79+i*3.58/n,b=a+3.58/n,slope=.57*(a+b)/1.79**2;
    const m=1/Math.hypot(1,slope);
    out.quad(point(a,-5.2),point(a,5.2),point(b,5.2),point(b,-5.2),[m*slope,m,0],uv,edge);
    for(const s of [-1,1]){
      const d=5.2*s;
      out.quad(point(a,d),point(b,d),point(b,d,-.185),point(a,d,-.185),[0,0,s],uv,edge);
      rib(point(a,d,-.018),point(b,d,-.018),.047,.05);
    }
  }
  for(const s of [-1,1]){
    const b=4.72*s;
    const g=foot(b);
    W.box('metal',x,g-.22,z+b,.124,4.75+y-g,.13,white);
    W.box('metal',x,g-.02,z+b,.33,.13,.32,'#b1b6b7');
    for(const t of [-1,1])
      rib([x,y+3.46,z+b],point(t*1.42,b,-.09),.072,.069);
    W.box('metal',x+s*1.79,y+3.942,z,.066,.062,10.4,white);
    // Scalloped fabric valance below the outer extrusion.
    const count=W.compact?26:36;
    for(let i=0;i<count;i++){
      const edgePt=(u,h)=>point(s*1.79,10.4*(u/count-.5),-h);
      out.quad(edgePt(i,0),edgePt(i+1,0),edgePt(i+1,.145),edgePt(i+.5,.231),[s,0,0],uv,edge);
      out.quad(edgePt(i,0),edgePt(i+.5,.231),edgePt(i+.25,.212),edgePt(i,.145),[s,0,0],uv,edge);
    }
  }
  W.box('metal',x,y+4.434,z,.1,.095,10.35,white);
}

// The side gate climbs by roughly 1 m from one post to the next.
// Make the island continuous through that slope, including the end faces.
function gradedIsland(W,x,z,d,n){
  const side=W.buf('kerb',x,z),bed=W.buf('pave',x,z);
  const pt=(i,u,h)=>{
    const v=z+(i/n-.5)*d;
    return [x+u,W.ground(x+u,v)+h,v];
  };
  const strip=(mesh,i,a,b,h,c)=>{
    const q=[pt(i,a,h),pt(i+1,a,h),pt(i+1,b,h),pt(i,b,h)];
    mesh.quad(...q,[0,1,0],q.map(([X,,Z])=>[X/2,Z/2]),W.lin(c));
  };
  for(let i=0;i<n;i++){
    const colour=i%2?iron:yellow;
    strip(bed,i,-.433,.433,.296,'#a45e4a');
    for(const s of [-1,1]){
      const u=s*.564;
      strip(side,i,s*.433,u,.296,colour);
      side.quad(pt(i,u,.052),pt(i,u,.296),pt(i+1,u,.296),pt(i+1,u,.052),[s,0,0],uv,W.lin(colour));
    }
  }
  for(const s of [-1,1]){
    const i=s<0?0:n;
    side.quad(pt(i,-.564,.051),pt(i,.564,.051),pt(i,.564,.296),pt(i,-.564,.296),[0,0,s],uv,W.lin(iron));
  }
}

function control(W,X,Z,s,covered,graded=false){
  const x=X+s*3.55,z=Z,y=W.ground(x,z)+.296,d=covered?9:5.75;
  W.solid(x,z,1.11,d+.61);
  const foot=v=>graded?W.ground(x,z+v)+.296:y;
  const n=covered?11:15;
  if(graded)gradedIsland(W,x,z,d,n);
  else W.box('pave',x,y-.29,z,1.07,.29,d,'#a45e4a');
  for(const t of [-1,1]){
    if(!graded){
      for(let i=0;i<n;i++){
        const v=z+d*((i+.5)/n-.5);
        W.box('kerb',x+t*.502,y-.28,v,.138,.29,d/n,i%2?iron:yellow);
      }
      W.box('kerb',x,y-.285,z+t*d*.5,1.12,.29,.148,iron);
    }
    const Z=z+t*(d/2+.22),X=x+t*.427;
    for(let j=0;j<6;j++)W.cyl('metal',X,foot(Z-z)-.257+j*.154,Z,.056,.155,j%2?yellow:iron,6);
  }
  if(covered)awning(W,x,z,y,foot);
  // Both arms stay raised. A closed barrier photographed on an outbound
  // lane would obstruct the two-way game road.
  const A=z+s*(covered?2.56:1.28),ya=foot(A-z);
  W.box('metal',x,ya,A,.395,1.075,.385,iron);
  W.box('white',x,ya+.936,A,.398,.192,.39,red);
  const angle=.277*s;
  for(let i=0;i<7;i++){
    const rise=.36*(i+.5);
    W.box('white',x-s*.09-rise*Math.sin(angle),ya+.867+rise*Math.cos(angle),
      A+.22,.092,.365,.063,i%2?red:white,0,0,angle);
  }
  const B=A-s*.94,yb=foot(B-z);
  W.box('metal',x,yb,B,.248,1.29,.244,steel);
  W.box('metal',x,yb+1.19,B,.372,.43,.33,iron);
  W.box('clinicLight',x,yb+1.393,B+.17*s,.251,.126,.018,white);
  W.box('metal',x,yb+1.625,B,.077,.195,.08,iron);
  W.box('white',x,yb+1.75,B,.188,.139,.392,cream,0,.17*s);
  W.box('metal',x,yb+1.734,B+.197*s,.143,.103,.044,iron);
  if(covered&&s<0){
    const a=z-d/2-.09,h=foot(a-z)+.89;
    W.cyl('metal',x,h-.89,a,.032,.91,iron,6);
    for(let j=0;j<12;j++){
      const p=k=>[x+.345*Math.cos(k*Math.PI/12),h+.345*Math.sin(k*Math.PI/12),a-.06];
      const face=[p(j),p(j+1),p(24-j-1),p(24-j)];
      W.buf('white',x,a).quad(...face,[0,0,-1],uv,W.lin(red));
      W.buf('metal',x,a).quad(...face.map(([u,v,b])=>[u,v,b+.018]),[0,0,1],uv,W.lin('#898986'));
    }
    W.box('white',x,h-.058,a-.072,.493,.116,.018,white);
  }
}

function leaves(W,X,Z,s,width){
  const x=X+width*s,y=W.ground(x,Z)+.203;
  W.box('plain',x,y-.32,Z,.645,3.35,.78,cream);
  W.box('plain',x,y+2.96,Z,.771,.172,.869,'#e5ddcd');
  W.solid(x,Z,.65,.78);
  // Thin pickets have two intersecting faces so the rail is still
  // visible obliquely. Reserve closed profiles for load-bearing posts.
  const bars=W.buf('metal',x,Z),dark=W.lin(iron);
  function picket(a,b,h,H){
    const p=(i,j,k)=>[a+i,h+j,b+k],w=.023;
    bars.quad(p(-w,0,0),p(w,0,0),p(w,H,0),p(-w,H,0),[0,0,1],uv,dark);
    bars.quad(p(0,0,-w),p(0,0,w),p(0,H,w),p(0,H,-w),[1,0,0],uv,dark);
  }
  const z=Z-1.52;
  W.solid(x-s*.465,z,.215,3.25);
  for(const a of [.402,.56]){
    const q=x-s*a;
    for(const b of [0,.31,2.19,2.51])W.box('metal',q,y+b,z,.059,.065,3.37,iron);
    const n=W.compact?12:16;
    for(let i=0;i<=n;i++){
      const b=z+3.33*(i/n-.5);
      if(i===0||i===n)W.box('metal',q,y,b,.1,2.57,.1,iron);
      else picket(q,b,y,2.57);
    }
  }
  for(let i=0;i<2;i++){
    const u=x+s*(1.66+2.78*i),v=W.ground(u,Z);
    W.box('plain',u,v-.17,Z,2.82,.6,.32,cream);
    W.solid(u,Z,2.83,.32);
    W.box('metal',u,v+2.37,Z,2.85,.067,.08,iron);
    for(let j=0;j<12;j++)picket(u+2.75*((j+.5)/12-.5),Z,v+.36,2.15);
  }
}

function parking(W){
  const x=west+8.69,z=-615.69,y=W.ground(x,z)+.096;
  W.box('metal',x,y-.21,z,1.72,1.37,2.38,'#9c9686');
  W.box('clinicLink',x,y+1.16,z,1.68,1.25,2.33,'#b7ccc2');
  W.solid(x,z,1.72,2.38);
  for(const s of [-1,1]){
    for(const t of [-1,0,1])
      W.box('metal',x+s*.847,y+1.143,z+1.16*t,.071,1.36,.067,'#c7c6ba');
    W.box('metal',x+s*.641,y+2.395,z,.087,.09,2.5,white);
    const a=z-3.492+s*.811,h=W.ground(x,a);
    W.box('metal',x,h+.542,a,.112,1.61,1.48,blue);
    W.solid(x,a,.12,1.48);
    for(const t of [-1,1])W.box('metal',x,h-.06,a+t*.689,.084,2.32,.083,blue);
    W.sign('',x-.067,h+1.349,a,-Math.PI/2,1.354,1.465,{
      bg:s>0?'#006697':'#cecd66',fg:'white',fill:.174,
      draw(g,w,h){
        if(s>0){
          g.fillStyle='white';g.font='bold '+h*.13+'px sans-serif';g.fillText('停车须知',w/2,h*.09);
        }else{
          g.fillStyle='#1162af';g.fillRect(0,0,w*.45,h*.407);
          g.fillStyle='white';g.font='bold '+h*.37+'px sans-serif';g.fillText('P',w*.224,h*.208);
        }
        g.fillStyle=s>0?'#e6edf1':'#62633b';
        for(let j=0;j<16;j++)g.fillRect(w*(j<6&&s<0?.49:.055),h*(.16+.045*j),
          w*((j<6&&s<0?.389:.787)+.06*Math.sin(j)),h*.014);
      }
    });
  }
  W.box('metal',x,y+2.397,z,1.99,.148,2.71,'#949891');
}

export function hospitalEntries(W){
  for(const g of gates){
    drive(W,g);
    for(const s of [-1,1]){
      control(W,g.x,g.z,s,g.covered);
      leaves(W,g.x,g.hinge,s,g.half-.42);
    }
  }
  parking(W);
  const trees=[{x:east-7.21,z:-604.96,k:0,s:1.31},{x:west+9.26,z:-610.49,k:0,s:1.04}];
  const base=W.tops?.find(t=>t.st===8&&t.name==='一号楼'&&t.floors===4);
  if(base)trees.push(...westDrives(W,base,{drive,control,leaves}));
  return trees;
}
