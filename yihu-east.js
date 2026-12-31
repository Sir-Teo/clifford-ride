// East end of 倚湖湾, photographed from 倚湖路 and the 8/9 drive.
import {frontage,bins} from './yihu-service.js';
import {eastBrick} from './yihu-junction.js';
import {yards,lots,eastEdge,sevenRoof} from './yihu-east-plan.js';
import {crest,digit} from './yihu-one-garden.js';
import {blooms} from './yihu-pair-garden.js';
import {speedDisc,chain,patch} from './yihu-drive-garden.js';
import {globe} from './lakeside-verge.js';

const uv=[[0,0],[1,0],[1,1],[0,1]],lane=[.388,.362,.337];
const iron='#282929',black=[.026,.019,.024],gold=[.848,.476,.026];
function paving(W){
  const {buf,ground}=W;
  for(const [a,b,start] of yards){
    const B=buf('lane',a,start),cols=Math.ceil(b-a),rows=Math.ceil(eastEdge(a)-start);
    const p=(i,j)=>{
      const x=a+(b-a)*i/cols,z=start+(eastEdge(x)-start)*j/rows;
      return [x,ground(x,z)+.12,z];
    };
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const q=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];
      B.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.65,z*.65]),lane);
    }
  }
  for(const [a,b,c,d] of lots){
    const x=(a+b)/2,z=(c+d)/2;
    patch(W,x,z,b-a,d-c,[.314,.299,.224]);
    // Perforated blocks stop just short of the drain at the lane edge.
    if(a===504.03&&c<890)continue;
    const B=buf('plain',x,z);
    for(let j=0;c+j*.353<d-.36;j++)for(let i=0;a+i*.349<b-.414;i++){
      const u=a+.174+i*.349+(j%2)*.082,v=c+.2+j*.353;
      const point=(s,t)=>[u+s,ground(u+s,v+t)+.126,v+t];
      B.quad(point(-.127,0),point(0,.121),point(.127,0),point(0,-.121),[0,1,0],uv,
        (i+3*j)%4?[.113,.122,.042]:[.148,.113,.072]);
    }
  }
  eastBrick(W);
}

function shrubs(items,x,X,z,size=.94){
  const count=Math.ceil((X-x)/.59);
  for(let j=0;j<count;j++){
    const u=x+(X-x)*(j+.5)/count;
    items.push({k:2,x:u,z:z+.066*Math.sin(u*12),lift:.117,s:size*(1+.064*Math.sin(j*17)),
      c:j%3?[.716,.902,.29]:[.914,.913,.245]});
  }
}
function palms(W,items,x,z,width,depth,n){
  const {ground,buf,walls,cyl,lin}=W;
  // The low chartreuse border sits in front of the taller palm bed.
  // Keep the original walk boundary, but join the visible courses on the grade.
  for(let i=0;i<28;i++){
    const t=(i+.5)/14-1,w=width/28,u=x+t*width/2,d=depth*Math.sqrt(1-t**6);
    for(const s of [-1,1])walls.push([u-w/2,z+s*d/2,u+w/2,z+s*d/2]);
  }
  const stone=buf('plain',x,z),leaf=buf('hedge',x,z);
  const kerb=lin('#938679'),low=lin(n===9?'#769748':'#bed550'),high=lin(n===9?'#49672b':'#46592c');
  const bands=[[stone,kerb],[stone,kerb],[leaf,low],[leaf,low],[leaf,high],
    [leaf,high],[leaf,high],[stone,kerb],[stone,kerb]];
  let prev;
  for(let i=0;i<=16;i++){
    const t=i/8-1,u=x+t*width/2,y=ground(u,z),d=depth*Math.sqrt(1-(t*27/28)**6);
    const p=(v,h)=>[u,y+h,z+d*v];
    const row=[p(.5,.041),p(.5,.203),p(.474,.203),p(.474,.417),p(.15,.417),
      p(.15,.543),p(-.455,.543),p(-.455,.203),p(-.5,.203),p(-.5,.041)];
    if(prev)bands.forEach(([B,col],j)=>{
      const a=prev[j],b=row[j],c=row[j+1],e=prev[j+1];
      const dy=c[1]-b[1],dz=c[2]-b[2],dx=b[0]-a[0];
      const nx=((b[1]-a[1])*dz-(b[2]-a[2])*dy)/dx,k=1/Math.hypot(nx,dy,dz);
      const v=dy?1:2;
      B.quad(a,b,c,e,[nx*k,-dz*k,dy*k],[a,b,c,e].map(q=>[q[0]/3,q[v]/3]),col);
    });
    if(i===0||i===16){
      const end=(B,col,a,b,c,e)=>B.quad(...(i?[e,c,b,a]:[a,b,c,e]),[t,0,0],uv,col);
      end(stone,kerb,row[0],row[1],row[8],row[9]);
      end(leaf,low,row[2],row[3],row[4],p(.15,.203));
      end(leaf,high,p(.15,.203),row[5],row[6],row[7]);
    }
    prev=row;
  }
  crest(W,x,z+.141,n);
  for(const s of [-1,1]){
    items.push({x:x+s*width*.381,z:z-.107,k:1,s:n===7?.914:1.013,azimuth:s,stretch:1.054,lift:.17});
    const u=x+s*2.054,v=z+.26,y=ground(u,v);
    cyl('metal',u,y+.311,v,.076,.331,iron,9);
    cyl('shoreLens',u,y+.637,v,.073,.079,'#f7edbc',9);
    cyl('metal',u,y+.714,v,.087,.047,iron,9);
  }
}

