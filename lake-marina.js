// Existing six pairs of timber fingers and 24 pedal boats by the red
// shelter. s is distance along the jetty, t is distance across it.
const k=Math.SQRT1_2,ivory='#f5f0de',wood='#916647',rubber='#3c4546';
export const pierPoint=(s,t)=>[557+(t-s)*k,789-(t+s)*k];
const fingers=Array.from({length:6},(_,i)=>16.5+4.9*i);
export const hull=[[-.64,-1.37],[.64,-1.37],[.80,-1.09],[.8,.75],[.61,1.24],
  [.22,1.49],[-.22,1.49],[-.61,1.24],[-.8,.75],[-.8,-1.09]];

// Ground rises above lake level under the first twelve metres. Keep the
// gangway over the bank and begin mooring only beyond the break of slope.
export function berths(rng){
  const boats=[],r=rng(4),colours=['#da4932','#eab135','#367cbe','#e9e6dc','#e7869f','#38996c'];
  for(const finger of fingers)for(const side of [-1,1])for(const radius of [3.66,7.2]){
    const s=finger-1.48,t=side*radius;
    const point=(u,v)=>pierPoint(s+side*u,t+side*v);
    boats.push({s,t,finger,point,side,colour:colours[r()*6|0],seat:r(),shade:r()<.6});
  }
  return boats;
}

function vessel({buf,lin,box},level,{point,side,colour,shade,seat}){
  const yaw=side>0?Math.PI*.75:-Math.PI*.25;
  const [x,z]=point(0,0),mesh=buf('lakeFleet',x,z);
  const P=(u,v,h)=>{const [a,b]=point(u,v);return [a,level+h,b]};
  const piece=(u,v,h,w,d,H,col,m='white')=>{
    const [a,b]=point(u,v);
    box(m,a,level+h,b,w,H,d,col,yaw);
  };
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  const wall=(a,b,c,d,col)=>{
    const u=b[0]-a[0],v=b[2]-a[2],h=c[1]-b[1],y=v*(c[0]-b[0])-u*(c[2]-b[2]);
    const L=Math.hypot(-v*h,y,u*h);
    mesh.quad(a,b,c,d,[-v*h/L,y/L,u*h/L],uv,lin(col));
  };
  // Each hull actually cuts the water plane. The rub strake, lip and
  // recessed footwell are continuous around the tapered bow.
  const rings=[[.76,-.24],[.986,.215],[1,.29],[.982,.376],[.75,.376],[.67,.184]];
  for(let i=0;i<hull.length;i++){
    const A=hull[i],B=hull[(i+1)%hull.length];
    const edge=([u,v],[r,h])=>P(u*r,v*r,h);
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1],b=rings[j];
      wall(edge(B,a),edge(A,a),edge(A,b),edge(B,b),[colour,rubber,ivory,ivory,'#a3afa9'][j-1]);
    }
  }
  const floor=mesh.nv;
  for(const [u,v] of hull)mesh.v(...P(u*.67,v*.67,.184),0,1,0,u,v,...lin('#768386'));
  for(let i=2;i<hull.length;i++)mesh.tri(floor,floor+i-1,floor+i);
  piece(0,.89,.18,.96,.46,.188,colour);
  piece(0,-.85,.18,1.13,.41,.17,ivory);
  const seatColour=seat>.46?ivory:colour;
  for(const u of [-.294,.294]){
    piece(u,-.29,.175,.526,.47,.211,seatColour);
    piece(u,-.486,.38,.526,.083,.43,seatColour);
    piece(u,.291,.18,.248,.223,.108,rubber);
  }
  piece(0,.332,.181,.064,.072,.423,'#5d686a','metal');
  piece(0,.332,.587,.42,.085,.056,rubber);
  if(!shade)return;
  for(const u of [-.64,.64])for(const v of [-.84,.69])
    piece(u,v,.373,.034,.034,1.31,'#d8e1e2','metal');
  for(const u of [-.811,.811])piece(u,-.12,1.58,.042,2.16,.093,colour);
  for(const d of [-1,1]){
    const u=d*.828;
    mesh.quad(P(0,-1.2,1.82),P(0,.96,1.82),P(u,.96,1.67),P(u,-1.2,1.67),
      [-d*side*.126,.984,-d*side*.126],uv,lin(colour));
  }
}

export function lakeMarina(site,level){
  const {box,cyl,buf,lin,mats,rng}=site;
  // Preserve complete silhouettes beyond the small-detail culling radius.
  mats.lakeFleet=mats.white;
  const boards=buf('plain',547,779);
  const post=(s,t,top,r=.107)=>{
    const [x,z]=pierPoint(s,t);
    cyl('plain',x,level-1.3,z,r,top+1.3,wood,8);
    cyl('metal',x,level+top-.063,z,r+.018,.081,'#45515a',8);
  };
  function platform(s,S,t,T,y,main=false){
    const [x,z]=pierPoint((s+S)/2,(t+T)/2);
    box('plain',x,level+y-.251,z,Math.abs(T-t),.224,S-s,'#674e39',Math.PI/4);
    const n=Math.ceil((main?S-s:Math.abs(T-t))/.259);
    const point=(j,u)=>{
      const [a,b]=pierPoint(s+(S-s)*(main?j/n:u),t+(T-t)*(main?u:j/n));
      return [a,level+y,b];
    };
    for(let j=0;j<n;j++){
      const q=[point(j,0),point(j,1),point(j+1,1),point(j+1,0)];
      boards.quad(...q,[0,1,0],[[0,0],[1,0],[1,.08],[0,.08]],
        lin(['#b08762','#ac8559','#af865b','#bc936b','#aa845e'][j%5]),undefined,[.98,.98,.79,.79]);
    }
  }
  platform(-1.64,42.5,-1.7,1.7,.789,true);
  for(const side of [-1,1]){
    for(let j=0;j<=6;j++)post(-.79+j*2.26,side*1.572,1.78,.083);
    const [x,z]=pierPoint(5.99,side*1.572);
    for(const h of [1.135,1.67])box('plain',x,level+h,z,.093,.084,13.67,wood,Math.PI/4);
    for(const s of fingers){
      platform(s-.455,s+.455,side*1.69,side*9.42,.659);
      for(const t of [1.85,9.25])post(s,t*side,1.18);
    }
  }
  for(const boat of berths(rng))vessel(site,level,boat);
}
