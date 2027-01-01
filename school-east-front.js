// The open east side of the athletics deck, seen from 福荫路 and the
// 鸿福路 barriers. Baidu, November 2019 to December 2022.
// Filmed, aerial and inferred details: docs/school-back-north.md.
import {back,kerb,wallX,slabs,mouth,pillars,pillarX,pillarW,wall,lane,gap,eastLaneLift,laneTrees} from './school-east-plan.js';

const white='#eceae3',shade='#c9c7bf',ash='#73787a',slate='#4b5256',ink='#1d2224',steel='#4a5154';
const uv=[[0,0],[1,0],[1,1],[0,1]];

export function schoolEastFront(env,deck){
  const {box,buf,ground,lin,walls,mats}=env;
  const g=(x,z)=>ground(x,z)+eastLaneLift(x,z);
  const face=(m,a,b,c,d,n,col,tones,w=uv)=>buf(m,(a[0]+c[0])/2,(a[2]+c[2])/2).quad(a,b,c,d,n,w,lin(col),undefined,tones);
  const top=deck+.46,lip=deck-.92,root=deck-1.72;

  // A tapered slab. Rain has drawn faint grey runs below the coping.
  for(const {n,s,x} of slabs){
    const bays=Math.round((s-n)/5.2),w=(s-n)/bays;
    for(let i=0;i<bays;i++){
      const a=n+i*w,b=a+w;
      face('white',[x,lip,b],[x,lip,a],[x,top,a],[x,top,b],[1,0,0],i%3===1?'#e6e3db':white,[.86,.86,1,1],
        [[a/3,0],[b/3,0],[b/3,.5],[a/3,.5]]);
      const t=a+w*(.22+.56*((i*37)%11)/11);
      face('white',[x+.006,top-.62-.09*(i%4),t+.13],[x+.006,top-.62-.09*(i%4),t-.1],[x+.006,top,t-.16],[x+.006,top,t+.2],[1,0,0],'#cfccc3',[1,1,.86,.86]);
      // Construction joint, and the soffit rising to the outer lip.
      face('metal',[x+.007,lip,b+.012],[x+.007,lip,b-.012],[x+.007,top,b-.012],[x+.007,top,b+.012],[1,0,0],'#a3a29b');
      face('white',[back,root,a],[x,lip,a],[x,lip,b],[back,root,b],[.15,-1,0],shade,[.42,.8,.8,.42],
        [[0,a/3],[1.7,a/3],[1.7,b/3],[0,b/3]]);
    }
    for(const [z,d] of [[n,-1],[s,1]]){
      const q=[[back,root,z],[x,lip,z],[x,top,z],[back,top,z]];
      face('white',...(d<0?q.reverse():q),[0,0,d],white,d<0?[1,1,.9,.8]:[.7,.8,.9,.9]);
    }
    box('plain',(back+x)/2,deck-.05,(n+s)/2,x-back-.02,.07,s-n,'#b8b3a6');
    box('white',x-.11,deck,(n+s)/2,.22,.46,s-n,white);
    box('white',x-.11,top,(n+s)/2,.3,.045,s-n,'#f4f2eb');
    // Two rails on short posts, with the later spiral above them.
    const posts=Math.round((s-n)/2.6),p=(s-n)/posts;
    for(let i=0;i<=posts;i++)box('metal',x-.04,top-.33,n+i*p,.05,1.32,.05,steel);
    for(const h of [.27,.52,.78])box('metal',x-.04,top+h,(n+s)/2,.028,.028,s-n,steel);
    if(mats.gardenCoil){
      const C=buf('gardenCoil',x,(n+s)/2);
      for(let i=0;i<bays;i++)for(let j=0;j<8;j++){
        const a=n+i*w,b=a+w,t=j*Math.PI/4,T=t+Math.PI/4;
        const q=(z,t)=>[x-.04+.17*Math.cos(t),top+1.02+.17*Math.sin(t),z];
        C.quad(q(a,t),q(b,t),q(b,T),q(a,T),[Math.cos(t+.39),Math.sin(t+.39),0],
          [[0,j/8],[22,j/8],[22,(j+1)/8],[0,(j+1)/8]],[1,1,1]);
      }
    }
    // Small raking floodlights along the coping and a bullet camera.
    for(let z=n+4.1;z<s-1;z+=12.6){
      box('metal',x-.2,top,z,.075,2.15,.075,'#3e4446');
      box('metal',x-.07,top+2.13,z,.52,.07,.24,'#30363a',0,0,.42);
    }
    for(let z=n+2.1;z<s;z+=31){
      box('white',x+.17,top-.72,z,.3,.1,.1,'#dddcd6');
      box('metal',x+.33,top-.715,z,.02,.085,.085,ink);
    }
  }

  // Square white supports. They stand just inside the lip.
  for(const z of pillars){
    const y=g(pillarX,z)-.3,x=pillarX,h=lip-.02-y+(z>mouth.s-1?-.02:0);
    box('white',x,y,z,pillarW,h+.1,z>mouth.n-1&&z<mouth.s+1?.72:pillarW,white);
    box('metal',x,y+.27,z,pillarW+.02,.17,(z>mouth.n-1&&z<mouth.s+1?.72:pillarW)+.02,'#b7b5ad');
    const r=pillarW/2;
    walls.push([x-r,z-r,x+r,z-r],[x+r,z-r,x+r,z+r],[x+r,z+r,x-r,z+r],[x-r,z+r,x-r,z-r]);
  }
  const first=pillars[0];
  box('metal',pillarX+.44,g(pillarX,first)+2.32,first,.02,.27,.48,'#253c86');
  box('white',pillarX+.455,g(pillarX,first)+2.42,first,.008,.055,.32,'#e9edf4');
  box('white',pillarX+.5,g(pillarX,first)+3.05,first-.15,.17,.24,.17,'#eceae3');
  box('metal',pillarX+.5,g(pillarX,first)+2.97,first-.15,.13,.08,.13,ink);

  // Rear wall: grey panels, doors by the barriers, louvres and a row of
  // pale cabinets behind the lawn. Its lower edge follows the yard.
  const low=Math.min(...pillars.map(z=>ground(back,z)))-.5,base=g(back+.1,-560);
  const rear=(a,b,c,h=low,H=root+.02,x=back+.03,m='plain',tones=[.75,.75,.5,.5])=>
    face(m,[x,h,b],[x,h,a],[x,H,a],[x,H,b],[1,0,0],c,tones,[[a/3,0],[b/3,0],[b/3,(H-h)/3],[a/3,(H-h)/3]]);
  const panels=[[-577.6,-572.9,'#d3d1c8'],[-572.9,-569.1,'#4c5459'],[-569.1,-561,'#a9aba7'],
    [-561,mouth.n,'#73797a'],[mouth.s,-498,'#747a7b'],[-498,-476,'#8b8f8d'],[-476,-448,'#6e7476'],
    [-448,-424,'#868b8a'],[-424,-404,'#747a7b']];
  for(const [a,b,c] of panels)rear(a,b,c);
  for(const z of [-568,-564.4]){
    box('metal',back+.06,base-.1,z,.07,2.35,1.7,slate);
    box('metal',back+.1,base-.05,z,.02,2.22,.03,ink);
    box('metal',back+.12,base+.95,z+.1,.05,.16,.03,'#c9c9c2');
  }
  for(let z=mouth.s+5.2;z<lane.s-2;z+=8.4){
    const y=Math.max(ground(back,z),ground(back,z+4))+1.35;
    rear(z,z+4.6,'#22282a',y,y+1.15,back+.045,'metal',[.8,.8,.5,.5]);
    for(let j=0;j<5;j++)box('metal',back+.08,y+.1+j*.21,z+2.3,.07,.045,4.5,'#5d6568');
  }
  for(let z=-558.6;z<-539;z+=1.32){
    const y=base+1.15;
    box('metal',back+.3,y,z,.5,.95,1.05,(z*100|0)%3?'#c8c2ae':'#bdb8a6');
    box('metal',back+.565,y+.17,z,.012,.58,.82,'#8d8a7d');
  }
  // Cable tray, drain stacks and wet stains on the plaster.
  box('metal',back+.35,root-.24,-557,.42,.08,41,'#8d9392');
  box('metal',back+.35,root-.24,-464.5,.42,.08,120,'#8d9392');
  for(const z of pillars.slice(6)){
    const x=pillarX-.48;
    box('metal',x,g(x,z),z+.2,.1,root-g(x,z)+.4,.1,'#dddbd3');
    box('metal',x,g(x,z)+1.2,z+.2,.14,.05,.14,'#a9a89f');
  }

  // Lawn inside a white kerb. It climbs gently towards the rear wall.
  const grass=[.66,.68,.40];
  const lawn=(a,b,x0)=>{
    const rows=Math.ceil((b-a)/6),e=.34;
    for(let i=0;i<rows;i++){
      const z=a+(b-a)*i/rows,Z=a+(b-a)*(i+1)/rows;
      const y=u=>ground(kerb,u)+e,Y=u=>Math.max(ground(back,u)+.1,y(u)+.42);
      buf('hedge',x0,z).quad([x0,Y(z),z],[x0,Y(Z),Z],[kerb-.1,y(Z),Z],[kerb-.1,y(z),z],[.1,1,0],
        [[x0*1.1,z*1.1],[x0*1.1,Z*1.1],[kerb*1.1,Z*1.1],[kerb*1.1,z*1.1]],grass,undefined,[.5,.5,.92,.92]);
      const c=(h,H,x,t)=>face('white',[x,ground(kerb,Z)+h,Z],[x,ground(kerb,z)+h,z],[x,ground(kerb,z)+H,z],[x,ground(kerb,Z)+H,Z],[1,0,0],white,t);
      c(-.2,.42,kerb+.1,[.6,.6,1,1]);
      face('plain',[kerb-.12,y(z)+.08,z],[kerb-.12,y(Z)+.08,Z],[kerb+.1,y(Z)+.08,Z],[kerb+.1,y(z)+.08,z],[0,1,0],'#f1efe8');
    }
    for(const z of [a,b])box('plain',(x0+kerb)/2,ground(kerb,z)-.2,z,kerb-x0+.2,.66,.2,white);
    walls.push([kerb+.1,a,kerb+.1,b],[x0,a,kerb+.1,a],[x0,b,kerb+.1,b]);
  };
  lawn(-562.6,mouth.n-.2,back+.1);
  lawn(mouth.s+.3,lane.s,back+.1);
  // Clipped shrubs at the foot of a few supports, as in the 2021 view.
  for(const [i,z] of pillars.entries())if(i>1&&i!==4&&i!==5)
    env.items?.push({x:kerb-.55,z:z+1.6,y:ground(kerb,z+1.6)+.3,k:2,s:.3+.05*Math.sin(i*5),c:[.5,.74,.3]});

  vehicleMouth(env,deck,{lip,root,low,g});
  lanes(env);
  tiledWall(env);
  for(const [i,[x,z]] of laneTrees.entries())
    env.items?.push({x,z,k:0,crown:1,s:.47+.05*Math.sin(i*2.7),stretch:1.5+.2*Math.cos(i*3.1),azimuth:i*2.3,c:[.8,.98,.68],lift:-.05});
  walls.push([back+.05,-579.6,back+.05,lane.s],[back,lane.s,wallX,lane.s]);
  for(const z of [-571,-551,-512,-487,-462,-437,-412])
    {
    // A batten hung from the soffit, over the lawn and the paved bay.
    const h=3.24,y=ground(398.7,z)+h;
    env.canopyLamps?.push({x:398.7,z,h});
    box('metal',398.7,y+.03,z,.16,.07,1.42,'#8b9190');
    for(const d of [-.55,.55])box('metal',398.7,y+.1,z+d,.02,Math.max(.1,root+.35-y),.02,'#5e6566');
  }
}