function eastDoors(W,items){
  const {ground,box,cyl,solid}=W;
  palms(W,items,415.55,916.245,6.48,1.038,7);
  palms(W,items,469.75,914.427,10.14,1.605,8);
  palms(W,items,533.1,915.793,8.641,1.487,9);
  for(const [x,z] of [[429.758,914.33],[455.722,915.438],[484.961,913.839],
    [511.28,909.56],[546.836,914.891]])globe(W,x,z);
  const u=481.6,v=915.16;
  for(const [x,z] of [[429.078,914.12],[457.574,915.839],[u,v]])blooms(W,x,z);
  // Two shadow lines and narrow vertical boards on the street face of
  // the flower tub by the red car. Its rim stands behind the kerb line.
  const foot=ground(u,v)+.108;
  box('plain',u,foot+.667,v,.761,.045,.748,'#69362e');
  box('plain',u,foot+.735,v,.74,.026,.734,'#50251d');
  for(let j=-2;j<=2;j++)
    box('plain',u+.116*j,foot+.021,v+.348,.013,.64,.01,'#6b3329');
  // The May 2017 frames put the hydrant among yellow-green leaves,
  // beyond the globe, with a thin return chain to the first post.
  const bed=ground(430.02,914.44);
  box('plain',430.02,bed+.065,914.44,1.318,.139,.528,'#938679');
  box('hedge',430.02,bed+.198,914.44,1.293,.226,.51,'#b1c54a');
  // White hood and junction box on the short post beside the lamp.
  box('metal',429.444,bed+.157,914.499,.046,2.215,.046,'#888373');
  box('metal',429.521,bed+1.937,914.499,.146,.213,.112,'#c3bebb');
  box('metal',429.409,bed+2.282,914.554,.124,.103,.212,'#d9d7c9',-.641,.19);
  box('metal',429.338,bed+2.279,914.647,.074,.079,.04,'#3e4848',-.641,.19);
  const x=430.291,z=914.578,y=ground(x,z);
  cyl('metal',x,y+.106,z,.082,.523,'#b92319',10);
  box('metal',x,y+.424,z,.364,.115,.121,'#b02923');
  cyl('metal',x,y+.612,z,.111,.081,'#d52e25',10,.039);
  solid(430.02,914.44,1.318,.528);
  const B=W.buf('metal',x,z);
  const end=ground(431.38,916.534)+.697;
  const point=(t,h)=>[x+t*(431.38-x),y+.58+(end-y-.58)*t-.39*t*(1-t)+h,z+t*(916.534-z)];
  for(let i=0;i<8;i++){
    const a=i/8,b=(i+1)/8,face=[point(a,0),point(b,0),point(b,.023),point(a,.023)];
    const tint=i%4<2?[.83,.82,.78]:[.64,.05,.041];
    B.quad(...face,[-.874,0,.487],uv,tint);
    B.quad(...face.reverse(),[.874,0,-.487],uv,tint);
  }
  W.walls.push([x,z,431.38,916.534]);
  // Five scooters in alternating directions at 8 and two small groups
  // behind the dark wall openings to either side of 9.
  for(const [i,c] of [black,gold,black,gold,[.046,.067,.324]].entries())
    items.push({x:467.02+i*1.354,z:916.23+.081*Math.cos(i*4),k:5,s:[-.32,3.26,-.12,3.42,-.71][i],c});
  for(const [a,z] of [[519.276,914.367],[544.193,914.098]])for(let j=0;j<3;j++)
    items.push({x:a+j*1.08,z:z+.12*j,k:5,s:.321-.176*j,c:j?black:[.348,.042,.044]});
  for(const [a,b,z] of [[430.48,431.584,914.472],[433.15,434.196,914.566],
    [436.053,437.633,914.421],[439.357,445.72,914.468],[448.917,450.383,914.509],
    [452.693,453.451,914.417],[455.303,457.615,914.462],[459.2,464.84,911.606],
    [475.1,481.024,911.13],[520.17,528.61,913.393],[537.223,545.33,912.782]])
    shrubs(items,a,b,z);
  // Linked weighted feet along the tiled building and the 9座 island.
  for(const [a,b,z,n] of [[431.38,455.549,916.534,9],[523.109,542.772,916.892,7]]){
    for(let i=0;i<n;i++)chain(W,a+(b-a)*i/n,a+(b-a)*(i+1)/n,z,true,true);
  }
  for(const [x,z] of [[429.517,913.56],[456.056,913.724],[523.483,913.697],[542.01,913.014]])
    items.push({k:0,x,z,s:.562,crown:0,lift:.084});
}

