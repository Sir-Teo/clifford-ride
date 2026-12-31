// Garden rows outside 18th Street. These variations illustrate local finishes,
// not measured gate locations. Share the gate dimensions with the kerb pass.
import {ninthPorch,ninthSpray} from './garden-ninth.js';
export function doorX(v){
  const {mirror=1,jamb=.66}=v.rowPlan??{};
  return v.x+v.front*mirror*(jamb-1.18)/2;
}
export const gardenRowGateX=v=>doorX(v)+.395*Math.sin(v.seed*5.24);
export const gardenRowGateHalf=v=>1.19+(v.width>15?.167:0)+.116*Math.cos(2.8*v.seed);

// Use the same splay and slope on the two meshes and the walking floor.
// The last 14.5 cm of the gap sits on the top of the lowered kerb.
export function gardenApronRun(x,z,roadGap){
  return (roadGap?roadGap(x,z):.92)-.145;
}
export function gardenApproaches(rows,roadGap){
  const bands=new Map();
  for(const g of rows){
    const x=gardenRowGateX(g),run=gardenApronRun(x,g.edge,roadGap);
    const ramp={x,z:g.edge,f:g.front,half:gardenRowGateHalf(g),run};
    for(let i=Math.floor((g.edge-2)/8);i<=Math.floor((g.edge+2)/8);i++){
      if(!bands.has(i))bands.set(i,[]);
      bands.get(i).push(ramp);
    }
  }
  return (x,z)=>{
    if(x<141||x>221||z< -582||z>72)return 0;
    const band=bands.get(Math.floor(z/8));
    if(!band)return 0;
    for(const r of band){
      const d=(z-r.z)*r.f;
      if(d<0||d>r.run+.16||Math.abs(x-r.x)>r.half+.16)continue;
      const t=Math.min(1,d/r.run);
      if(Math.abs(x-r.x)<=r.half+.16*t)return .078+.052*t;
    }
    return 0;
  };
}

const render=['#e1dbce','#eeeae0','#d4c8b7','#dadad3','#e4ded4'];
const iron=['#25272a','#263334','#292b2c','#342e2c','#1e2429'];
const paving=[[.84,.78,.68],[.85,.82,.74],[.73,.66,.57],[.84,.74,.62],[.72,.72,.68]];

