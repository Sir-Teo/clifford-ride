// Southern logistics entrance behind 中创汇. The two faces of the
// portal and the staggered checks come from the November 2019 run.
import {paintRect} from './road-markings.js';

const len=Math.hypot(105.3,202.2),dx=105.3/len,dz=-202.2/len;
const yaw=Math.atan2(-dx,-dz);
export const freightPoint=(s,v)=>[1196.5+dx*s-dz*v,-578.1+dz*s+dx*v];
const along=(x,z)=>dx*(x-1196.5)+dz*(z+578.1);
const across=(x,z)=>dx*(z+578.1)-dz*(x-1196.5);
export const freightRoad=r=>r?.i===1064&&r.w===4.6&&r.c===7&&
  r.p.length===3&&r.p[0].join()==='1196.5,-578.1'&&r.p[1].join()==='1301.8,-780.3';

// The paved yard flares out before the two checks. North of the arch,
// narrow it to the walls and the apron at the steel doors.
const edges=[[-15,-12,10],[-4,-12,10],[0,-10,10],[8,-10,8],
  [10,-18,7.2],[14,-18,5.6],[19,-18,5.6],[19.1,-10,5.6],[36,-10,5.6],[40,-7.1,6.8],[47.68,-2.3,8.57]];
const slab=.115;
const workshop=[99.85,119.1,2.27,10.61];
export function freightLift(x,z){
  if(x<1174||x>1262||z< -685||z> -557)return 0;
  const s=along(x,z),d=across(x,z);
  if(s>=workshop[0]&&s<=workshop[1]&&d>=workshop[2]&&d<=workshop[3])return slab;
  if(s<edges[0][0]||s>edges.at(-1)[0])return 0;
  let i=1;
  while(edges[i][0]<s)i++;
  const [a,l,r]=edges[i-1],[b,L,R]=edges[i],t=(s-a)/(b-a);
  if(s>40&&d< -2.3)return 0;
  return d>=l+(L-l)*t&&d<=r+(R-r)*t?slab:0;
}

export function clearFreightGate([X,Z,k]){
  if(k===3||X<11700||X>12400||Z< -6300||Z> -5550)return false;
  const s=along(X/10,Z/10),v=across(X/10,Z/10);
  return s>=-15&&s<40&&v> -11.7&&v<(s<14?11:7.4);
}

export function freightKerb(x,z){
  const s=along(x,z);
  return s<40||(s<48||s>=97.7&&s<=119.1)&&across(x,z)>0;
}

export function freightBands(r,crossings,at){
  if(!freightRoad(r))return [];
  const strips=[];
  // Stations are at the centres of the three-metre road cells. The
  // first two checks serve opposite lanes, the third is by the shops.
  for(const [d,offset,half,count] of [[1.5,2.13,1.92,14],[10.5,-2.13,1.92,14],[88.5,0,1.69,14]]){
    const [a,b,tx,tz]=at(r,d),x=a-tz*offset,z=b+tx*offset;
    if(crossings.some(([X,Z,R])=>Math.hypot(X-x,Z-z)<R+half+2))continue;
    const point=(u,v)=>[x+tx*u-tz*v,z+tz*u+tx*v];
    strips.push({x,z,tx,tz,half,count,point,r,d,offset,freight:true});
  }
  return strips;
}

export function freightMarks({buf,lin},surface){
  const batch=buf('plain',1197,-578);
  // Thin yellow remnants separated by one or two bare saw cuts.
  const tints=['#b08a42','#a5864f','#b69448','#a68b55'].map(lin);
  function paint(s,t,left,right,c){
    const a=batch.nv,colour=c.map(x=>x*32768);
    paintRect(batch,surface,s,t,left,right);
    for(let j=a;j<batch.nv;j++)batch.C.set(colour,4*j);
  }
  for(let i=0;i<28;i++){
    const d=.42+i*3.13;
    paint(d,d+1.32-.21*(i%3),-.059,.059,tints[i%4]);
  }
  for(const s of [94.6,96.23,97.85]){
    paint(s,s+.099,-2.29,-.75,tints[3]);
    paint(s,s+.099,-.64,2.29,tints[1]);
  }
}

