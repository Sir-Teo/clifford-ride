// The south end of 千色园, beside the bend into 绿怡一街. The play
// surface is level above the footway. The connecting steps face west.
import {playhouses} from './luyi-playhouses.js';
import {playSlide} from './qianse-slide.js';
const x0=111.62,x1=120.28,z0=32.86,z1=51.94,y=26.794;
const east=127.67,turn=41.06,corner=45.477;
const west=z=>x0+Math.max(0,z-corner)*.377;
const rise=.167,tread=.342,entry=44.1;
export function playFloor(x,z){
  if(x>(z<turn?x1:east)||z>z1)return;
  if(z<z0){
    if(z>=27.86&&z<29.607&&x>=112.1925&&x<=118.8)return y+2.018;
    if(x>=112.1925&&x<=114.1475&&z>=29.607)
      return y+.208+.181*Math.min(10,Math.floor((32.973-z)/.306));
    return;
  }
  if(x>=west(z))return y;
  if(x<x0-3*tread||Math.abs(z-entry)>1.377)return;
  return y-rise*Math.ceil((x0-x)/tread);
}
export function playTerrace(W){
  const {box,solid,cyl,ball,beam,V,ground,walls,buf}=W;
  const cream='#dfd8c2',metal='#868579',grey='#a2947d';
  box('pave',(x0+x1)/2,y-1,(z0+turn)/2,x1-x0,1,turn-z0,[1.26,1.13,1.01]);
  box('pave',(x0+east)/2,y-.955,(corner+turn)/2,east-x0,.955,corner-turn,[1.26,1.13,1.01]);
  // Follow the outside of the planted return to the zebra.
  const court=buf('pave',119,48),point=z=>[west(z),y,z],uv=[[0,0],[0,1],[1,1],[1,0]];
  const P=[point(corner),point(z1),[east,y,z1],[east,y,corner]];
  court.quad(...P,[0,1,0],P.map(([x,,z])=>[x*.204,z*.204]),[1.24,1.13,1.01]);
  for(let i=0;i<3;i++){
    const [x,,z]=P[i],[X,,Z]=P[i+1],d=Math.hypot(X-x,Z-z);
    const strip=i===0?buf('parkTiles',x,z):court;
    const tile=[[0,0],[d*.374,0],[d*.374,1],[0,1]];
    strip.quad([x,y-1,z],[X,y-1,Z],P[i+1],P[i],[(z-Z)/d,0,(X-x)/d],tile,[.97,.95,.91]);
  }
  // The rounded light paving edge is visible below the bin in the
  // side views. Keep the approach flush, including the sides of the seat.
  const trim=buf('plain',117.25,44.8);
  for(let i=0;i<24;i++){
    const at=(j,d)=>{
      const a=Math.PI*(j/24-.5);
      return [119.12-(3.86+d)*Math.cos(a),y+.009,44.8+(4.35+d)*Math.sin(a)];
    };
    trim.quad(at(i,0),at(i,.11),at(i+1,.11),at(i+1,0),[0,1,0],uv,[.426,.359,.29]);
  }
  // Leave the rise at the top of the approach paved like the two
  // visible risers, including the lip where the level terrace begins.
  // One tile per riser, two courses along each tread. Use the
  // existing wall atlas and leave the walkable heights unchanged.
  const tiles=buf('parkTiles',x0,entry);
  const edge=(x,h,s)=>[x,h,entry+s*1.377];
  const face=(x,h)=>tiles.quad(edge(x,h,-1),edge(x,h,1),edge(x,h+rise,1),edge(x,h+rise,-1),
    [-1,0,0],[[0,.375],[1,.375],[1,.5],[0,.5]],[.89,.88,.85]);
  face(x0-.004,y-rise);
  playhouses(W,117.25,y,43.75,-Math.PI/2,true);
  playSlide(W);
  // The middle portal shelters a low stone seat. The green bays
  // either side are open, with six square flags along the front.
  box('plain',117.25,y+.384,44.8,.486,.113,1.41,'#d4c8b2');
  for(const z of [44.303,45.297])box('plain',117.25,y,z,.338,.388,.176,'#ad9e89');
  solid(117.25,44.8,.49,1.41);
  for(let i=0;i<6;i++){
    const z=43.586+.407*i;
    trim.quad([115.451,y+.012,z],[115.451,y+.012,z+.386],[116.015,y+.012,z+.386],
      [116.015,y+.012,z],[0,1,0],uv,[.72,.643,.509]);
  }
  // Yellow three-panel board beside the blue litter bin. The face is
  // overexposed and carries no readable lettering in these views.
  for(const z of [48.94,49.98])cyl('metal',116.17,y,z,.028,1.961,'#45514b',8);
  for(let i=0;i<3;i++){
    box('metal',116.17,y+.45+i*.503,49.46,.067,.477,1.032,'#54605a');
    box('plain',116.13,y+.485+i*.503,49.46,.027,.411,.948,'#edce6b');
  }
  solid(116.17,49.46,.09,1.112);
  for(let i=1;i<=3;i++){
    const x=x0-(i-.5)*tread;
    box('plain',x,y-.967,entry,tread,.967-i*rise,2.754,cream);
    const low=x0-i*tread,high=low+tread,h=y-i*rise;
    tiles.quad(edge(low,h+.003,-1),edge(low,h+.003,1),edge(high,h+.003,1),edge(high,h+.003,-1),
      [0,1,0],[[0,.5],[1,.5],[1,.75],[0,.75]],[1.21,1.16,1.09]);
    face(low-.004,h-rise);
  }
  // Keep the planting beds distinct from the path through the arches.
  walls.push([x0,z0,x0,entry-1.377],[x0,corner,west(z1),z1],[114.1475,z0,x1,z0]);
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
    [x1,z0,x1,turn],[x1,turn,east,turn],[east,turn,east,z1],[west(z1),z1,east,z1]);
  // A visible border follows the low edge, including the return
  // behind the climbing frame. Leave a clear run beyond the chute.
  for(const [x,z,w,d] of [[x1,37,.22,8.26],[123.975,turn,7.39,.22],
    [east,46.50,.22,10.88],[120.86,z1,13.62,.22]])
    box('hedge',x,y-.26,z,w,.747,d,[.62,.87,.68]);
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
  for(const [x,z,colour] of [[111.79,33.18,'#cb942d'],[116.77,48.41,'#295089']]){
    cyl('white',x,y,z,.194,.59,colour,9);
    cyl('white',x,y+.59,z,.17,.145,'#222b28',9);
    if(z>40)box('plain',x-.17,y+.635,z,.012,.048,.106,cream);
    cyl('white',x,y+.735,z,.267,.152,colour,12,.085);
    solid(x,z,.43,.43);
  }
  const palmX=111.453,palmZ=42.36;
  for(let i=0;i<4;i++){
    const z=33.65+i*1.446;
    box('hedge',110.66,ground(110.66,z)-.21,z,1.946,.86,1.45,[.82,1,.74]);
  }
  return [{k:1,x:palmX,z:palmZ,s:1.06},{k:1,x:110.82,z:36.87,s:.89},
    {k:2,x:palmX+.32,z:palmZ-.72,y,s:.93,c:[.76,1.1,.76]}];
}
