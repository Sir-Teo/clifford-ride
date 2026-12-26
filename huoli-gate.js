// Dynamic Garden. Metres in the local map projection. The short approach
// follows the overhead view between 1座 and 13座. The two canopy heights,
// lettering, planting and street furniture follow the entrance photographs.
const tau=Math.PI*2;
const circle=(x,z,r,n=40)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*tau/n),z+r*Math.sin(i*tau/n)]);
const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
const ring=circle(37.5,-626,11.75),island=circle(37.5,-626,4.64);
const roofs=[[34.75,-612.08,7.85,3.6],[42.04,-612.08,8.6,4.5]];
const lane=[[31.71,-602.43],[31.06,-616.58],[45.34,-617.22],[45.99,-603.09]];
const decks=[lane,ring,rect(37,-646.7,4.82,21.4)];
const tracks=[[[26.9,-621.7],[7,-621.5],2.33],[[48,-621.7],[71,-621.9],2.3],
  [[37,-657.4],[37,-666],1.8]];
export const huoliGateMap={decks,tracks,island,canopies:roofs.map(r=>rect(...r))};

export function blocksHuoliGate({x,z,k}){
  if(x<3||x>74||z< -668||z> -601)return false;
  if(k===3)return x>29&&x<49&&z> -614;
  return (z>=-625.6&&z<=-618.2&&x>=5&&x<73)||
    Math.hypot(x-37.5,z+626)<13||(z> -618&&x>=27&&x<=51)||
    (z< -635&&x>33&&x<41);
}
export function gateLift(x,z){
  if(z> -602||z< -666||x<6||x>72)return 0;
  if(z>=-616.9&&z<=-602.76&&Math.abs(x-38.85-(z+602.76)*.65/14.14)<7.15)return .143;
  if(Math.hypot(x-37.5,z+626)<11.75)return .134;
  if(z< -636&&Math.abs(x-37)<(z< -657.4?1.8:2.41))return z< -657.4?.115:.12;
  for(let i=0;i<2;i++){
    const [[a,b],[u,v],half]=tracks[i];
    const t=(x-a)/(u-a);
    if(t>=0&&t<=1&&Math.abs(z-b-t*(v-b))<half)return .115;
  }
  return 0;
}
export function gatePlants(){
  return [[37.5,-626,1,1.09],[27.6,-613.4,1,.92],[49.1,-614.4,1,1.15],
    [32.4,-640,1,.84],[41.9,-643,1,1.01],[32.6,-649,1,1.07],[41.8,-653,1,.99],
    [32.7,-659,1,.85],[42.1,-662,1,.94]].map(([x,z,k,s])=>({x,z,k,s,lift:x===37.5?.57:0}));
}

function emblem(g,w,h){
  g.save();
  g.scale(w/850,h/136);
  g.fillStyle='#efe1be';g.fillRect(0,0,850,136);
  g.textAlign='center';g.textBaseline='middle';
  for(const [colour,offset] of [['#fff6d3',-2],['#5a3617',3],['#99712d',0]]){
    g.fillStyle=colour;
    g.font='700 72px "Noto Serif SC","Songti SC",serif';
    [...'活力花园'].forEach((ch,i)=>g.fillText(ch,232+126*i+offset,51+offset));
    g.font='bold 26px Georgia,serif';
    [...'DYNAMIC GARDEN'].forEach((ch,i)=>g.fillText(ch,207+33*i+offset,106+offset));
    for(const [x,y,r,s] of [[90,66,-.5,1],[143,34,.3,.54],[58,107,.58,.48],[761,63,.44,.95],[702,98,-.4,.42]]){
      g.save();g.translate(x+offset,y+offset);g.rotate(r);g.scale(s,s);
      for(const a of [-1,1]){
        g.beginPath();g.moveTo(0,2);
        g.bezierCurveTo(a*44,-70,a*65,-7,a*22,2);
        g.bezierCurveTo(a*48,25,a*20,51,0,2);g.fill();
      }
      g.restore();
    }
  }
  g.restore();
}

