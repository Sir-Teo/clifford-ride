// Gate 1 and the Administration forecourt. See docs/forecourt-film.md.
import {beds,gate,drivePier,fieldWalk,walkAxis,noticeBed,gateLanding,schoolGatehouses,piers,mast,entryPalms,X,Z,galleryPair,tileEdge} from './academy-entrance-plan.js';

let stone,turf,columns,rings,tiles,palms,galleries,posts;
function prepare(){
  stone=new Path2D();
  turf=new Path2D();
  columns=new Path2D();
  rings=new Path2D();
  const {x,north,south,width,depth}=schoolGatehouses;
  for(const z of [north,south])columns.rect(x-width/2,z-depth/2,width,depth);
  turf.ellipse(noticeBed.x,noticeBed.z,1.18,1.727,0,0,7);
  const g=gateLanding;
  stone.rect(g.x,g.z-g.half,g.end-g.x,2*g.half);
  stone.moveTo(246.8,walkAxis(246.8)-1.74);
  stone.lineTo(278,walkAxis(278)-1.74);
  stone.lineTo(278,walkAxis(278)+1.74);
  stone.lineTo(246.8,walkAxis(246.8)+1.74);stone.closePath();
  for(const side of [-1,1]){
    const at=u=>g.z+side*u;
    beds.outline.forEach(([x,u],i)=>i?turf.lineTo(x,at(u)):turf.moveTo(x,at(u)));turf.closePath();
    columns.rect(257.27,Math.min(at(3.65),at(17.35)),.25,13.7);
    columns.rect(g.x,at(3.3),g.end-g.x,.14);
    for(const u of piers)for(const v of [-1,1])
      columns.rect(gate.x+v-.27,at(u)-.27,.54,.54);
    for(const u of [18.95,25.8])columns.rect(drivePier.x-.2,at(u)-.2,.4,.4);
  }
  // Both walks reach the north arm of the drive beside the bus yard.
  stone.rect(263,-202,4,24);
  stone.rect(274,-306.45,2.6,134);
  stone.rect(272.5,-286,4.63,84);
  stone.rect(280.65,-179.45,54,54);
  stone.rect(277.65,Z-4,64,8);
  stone.rect(X-8,-186.45,16,8);
  for(const r of [3.9,7]){
    rings.moveTo(X+r,Z);rings.arc(X,Z,r,0,2*Math.PI);
  }
  turf.moveTo(X+3.05,Z);turf.arc(X,Z,3.05,0,2*Math.PI);
  // Clip the four lawn sectors to the actual 6.54 m wide walks.
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2,b=a+Math.PI/2,inner=7.51,outer=20.36;
    const u=Math.asin(3.27/outer),v=Math.asin(3.27/inner);
    turf.moveTo(X+outer*Math.cos(a+u),Z+outer*Math.sin(a+u));
    turf.arc(X,Z,outer,a+u,b-u);
    turf.arc(X,Z,inner,b-v,a+v,true);turf.closePath();
  }
}
export function drawEntrance(g,s){
  if(!stone)prepare();
  g.fillStyle='#9ab57e';g.beginPath();g.ellipse(268,-155,3.7,12,0,0,7);g.fill();
  g.fillStyle=s<1?'#dfc6a5':'#f1dfc6';g.fill(stone);
  g.fillStyle='#9abb76';g.fill(turf);
  g.fillStyle='#778886';g.fill(columns);
  g.fillStyle='#b37262';g.fillRect(mast.x-1.8,mast.z-2.35,3.25,4.7);
  if(s<1.5)return;
  // Fan the blue and cream cases out from the pole beside the zebra.
  if(s>=4){
    const {x,z}=noticeBed;
    g.lineWidth=.38;
    g.strokeStyle='#3685ad';g.beginPath();g.moveTo(x-.76,z-1.5);g.lineTo(x-.26,z-.17);g.stroke();
    g.strokeStyle='#fff7de';g.beginPath();g.moveTo(x-.76,z+1.5);g.lineTo(x-.26,z+.17);g.stroke();
    g.fillStyle='#445657';g.fillRect(x-.82,z-.2,.4,.4);
  }
  if(!tiles){
    galleries=new Path2D();posts=new Path2D();
    for(const side of [-1,1])for(const south of [false,true]){
      galleries.moveTo(...tileEdge(side,-.125,-.41,south));
      for(let i=0;i<=7;i++)galleries.lineTo(...tileEdge(side,i,-.41,south));
      for(let i=7;i>=0;i--)galleries.lineTo(...tileEdge(side,i,3.11,south));
      galleries.lineTo(...tileEdge(side,-.125,3.11,south));galleries.closePath();
      for(let i=0;i<7;i++)for(const [x,z] of galleryPair(side,i,south)){
        posts.moveTo(x+.235,z);posts.arc(x,z,.235,0,2*Math.PI);
      }
    }
    palms=new Path2D();
    for(const [x,z] of entryPalms){
      palms.moveTo(x+1.2,z);palms.arc(x,z,1.2,0,2*Math.PI);
    }
    tiles=new Path2D();
    for(const k of [-1,1]){
      for(const t of [-2.53,2.2]){
        tiles.rect(X+t,Z+6.7*k,.33,14.02*k);
        tiles.rect(X+6.7*k,Z+t,14.02*k,.33);
      }
      for(let i=0;i<4;i++){
        const v=k*(7.26+4.29*i);
        tiles.rect(X-2.53,Z+v,5.06,.33);
        tiles.rect(X+v,Z-2.53,.33,5.06);
      }
    }
  }
  g.fillStyle='#cfb695';g.fill(galleries);
  g.fillStyle='#625c52';g.fill(posts);
  g.fillStyle='#cb967b';g.fill(tiles);
  g.lineWidth=.26;g.strokeStyle='#c79679';g.stroke(rings);
  g.lineWidth=.16;g.strokeStyle='#7f995f';g.stroke(turf);
  g.fillStyle='#608759';g.fill(palms);
  g.fillStyle='#f6dfa1';g.beginPath();g.arc(mast.x,mast.z,.44,0,7);g.fill();
}

let fieldPath;
export function drawFieldWalk(g,s){
  if(!fieldPath){
    fieldPath=new Path2D();
    fieldPath.moveTo(...fieldWalk[0]);
    for(const [x,z] of fieldWalk.slice(1))fieldPath.lineTo(x,z);
  }
  g.save();
  g.lineJoin='round';
  g.lineWidth=2.6;
  g.strokeStyle='#c7ab8b';
  g.stroke(fieldPath);
  g.lineWidth=s<1.5?1.85:2.24;
  g.strokeStyle='#f3e1c9';
  g.stroke(fieldPath);
  g.restore();
}