// The street-facing sash slides to the left at both booths. The two
// numbers are on opposite sides of the plaque. See docs/yihu-rise.md.
export function guardHouse({ground,buf,box,solid,walls},x,z,number){
  const east=number===57,side=east?1:-1;
  const y=ground(x,z),B=buf('plain',x,z),glass=buf('metal',x,z);
  const cream='#e8e0ce',trim=[.983,.927,.847],red=[.386,.022,.012];
  const part=(u,h,v,w,H,d,c=cream)=>box('plain',x+u,y+h,z+v,w,H,d,c);
  solid(x,z,1.62,1.54);
  part(0,-.24,0,1.71,.37,1.63,'#978e83');
  part(0,.12,0,1.52,2.33,1.48);
  for(const [a,b] of [[0,-1],[-1,0],[1,0],[0,1]]){
    const front=b===side,d=b?.749:.769,N=[a,0,b];
    const p=(u,h,v)=>[x+b*u+a*v,y+h,z-a*u+b*v];
    function face(u,h,w,H,v,col=trim,batch=B){
      batch.quad(p(u,h,v),p(u+w,h,v),p(u+w,h+H,v),p(u,h+H,v),N,uv,col);
    }
    for(const u of [-.636,.584])face(u,.19,.052,1.977,d);
    for(const h of [.19,.53,.868,2.117])face(-.584,h,1.168,.05,d);
    for(const h of [.24,.58])face(-.582,h,1.164,.287,d,[.627,.574,.487]);
    face(-.584,.918,1.168,1.199,d,[.037,.048,.047],glass);
    face(-.532,.955,.491,1.122,d+.007,[.061,.106,.119],glass);
    const u=front?(east?-.532:-.363):-.024;
    face(u,.94,.559,1.15,d+.014,[.649,.643,.611]);
    face(u+.039,.99,.481,1.05,d+.02,[.082,.129,.138],glass);
    if(front){
      if(east){
        face(.142,1.402,.292,.424,d+.023,[.514,.621,.681]);
        for(const a of [.21,.266,.322])face(a,1.466,.021,.303,d+.03,[.192,.259,.303]);
      }
      const plaque=east?.074:-.331;
      face(plaque,2.195,.311,.23,d,red);
      for(let i=0;i<4;i++)face(plaque+.026,2.226+i*.049,.248,.01,d+.005,[.734,.39,.327]);
      for(const [i,n] of [5,number%10].entries())
        digit(B,n,(s,t)=>p((east?-.267:.109)+i*.158+s*.198,2.313+t*.191,d),red,N);
    }
    const q=(s,t)=>p(s*(.93-.264*t),2.525+.128*t,.93-.264*t);
    B.quad(q(-1,0),q(1,0),q(1,1),q(-1,1),[a*.436,.9,b*.436],uv,trim);
  }
  part(0,2.45,0,1.86,.075,1.86);
  part(0,2.65,0,1.337,.043,1.337);
  part(east?-.354:0,2.692,east?-.39:-.284,.114,.163,.114,'#ad271c');
  // Set the collision line from the same hinge and swing as the frame.
  const yaw=east?.69:0,c=side*Math.cos(yaw),s=side*Math.sin(yaw);
  const X=x+side*.744,Z=z-side*.695;
  const door=(u,h,w,H,d=.059,col=cream)=>box('plain',X+c*u,y+h,Z-s*u,w,H,d,col,yaw);
  door(.358,.161,.716,.907);
  for(const u of [.04,.676])door(u,1.068,.08,1.164);
  door(.358,2.232,.716,.117);
  door(.627,.941,.064,.063,.121,iron);
  walls.push([X,Z,X+c*.716,Z-s*.716]);
}

