// The two circular crowns at the bend off 钟屏岔道. Roof centres and
// spans are taken from the overhead view. Rib profiles follow the hospital
// photograph, using a smaller version of the same frame across the road.
const crowns=[[-176.3,-833.7,7.84],[-113.9,-848.9,5.83]];
const marker=[-184.25,-859.8],yaw=2.30;
const tau=2*Math.PI,uv=[[0,0],[1,0],[1,1],[0,1]];

export function junctionBlocked({x,z,k}){
  if(k>=3||x< -199||x> -102||z< -873||z> -822)return false;
  // The road photograph leaves the near crown open against the sky.
  // Omit the two generated canopy trees in front of its flared ribs.
  if(k<2&&x> -179.4&&x< -171&&z> -858&&z< -842)return true;
  return crowns.some(([u,v,r])=>Math.hypot(x-u,z-v)<r+.35)||
    Math.hypot(x-marker[0],z-marker[1])<7.15||
    (x> -186&&x< -164&&z< -855&&z<1.04*(x+184)-856);
}

export function clinicEmblem(g,w,h){
  g.fillStyle='#00a995';g.beginPath();g.roundRect(0,0,w,h,w*.135);g.fill();
  g.strokeStyle='#effff3';g.lineWidth=.046*w;
  g.save();
  for(let j=0;j<2;j++){
    g.translate(w*.5,h*.5);g.rotate(Math.PI/2);g.translate(-w*.5,-h*.5);
    g.beginPath();g.roundRect(w*.397,h*.08,w*.206,h*.84,w*.1);g.stroke();
  }
  g.restore();
}

function flare(W,x,z,r){
  const y=W.ground(x,z),scale=r/7.84,metal=W.buf('metal',x,z);
  // A radial fold carries two narrow flanges. Leave the web open between
  // them so that daylight is visible through the X braces when riding past.
  const section=[[.98,.08],[1,2.11],[1.03,4.15],[1.13,6.23],[1.31,8.17],
    [1.66,9.71],[2.25,10.98],[3.1,11.95],[4.22,12.62],[5.64,13.06],
    [6.96,13.25],[7.76,13.27],[7.84,13.03],[7.41,12.89]];
  const n=12,pitch=tau/n;
  const at=(a,u,h)=>[x+scale*u*Math.cos(a),y+scale*h,z+scale*u*Math.sin(a)];
  const silver=W.lin('#e0eceb'),shadow=W.lin('#46676d'),trim=W.lin('#94adb0');
  for(let j=1;j<section.length;j++){
    const [u,h]=section[j-1],[v,H]=section[j];
    const len=Math.hypot(v-u,H-h),dr=(H-h)/len,dy=(u-v)/len;
    for(let i=0;i<n;i++){
      const a=i*pitch;
      const panel=(l,L,q,Q,col,depth=0)=>{
        const m=a+(l+L+q+Q)*pitch/4;
        const point=(k,r,t)=>at(a+k*pitch,r+depth*dr,t+depth*dy);
        metal.quad(point(l,u,h),point(L,v,H),point(Q,v,H),point(q,u,h),
          [dr*Math.cos(m),dy,dr*Math.sin(m)],uv,col);
      };
      panel(0,0,.17,.17,silver);
      panel(.17,.17,.24,.24,shadow);
      panel(.85,.85,1,1,trim);
      if(j<10){
        panel(.24,.77,.32,.85,silver);
        panel(.77,.24,.85,.32,trim,-.012);
      }else{
        // A solid rolled band and a dark return form the lip.
        panel(.24,.24,.54,.54,j===13?shadow:silver);
        panel(.54,.54,.85,.85,j===13?shadow:trim);
      }
    }
  }
  for(let i=0;i<24;i++){
    const a=i*tau/24,[X,Y,Z]=at(a,7.56,12.86);
    W.box(W.mats?.clinicLight?'clinicLight':'white',X,Y,Z,1.63*scale,.04,.084,'#f9ecd0',Math.PI/2-a);
  }
  W.cyl('metal',x,y-.24,z,1.48*scale,.67,'#7d827c',32,1.34*scale);
  W.cyl('plain',x,y+.42,z,1.39*scale,.12,'#aaa698',32);
  W.solid(x,z,2.6*scale,2.6*scale);
}

// Low red and cream blooms run along the sign. Follow the sloping grass
// rather than the horizontal plinth. Keep all petals within the hedge.
function border(W,P){
  const q=W.buf('white',...marker),r=W.rng(696);
  const colours=['#f7e8ac','#d94557','#f37563','#ffd1be'].map(c=>W.lin(c));
  for(let i=0;i<26;i++){
    const u=(i-12.5)*.459;
    const [a,,b]=P(u,0,.982),level=W.ground(a,b)+.298+.053*r();
    W.box('hedge',a,level-.46,b,.482,.46,.775,i%3?'#426235':'#50743c',yaw);
    for(let j=0;j<4;j++){
      const offset=u+.37*(r()-.5),d=.75+r()*.475;
      const point=(s,h,v)=>{
        const [X,,Z]=P(offset+s,0,d+v);
        return [X,level+h,Z];
      };
      const tone=colours[Math.floor(r()*4)],w=.05+r()*.043;
      q.quad(point(-w,.01,0),point(0,.029,w),point(w,.01,0),point(0,.036,-w),[0,1,0],uv,tone);
      q.quad(point(-w,.063,0),point(w,.087,0),point(.46*w,.004,w),point(-.62*w,.004,w),
        [Math.sin(yaw)*.6,.8,Math.cos(yaw)*.6],uv,tone);
    }
  }
}

export function makeHospitalJunction(W){
  for(const c of crowns)flare(W,...c);
  const [x,z]=marker,C=Math.cos(yaw),S=Math.sin(yaw);
  const base=W.ground(x,z);
  const P=(u,h,d)=>[x+u*C+d*S,base+h,z-u*S+d*C];
  const wall=(u,h,d,w,H,b,col)=>W.box('plain',...P(u,h,d),w,H,b,col,yaw);
  // Dark slab, flush narrow joints and pale bevels. Leave the emblem
  // and Chinese name standing above the cap on individual supports.
  wall(0,-1,0,11.64,1.48,1.21,'#7b776f');
  wall(0,.48,0,11.32,1.64,.91,'#202728');
  for(let j=0;j<6;j++)for(let i=0;i<2;i++)
    wall((j-2.5)*1.89,.48+i*.82,0,1.876,.807,.962,(i+j)%2?'#444a50':'#40464b');
  wall(0,.433,0,11.56,.053,1.12,'#ada79f');
  wall(0,2.12,0,11.39,.092,1.05,'#747572');
  W.solid(x,z,11.64,1.21,yaw);
  W.box('metal',...P(-4.1,1.244,.5),2.23,2.23,.113,'#b9dfdf',yaw);
  W.sign('',...P(-4.1,2.359,.571),yaw,2.18,2.18,{glow:1.31,draw:clinicEmblem});
  W.sign('祈 福 医 院',...P(1.19,2.88,.15),yaw,8.15,1.57,{fg:'#fffdf5',fill:.96,glow:.93});
  W.sign('CLIFFORD HOSPITAL',...P(1.19,1.39,.5),yaw,8.15,.86,{fg:'#f3f4e9',fill:.89,glow:.92});
  for(const j of [-3,-1,1,3])wall(1.19+j*.96,2.2,.081,.053,.79,.092,'#575e5c');
  border(W,P);
}
