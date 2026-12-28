// North 千色园. The tiled bay behind the zebra is closed at its back.
// The 20, no-horn and pedestrian discs all face the northbound rider.
import {schoolDiscs} from './school-discs.js';
import {family} from './qianse-sun.js';
import {eastKerb,gardenLantern,northBay} from './qianse-edge.js';

const [north,south,depth]=northBay;
const tileY=(ground,x,z)=>ground(x,z)+.257;
export function recessFloor(x,z,ground){
  if(z<north||z>south||x<105||x>108)return;
  const face=eastKerb(z);
  if(x>=face-.16401&&x<=face+depth+.00001)return tileY(ground,x,z);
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
  schoolDiscs(W,105.21,-515.94,-.415,family);threshold(W);blueBin(W);
  gardenLantern(W,-537.18);
}