function apron({buf,lin,ground}){
  const lane=buf('lane',1197,-578),yellow=buf('plain',1197,-578);
  const p=(s,v,h=0)=>{
    const [x,z]=freightPoint(s,v);
    return [x,ground(x,z)+slab+h,z];
  };
  const up=[0,1,0],paint=lin('#c29a3f');
  const face=(b,q,h,col)=>b.quad(...q.map(a=>p(...a,h)),up,q.map(([s,v])=>[v*.32,s*.32]),col);
  const cement=lin('#c6c4c1');
  for(let i=1;i<edges.length;i++){
    const [a,l,r]=edges[i-1],[b,L,R]=edges[i],rows=Math.ceil((b-a)/1.5);
    function limits(j){
      const t=j/rows;
      return [a+(b-a)*t,l+(L-l)*t,r+(R-r)*t];
    }
    // Share the edge vertices of neighbouring rows. Hold the slab just
    // below the through lane, cutting out its middle past the end cap.
    for(let j=0;j<rows;j++){
      const [s,left,right]=limits(j),[t,Left,Right]=limits(j+1);
      const strip=(l,r,L,R)=>{
        for(let k=0;k<5;k++){
          const at=(s,l,r,u)=>[s,l+(r-l)*u/5];
          face(lane,[at(s,l,r,k),at(t,L,R,k),at(t,L,R,k+1),at(s,l,r,k+1)],0,cement);
        }
      };
      if(a<0)strip(left,right,Left,Right);
      else{
        if(a<40)strip(left,-2.27,Left,-2.27);
        strip(2.27,right,2.27,Right);
      }
    }
  }
  // The steel workshop has a wider concrete fan than the shops. Its
  // guidance stripe follows a quarter turn from the northbound lane.
  const [start,end,left,right]=workshop,concrete=lin('#c2bfba');
  for(let i=0;i<20;i++)for(let j=0;j<9;j++){
    const at=(i,j)=>[start+(end-start)*i/20,left+(right-left)*j/9];
    face(lane,[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)],0,concrete);
  }
  const arc=(i,r)=>[105.6+r*Math.sin(i*Math.PI/36),7.6-r*Math.cos(i*Math.PI/36)];
  for(let i=0;i<18;i++)if(i!==6&&i!==15)
    face(yellow,[arc(i,5),arc(i+1,5),arc(i+1,5.12),arc(i,5.12)],.014,paint);
  for(let j=0;j<4;j++){
    const a=101+j;
    face(yellow,[[a,2.48],[a+.71,2.48],[a+.71,2.61],[a,2.61]],.012,paint);
  }
  // The left motor sits at the tip of the curved yellow exclusion line.
  for(let i=0;i<17;i++){
    const arc=(j,d)=>[-.75-j*.43,-4.215-.018*j*j-d];
    face(yellow,[arc(i,0),arc(i+1,0),arc(i+1,.139),arc(i,.139)],.011,paint);
  }
  // Arrows by the ticket island, and a broken line to the kerb.
  for(const [s,d,dir] of [[-4,-2.55,-1],[-7.3,2.35,1]]){
    const arrow=(u,v)=>[s+u*dir,d+v];
    face(yellow,[arrow(-1,-.117),arrow(.33,-.117),arrow(.33,.117),arrow(-1,.117)],.012,paint);
    face(yellow,[arrow(.33,-.55),arrow(1.16,-.01),arrow(1.16,.01),arrow(.33,.55)],.012,paint);
  }
  for(let i=0;i<4;i++){
    const a=-12.1+i*3.14;
    face(yellow,[[a,-.057],[a+1.37,-.057],[a+1.37,.057],[a,.057]],.012,paint);
  }
}

const metal='#b8b4ac',silver='#d6d3cb',grey='#686969',red='#a03534',blue='#155393',ink='#293641';
function frame(W){
  const {ground}=W;
  const y=(s,v)=>ground(...freightPoint(s,v))+slab;
  const p=(s,v,h)=>{
    const [x,z]=freightPoint(s,v);
    return [x,h,z];
  };
  const box=(s,v,h,w,H,d,col,m='plain')=>W.box(m,...p(s,v,h),w,H,d,col,yaw);
  const stop=(s,v,w,d)=>W.solid(...freightPoint(s,v),w,d,yaw);
  const line=(s,v,h,S,V,H,b,col,m='metal')=>
    W.beam(m,W.V(...p(s,v,h)),W.V(...p(S,V,H)),b,b,col);
  const label=(text,s,v,h,dir,w,H,fg,fill=.91)=>W.sign(text,...p(s,v,h),yaw+(dir>0?Math.PI:0),w,H,
    {fg,fill,glow:.035,pixelsPerMetre:Math.min(122,650/w)});
  const lamp=(s,v,h)=>{
    const [x,z]=freightPoint(s,v);
    W.canopyLamps?.push({x,z,h:h-ground(x,z)});
  };
  return {y,p,box,stop,line,label,lamp};
}

