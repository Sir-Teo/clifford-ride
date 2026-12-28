// North 千色园. The tiled bay behind the zebra is closed at its back.
// The 20, no-horn and pedestrian discs all face the northbound rider.
import {speed20} from './aqu-corner.js';
import {family} from './qianse-sun.js';
import {eastKerb,gardenLantern,northBay} from './qianse-edge.js';

const [north,south,depth]=northBay;
const tileY=(ground,x,z)=>ground(x,z)+.257;
export function recessFloor(x,z,ground){
  if(z<north||z>south||x<105||x>108)return;
  const face=eastKerb(z);
  if(x>=face-.16401&&x<=face+depth+.00001)return tileY(ground,x,z);
}

function noHorn(g,w,h){
  g.scale(w/100,h/100);
  for(const [r,c] of [[50,'#818786'],[49,'#b5312f'],[41,'#f6f5ea']]){
    g.fillStyle=c;g.beginPath();g.arc(50,50,r,0,2*Math.PI);g.fill();
  }
  g.fillStyle=g.strokeStyle='#232728';
  g.beginPath();g.moveTo(24,26);g.lineTo(41,41);g.lineTo(41,48);
  g.lineTo(24,62);g.fill();
  g.lineCap='round';g.lineWidth=4;
  g.beginPath();g.moveTo(37,43);g.lineTo(66,43);g.arc(66,55,12,-Math.PI/2,Math.PI/2);
  g.lineTo(46,67);g.arc(46,61,6,Math.PI/2,Math.PI*1.5);g.lineTo(83,55);g.stroke();
  g.strokeStyle='#b5312f';g.lineWidth=8;
  g.beginPath();g.moveTo(19,18);g.lineTo(80,82);g.stroke();
}

function stack({ground,buf,lin,sign,box,cyl,solid}){
  const x=105.21,z=-515.94,y=ground(x,z),angle=-.415;
  const nx=Math.sin(angle),nz=Math.cos(angle),teal='#398277';
  cyl('metal',x,y+.095,z,.045,2.916,teal,10);
  cyl('metal',x,y+.249,z,.073,.147,'#395f59',10,.063);
  solid(x,z,.099,.099);
  const plate=buf('metal',x,z),silver=lin('#a0a69e');
  for(const [i,draw] of [family,noHorn,speed20].entries()){
    const h=y+1.537+.707*i,r=.328;
    const a=x+nx*.084,b=z+nz*.084;
    sign('',a+nx*.009,h,b+nz*.009,angle,2*r,2*r,
      {draw,pixelsPerMetre:200,day:.054,glow:.142,streetPlate:true});
    const vertex=(u,v)=>plate.v(a+nz*u,h+v,b-nx*u,-nx,0,-nz,0,0,...silver);
    const centre=vertex(0,0);
    for(let j=0;j<=32;j++){
      const p=j*Math.PI/16,k=vertex(r*Math.cos(p),r*Math.sin(p));
      if(j)plate.tri(centre,k-1,k);
    }
    for(const offset of [-.123,.123])
      box('metal',x+nx*.062,h+offset,z+nz*.062,.429,.032,.034,'#58635d',angle);
  }
}

function threshold({ground,buf,box}){
  const p=buf('pave',106,north),axis=(x,z)=>[x,tileY(ground,x,z),z];
  // Pink and grey flags and a dark rectangular cover near the north end.
  const pt=(u,v)=>{
    const z=north+(south-north)*v/18;
    return axis(eastKerb(z)-.164+(depth+.164)*u/4,z);
  };
  for(let v=0;v<18;v++)for(let u=0;u<4;u++){
    const points=[pt(u,v),pt(u+1,v),pt(u+1,v+1),pt(u,v+1)];
    p.quad(...points,[0,1,0],points.map(([x,,z])=>[x*.76,z*.76]),
      (u+v)%3?[1.32,1.12,1.01]:[1.17,1.08,1.07],undefined,[.91,1,.99,.89]);
  }
  const [x,y,z]=pt(2.65,4.6);
  box('metal',x,y-.007,z,.354,.016,.374,'#695f52');
  for(let i=-3;i<=3;i++)box('metal',x+i*.044,y+.009,z,.02,.005,.297,'#3b3835');
  // The plaque has a black pictogram on a yellow block at left. Only
  // the lines of lettering on the green panel are distinguishable.
  const u=-521.62,X=eastKerb(u)+depth,Y=ground(X,u)+1.017;
  box('metal',X-.019,Y-.112,u,.028,.234,.444,'#1c4731');
  box('white',X-.038,Y-.083,u-.129,.013,.177,.138,'#e8c456');
  box('white',X-.046,Y-.065,u-.129,.015,.086,.083,'#353429');
  for(const s of [-1,1])box('white',X-.047,Y+.017,u-.129+.021*s,.016,.021,.069,'#353429',0,-.63*s);
  for(const j of [-1,1])box('white',X-.036,Y+.041*j,u+.082,.01,.019,j<0?.213:.124,'#bdc1a0');
}

function blueBin({ground,box,cyl,solid}){
  const x=105.28,z=-517.94,y=ground(x,z)+.258,blue='#273347';
  box('white',x,y+.077,z,.46,.696,.439,blue);
  box('white',x,y+.773,z,.511,.068,.49,'#354257');
  box('metal',x-.259,y+.754,z,.047,.052,.239,'#191e2e');
  for(const s of [-1,1]){
    cyl('plain',x+.157,y,z+s*.202,.066,.138,'#1e2227',8);
    box('white',x-.238,y+.422,z+.045*s,.014,.081,.035,'#afa998',0,.5*s);
  }
  solid(x,z,.494,.484);
}

export function northRecess(W){
  stack(W);threshold(W);blueBin(W);
  gardenLantern(W,-537.18);
}
