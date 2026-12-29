// A fitted straight flight inside the west gallery of 国际楼. This geometry
// and the collision profile share a run, landing heights and guard line.
import {steps,stairRise,hallEnd,floors,lastFloor} from './international-plan.js';
import {pearl,ink,steel,trim,pi} from './school-fittings.js';

const {begin:a,end:b,rise,edge,count}=steps;
const depth=(b-a)/count,mid=(a+b)*.5;
const navy='#153c63',oak='#a5683d',gold='#f2c15d',tread='#d8ceba';

export function gallerySlabs(W,side,storey){
  const upper=storey>0;
  // Three pieces form the opening in both the ceiling and the floor.
  const [n,s]=hallEnd;
  function slab(above,y,h,col){
    const put=(l,r,start,end)=>W.box('plain',(l+r)/2,y,(start+end)/2,r-l,h,end-start,col);
    if(!above){put(0,side,n,s);return}
    put(0,edge,n,a);put(edge,side,n,s);put(0,edge,b,s);
  }
  slab(upper,-.14,.14,'#e4dccc');
  slab(storey<lastFloor,3.28,.14,'#f8f6eb');
  function line(l,r,start,end,accent=false){
    W.box('plain',(l+r)/2,accent?.005:.001,(start+end)/2,r-l,.003,end-start,accent?'#b19579':'#c3bbaa');
  }
  for(let v=n;v<s;v+=.703)line(upper&&v>a&&v<b?edge:0,side,v-.005,v+.005);
  for(const x of [.5,side-.5,...Array.from({length:5},(_,i)=>(i+1)*side/6)]){
    const accent=x===.5||x===side-.5,w=accent?.03:.005;
    if(upper&&x<edge){
      line(x-w,x+w,n,a,accent);line(x-w,x+w,b,s,accent);
    }else line(x-w,x+w,n,s,accent);
  }
}

export function stairwell(W,storey){
  const {box,beam,V,cyl,panel}=W,p=(...args)=>box('plain',...args);
  const width=edge-.16,x=.16+width/2;
  for(let i=0;i<count;i++){
    const z=a+(i+.5)*depth,y=(i+1)*rise/count;
    // Only the first flight has a solid base. Each higher flight
    // leaves a full storey below the same tread for the next walker.
    const foot=storey?y-rise/count-.132:-.02;
    p(x,foot,z,width,y-foot,depth+.001,tread);
    p(x,y-.039,z-.009,width+.015,.041,depth+.019,pearl);
    for(const dz of [.046,.071])
      p(x,y+.002,z-depth/2+dz,width-.08,.004,.014,i===0||i===count-1?gold:'#847e73');
    p(.182,y,z,.053,.119,depth+.001,steel);
  }
  // Trim the cut edges between the floors, closing the ceiling cavity.
  p(edge+.017,3.267,mid,.049,.332,b-a,trim);
  for(const z of [a,b])p(x,3.267,z,width,.332,.042,trim);
  p(.061,3.21,mid,.134,.45,b-a+.28,pearl);
  const rail=(x,a,h,b,H,w,c)=>beam('metal',V(x,h,a),V(x,H,b),w,w,c);
  for(const X of [.284,edge-.065]){
    rail(X,a,.978,b,rise+.978,.067,oak);
    rail(X,a,.777,b,rise+.777,.031,steel);
    for(let i=0;i<=count;i++){
      const z=a+i*depth,y=stairRise(z);
      cyl('metal',X,y,z,.019,.97,steel,7);
      if(i%3===0)cyl('metal',X,y,z,.041,.218,navy,7);
    }
  }
  // The cross rail closes the opening on the last landing only.
  // Elsewhere the next flight starts here, above the previous one.
  const top=storey+1===lastFloor;
  for(let i=0;i<=36;i++){
    const z=a+(b-a)*i/36;
    p(edge+.014,rise,z,.029,1.05,.028,i%6?steel:navy);
  }
  if(top)for(let i=0;i<8;i++)p(.25+i*.196,rise,a,.029,1.05,.029,steel);
  for(const [h,w,c] of [[.094,.048,steel],[1.048,.067,oak]]){
    p(edge+.014,rise+h,mid,w,.052,b-a+.049,c);
    if(top)p(x,rise+h,a,width,.052,w,c);
  }
  // A flight directory, floor medallions, and arrow blades readable
  // from the middle of the corridor, all on a single small sheet.
  W.art('stairSigns',768,768,g=>{
    g.textAlign='center';g.textBaseline='middle';
    for(let i=0;i<4;i++){
      const top=i*128+(i>=2?256:0);
      g.fillStyle=navy;g.fillRect(0,top,768,126);
      g.fillStyle=gold;g.fillRect(0,top+118,768,8);
      // The side facing the steps names the level just reached.
      const target=storey+(i===0||i===3?1:0);
      g.font='bold 66px sans-serif';g.fillText((i>=2?'':i?'↓  ':'↑  ')+(target+1)+'F',109,top+61);
      g.fillStyle=pearl;g.font='bold 43px sans-serif';
      const label=target?floors[target].map(d=>d.no).join('    '):'大厅    EXIT    104 – 108';
      g.fillText(label,477,top+63,533);
    }
    for(const k of [0,1]){
      g.fillStyle=k?'#227165':navy;g.fillRect(k*256,256,256,256);
      g.fillStyle=pearl;g.font='bold 130px sans-serif';g.fillText((storey+k+1)+'F',128+k*256,364);
      g.font='bold 34px sans-serif';g.fillText(storey+k?'GALLERY':'LOBBY',128+k*256,466);
    }
    g.fillStyle=ink;g.fillRect(512,256,256,256);
    g.fillStyle=gold;
    for(let i=0;i<4;i++)g.fillRect(538+i*51,440-i*51,52,29+51*i);
  },true);
  const cut=(x,y,w,h)=>[[x,y+h],[x+w,y+h],[x+w,y],[x,y]].map(([u,v])=>[u/768,1-v/768]);
  for(const i of [0,1]){
    const z=i?b+.988:a-1.136,h=i*rise;
    for(const u of [1.45,3.05])p(u,h+2.92,z,.023,.357,.023,steel);
    p(2.25,h+2.532,z,2.515,.432,.069,navy);
    for(const k of [-1,1]){
      const arriving=k===(i?-1:1);
      panel('stairSigns',2.25,h+2.541,z+.039*k,2.482,.41,k===1?0:pi,pearl,
        cut(0,128*i+(arriving?512:0),768,126));
    }
    p(.184,h+1.127,z,.098,.822,.819,navy);
    panel('stairSigns',.236,h+1.14,z,.79,.79,pi/2,pearl,cut(i*256,256,255,255));
  }
  if(storey)return;
  p(x,1.06,b+.046,.939,.939,.091,ink);
  panel('stairSigns',x,1.079,b+.094,.897,.897,0,pearl,cut(512,256,255,255));
}