// Where cars leave the basement: a dark band between two supports with a
// yellow 出口 block, black slats above and a ramp falling out of sight.
function vehicleMouth({box,buf,ground,lin,walls,night,mats,cv,tx},deck,{lip,root,low,g}){
  const {n,s}=mouth,x=401.3,mid=(n+s)/2;
  box('metal',x-.25,lip-.62,mid,.5,1.06,s-n,'#383e42');
  for(let i=0;i<9;i++)box('metal',x+.015,lip-.55+i*.11,mid,.03,.03,s-n-.2,'#565e62');
  box('plain',(back+x)/2,lip+.44,mid,x-back,.2,s-n,'#8f918d');
  box('plain',x-.09,lip+.64,mid,.18,top(deck)-lip-.64,s-n,'#dedcd4');
  box('metal',x-.04,top(deck)+.25,mid,.04,.04,s-n,steel);
  box('metal',x-.04,top(deck)+.75,mid,.04,.04,s-n,steel);
  if(mats.schoolParking){
    // The word is shared with the exits on 学院路.
    const z=s-3.6,y=lip-.53;
    box('white',x+.04,y-.03,s-.98,.06,.94,1.1,'#e8b730');
    buf('schoolParking',x,z).quad([x+.05,y,z+1.9],[x+.05,y,z-.7],[x+.05,y+.86,z-.7],[x+.05,y+.86,z+1.9],[1,0,0],
      [[.2,.515],[.49,.515],[.49,.985],[.2,.985]],[1,1,1]);
  }
  // Ramp, side walls and a dark back. Only its first metres are visible.
  const P=buf('lane',back,mid),y=g(back+.2,mid);
  const end=Math.max(ground(back-7,n),ground(back-7,s),ground(back-3,mid),y-.6)+.05;
  P.quad([back-7,end,n],[back-7,end,s],[back+.2,y,s],[back+.2,y,n],[0,1,0],[[0,0],[0,3],[2,3],[2,0]],lin('#6e6c68'),undefined,[.25,.25,.8,.8]);
  for(const [z,d] of [[n,1],[s,-1]]){
    const q=[[back-7,low-1.5,z],[back+.1,low-1.5,z],[back+.1,root,z],[back-7,root,z]];
    buf('plain',back,z).quad(...(d>0?q:q.reverse()),[0,0,d],uv,lin('#8c8f8c'),undefined,d>0?[.2,.8,.7,.2]:[.2,.7,.8,.2]);
    box('white',back+.07,y+.55,z+d*.14,.1,.16,.2,'#dcb13a');
  }
  buf('plain',back-7,mid).quad([back-7,low-1.5,s],[back-7,low-1.5,n],[back-7,root,n],[back-7,root,s],[1,0,0],uv,lin('#14181a'));
  buf('plain',back-3,mid).quad([back-7,root,n],[back+.1,root,n],[back+.1,root,s],[back-7,root,s],[0,-1,0],uv,lin('#5d605e'),undefined,[.3,.8,.8,.3]);
  for(const z of [mid-2,mid+2])box('white',back-2.2,root-.07,z,3.4,.06,.12,'#f8f4dc');
  walls.push([back+.05,n,back+.05,s]);
}
const top=deck=>deck+.46;

