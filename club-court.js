// The side drive between the 倚云居 kerb and the uphill end of the shop.
// Both shoulders open out behind the parked cars. See docs/club-street.md.
import {yiyunPoint as pos} from './yiyun-parking.js';

const amber='#c88032',dark='#423d37',ivory='#ede8d6',stone='#c1bdb3',
  brick='#ad4b42',steel='#8c8982',blue='#185395';
const sides=[[672.59,670.53],[676.74,678.69]];
const flare=(t,start,end)=>start+(end-start)*Math.max(0,Math.min(1,(t-9.85)/3.65));
export const inCourt=(d,t)=>t>=9.85&&t<=21.83&&d>=flare(t,...sides[0])&&d<=flare(t,...sides[1]);
function opening(W,kit){
  const B=W.buf('lane',...pos(674,14));
  for(const [start,end] of sides){
    let left=9.85;
    // Split at the end of the flare before following the straight kerb.
    for(let i=1;i<=22;i++){
      const t=i<=7?9.85+3.65*i/7:13.5+8.33*(i-7)/15;
      const p=(u,j)=>kit.point(start+(flare(u,start,end)-start)*j/4,u,.171);
      for(let j=0;j<4;j++){
        const q=[p(left,j),p(t,j),p(t,j+1),p(left,j+1)];
        if(start>end)q.reverse();
        B.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.643,z*.643]),[.311,.27,.248]);
      }
      kit.edge(flare(left,start,end),left,flare(t,start,end),t);
      left=t;
    }
  }
  kit.edge(670.53,21.83,678.69,21.83);
  kit.strip(678.69,681.942,10.15,15.54,.222,'pave',[.516,.465,.442]);
  for(const d of [678.69,681.942])kit.edge(d,10.15,d,15.54);
  for(const t of [10.15,15.54])kit.edge(678.69,t,681.942,t);
}

function booth(W,basis){
  const {at,block,floor,solid}=basis(W,680.284,12.44),h=floor(0,0)+.156;
  const frame='#d6c7aa',glass='#535f59';
  block(0,0,h-.839,2.124,.867,2.22,stone,'plain');
  block(0,0,h,1.904,.855,1.91,frame);
  block(0,0,h+.783,1.788,1.314,1.788,glass,'metal');
  for(const s of [-1,1]){
    for(const x of [-.927,.927]){
      block(x,s*.925,h,.126,2.178,.126,frame);
      block(x*.927,s*.871,h+.717,.054,1.331,.064,ivory);
    }
    for(const y of [.139,.728,1.928,2.067]){
      block(0,.968*s,h+y,1.986,.061,.083,ivory);
      block(.968*s,0,h+y,.083,.061,1.986,ivory);
    }
    block(0,.91*s,h+.746,.067,1.241,.074,frame);
    block(.91*s,.253,h+.746,.074,1.241,.067,frame);
    for(const j of [-1,1]){
      block(.907*s,.695*j,h+.829,.052,1.107,.126,'#a79f85');
      block(.912*s,.292*j,h+.856,.052,1.041,.072,'#717468');
      block(.511*j,.909*s,h+.83,.119,1.059,.044,'#767363');
    }
    for(const j of [-1,1]){
      block(.422*j,.946*s,h+.802,.722,.081,.042,steel);
      block(.818*j,.933*s,h+.816,.079,1.118,.053,ivory);
    }
    block(.961*s,0,h+.211,.038,.431,1.541,'#c4b292');
    block(.991*s,0,h+.254,.029,.346,1.452,frame);
  }
  block(0,-.957,h+.388,.884,.208,.056,'#9f5143');
  for(let i=0;i<6;i++)block(-.336+i*.135,-.992,h+.446,.088,.083,.026,'#e3c2a4');
  for(const [y,w,H,c] of [[2.061,2.09,.164,frame],[2.21,2.335,.068,ivory],[2.27,2.286,.047,stone],
    [2.314,2.043,.064,ivory],[2.377,1.762,.05,frame]])block(0,0,h+y,w,H,w,c);
  solid(0,0,2.124,2.22);
  const y=floor(.15,1.333)+.054;
  block(-.394,1.251,y-.027,.392,.123,.291,brick);
  block(-.392,1.251,y+.09,.34,.091,.249,blue);
  W.cyl('metal',...at(.15,1.333,y),.129,.273,blue,10,.152);
  W.cyl('metal',...at(.15,1.333,y+.267),.154,.031,ivory,10);
}

