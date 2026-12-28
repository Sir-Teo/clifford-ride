// 绿怡十五街25号. OSM way 1427825623 supplies the axis-aligned outline,
// address and four storeys. Openings and finishes follow nearby 绿怡居.
import {wallSeed} from './architecture.js';

const uv=[[0,0],[1,0],[1,1],[0,1]],room=uv.map(([u,v])=>[.002+.246*u,.002+.246*v]);
const ivory='#f6f3e8',cream='#e6e0d3',iron='#405450';
export function luyi25({ground,box,buf,lin,sign,solid},p){
  const X=p.map(a=>a[0]),Z=p.map(a=>a[1]),x=(Math.min(...X)+Math.max(...X))/2,
    z=(Math.min(...Z)+Math.max(...Z))/2,w=Math.max(...X)-Math.min(...X),d=Math.max(...Z)-Math.min(...Z);
  const grades=p.flatMap(([a,b],i)=>Array.from({length:12},(_,j)=>{
    const [c,e]=p[(i+1)%4];return ground(a+(c-a)*j/12,b+(e-b)*j/12);
  }));
  const lo=Math.max(...grades)+.2,foot=Math.min(...grades)-.45,pitch=3.1,roof=4*pitch,top=lo+roof+.84;
  const slab=(y,h,lip,c)=>box('plain',x,y,z,w+lip*2,h,d+lip*2,c);
  slab(foot,lo-foot+.34,0,'#b8ad9b');
  slab(lo+.34,roof-.34,0,cream);
  slab(lo+.28,.11,.055,ivory);
  slab(lo+roof-.2,.2,.23,ivory);
  slab(lo+roof,.025,-.16,'#a6a196');

  for(let i=0;i<4;i++){
    const [a,b]=p[i],[c,e]=p[(i+1)%4],L=Math.hypot(c-a,e-b),dx=(c-a)/L,dz=(e-b)/L;
    const nx=-dz,nz=dx,n=[nx,0,nz],angle=Math.atan2(nx,nz),front=nz>.99;
    const point=(u,h,t)=>[(a+c)/2+dx*u+nx*t,lo+h,(b+e)/2+dz*u+nz*t];
    const block=(u,h,t,W,H,D,col,m='plain')=>box(m,...point(u,h,t),W,H,D,col,angle);
    const panel=(u,y,t,W,H,col,m='plain',seed)=>{
      const q=(s,h)=>point(u+s*W/2,y+h,t);
      buf(m,x,z).quad(q(-1,0),q(1,0),q(1,H),q(-1,H),n,seed===undefined?uv:room,lin(col),seed);
    };
    // Coping over a continuous flat deck. Stagger joints at the corners.
    block(0,roof,-.09,L-(dx?0:.36),.76,.18,cream);
    block(0,roof+.76,-.09,L+(dx?.1:-.46),.08,.28,ivory);
    for(let f=0;f<4;f++){
      const y=f*pitch;
      for(const [k,u] of [-.39,-.197,.197,.39].entries()){
        const s=L*u,wide=front&&Math.abs(u)<.3,door=wide&&f>0;
        const W=wide?3.22:2.18,Y=y+(door?.05:.82),H=y+2.52-Y;
        const id=wallSeed(843,i,f*4+k);
        panel(s,Y-.05,.022,W+.12,H+.12,iron);
        panel(s,Y,.045,W,H,['#4a5a60','#4e5d5c','#445957'][id%3],'dquPane',id);
        for(const dir of [-1,1])panel(s+dir*W/6,Y,.059,.052,H,iron);
        panel(s,y+2.09,.061,W,.048,iron);
        if(!door)block(s,Y-.12,.09,W+.26,.09,.2,ivory);
        if(!wide)continue;
        // Pair of open balconies on each upper landing, with rail returns.
        block(s,y+pitch-.18,.58,4.34,.18,1.16,ivory);
        block(s,y+pitch-.125,1.17,4.34,.05,.025,'#b4a184');
        if(!door)continue;
        const rail=buf('rail',x,z),q=(u,t,h)=>point(s+u,y+h,t);
        const run=(a,b,c,d,n,r)=>rail.quad(q(a,b,0),q(c,d,0),q(c,d,1.02),q(a,b,1.02),n,
          [[0,0],[r,0],[r,1],[0,1]],lin(iron));
        run(-2.08,1.08,2.08,1.08,n,4);
        block(s,y+1,1.08,4.26,.066,.08,iron,'metal');
        for(const side of [-1,1]){
          run(side*2.08,0,side*2.08,1.08,[side,0,0],1);
          block(s+side*2.08,y,1.08,.09,1,.09,iron,'metal');
          block(s+side*2.08,y+1,.54,.075,.066,1.08,iron,'metal');
        }
      }
      if(f&&Math.abs(nz)>.99){
        panel(0,y+.11,.028,1.56,2.77,'#688884','foyer');
        panel(0,y+.11,.05,.055,2.77,iron);
        for(const h of [.8,2.22])panel(0,y+h,.06,1.56,.057,iron);
      }
    }
    if(nx<-.99){
      // The west wall above the burgundy border has a metal grille,
      // a cantilevered rainshelf, and horizontal bars on the small windows.
      const sill=ground(a-.22,z)-lo+.08;
      block(0,sill-.21,.1,2.79,3.12,.23,'#dcdcd1');
      panel(0,sill,.232,2.08,2.68,'#394340');
      block(0,sill,.261,.068,2.68,.065,'#a9ada9','metal');
      for(const side of [-1,1]){
        block(side*1.062,sill,.255,.097,2.74,.113,'#a7aca5','metal');
        panel(side*.531,sill+.48,.246,.99,.61,'#959992','metal');
        block(side*.115,sill+.93,.324,.038,.37,.06,'#bbbeb7','metal');
      }
      for(let j=0;j<=16;j++)panel(0,sill+.156*j,.264,2.09,.044,'#929994','metal');
      block(0,sill+2.73,.56,3.36,.165,1.17,'#e4e4d7');
      block(0,sill+2.895,1.137,3.38,.052,.083,'#918d7c');
      for(let f=0;f<4;f++)for(const k of [-.39,-.197,.197,.39]){
        for(let j=0;j<8;j++)panel(L*k,f*pitch+.89+j*.209,.083,2.18,.043,iron);
      }
      for(const side of [-1,1])for(let j=0;j<4;j++){
        const X=a-2.41,Z=z+side*(2.3+1.94*j);
        box('hedge',X,ground(X,Z)-.11,Z,1.17,.69,2.04,[.97,.267,.387]);
      }
    }
    if(!front)continue;
    for(const side of [-1,1]){
      block(side*.91,3,.09,.26,roof-3,.2,ivory);
      block(side*1.18,0,1.01,.34,2.71,.34,ivory);
      block(side*1.18,2.5,1.01,.43,.12,.43,cream);
      solid(x+side*1.18,b+1.01,.34,.34);
      block(side*.12,.85,.15,.045,.44,.09,'#b5a17a','metal');
    }
    block(0,0,.055,1.8,2.54,.12,'#42625c','lobbyGlass');
    block(0,0,.125,.065,2.54,.04,iron,'metal');
    block(0,2.1,.13,1.82,.08,.055,iron,'metal');
    block(0,2.71,.78,3.17,.32,1.56,cream);
    block(0,3.03,.82,3.34,.1,1.64,ivory);
    sign('25',x,lo+2.87,b+1.575,0,.49,.29,{bg:'#245481',fg:'#fff',glow:.33});

    // Graded walk from the hedge gap to the raised entry landing.
    const steps=Math.ceil((lo-ground(x-1,b+2.4))/.16),end=1.39+.29*(steps-1);
    const rise=(lo-ground(x,b+end)-.065)/steps;
    for(let j=0;j<steps;j++){
      const len=j?.29:1.39;
      block(0,foot-lo,1.39+.29*j-len/2,2.84,lo-foot-j*rise,len,j?'#b9b0a3':ivory);
    }
    const path=buf('pave',x,z),at=(s,t)=>[x+s,ground(x+s,b+t)+.065,b+t];
    for(let j=0;j<8;j++){
      // The newly fitted parking strip turns around the last step.
      const h=(3.28-end)/8,t=end+j*h;
      path.quad(at(-.95,t),at(-.95,t+h),at(.95,t+h),at(.95,t),[0,1,0],uv,lin('#ddd5c7'));
    }
  }
  return {lo,top};
}