// Concrete lanes, black and yellow posts and the worn white edge.
function lanes({box,buf,ground,lin}){
  const p=(x,z,h=0)=>[x,ground(x,z)+eastLaneLift(x,Math.max(z,lane.n+.001))+h,z];
  const X=[lane.l,399,401.5,403.8,lane.r],Z=[lane.n];
  while(Z.at(-1)<mouth.s-.1)Z.push(Math.min(mouth.s+.3,Z.at(-1)+3));
  for(let i=1;i<X.length;i++)for(let j=1;j<Z.length;j++){
    const a=X[i-1],b=X[i],c=Z[j-1],d=Z[j],k=.80+.07*((i*7+j*3)%4)/4;
    buf('lane',a,c).quad(p(a,c),p(a,d),p(b,d),p(b,c),[0,1,0],[[a*.4,c*.4],[a*.4,d*.4],[b*.4,d*.4],[b*.4,c*.4]],[k,k*.97,k*.93]);
  }
  for(let z=-552;z<mouth.n-1;z+=2.1){
    const x=401.75+.9*Math.max(0,(z+549)/12),[,y]=p(x,z);
    box('metal',x,y,z,.09,.66,.09,'#2b2e31');
    for(const h of [.2,.44])box('white',x,y+h,z,.096,.11,.096,'#d1b04e');
  }
  // Grey paving follows the lawn to the south end of the yard.
  for(let x=lane.path;x<gap.r-.01;x+=1.85){
    const q=(x,z)=>[x,ground(x,z)+.14,z],X=x+1.85,t=.3;
    buf('lane',x,gap.n).quad(q(x,gap.n),q(x,gap.s),q(X,gap.s),q(X,gap.n),[0,1,0],[[x*.5,gap.n*t],[x*.5,gap.s*t],[X*.5,gap.s*t],[X*.5,gap.n*t]],lin('#c2bfb6'));
  }
  for(let z=mouth.s+.3;z<lane.s;z+=6){
    const b=Math.min(lane.s,z+6),l=kerb+.1,r=lane.path,at=(x,z)=>[x,ground(x,z)+.14,z];
    buf('lane',l,z).quad(at(l,z),at(l,b),at(r,b),at(r,z),[0,1,0],[[l*.5,z*.5],[l*.5,b*.5],[r*.5,b*.5],[r*.5,z*.5]],lin('#c9c6bd'));
    if(z<gap.s&&b>gap.n)continue;
    const e=(x,z,h)=>[x,ground(r,z)+h,z];
    buf('plain',r,z).quad(e(r+.1,b,-.1),e(r+.1,z,-.1),e(r+.1,z,.17),e(r+.1,b,.17),[1,0,0],uv,lin('#aeaca4'));
    buf('plain',r,z).quad(e(r-.03,z,.17),e(r-.03,b,.17),e(r+.1,b,.17),e(r+.1,z,.17),[0,1,0],uv,lin('#bab8b0'));
  }
}

