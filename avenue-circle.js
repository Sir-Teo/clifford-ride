// The large traffic island on 祈福大道, road 119. Angles run from east
// towards south, in the same x / z frame as the surveyed carriageway.
const X=-138.6,Z=87,tau=Math.PI*2;
const point=(r,a)=>[X+r*Math.cos(a),Z+r*Math.sin(a)];
const cuts=[0,-13*tau/48];
const half=.042;

export function insideBeds(x,z){
  return x> -167&&x< -110&&z>59&&z<115&&(x-X)**2+(z-Z)**2<27.9**2;
}

// Narrow strips across the two breaks in the hedge. Ease the last
// metre up to the inner kerb of 119, with no step in the grass.
const routes=cuts.map(a=>[Math.cos(a),Math.sin(a)]);
const height=r=>.048+Math.max(0,r-33.7)*.102;
export function circleWalk(x,z){
  if(x< -144.5||x> -103||z<51||z>87.7)return 0;
  for(const [c,s] of routes){
    const r=(x-X)*c+(z-Z)*s;
    if(r>=17.1&&r<=35.29&&Math.abs((z-Z)*c-(x-X)*s)<=.62)return height(r);
  }
  return 0;
}

function serviceWalk({buf,lin,ground},a){
  const c=Math.cos(a),s=Math.sin(a),B=buf('pave',X,Z),stone=lin('#9a9680');
  const at=(r,u,h)=>{
    const x=X+r*c-u*s,z=Z+r*s+u*c;
    return [x,ground(x,z)+h,z];
  };
  for(let i=0;i<18;i++){
    const r=17.1+i,t=i===17?35.29:r+1,l=height(r),h=height(t);
    const p=at(r,-.62,l),q=at(r,.62,l),P=at(t,-.62,h),Q=at(t,.62,h);
    B.quad(p,q,Q,P,[0,1,0],[[0,0],[0,1],[1,1],[1,0]],stone);
    for(const u of [-.62,.62]){
      const side=Math.sign(u);
      B.quad(at(r,u,-.05),at(r,u,l),at(t,u,h),at(t,u,-.05),
        [-side*s,0,side*c],[[0,0],[0,.15],[1,.15],[1,0]],stone);
    }
  }
}

export function avenuePalms(){
  const palms=[];
  // Leave half a bay clear at each sign. Reuse the ordinary feather palms
  // so these share the street's near, middle and distant instance draws.
  for(let i=0;i<48;i++){
    const a=tau*(i+.5)/48,[x,z]=point(34.15+.21*Math.sin(i*7),a);
    palms.push({x,z,k:1,s:1.04+.065*Math.sin(i*9),stretch:1.31+.09*Math.cos(i*5),
      azimuth:i*2.39,c:[.79,.88,.69]});
  }
  return palms;
}

// A single section through the clipped beds, swept between the two
// service openings. Adjacent sections share the same ground samples.
const green=[.58,.85,.49],copper=[1.13,.46,.37],lime=[2.21,1.82,.6];
const section=[[27.9,-.09],[27.9,.55,green],[27.76,.66,green],[26.55,.66,green],
  [26.55,.88,copper],[22.1,.88,copper],[22.1,1.02,lime],[18.7,1.02,lime],
  [18.7,.55,green],[17.8,.55,green],[17.8,-.09,green]];

function planting({ground,buf,walls},a,b){
  const n=Math.ceil((b-a)*16),B=buf('hedge',X,Z);
  const row=t=>section.map(([r,h])=>{
    const [x,z]=point(r,t);
    return [x,ground(x,z)+h,z];
  });
  const cap=(p,t,end)=>{
    const normal=[-end*Math.sin(t),0,end*Math.cos(t)];
    for(let i=1;i<p.length;i++){
      const [r,h,c]=section[i],[u,k]=section[i-1];
      if(r===u)continue;
      const A=p[i-1],B1=p[i],C=[...B1],D=[...A];
      C[1]-=h+.09;D[1]-=k+.09;
      const face=[A,B1,C,D],uv=[[0,k],[u-r,h],[u-r,0],[0,0]];
      if(end<0){face.reverse();uv.reverse()}
      B.quad(...face,normal,uv,c);
    }
    walls.push([...point(17.8,t),...point(27.9,t)]);
  };
  let p=row(a);
  cap(p,a,-1);
  for(let j=1;j<=n;j++){
    const t=a+(b-a)*j/n,q=row(t),mid=t-(b-a)/(2*n);
    for(let i=1;i<p.length;i++){
      const [r,h,c]=section[i],[u,k]=section[i-1],len=Math.hypot(h-k,u-r);
      const d=(h-k)/len,normal=[Math.cos(mid)*d,(u-r)/len,Math.sin(mid)*d];
      const l=(b-a)*(r+u)/(2*n);
      B.quad(p[i-1],p[i],q[i],q[i-1],normal,[[0,0],[0,len],[l,len],[l,0]],c);
    }
    for(const i of [0,p.length-1])walls.push([p[i][0],p[i][2],q[i][0],q[i][2]]);
    p=q;
  }
  cap(p,b,1);
}

