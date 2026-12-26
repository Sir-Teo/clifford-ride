// The two circular crowns at the bend off 钟屏岔道. Roof centres and
// spans are taken from the overhead view. Rib profiles follow the hospital
// photograph, using a smaller version of the same frame across the road.
const crowns=[[-176.3,-833.7,7.84],[-113.9,-848.9,5.83]];
const marker=[-184.25,-859.8],yaw=2.30;
const tau=2*Math.PI,uv=[[0,0],[1,0],[1,1],[0,1]];

export function junctionBlocked({x,z,k}){
  if(k>=3||x< -199||x> -102||z< -873||z> -822)return false;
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
  const at=(a,u,h)=>[x+scale*u*Math.cos(a),y+scale*h,z+scale*u*Math.sin(a)];
  // Each folded rib runs outwards and turns down over the edge.
  const section=[[.98,.08],[1.02,3.4],[1.24,5.85],[1.7,7.68],[2.58,9.01],
    [3.74,9.92],[5.2,10.48],[6.72,10.71],[7.76,10.66],[7.84,10.42],[7.41,10.29]];
  const n=24;
  for(let i=0;i<n;i++){
    const a=i*tau/n,b=a+tau/n;
    for(let j=1;j<section.length;j++){
      const [u,h]=section[j-1],[v,H]=section[j];
      const len=Math.hypot(v-u,H-h),dr=(H-h)/len,dy=(u-v)/len;
      for(const [l,q,col] of [[0,.19,'#dbe7e6'],[.19,.85,i%2?'#829d9e':'#69888f'],[.85,.94,'#3d585b']]){
        const L=a+l*(b-a),R=a+q*(b-a),m=(L+R)*.5;
        if(j<3&&l===.19&&i%2===1)continue;
        metal.quad(at(L,u,h),at(L,v,H),at(R,v,H),at(R,u,h),
          [dr*Math.cos(m),dy,dr*Math.sin(m)],uv,W.lin(col));
      }
    }
    const [X,Y,Z]=at(a,7.69,10.28);
    W.box('clinicLight',X,Y,Z,1.63*scale,.04,.084,'#f9ecd0',Math.PI/2-a);
  }
  W.cyl('metal',x,y-.24,z,1.48*scale,.67,'#7d827c',32,1.34*scale);
  W.cyl('plain',x,y+.42,z,1.39*scale,.12,'#aaa698',32);
  W.solid(x,z,2.6*scale,2.6*scale);
}

export function makeHospitalJunction(W){
  for(const c of crowns)flare(W,...c);
  const [x,z]=marker,C=Math.cos(yaw),S=Math.sin(yaw);
  const base=W.ground(x,z);
  const P=(u,h,d)=>[x+u*C+d*S,base+h,z-u*S+d*C];
  const wall=(u,h,d,w,H,b,col)=>W.box('plain',...P(u,h,d),w,H,b,col,yaw);
  wall(0,-1,0,11.64,1.28,1.21,'#797874');
  wall(0,.28,0,11.32,1.84,.95,'#404647');
  wall(0,2.12,0,11.39,.092,1.05,'#747572');
  W.solid(x,z,11.64,1.21,yaw);
  W.sign('',...P(-4.1,2.34,.57),yaw,2.18,2.18,{glow:1.31,draw:clinicEmblem});
  W.sign('祈 福 医 院',...P(1.19,2.78,.15),yaw,8.15,1.57,{fg:'#fffdf5',fill:.96,glow:.93});
  W.sign('CLIFFORD HOSPITAL',...P(1.19,1.39,.49),yaw,8.15,.86,{fg:'#f3f4e9',fill:.89,glow:.92});
  for(let j=-3;j<=3;j++)wall(1.19+j*1.12,2.2,.018,.056,.82,.068,'#575e5c');
  for(const s of [-1,1]){
    const [X,Y,Z]=P(s*3.48,.12,.97);
    W.box('hedge',X,Y,Z,4.95,.34,.66,'#627739',yaw);
  }
}