// Low wall of small white tiles with taller piers and black panels.
function tiledWall({box,buf,ground,lin,walls,mats}){
  const tile=mats.schoolTile?'schoolTile':'plain',x=wallX,t=.13;
  const n=Math.round((wall.s-wall.n)/3.55),w=(wall.s-wall.n)/n;
  const Q=(m,a,b,c,d,nn,col,w=uv)=>buf(m,x,a[2]).quad(a,b,c,d,nn,w,lin(col));
  const tiles=(u,a,b,h,H,d,y,Y,col='#eeece5')=>{
    const q=[[u,y+h,a],[u,Y+h,b],[u,Y+H,b],[u,y+H,a]],v=[[a*2,h*2],[b*2,h*2],[b*2,H*2],[a*2,H*2]];
    Q(tile,...(d<0?q:[q[1],q[0],q[3],q[2]]),[d,0,0],col,d<0?v:[v[1],v[0],v[3],v[2]]);
  };
  for(let i=0;i<=n;i++){
    const z=wall.n+i*w,y=ground(x,z),tall=i===0||i%6===3,H=tall?2.62:2.12,r=.2;
    for(const d of [-1,1]){
      tiles(x+d*r,z-r,z+r,-.3,H,d,y,y);
      const q=[[x-r,y-.3,z+d*r],[x+r,y-.3,z+d*r],[x+r,y+H,z+d*r],[x-r,y+H,z+d*r]];
      Q(tile,...(d>0?q:[q[1],q[0],q[3],q[2]]),[0,0,d],'#e9e7df',[[0,0],[.8,0],[.8,H*2],[0,H*2]]);
    }
    box('white',x,y+H,z,.42,.035,.42,'#f3f1ea');
    if(tall){
      box('white',x,y+H,z,.085,.72,.085,'#e7e6e0');
      box('white',x+.1,y+H+.7,z,.32,.1,.12,'#eceae4');
      box('metal',x+.265,y+H+.71,z,.012,.08,.09,ink);
    }
    if(i===n)break;
    const b=z+w,Y=ground(x,b);
    for(const d of [-1,1])tiles(x+d*t,z+r,b-r,-.3,.66,d,y,Y);
    Q('white',[x-t-.02,y+.67,z],[x-t-.02,Y+.67,b],[x+t+.02,Y+.67,b],[x+t+.02,y+.67,z],[0,1,0],'#f3f1ea');
    const at=v=>y+(Y-y)*(v-z)/w;
    const bar=(a,b,h,H,u=x)=>buf('metal',x,a).quad([u,at(a)+h,a],[u,at(b)+h,b],[u,at(b)+H,b],[u,at(a)+H,a],[-1,0,0],uv,lin(ink));
    for(const h of [.8,1.6,1.84])bar(z+r,b-r,h,h+.045);
    const m=Math.round((w-2*r)/.135);
    for(let j=1;j<m;j++){const v=z+r+(w-2*r)*j/m;bar(v-.014,v+.014,.8,1.84)}
    for(let j=1;j<m;j+=2){const v=z+r+(w-2*r)*j/m;bar(v-.035,v+.035,1.7,1.77)}
  }
  walls.push([x,wall.n,x,wall.s]);
}