function portal({y,box,stop,line,label,lamp}){
  const s=15.25,top=y(s,0)+7.04;
  for(const side of [-1,1]){
    const v=5.13*side,base=y(s,v);
    box(s,v,base-.36,.84,top-base+.36,.83,metal,'metal');
    for(let k=0;k<7;k++)box(s,v,top-.94*k-.96,.861,.025,.85,grey,'metal');
    box(s,v,base-.17,1.04,.59,1.15,grey);
    stop(s,v,1.04,1.15);
    label([...(side<0?'心系所托':'物畅其流')],s-.424,v,top-3.44,-1,.699,4.54,'#152d58',.55);
    label([...(side>0?'唯用方心者':'捷以顺畅其流')],s+.424,v,top-3.51,1,.71,4.81,'#a34b47',.65);
  }
  box(s,0,top-.94,10.98,.94,.82,silver,'metal');
  for(let j=-4;j<=4;j++)
    box(s,j*1.13,top-.94,.014,.939,.832,'#8f8c89','metal');
  label('上 海 郑 明 物 流 华 南 基 地',s-.428,0,top-.49,-1,9.06,.74,'#55403a');
  label('唯 捷 城 配',s+.428,0,top-.47,1,6.2,.78,['#b97839','#4d816e']);
  // Four roof letters face the incoming vans. The other side exposes
  // their open metal frames, returns and diagonal stays.
  for(let i=0;i<4;i++){
    const v=(1.5-i)*2.17;
    for(const side of [-1,1]){
      box(s+.21,v+.77*side,top,.048,1.36,.05,grey,'metal');
      line(s-.33,v+.77*side,top,s+.21,v+.77*side,top+.92,.049,grey);
      box(s+.21,v,top+.842+.47*side,1.56,.048,.054,grey,'metal');
    }
    line(s+.22,v-.77,top+.37,s+.22,v+.77,top+1.32,.034,grey);
  }
  label('曙 光 物 流',s+.26,0,top+.88,1,8.21,1.26,red,1);
  const back=label('曙 光 物 流',s+.247,0,top+.88,-1,8.21,1.26,'#887f73',1);
  if(back)back.scale.x=-1;
  for(const v of [-3.35,3.35]){
    box(s-.31,v,top,.38,.31,.24,ink,'metal');
    box(s-.44,v,top+.06,.31,.18,.041,'#eedfbd','goldScreen');
    lamp(s-.57,v,top+.16);
  }
}

