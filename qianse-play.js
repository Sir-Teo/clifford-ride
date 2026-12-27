// The south end of 千色园, beside the bend into 绿怡一街. The play
// surface is level above the footway. The connecting steps face west.
import {playhouses} from './luyi-playhouses.js';
const x0=111.62,x1=120.28,z0=32.86,z1=42.39,y=26.794;
const rise=.167,tread=.342,entry=40.75;
export function playFloor(x,z){
  if(x>x1||z>z1)return;
  if(z<z0){
    if(z>=27.86&&z<29.607&&x>=112.1925&&x<=118.8)return y+2.018;
    if(x>=112.1925&&x<=114.1475&&z>=29.607)
      return y+.208+.181*Math.min(10,Math.floor((32.973-z)/.306));
    return;
  }
  if(x>=x0)return y;
  if(x<x0-3*tread||Math.abs(z-entry)>1.377)return;
  return y-rise*Math.ceil((x0-x)/tread);
}
export function playTerrace({box,solid,cyl,ball,beam,V,ground,walls,buf,lin}){
  const site={box,solid,buf,lin};
  const cream='#dfd8c2',metal='#868579',grey='#a2947d';
  box('pave',(x0+x1)/2,y-1,(z0+z1)/2,x1-x0,1,z1-z0,[1.26,1.13,1.01]);
  playhouses(site,114.913,y,37.948,-Math.PI/2);
  for(let i=1;i<=3;i++){
    const x=x0-(i-.5)*tread;
    box('plain',x,y-.967,entry,tread,.967-i*rise,2.754,cream);
    box('plain',x-.14,y-i*rise,entry,.067,.013,2.749,grey);
  }
  // Keep the planting beds distinct from the path through the arches.
  walls.push([x0,z0,x0,entry-1.36],[x0,entry+1.36,x0,z1],[114.1475,z0,x1,z0]);
  for(const [z,h] of [[z0+.23,2.9],[z0+.4,2.67]]){
    box('plain',117.21,y-.22,z,6.14,h,.32,'#9a9686');
  }
  box('hedge',117.24,y+2.59,z0+.28,6.27,.65,.946,[.83,.87,.72]);
  // Low stair from the upper landing. Paired stainless handrails above
  // the lower solid stringers bend to follow the flight.
  for(let i=0;i<11;i++){
    box('plain',113.17,y-.65,32.82-i*.306,1.955,.858+i*.181,.308,cream);
  }
  for(const s of [-1,1]){
    const x=113.17+s*.947;
    for(const i of [0,5,10]){
      cyl('metal',x,y+.15+i*.181,32.82-i*.306,.029,1.04,metal,8);
    }
    for(const h of [.58,.898,1.19])
      beam('metal',V(x,y+h,32.82),V(x,y+h+1.81,29.76),.045,.045,metal);
    solid(x,31.353,.102,3.396);
  }
  // Return landing and planting screen. Close its exposed edges so
  // the bicycle cannot jump from the top storey into the garden.
  box('plain',115.49625,y-.69,28.7335,6.6075,2.708,1.747,grey);
  box('hedge',116.39,y+2.018,27.914,5.44,.892,.67,[.82,.87,.57]);
  walls.push([112.19,27.86,118.8,27.86],[118.8,27.86,118.8,29.607],
    [118.8,29.607,114.14,29.607],[112.19,27.86,112.19,29.607],
    [x1,z0,x1,z1],[x0,z1,x1,z1]);
  for(const z of [27.89,29.56]){
    for(let i=0;i<(z<28?6:4);i++)cyl('metal',118.74-i*1.29,y+2.018,z,.032,1.013,metal,8);
    for(const h of [2.39,2.71,3.014])
      box('metal',z<28?115.51:116.52,y+h,z,z<28?6.53:4.54,.044,.044,metal);
  }
  // Small ochre rocker beside the gables. Only its broad silhouette
  // and seat are clear enough to read in the panorama.
  const x=115.12,z=34.134,ochre='#cf9e4e';
  cyl('metal',x,y,z,.168,.43,'#493737',9);
  for(let i=0;i<4;i++)cyl('metal',x,y+.055+i*.09,z,.193,.039,'#9c4e35');
  ball('white',x,y+.576,z,.399,ochre,.468);
  box('white',x,y+.709,z+.056,.327,.095,.47,'#8f6042');
  beam('white',V(x,y+.558,z-.235),V(x,y+.962,z-.444),.173,.223,ochre);
  ball('white',x,y+.969,z-.49,.186,ochre,.69);
  for(const s of [-1,1])ball('metal',x+s*.148,y+1,z-.552,.026,'#202327');
  box('metal',x,y+.824,z-.288,.539,.049,.047,'#433e3a');
  solid(x,z-.12,.56,1.147);
  for(const [x,z,colour] of [[111.79,33.18,'#cb942d'],[112.35,42.01,'#295089']]){
    cyl('white',x,y,z,.194,.59,colour);
    cyl('white',x,y+.59,z,.17,.145,'#222b28');
    cyl('white',x,y+.735,z,.267,.152,colour,12,.085);
    solid(x,z,.43,.43);
  }
  const palmX=108.961,palmZ=38.82;
  for(let i=0;i<4;i++){
    const z=33.65+i*1.446;
    box('hedge',110.66,ground(110.66,z)-.21,z,1.946,.86,1.45,[.82,1,.74]);
  }
  return [{k:1,x:palmX,z:palmZ,s:1.16},{k:1,x:116.78,z:41.737,s:.89,y},
    {k:2,x:palmX+.32,z:palmZ-.72,y:ground(palmX,palmZ)+.19,s:.93,c:[.76,1.1,.76]}];
}