export function huoliGate({ground,box,cyl,buf,lin,sign,solid,walls}){
  const base=ground(38.5,-612)+.13;
  const stone='#f6f2ea',coal='#303f42',red='#bd3c2c';
  const slab=(x,y,z,w,h,d,col,mat='plain')=>box(mat,x,base+y,z,w,h,d,col);
  const tile=(points,lift,color)=>{
    const q=points.map(([x,z])=>[x,ground(x,z)+lift,z]);
    buf('pave',q[0][0],q[0][2]).quad(...q,[0,1,0],points.map(([x,z])=>[x*.23,z*.23]),lin(color));
  };
  // Divide the paving into short strips to follow the fall from the road.
  function path(a,b,w,Y){
    const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),n=Math.ceil(L/2.6);
    const p=(i,u)=>[a[0]+dx*i/n-dz*u/L,a[1]+dz*i/n+dx*u/L];
    for(let i=0;i<n;i++){
      for(const [u,v,color] of [[-w,-w+.22,'#b3aaa2'],[-w+.22,w-.22,'#cdc5b7'],[w-.22,w,'#b3aaa2']])
        tile([p(i,u),p(i,v),p(i+1,v),p(i+1,u)],Y,color);
    }
  }
  for(const [a,b,w] of tracks)path(a,b,w,.115);
  path([37,-636],[37,-657.4],2.41,.12);
  path([38.85,-602.76],[38.2,-616.9],7.15,.143);
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[X,Z]=ring[(i+1)%ring.length];
    const p=(x,z,r)=>[37.5+(x-37.5)*r,-626+(z+626)*r];
    for(const [a,b,col] of [[.37,.41,'#968779'],[.41,.7,'#d0bdab'],[.7,.965,'#c4b09e'],[.965,1,'#aa9481']])
      tile([p(x,z,a),p(X,Z,a),p(X,Z,b),p(x,z,b)],.134,col);
    walls.push([...island[i],...island[(i+1)%ring.length]]);
  }
  const y=ground(37.5,-626);
  cyl('pave',37.5,y-.31,-626,4.64,.81,'#9b8e80',40);
  cyl('plain',37.5,y+.5,-626,4.45,.073,'#60804a',40);
  for(let i=0;i<24;i++){
    const x=37.5+3.97*Math.cos(i*tau/24),z=-626+3.97*Math.sin(i*tau/24);
    cyl('plain',x,y+.56,z,.55,.31,i%2?'#78943b':'#7c9b42',7,.46);
  }
  // Two offset portals, each with a slit in its roof and a dark reveal.
  for(const [i,[x,z,w,d]] of roofs.entries()){
    const h=i?5.84:5.01;
    for(const s of [-1,1]){
      slab(x,h,z+s*(d-.74)/2,w,.31,.74,stone);
      slab(x,h-.083,z+s*(d-.57)/2,w,.08,.34,coal,'metal');
    }
    for(let u=-w/2+.12;u<w/2;u+=.83)slab(x+u,h,z,.11,.16,d-1.47,stone);
  }
  for(const [x,w,h] of [[31.66,.72,5.1],[38.43,1.17,5.96],[45.29,.79,5.91]]){
    slab(x,-.48,-612,w,h+.48,1.76,stone);
    solid(x,-612,w,1.76);
    slab(x,-.39,-612,w+.18,1,1.91,coal);
    for(const offset of [-.21,.21])slab(x+offset,.69,-611.095,.035,h-.87,.055,'#b2a999');
  }
  slab(42,4.23,-610.89,6.83,1.31,.16,coal);
  sign('',42,base+4.89,-610.797,0,6.58,1.07,{draw:emblem,glow:.49});
  for(const x of [39.41,44.61])slab(x,5.52,-610.9,.075,.36,.09,coal,'metal');
  // Glazed security booth on the central island. Keep the eastern lane
  // open so the rider can continue to the bridge after leaving the guide.
  slab(38.36,-.19,-611.42,2.17,.58,6.69,'#beb8ae','pave');
  solid(38.36,-611.42,2.17,6.69);
  slab(38.36,.39,-611.8,2,1.08,2.84,stone);
  slab(38.36,1.47,-611.8,1.92,1.32,2.77,'#466465','metal');
  for(const dx of [-.95,.95])for(const dz of [-1.38,0,1.38])
    slab(38.36+dx,1.45,-611.8,.084,1.4,.084,coal);
  slab(38.36,2.8,-611.8,2.11,.16,2.99,stone);
  slab(38.4,.39,-608.62,1.9,1.46,.3,stone);
  sign('',38.4,base+1.17,-608.46,0,1.86,.47,{draw:emblem,glow:.35});
  for(const x of [37.08,39.73]){
    slab(x,.16,-609.13,.38,1.21,.46,red,'metal');
    slab(x,1.37,-609.13,.39,.13,.48,'#f7c591');
  }
  for(let j=0;j<12;j++)slab(32.38+j*.4,1.06,-609.13,.404,.098,.13,j%2?red:stone,'metal');
  walls.push([32.18,-609.13,37.2,-609.13]);
  cyl('metal',38.34,base+.39,-609.61,.044,2.55,coal);
  cyl('plain',38.34,base+2.72,-609.61,1.42,.55,'#e4762f',10,.083);
  cyl('plain',38.34,base+2.58,-609.61,1.423,.145,'#cf5623',10);
  for(let i=0;i<6;i++){
    const x=37.59+i*.31,z=-608.29;
    cyl('plain',x,base+.36,z,.121,.21,'#a65232',8,.159);
    cyl('plain',x,base+.57,z,.153,.146,i%2?'#a83223':'#af4037',7,.13);
  }
}