function booth({y,box,line,stop,p},compact,{buf,lin}){
  const s=2.6,d=6.25,g=y(s,d),white='#ebe9dc';
  box(s,d,g-.24,2.98,.42,3.59,'#888579');
  box(s,d,g+.18,2.76,2.43,3.34,blue);
  stop(s,d,2.98,3.59);
  // A thin canopy projects over the ticket ledge and the yard side.
  box(s,d+.39,g+2.59,4.93,.084,4.2,grey,'metal');
  box(s,d+.39,g+2.56,4.84,.033,4.15,ink,'metal');
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  const plain=buf('plain',1197,-578),glass=buf('foyer',1197,-578);
  // Flush glazing shares the existing trim batches. The lane face has
  // two wide panes separated by a narrow sliding section.
  const front=(u,U,h,H,v,c,b=plain)=>{
    const side=Math.sign(v),at=(a,t)=>p(s+a*side,d+v,g+t);
    b.quad(at(u,h),at(U,h),at(U,H),at(u,H),[-dz*side,0,dx*side],uv,lin(c));
  };
  for(const side of [-1,1]){
    box(s+side*1.681,d,g+1,2.24,1.14,.05,white);
    for(let j=-1;j<=1;j++){
      const at=(a,t)=>p(s+side*1.711,d+j*.718-side*a,g+t);
      glass.quad(at(-.332,1.07),at(.332,1.07),at(.332,2.064),at(-.332,2.064),
        [dx*side,0,dz*side],uv,lin('#426174'));
    }
    const v=d+side*1.399;
    box(s,v,g+1,.043,1.15,2.91,white);
    for(const [u,U] of [[-1.379,-1.13],[-1.08,-.22],[-.17,.19],[.25,1.379]])
      front(u,U,1.066,2.01,side*1.428,'#426174',glass);
    for(const dir of [-1,1])
      box(s+dir*1.659,v,g+.16,.058,2.42,.058,white,'metal');
  }
  // Blue screen over one pane and a pale information board below.
  front(.25,1.379,1.695,2.01,-1.439,'#184275');
  front(-1.31,-.36,.24,.96,-1.397,'#579ab6');
  if(!compact)for(let i=0;i<8;i++)
    front(-1.26,i%3===0?-.63:-.42,.31+i*.083,.325+i*.083,-1.407,'#a8d3d8');
  // Both barriers are raised for the ride. The left arm is near the
  // fork, the opposite motor is beside the blue hut.
  for(const [a,v] of [[.54,-4.67],[.82,4.54]]){
    const h=y(a,v),dir=-Math.sign(v);
    box(a+.5,v,h-.044,.803,.163,2.36,'#aaa9a4');
    stop(a+.5,v,.803,2.36);
    box(a,v,h-.05,.58,1.24,.52,'#e88c23');
    box(a,v,h+1.19,.57,.063,.52,'#f2a23f');
    box(a-.276,v,h+.85,.33,.2,.027,ink);
    stop(a,v,.65,.59);
    for(let i=0;i<12;i++)
      line(a,v+.066*i*dir,h+1+i*.318,a,v+.066*(i+1)*dir,h+1+(i+1)*.318,
        .09,i%2?white:red,'white');
    const t=v+dir*.29;
    box(a+1.23,t,h-.18,.113,1.49,.11,grey,'metal');
    box(a+1.23,t,h+1.28,.35,.49,.21,ink);
    box(a+1.34,t,h+1.52,.24,.083,.03,'#72bc8b','white');
    // Red status light on the reverse face of the payment unit.
    box(a+1.119,t+.081,h+1.61,.061,.066,.02,'#f14a37','goldScreen');
    stop(a+1.23,t,.35,.21);
    line(a+1.23,t,h+1.75,a+1.23,t,h+2,.047,grey);
    line(a+1.1,t,h+1.976,a+1.532,t,h+2.12,.135,'#454644');
    box(a+1.074,t,h+1.919,.078,.074,.025,ink);
  }
}

// The roof of the booth shelters a ticket window. The floodlight
// stands beyond the overhang on the yard side of the raised arm.
function checkpoint(W,{y,p,box,stop,lamp}){
  const s=-.36,v=6.95,h=y(s,v);
  box(s,v,h-.09,.23,.39,.23,grey);
  box(s,v,h,.088,4.87,.088,'#858581','metal');
  box(s,v,h+4.68,.48,.34,.14,ink,'metal');
  box(s-.074,v,h+4.72,.412,.258,.021,'#ffecbf','goldScreen');
  lamp(s-.11,v,h+4.84);
  lamp(2.64,4.48,y(2.64,4.48)+2.57);
  box(2.64,4.62,y(2.64,4.62)+2.55,.082,.042,1.2,'#f7eeca','goldScreen');
  stop(s,v,.23,.23);
  box(2.7,4.66,y(2.7,4.66)+.92,.41,.071,2.14,silver,'metal');
  // Keep the centre of the ride clear of the temporary cones in the
  // photo. A single green cone marks the edge of the waiting area.
  const x=-1.42,z=4.67,b=y(x,z);
  box(x,z,b,.43,.06,.43,ink);
  for(let j=0;j<4;j++)
    W.cyl('plain',...p(x,z,b+.059+.13*j),.167-.033*j,.13,j%2?'#f0eedf':'#185e55',10,.134-.033*j);
  stop(x,z,.37,.37);
}