function pillars(W,basis){
  for(const start of [670.23,678.975]){
    const {block,solid,floor}=basis(W,start,14.98),h=floor(0,0);
    block(0,0,h-.491,.925,1.088,.922,'#a8a499','plain');
    block(0,0,h+.589,.967,.082,.966,ivory,'plain');
    block(0,0,h+.671,.738,2.053,.752,stone,'plain');
    block(0,0,h+2.668,.84,.117,.856,'#959080','plain');
    block(0,0,h+2.773,.987,.151,.973,stone,'plain');
    block(0,0,h+2.918,1.022,.071,1.022,ivory,'plain');
    block(0,0,h+2.986,.879,.071,.867,'#a9a594','plain');
    solid(0,0,.956,.953);
  }
  const {block,solid,floor}=basis(W,676.623,15.097),h=floor(0,0);
  block(0,0,h-.112,.417,1.218,.398,amber);
  block(0,0,h+1.101,.433,.057,.412,'#9a643c');
  block(0,-.201,h+.863,.262,.144,.026,dark);
  block(0,-.223,h+.882,.207,.065,.028,brick);
  block(-.067,0,h+1.116,.084,3.358,.078,ivory);
  for(let i=0;i<5;i++)block(-.067,0,h+1.1+i*.75,.089,.227,.084,brick);
  block(-.067,0,h+1.486,.392,.347,.122,ivory);
  block(-.067,-.071,h+1.611,.319,.086,.021,brick);
  solid(0,0,.455,.428);
  const rail=basis(W,671.233,15.134),H=rail.floor(0,0);
  for(const u of [-.459,.459])rail.block(u,0,rail.floor(u,0)-.231,.056,H+.918-rail.floor(u,0),.054,amber);
  rail.block(0,0,H+.676,.979,.077,.083,brick);
  for(const u of [-.361,-.015,.323])rail.block(u,0,H+.671,.208,.087,.09,ivory);
  rail.solid(0,0,.979,.09);
}

function shade(W,basis){
  const {at,block,floor,solid}=basis(W,679.766,13.946);
  const y=floor(0,0)+.049,h=y+2.663;
  const B=W.buf('plain',...pos(679.766,13.946)),uv=[[0,0],[1,0],[1,1],[0,1]];
  const sector=(r,i,H)=>at(r*Math.sin(i*Math.PI/4),r*Math.cos(i*Math.PI/4),h+H);
  const top=at(0,0,h+.38);
  for(let i=0;i<8;i++){
    const p=sector(.921,i,0),q=sector(.921,i+1,0),c=W.lin(i%2?'#d9d7d0':'#efeee9');
    B.quad(p,q,top,top,[0,1,0],uv,c);
    B.quad(q,p,top,top,[0,-1,0],uv,c);
    const x=q[0]-p[0],z=q[2]-p[2];
    B.quad(p,sector(.921,i,-.084),sector(.921,i+1,-.084),q,[-z/.705,0,x/.705],uv,c);
  }
  W.cyl('metal',...at(0,0,y),.024,3.093,'#5a5952',7);
  W.cyl('metal',...at(0,0,y-.096),.187,.162,stone,9);
  solid(0,0,.34,.33);
  // The narrow metal bracket and lantern sit above the cabin roof.
  block(.491,-.591,y+2.223,.044,1.241,.044,dark);
  block(.491,-.836,y+3.436,.044,.041,.535,dark);
  block(.491,-1.071,y+3.111,.042,.341,.042,dark);
  block(.491,-1.071,y+3.039,.238,.06,.238,dark);
  block(.491,-1.071,y+2.868,.169,.17,.169,'#f7e4b6','white');
  block(.491,-1.071,y+2.836,.193,.041,.193,dark);
}

function drivewayEdges(W,basis,kit){
  for(const t of [3.918,8.611]){
    const {block,solid,floor,at}=basis(W,671.976,t),y=floor(0,0)+(t<5?.066:-.144);
    block(0,0,y-.139,.339,.207,.337,'#8b805f');
    block(0,0,y+.065,.326,.044,.321,dark);
    for(let i=0;i<6;i++)W.cyl('metal',...at(0,0,y+.103+.125*i),.046,.127,i%2?dark:'#e9aa37',8);
    W.cyl('metal',...at(0,0,y+.852),.056,.071,'#e8e5d8',8);
    solid(0,0,.339,.337);
  }
  for(const t of [9.517,10.173]){
    const d=flare(t,...sides[0])+.296;
    kit.strip(d-.149,d+.149,t-.258,t+.258,.184,'metal',[.041,.037,.034]);
    for(let k=-4;k<=4;k++)kit.strip(d-.156,d+.156,t+k*.052-.011,t+k*.052+.011,.201,'metal',[.223,.211,.186]);
  }
}

function arrow(W,basis){
  const {at,block,floor,solid,a}=basis(W,671.86,10.528),h=floor(0,0);
  W.cyl('metal',...at(0,0,h-.314),.041,2.818,'#353f43',9);
  W.cyl('metal',...at(0,0,h-.237),.137,.271,stone,12);
  solid(0,0,.226,.226);
  const B=W.buf('metal',...pos(671.86,10.528)),uv=[[0,0],[1,0],[1,1],[0,1]];
  const facing=[-Math.sin(a),0,-Math.cos(a)];
  const point=(u,y,b=-.109)=>at(u,b,h+2.233+y);
  const rim=(j,b,R)=>point(R*Math.cos(j*Math.PI/12),R*Math.sin(j*Math.PI/12),b);
  for(const [r,b,c] of [[.363,-.027,steel],[.363,-.092,ivory],[.337,-.101,blue]]){
    const n=b>-.04?facing.map(x=>-x):facing;
    for(let j=0;j<24;j+=2){
      const q=[point(0,0,b),rim(j+2,b,r),rim(j+1,b,r),rim(j,b,r)];
      if(b>-.04)q.reverse();
      B.quad(...q,n,uv,W.lin(c));
    }
  }
  for(let j=0;j<24;j++){
    const v=(j+.5)*Math.PI/12;
    B.quad(rim(j+1,-.092,.363),rim(j,-.092,.363),rim(j,-.027,.363),rim(j+1,-.027,.363),
      [Math.cos(a)*Math.cos(v),Math.sin(v),-Math.sin(a)*Math.cos(v)],uv,W.lin(steel));
  }
  block(0,-.111,h+2.002,.077,.345,.013,ivory);
  B.quad(point(-.185,.054),point(0,.258),point(.185,.054),point(0,.083),facing,uv,W.lin(ivory));
}