// Three curved arrows above a short right-pointing chevron board.
// Draw in the existing metal batch instead of allocating sign textures.
function marker({ground,buf,lin,cyl,solid},a){
  const [x,z]=point(35.36,a),y=ground(x,z),B=buf('metal',x,z);
  const c=Math.cos(a),s=Math.sin(a),blue=lin('#123e89'),white=lin('#f6f5e9');
  const vertex=(u,v,d,color,f=1)=>B.v(x+s*u+c*d,y+v,z-c*u+s*d,c*f,0,s*f,0,0,...color);
  const quad=(p,q,r,t,d,color)=>{
    const i=vertex(...p,d,color);
    for(const v of [q,r,t])vertex(...v,d,color);
    B.tri(i,i+1,i+2);B.tri(i,i+2,i+3);
  };
  cyl('metal',x,y-.07,z,.031,2.56,'#343c39',7);
  solid(x,z,.09,.09);
  const centre=2.52,polar=(r,t)=>[r*Math.cos(t),centre+r*Math.sin(t)];
  for(const f of [-1,1]){
    const color=f===1?blue:lin('#7e8984'),d=f===1?.036:.025;
    const k=vertex(0,centre,d,color,f);
    for(let i=0;i<=24;i++){
      const j=vertex(...polar(.426,i*tau/24),d,color,f);
      if(i)f>0?B.tri(k,j-1,j):B.tri(k,j,j-1);
    }
  }
  for(let i=0;i<3;i++){
    // Open chevrons at the ends of the arcs. The upper arrow points left.
    const t=i*tau/3+1.94;
    for(let j=0;j<3;j++){
      const p=t-1.125+.375*j,q=p+.375;
      quad(polar(.232,p),polar(.298,p),polar(.298,q),polar(.232,q),.044,white);
    }
    const tip=(r,h)=>[r*Math.cos(t)-h*Math.sin(t),centre+r*Math.sin(t)+h*Math.cos(t)];
    const nose=tip(.265,.096),notch=tip(.265,.011);
    for(const side of [-1,1]){
      const outer=tip(.265+side*.107,-.032),inner=tip(.265+side*.067,-.071);
      if(side<0)quad(nose,outer,inner,notch,.044,white);
      else quad(nose,notch,inner,outer,.044,white);
    }
  }
  // Two narrow feet, with the board just clear of the round sign's pole.
  for(const h of [.14,1.05])
    cyl('metal',x+s*h,y-.04,z-c*h,.016,.64,'#343c39',6);
  const back=lin('#767e77');
  const k=vertex(.06,.54,.011,back,-1);
  for(const v of [[.06,.9],[1.13,.9],[1.13,.54]])vertex(...v,.011,back,-1);
  B.tri(k,k+1,k+2);B.tri(k,k+2,k+3);
  quad([.06,.54],[1.13,.54],[1.13,.9],[.06,.9],.021,blue);
  for(let i=0;i<5;i++){
    const u=.084+i*.206;
    for(const [v,w,k] of [[.55,.72,.1],[.72,.89,-.1]]){
      const h=u+(k<0?.1:0);
      quad([h,v],[h+.1,v],[h+.1+k,w],[h+k,w],.029,white);
    }
  }
}

export function avenueCircle(site){
  planting(site,cuts[1]+half,-half);
  planting(site,half,cuts[1]+tau-half);
  basin(site);
  for(const a of cuts)serviceWalk(site,a);
  camera(site,-109.72,95.5,1);
  camera(site,-168.12,93.5,-1);
  for(let i=0;i<4;i++)marker(site,i*tau/4+(i===0?.127:0));
}

// The north panorama shows the far trees reflected inside the lime band.
// Only the water is level. A low retaining wall absorbs the crossfall.
function basin({buf,ground,lin,walls}){
  const n=96,r=17.12,water=buf('yueWater',X,Z),stone=buf('plain',X,Z);
  const y=ground(X,Z)+.71,coping=lin('#b4afa0'),edge=lin('#646f61');
  const tint=lin('#47776c'),up=[0,1,0];
  const vertex=(x,z)=>water.v(x,y,z,...up,x*.15,z*.15,...tint);
  const centre=vertex(X,Z);
  function section(a){
    const [x,z]=point(r,a),[u,v]=point(r-.24,a);
    return [[x,ground(x,z)-.11,z],[x,y+.1,z],[u,y+.1,v],vertex(u,v)];
  }
  let p=section(0);
  const uv=[[0,0],[0,1],[1,1],[1,0]];
  for(let i=1;i<=n;i++){
    const q=section(tau*i/n),m=tau*(i-.5)/n;
    walls.push([p[0][0],p[0][2],q[0][0],q[0][2]]);
    stone.quad(p[0],p[1],q[1],q[0],[Math.cos(m),0,Math.sin(m)],uv,edge);
    stone.quad(p[1],p[2],q[2],q[1],up,uv,coping);
    stone.quad(p[2],[p[2][0],y,p[2][2]],[q[2][0],y,q[2][2]],q[2],
      [-Math.cos(m),0,-Math.sin(m)],uv,edge);
    water.tri(centre,q[3],p[3]);
    p=q;
  }
}

function camera({ground,box,cyl,solid},x,z,s){
  const y=ground(x,z),paint='#e5e6e0';
  cyl('plain',x,y-.04,z,.225,.17,paint,8);
  cyl('metal',x,y,z,.072,5.18,paint,7,.046);
  solid(x,z,.34,.34);
  box('metal',x,y+4.97,z+s*.62,.076,.075,1.34,paint);
  cyl('metal',x,y+4.76,z+s*1.18,.035,.22,paint,6);
  cyl('metal',x,y+4.59,z+s*1.18,.111,.18,paint,8);
  cyl('metal',x,y+4.5,z+s*1.18,.069,.1,'#293137',8,.102);
}