export function stripedPosts(W){
  // Continuous sleeves avoid the buried end caps of six stacked cylinders.
  const ring=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)]);
  const normals=ring.map((_,i)=>[Math.cos((i+.5)*Math.PI/4),0,Math.sin((i+.5)*Math.PI/4)]);
  const dark=W.lin(iron),yellow=W.lin('#d4a735'),amber=W.lin('#e8ac2c');
  return function post(x,y,z,style){
    const rope=style==='rope';
    const bands=rope?[amber,dark]:[dark,yellow];
    const r=rope?.053:.047,h=rope?.108:.116,P=W.buf('metal',x,z);
    function row(t){
      return ring.map(([a,b])=>[x+a*r,y+t,z+b*r]);
    }
    let lower=row(0);
    for(let k=0;k<6;k++){
      const upper=row((k+1)*h),c=bands[k%2];
      for(let i=0;i<8;i++){
        const j=(i+1)%8;
        P.quad(lower[i],upper[i],upper[j],lower[j],normals[i],uv,c);
      }
      lower=upper;
    }
    if(style!=='capped')for(let i=1;i<7;i+=2)P.quad(lower[0],lower[i+2],lower[i+1],lower[i],[0,1,0],uv,bands[1]);
    else W.cyl('metal',x,y+.696,z,.054,.032,'#c8c6b2',8);
  };
}