// The long walls follow the falling road. The higher east rail overlooks
// the parked vans. The west return stops short of the two open shutters.
function banks(W,{y,p,line,box},compact){
  const uv=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0];
  const strip=W.buf('plain',1208,-604);
  for(const dir of [-1,1]){
    const east=dir>0,start=east?5.24:18.5,end=east?42:40;
    const offset=s=>east?5.23+Math.max(0,14-s)*.138+Math.max(0,s-36)*.182:
      -5.4-Math.max(0,s-31)*1.85/9;
    const height=s=>east?.62+(s-start)*.027:.57+(s-start)*.036;
    const level=s=>y(s,offset(s))+height(s);
    const width=east?.34:.41;
    const edge=(s,d,h)=>p(s,offset(s)+dir*d,h);
    const q=(points,n,c)=>strip.quad(...points,n,uv,W.lin(c));
    const panel=(a,b,lo,hi,d,c)=>{
      const slope=(offset(b)-offset(a))/(b-a),f=(b>a?dir:-dir)/Math.hypot(1,slope);
      q([edge(a,d,level(a)-lo),edge(b,d,level(b)-lo),edge(b,d,level(b)-hi),edge(a,d,level(a)-hi)],
        [(dz+slope*dx)*f,0,(-dx+slope*dz)*f],c);
    };
    const intervals=east?16:10;
    const S=i=>start+(end-start)*i/intervals;
    for(let i=0;i<intervals;i++){
      const a=S(i),b=S(i+1),v=offset(a),w=offset(b),h=level(a),H=level(b);
      const middle=(a+b)*.5;
      W.walls.push([...freightPoint(a,v),...freightPoint(b,w)]);
      // A dark damp course, mottled concrete faces and a pale coping.
      const col=east?['#bfb6a6','#bab3a7','#c4bbad']:['#9d9a91','#999992','#a5a398'];
      panel(a,b,0,height(middle)-.105,0,col[i%3]);
      panel(a,b,height(middle)-.105,height(middle)+.32,0,'#726d63');
      panel(b,a,0,height(middle)+.35,width,'#a59d93');
      q([edge(a,0,h),edge(a,width,h),edge(b,width,H),edge(b,0,H)],up,'#d4cdbf');
      panel(a,b,0,.066,-.012,'#b9b4ab');
      for(let j=0;j<(compact?2:6);j++){
        const t=a+.041+(j*.322+i*.277)%1.77;
        panel(t,t+.031+(i+j)%4*.025,.07,height(middle)*(.33+.128*((2*i+j)%6)),-.007,
          ['#918878','#a39c90','#827a6c'][j%3]);
      }
      if(east){
        for(const m of [.36,.81])line(a,v+.17,h+m,b,w+.17,H+m,.045,'#7e7b72');
        box(a,v+.17,h,.055,.85,.055,'#898780','metal');
        if(i===intervals-1)box(b,w+.17,H,.055,.85,.055,'#898780','metal');
        if([2,7,11,14].includes(i)){
          const s=middle,l=level(s)-.34;
          // Circular scuppers and the run of rust underneath.
          const rim=(j,r)=>edge(s+Math.sin(j*Math.PI/6)*r,-.026,l+Math.cos(j*Math.PI/6)*r);
          for(let j=0;j<12;j++)q([rim(j,.004),rim(j,.146),rim(j+1,.146),rim(j+1,.004)],
            [dz,0,-dx],'#302b24');
          panel(s-.055,s+.082,.41,height(s)-.08,-.019,'#87674a');
        }
      }
      if(!east||a>8&&a<26){
        const d=dir*.77;
        box(middle,offset(middle)+d,(h+H)*.5-.41,1.05,.69+(i%4)*.18,b-a+.05,
          east?[.86,1,.81]:[.95,.72,.57],'hedge');
        for(let j=0;j<(compact?2:4);j++){
          const u=a+.29+j*.53;
          box(u,offset(u)+dir*(.46+.11*(j%2)),level(u)-.15,.51,.36+((i*5+j)%7)*.085,
              .59,[.88,.91,.69],'hedge');
        }
      }
    }
    for(const s of [start,end]){
      const v=offset(s)+dir*width*.5;
      box(s,v,y(s,v)-.28,width+.025,height(s)+.32,.15,'#aaa294');
    }
  }
}

export function freightGate(W,compact){
  if(!W.D.warehouse||!freightRoad(W.roads[1064]))return;
  apron(W);
  const gate=frame(W);
  portal(gate);
  booth(gate,compact,W);
  checkpoint(W,gate);
  banks(W,gate,compact);
}