function railings(W,basis){
  // Seven shorter spans on the climb and a low return behind the cabin.
  for(const [lo,hi,n] of [[650.52,669.83,7],[679.354,689.9,4]]){
    const step=(hi-lo)/n;
    for(let i=0;i<n;i++){
      const d=lo+step*(i+.5),{block,solid,floor}=basis(W,d,14.99),h=floor(0,0),w=step*.968;
      block(0,0,h-.713,w+.052,1.187,.325,'#959487','plain');
      block(0,0,h+.461,w+.068,.056,.389,'#c4c2b6','plain');
      for(const y of [.582,.768,1.532,1.694])block(0,0,h+y,w,.033,.046,'#373b37');
      for(let j=0;j<16;j++){
        const u=(j-7.5)*(w-.294)/16,H=.078*Math.cos((j-7.5)*.269);
        block(u,0,h+.513,.03,1.325+H,.033,'#353b38');
      }
      solid(0,0,w,.38);
    }
    for(let i=0;i<=n;i++){
      if(lo<670&&i===n||lo>670&&!i)continue;
      const {block,floor,solid}=basis(W,lo+step*i,14.99),h=floor(0,0);
      block(0,0,h-.756,.391,2.731,.426,stone,'plain');
      block(0,0,h+1.859,.45,.107,.478,'#a9a797');
      block(0,0,h+1.965,.496,.093,.516,'#d2cfc5');
      solid(0,0,.452,.482);
    }
  }
}

const start=650.52,sideA=10.617,sideB=12.418;
const mouth=t=>flare(t,...sides[0]);
export function boothWalk(d,t){
  return d>=start&&t>=sideA&&t<=sideB&&d<=mouth(t);
}

function verge(W,kit,basis,trees){
  // Trim each course exactly to the diverging drive edge.
  const B=W.buf('pave',...pos(660,11));
  const point=(i,j)=>{
    const t=sideA+(sideB-sideA)*j/4;
    return kit.point(start+(mouth(t)-start)*i/43,t,.171);
  };
  for(let i=0;i<43;i++)for(let j=0;j<4;j++){
    const q=[point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)];
    B.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.643,z*.643]),[.372,.306,.249]);
  }
  for(const t of [sideA,sideB])kit.edge(start,t,mouth(t),t);
  kit.edge(start,sideA,start,sideB);

  for(const [lo,hi,t,w,h,c] of [[650.67,671.41,10.107,.694,.486,'#a0bc57'],
    [650.59,669.906,13.599,2.198,.764,'#547a35'],[682.13,691.645,10.138,.687,.536,'#b4bf5e'],
    [682.112,690.862,13.374,2.436,.669,'#768d3d']]){
    const n=Math.ceil((hi-lo)/.949),step=(hi-lo)/n;
    for(let i=0;i<n;i++){
      const d=lo+(i+.5)*step;
      if(t<11&&(Math.abs(d-660.5)<.52||Math.abs(d-654.41)<.321))continue;
      const {block,floor}=basis(W,d,t),y=floor(0,0)-.171;
      block(0,0,y-.292,step+.046,h+.241,w,c,'hedge');
    }
  }
  for(const d of [652.62,658.42,663.92,670.254,685.45,690.13]){
    const [x,z]=pos(d,10.121);
    W.ball?.('hedge',x,W.ground(x,z)+.807,z,.586,'#8fac4f',.93);
  }
  for(const [d,t,k,s] of [[652.33,13.48,0,1.112],[656.47,13.26,0,1.025],[666.46,13.36,0,1.084],
    [670.18,12.983,0,.902],[671.071,10.378,0,.923],[682.555,13.923,1,1.173],
    [685.175,12.284,1,1.14],[688.347,13.182,1,1.2],[691.134,14.341,1,1.18]]){
    const [x,z]=pos(d,t);
    trees.push({x,z,k,s,azimuth:d,stretch:1.042});
  }
}

export function clubCourt(W,kit,basis,trees){
  opening(W,kit);
  booth(W,basis);
  pillars(W,basis);
  shade(W,basis);
  drivewayEdges(W,basis,kit);
  arrow(W,basis);
  railings(W,basis);
  verge(W,kit,basis,trees);
}