function alley(W,items){
  const {ground,box,cyl,solid,walls}=W;
  speedDisc(W,504.635,914.912);
  globe(W,497.83,902.75);
  globe(W,505.285,902.17);
  globe(W,506.521,915.413);
  // The tall black-framed noticeboards stand back from the brick end.
  for(const x of [493.54,496.14]){
    const z=875.866,y=ground(x,z);
    for(const s of [-1,1])box('metal',x+s*.811,y-.145,z,.072,2.11,.071,iron);
    box('metal',x,y+.765,z,1.949,1.112,.105,iron);
    box('metal',x,y+1.951,z,2.43,.088,.649,'#d9d6cc');
    const paper=W.buf('metal',x,z);
    function sheet(u,h,w,H,d,c){
      const p=(a,b)=>[x-a,y+b,z-d];
      paper.quad(p(u,h),p(u+w,h),p(u+w,h+H),p(u,h+H),[0,0,-1],uv,c);
    }
    sheet(-.895,.807,1.79,1.029,.059,[.034,.184,.221]);
    sheet(-.813,.902,1.626,.756,.067,[.462,.544,.538]);
    if(x>495){
      for(let i=0;i<6;i++)sheet(-.761+i*.255,.939,.249,.679,.074,[.56,.63,.62]);
      for(let j=0;j<9;j++)sheet(-.726,1.494-.062*j,1.452,.008,.08,[.359,.428,.401]);
    }else{
      sheet(-.808,1.551,1.597,.102,.074,[.326,.043,.035]);
      for(let i=0;i<12;i++)sheet(-.769+i%4*.39,.937+Math.floor(i/4)*.206,.342,.158,.074,
        [[.194,.264,.24],[.386,.212,.194],[.619,.614,.519],[.274,.352,.385]][(i+Math.floor(i/4))%4]);
    }
    walls.push([x-.947,z,x+.947,z]);
  }
  // Keep the ropes at the west edge of the through lane, clear of both
  // bicycle tracks. The chain ends at the opening to the parking courts.
  const B=W.buf('metal',499,887),x=498.301;
  const post=stripedPosts(W);
  for(let i=0;i<=7;i++){
    const z=876.681+3.262*i,y=ground(x,z);
    box('plain',x,y+.041,z,.266,.074,.276,'#45423e');
    post(x,y+.113,z,'rope');
    solid(x,z,.189,.198);
    if(!i)continue;
    // Metal renders both sides. Share the end of each stripe with
    // the next, sampling the sloping ground once at each joint.
    const join=t=>{
      const a=z-3.262*t,h=ground(x,a)+.693-.472*t*(1-t);
      return [[x,h,a],[x,h+.031,a]];
    };
    let left=join(0);
    for(let j=1;j<=10;j++){
      const right=join(j/10);
      B.quad(left[0],right[0],right[1],left[1],[1,0,0],uv,j%2?[.617,.108,.072]:[.756,.658,.567]);
      left=right;
    }
    walls.push([x,z,x,z-3.262]);
  }
  for(const x of [497.446,507.933])for(let i=0;i<18;i++)
    items.push({k:2,x,z:878.23+i*1.275,s:1.17,c:i%3?[.451,.684,.225]:[.437,.175,.184]});
  guardHouse(W,505.671,924.796,58);
  for(const [a,b] of [[502.64,504.48],[506.764,508.503]])
    shrubs(items,a,b,924.213,1.168);
  for(const x of [503.618,520.426,525.67,532.363,539.99,434.74,442.86,449.233])
    items.push({k:0,x,z:930.413,s:.961,crown:1});
  for(const [a,n] of [[430,9],[508.5,12]]){
    const z=a<500?923.096:923.203;
    for(let i=0;i<=n;i++){
      const x=a+i*2.8,y=ground(x,z)+.121;
      post(x,y,z,'capped');
      solid(x,z,.104,.104);
    }
    for(const u of [a+1.4,a+7*2.8+1.4]){
      const y=ground(u,928.172)+.122;
      cyl('plain',u,y,928.172,.369,.018,'#c99f3f',16);
      cyl('metal',u,y+.016,928.172,.303,.014,iron,16);
    }
  }
}

export function yihuEast(W,compact){
  const items=[];
  frontage(W,sevenRoof(W.ground),false,compact,true);
  paving(W);
  bins(W,true);
  eastDoors(W,items);
  alley(W,items);
  return items;
}