export function gardenRowFrontage({ground,box,buf,walls,roadGap,lin},v,base){
  const {x,z,width,depth,edge,front,seed}=v;
  const kind=(seed*7+v.row)%5,gate=gardenRowGateX(v),half=gardenRowGateHalf(v);
  const stone=render[kind],metal=iron[kind],door=doorX(v);
  const top='#f3f0e7',trim='#a7a193',handle=kind%2?'#aa8c58':'#bdbba9';
  const y=ground(gate,edge)+.03,pier=.334+.022*kind;
  const high=1.51+.103*Math.sin(seed),low=.746+.047*kind;
  const distance=Math.abs(edge-z),Z=d=>edge-front*d;
  const shortPlot=!v.partition&&v.row>=6;
  const globe=!v.partition&&(v.rowPlan.service||shortPlot&&kind===0);
  const diamonds=shortPlot&&(kind===1||kind===2||kind===4&&!globe);
  const leaves=buf('dquFoliage',x,z);
  const bars=buf('metal',x,z),masonry=buf('plain',x,z),porcelain=buf('white',x,z);
  const uv=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0],out=[0,0,front];
  const black=lin(metal),stoneRGB=lin(stone),capRGB=lin(top),trimRGB=lin(trim);
  // Black steel sections use two intersecting strips in the double-sided
  // metal batch. The narrow edge is visible when passing a gate obliquely.
  function fence(X,h,d,w,H,D,c=metal,angle=0){
    const co=Math.cos(angle),si=Math.sin(angle),rgb=c===metal?black:lin(c);
    const P=(i,j,k=0)=>[X+co*i*w-si*j*H,y+h+H/2+co*j*H+si*i*w,Z(d+k*D)];
    bars.quad(P(-.5,-.5),P(.5,-.5),P(.5,.5),P(-.5,.5),out,uv,rgb);
    if(w>H)bars.quad(P(-.5,0,-.5),P(.5,0,-.5),P(.5,0,.5),P(-.5,0,.5),[-si,co,0],uv,rgb);
    else bars.quad(P(0,-.5,-.5),P(0,.5,-.5),P(0,.5,.5),P(0,-.5,.5),[co,si,0],uv,rgb);
  }
  // The two rendered faces and coping follow the grade without hidden
  // undersides or internal box faces. Join sections at the same heights.
  function wall(a,b,c,d,height){
    walls.push([a,b,c,d]);
    const L=Math.hypot(c-a,d-b),nx=(b-d)/L,nz=(c-a)/L,n=Math.ceil(L/4.65);
    const pattern=[[0,0],[L/n/3,0],[L/n/3,.41],[0,.41]];
    let prev;
    for(let i=0;i<=n;i++){
      const X=a+(c-a)*i/n,V=b+(d-b)*i/n,Y=ground(X,V)+height;
      const P=(s,h)=>[X+s*nx,Y+h,V+s*nz];
      if(prev){
        for(const s of [-1,1]){
          const normal=[s*nx,0,s*nz],w=.092*s,t=.114*s;
          masonry.quad(prev(w,-height-.16),P(w,-height-.16),P(w,0),prev(w,0),normal,pattern,stoneRGB);
          porcelain.quad(prev(t,0),P(t,0),P(t,.064),prev(t,.064),normal,uv,capRGB);
        }
        porcelain.quad(prev(-.114,.064),P(-.114,.064),P(.114,.064),prev(.114,.064),up,uv,capRGB);
      }
      prev=P;
    }
  }
  walls.push([gate-half,edge,gate+half,edge]);
  for(const s of [-1,1]){
    const u=gate+s*(half+pier*.5),from=u+s*pier*.5,to=x+s*(width/2+(v.partition?0:.5));
    const span=Math.abs(to-from),end=z+front*(depth/2-(v.partition?.12:3.43));
    walls.push([u-pier/2,edge,u+pier/2,edge]);
    wall(from,edge,to,edge,low);
    if(!(v.partition===1&&s===-1)){
      const Y=ground(to,edge);
      box('plain',to,Y-.13,edge,.237,low+.446,.237,stone);
      wall(to,edge,to,end,low+.204);
      if(!v.partition)wall(to,end,x+s*(width/2-.12),end,low+.204);
    }
    if(diamonds){
      // The low plinth and clipped hedge stay below two open iron lozenges.
      const U=(t,h)=>[from+s*t,ground(from+s*t,edge)+low+h,edge];
      function rail(a,h,b,H){
        const len=Math.hypot(b-a,H-h),dx=.016*(H-h)/len,dy=.016*(a-b)/len;
        bars.quad(U(a-dx,h-dy),U(a+dx,h+dy),U(b+dx,H+dy),U(b-dx,H-dy),out,uv,black);
      }
      rail(0,.625,span,.625);
      rail(0,.108,span,.108);
      rail(span*.5,.044,span*.5,.652);
      rail(span,.264,span,.643);
      for(const c of [.25*span,.75*span])for(const q of [-1,1]){
        rail(c+.14*q*span,.364,c,.111);
        rail(c+.14*q*span,.364,c,.625);
      }
    }
    // Clipped lengths leave room for the existing tree trunks farther in.
    const runs=Math.ceil(span/2.75);
    for(let i=0;i<runs;i++){
      const X=from+s*span*(i+.5)/runs,V=Z(.52);
      const tone=.067*Math.sin(seed+X),length=span/runs-.099;
      const Y=ground(X,V)-.095,H=low+(diamonds?.173:.294)+tone;
      box('hedge',X,Y,V,length,H,.608,[.51+tone,.62+tone,.32+tone]);
      // Break up the top of the clipped hedge with leafy sprays from
      // the existing balcony atlas. Vary tilt and cell along each run.
      const count=Math.max(2,Math.floor(length/.377));
      for(let j=0;j<count;j++){
        const phase=seed+X*21+j*4.36,c=Math.cos(phase),t=Math.sin(phase);
        const u=X+(length-.22)*(j/(count-1)-.5),h=Y+H-.235;
        const d=V+front*(.195+.053*t),w=.186+.023*t;
        const bloom=!v.partition&&v.rowPlan.upperIron&&((j+i)%3===1||j===1);
        const cell=bloom?0:(j+seed+i)%8===0&&kind===3?1:4+(j+seed)%4;
        const left=(cell%4+.018)/4,bottom=1-((cell>>2)+.989)/2;
        const top=h+.415+.094*c+(bloom?.345+.23*t:0);
        const point=(j,y,q)=>[u+w*j+q*.117*c,y,d+q*.129*front+w*j*.48*c];
        leaves.quad(point(-1,h,0),point(1,h,0),point(1,top,1),point(-1,top,1),
          [-.4*c*front,.34,front*.877],[[left,bottom],[left+.241,bottom],
            [left+.241,bottom+.489],[left,bottom+.489]],[.91+.22*t,.82+.2*t,.64]);
      }
    }
    // The plinth must reach the same footing as the original shaft
    // on the downhill side. Its top and the coping close the four faces.
    box('plain',u,y-.17,edge,pier+.049,.489,pier+.049,trim);
    const faceUV=[[0,.163],[pier/3,.163],[pier/3,(high+.17)/3],[0,(high+.17)/3]];
    for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){
      const p=(t,h)=>[u+(dx+t*dz)*pier/2,y+h,edge+(dz-t*dx)*pier/2];
      masonry.quad(p(-1,.319),p(1,.319),p(1,high),p(-1,high),[dx,0,dz],faceUV,stoneRGB);
    }
    box('white',u,y+high,edge,pier+.093,.088,pier+.093,top);
    if(globe){
      // Opaque opal sphere seated on the coping. Closed with three quads
      // across its octagonal crown so it also reads from overhead.
      const band=[[.063,.088],[.153,.181],[.136,.302],[.067,.371]];
      const point=(k,j)=>{
        const [r,h]=band[k];
        return [u+r*Math.cos(j*Math.PI/4),y+high+h,edge+r*Math.sin(j*Math.PI/4)];
      };
      const glass=lin('#fffcec');
      for(let k=0;k<3;k++)for(let j=0;j<8;j++){
        const a=(j+.5)*Math.PI/4;
        const [r,h]=band[k],[R,H]=band[k+1],l=Math.hypot(R-r,H-h);
        porcelain.quad(point(k,j),point(k+1,j),point(k+1,j+1),point(k,j+1),
          [(H-h)*Math.cos(a)/l,(r-R)/l,(H-h)*Math.sin(a)/l],uv,glass);
      }
      for(let j=1;j<=5;j+=2)
        porcelain.quad(point(3,0),point(3,j+2),point(3,j+1),point(3,j),up,uv,glass);
    }else if(kind===0||kind===3){
      box('metal',u,y+high+.088,edge,.195,.044,.195,metal);
      box('white',u,y+high+.132,edge,.164,.167,.164,'#f6ebce');
      box('metal',u,y+high+.299,edge,.211,.049,.211,metal);
    }
    if(s===front){
      // A dark service panel below the bell on the globe-light example
      // in docs/garden-terraces.md. Its placement here is illustrative.
      if(globe){
        const p=(t,h)=>[u+t*front*pier*.34,y+h,edge+front*(pier/2+.004)];
        bars.quad(p(-1,.44),p(1,.44),p(1,.98),p(-1,.98),out,uv,lin('#4f514c'));
      }
      fence(u,1.03,-pier*.5-.019,.135,.213,.04);
      fence(u,1.078,-pier*.5-.047,.057,.046,.017,handle);
    }

    // Two independently framed leaves. The slope of each head rail is
    // mirrored about the meeting stiles at the middle of the driveway.
    const mid=gate+s*half/2,rise=[.14,0,.065,.19,0][kind],head=high-.313;
    const H=t=>head+rise*(1-t/half);
    for(const t of [.044,half-.044])fence(gate+s*t,.169,0,.062,H(t)-.121,.07);
    for(const h of [.178,.34,head-.16])fence(mid,h,0,half-.07,.045,.06);
    fence(mid,head+rise/2,0,Math.hypot(half,rise)-.062,.048,.072,metal,-s*Math.atan2(rise,half));
    const n=Math.round(half/(kind===4?.133:.16));
    for(let i=1;i<n;i++){
      const t=i*half/n,X=gate+s*t;
      fence(X,.215,0,kind===4?.065:.028,H(t)-.19,.032);
      if(kind===3&&i%2)fence(X,H(t)+.036,0,.049,.065,.049,handle);
    }
    if(kind===1||kind===2){
      const w=half-.12,h=head-.556;
      fence(mid,.354+h/2,-.034,Math.hypot(w,h),.043,.026,metal,s*Math.atan2(h,w));
    }
    fence(gate+s*.1,.68,-.041,.106,.325,.027);
    fence(gate+s*.1,.736,-.069,.032,.227,.039,handle);
  }

  // Carry the top landing from the doorway between the two piers. The
  // downhill plots need more risers than the flat lots by the junctions.
  const threshold=distance-(depth/2-.12-(v.partition?0:2.2));
  const landing=threshold-(v.partition?.86:1.777);
  const grade=d=>ground(door,Z(d))+.078;
  const count=Math.max(1,Math.ceil((base-grade(landing))/.161));
  const run=Math.min(.289,(landing-.55)/Math.max(1,count-1));
  const foot=landing-(count-1)*run,rise=(base-grade(foot))/count;
  const stairWidth=Math.min(1.328,(v.rowPlan?.jamb??.66)+.632);
  for(let i=0;i<count;i++){
    const d=i===0?threshold:landing-(i-1)*run,D=landing-i*run;
    const Y=base-i*rise,w=stairWidth/2;
    const P=(u,t,h)=>[door+u,h,Z(t)],bottom=t=>ground(door,Z(t))-.13;
    porcelain.quad(P(-w,d,Y),P(w,d,Y),P(w,D,Y),P(-w,D,Y),up,uv,capRGB);
    const lower=i===count-1?bottom(D):Y-rise;
    porcelain.quad(P(-w,D,Y),P(w,D,Y),P(w,D,lower),P(-w,D,lower),out,uv,trimRGB);
    for(const s of [-1,1])porcelain.quad(P(w*s,d,Y),P(w*s,D,Y),P(w*s,D,bottom(D)),
      P(w*s,d,bottom(d)),[s,0,0],uv,trimRGB);
  }

  // Splay the paved apron at the lowered kerb, keeping both edge bands
  // on the plot side of the carriageway. Follow the slope across the path.
  const apron=gardenApronRun(gate,edge,roadGap);
  const throat=Math.min(.78,foot*.57);
  const sections=[[-apron,gate,half+.16],[0,gate,half],[throat,gate,half]];
  const steps=Math.ceil((foot-throat)/1.38);
  for(let j=1;j<=steps;j++){
    const t=j/steps;
    sections.push([throat+t*(foot-throat),gate+(door-gate)*t,half+(.811-half)*t]);
  }
  const path=buf(kind===1||kind===3?'gardenTile':'pave',x,z);
  let prev;
  for(const [d,X,w] of sections){
    const V=Z(d);
    const row=[X-w,X-w+.094,X+w-.094,X+w].map(U=>[U,ground(U,V)+(d<0?.13:.078),V]);
    if(prev)for(let j=0;j<3;j++){
      const pts=[prev[j],prev[j+1],row[j+1],row[j]];
      if(front<0)pts.reverse();
      path.quad(...pts,[0,1,0],pts.map(([U,,V])=>[U*.39,V*.39]),j===1?paving[kind]:[.39,.364,.315]);
    }
    prev=row;
  }
  if(v.row===18&&front===-1&&seed%8<5)ninthSpray({ground,buf},v,v.partition);
  if(v.row===17)ninthPorch({box,buf,lin},v,base);
}
