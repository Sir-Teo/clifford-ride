// Photo in the March 2021 tour shows an illustrated aqua climbing wall,
// yellow railings and a grated channel between the bank and track.
const tau=2*Math.PI;
function mural(g,w,h){
  g.save();g.scale(w/1000,h/50);
  for(let j=0;j<3;j++){
    g.beginPath();g.moveTo(0,50);
    for(let x=0;x<=1000;x+=4)g.lineTo(x,20+6*j+6*Math.sin(x*.027-j)+4*Math.cos(.089*x+j));
    g.lineTo(1000,50);g.fillStyle=['#a2ddd8','#65c8bf','#3ba8b7'][j];g.fill();
  }
  for(let i=0;i<24;i++){
    const x=12+i*41,y=25+7*Math.sin(i*5);
    g.fillStyle=['#efa343','#d75e6c','#fcdf6c','#f5f0d3'][i%4];
    g.beginPath();g.ellipse(x,y,8,5,0,0,tau);g.fill();
    g.beginPath();g.moveTo(x+6,y);g.lineTo(x+13,y+5);g.lineTo(x+13,y-5);g.fill();
    g.fillStyle='#29575c';g.beginPath();g.arc(x-4,y-1,1.3,0,tau);g.fill();
    g.fillStyle='#ecfcf6';
    for(let k=0;k<3;k++){
      g.beginPath();g.arc(x-11-k*3,y-k*5,1.6-k*.32,0,tau);g.fill();
    }
  }
  g.restore();
}

export function climbingWall({base,sign,block,quad}){
  sign('',1129.34,base+3.071,200.915,0,17.985,.942,{draw:mural,glow:.025,pixelsPerMetre:52});
  block(1129.34,.026,204.6,18.45,.054,1.508,'#338d75','pave');
  block(1129.34,.027,205.365,18.44,.052,.263,'#856e50','metal');
  for(let i=0;i<171;i++){
    const x=1120.14+i*.108;
    quad([[x,.081,205.281],[x+.046,.081,205.281],[x+.046,.081,205.447],[x,.081,205.447]],
      [0,1,0],'#35362a','white');
  }
  for(const x of [1120.35,1129.3,1138.3]){
    for(const h of [0,.63]){
      const y=.189+h;
      quad([[x-.044,y,203.96],[x+.044,y,203.96],[x+.044,y+2.396,200.88],[x-.044,y+2.396,200.88]],
        [0,.79,.613],h?'#f5cc4a':'#664937','white');
    }
    for(let j=0;j<5;j++)block(x,.189+.599*j,203.96-j*.77,.047,.67,.047,'#ebbd35','white');
  }
}

// The collar, crown and outer side wall of each tyre catch the light at
// different angles. Use the same sloping frame as the green panel.
export function tyre(quad,u,y,v,col){
  for(let k=0;k<10;k++){
    const t=k*tau/10,T=(k+1)*tau/10;
    const point=(a,r,h)=>[u+r*Math.cos(a),y+r*.61*Math.sin(a)+.792*h,v-r*.792*Math.sin(a)+.61*h];
    for(const [r,h,R,H] of [[.179,-.021,.215,.138],[.215,.138,.308,.143],[.308,.143,.367,-.013]]){
      const a=(t+T)/2,d=Math.hypot(R-r,H-h),q=(h-H)/d,b=(R-r)/d;
      quad([point(t,r,h),point(t,R,H),point(T,R,H),point(T,r,h)],
        [q*Math.cos(a),.792*b+.61*q*Math.sin(a),.61*b-.792*q*Math.sin(a)],col,'white');
    }
  }
}
