// 2 May 2017, east side of 福宁路. The doorways belong to the cross
// streets. Keep the arcade on 福临路 independent. See docs/dqu-funing.md.
const fronts=new Map([
  [1325,[708,1185.35,1.05,-1]],[1330,[708,1200.05,1,-1]],
  [1334,[709,1185.4,26.5,1]],[1333,[709,1200.15,26.5,1]],
  [1335,[709,1185.6,42.2,-1]],[1340,[709,1200.35,42.15,-1]],
  [1344,[4,1185.7,67.65,1]],[1343,[4,1200.45,67.6,1]]
]);
export function funingCourt(plan){
  const row=fronts.get(plan.members[0]),e=plan.door;
  if(!row||!e||plan.p.length!==4||e.bay!==2||plan.members.length!==1)return false;
  const [road,x,z,nz]=row;
  return plan.roadIndex===road&&e.nz*nz>.99&&Math.hypot(e.x-x,e.z-z)<.06&&
    plan.p.every(([u,v])=>Math.abs(Math.abs(u-x)-7.38)<.13&&
      Math.min(Math.abs(v-z),Math.abs(v-z+10.55*nz))<.14);
}

// Two runs of dark vents, mirrored at the rear yards. One stack has
// concrete ledges either side of the AC, the other just a narrow hood.
// Numbers are occupied shelves counted from ground level. A blank
// ledge remains on the top floor of 1325 in the upward street view.
const units={1325:[0,1],1334:[0,1],1335:[0,2],1344:[1]};
export function funingVents(bi,L,base,{face,shelf,wash,condenser,plaster,metal,glass,point,n,lo}){
  const north=bi===1325||bi===1335;
  const a=L*(north?.354:.646),b=L*(north?.572:.428);
  const soot=[.042,.036,.031],light=[.274,.288,.267],wall=[.81,.8,.77];
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  for(let i=0;i<3;i++){
    const y=base+3.1*i+.94;
    wash(a-.31,a+.4,Math.max(lo+.12,y-1.27),a-.53,a+.52,y+1,.004,wall,[.33,.31,.26]);
    wash(b-.16,b+.13,y-.83,b-.18,b+.2,y+1.47,.007,wall,[.38,.36,.29]);
    face(metal,a-.454,a+.454,y,y+1.03,.021,soot);
    face(glass,a-.412,a+.412,y+.052,y+.99,.027,[.087,.08,.066]);
    face(metal,a-.022,a+.022,y,y+1.01,.038,soot);
    shelf(a,y+1.12,1.24,.099,.516);
    shelf(a,y+1.927,1.24,.1,.516);
    if(units[bi].includes(i))condenser(a,y+1.12);
    const l=b-.199,r=b+.199;
    face(metal,l,r,y,y+1.51,.028,soot);
    face(glass,l+.037,r-.037,y+.045,y+1.476,.035,[.069,.055,.045]);
    shelf(b,y+1.594,.59,.087,.163);
    for(const h of [.487,.976])face(metal,l,r,y+h,y+h+.037,.052,soot);
    if(!i){
      // Round fan in the top panel.
      const p=(k,r)=>point(b+r*Math.cos(k*Math.PI/6),y+1.226+r*Math.sin(k*Math.PI/6),.058);
      for(let k=0;k<12;k++)
        metal.quad(p(k,.136),p(k+1,.136),p(k+1,.089),p(k,.089),n,uv,light);
    }else if(i===1){
      const bottom=y+.51,top=y+.987;
      glass.quad(point(l,bottom,.21),point(r,bottom,.21),point(r,top,.053),point(l,top,.053),
        [n[0]*.95,.313,n[2]*.95],uv,[.152,.166,.176]);
      face(metal,l,r,bottom,bottom+.031,.214,soot);
    }
    for(const k of [-1,1])face(plaster,a+k*.462,a+k*.462+.048,y+.39,y+1.097,.012,[.57,.53,.49]);
  }
}

// Concertina grille at the west garden on Seventeenth. Keep the long
// vertical folds continuous past the two rows of scissor links.
export function funingGrille({point,emit,n,beam,pane},a,b,y){
  const steel=[.26,.253,.229],d=1.104,uv=[[0,0],[1,0],[1,1],[0,1]];
  for(const p of [a,b])beam(p-.028,p+.028,y,y+2.99,0,d,[.63,.6,.56]);
  for(const h of [.022,2.9])beam(a,b,y+h,y+h+.068,d-.05,d+.05,steel,'metal');
  const count=18,span=(b-a)/count;
  for(let i=0;i<=count;i++){
    const u=a+span*i;
    pane(u-.014,u+.014,y+.09,y+2.9,d,steel,'metal');
    if(i===count)continue;
    for(const h of [.67,1.772])for(const sign of [-1,1]){
      const mid=y+h;
      const p=(s,H)=>point(u+s,mid+(s?.21:-.21)*sign+H,d+.016);
      emit('metal',p(0,-.036),p(span,-.036),p(span,.036),p(0,.036),n,steel,uv);
    }
  }
}

export function funingLaundry({beam,point,emit,n},a,b,y){
  const h=y+1.444,d=1.386,steel=[.426,.428,.41];
  beam(a,b,h,h+.025,d-.018,d+.018,steel,'metal');
  for(const u of [a+.035,b-.035]){
    beam(u-.013,u+.013,h-.548,h+.03,d-.015,d+.015,steel,'metal');
    beam(u-.013,u+.013,h-.44,h-.413,1.18,d,steel,'metal');
  }
  // Red pieces over the rail and a pale towel near the end.
  for(const [i,c] of [[0,[.51,.012,.029]],[1,[.64,.024,.035]],[2,[.43,.01,.014]],[3,[.77,.71,.65]]]){
    const x=a+.13+i*(b-a-.21)/4,l=h-.454-.047*i,t=i===3?.5:0;
    const p=(s,H)=>point(x+s,H,d+.032+(h-H)*.105);
    emit('cloth',p(.015,l),p(.526,l),p(.497,h),p(0,h),n,c,
      [[t+.003,0],[t+.247,0],[t+.247,1],[t+.003,1]]);
  }
}

const strips=[[1178,1.1,11.6,16,26.5],[1178.3,42.2,52.8,57.1,67.7]];
function registered(D){
  return D.roads?.[48]?.[4]==='福宁路'&&D.zones?.[13]?.[0]==='祈福新邨D区'&&
    strips.every(([x,,a,b],i)=>[0,1].every(k=>{
      const id=(i?1335:1325)+k*9,p=D.buildings?.[id]?.[4];
      return p?.length===8&&p.some((v,j)=>!(j%2)&&v===x*10&&p[j+1]===(k?b:a)*10);
    }));
}
export function funingTrees(D,items){
  if(!registered(D))return;
  for(const [z,s] of [[4.2,79],[11.2,83],[21.7,83],[25.6,77],[44.8,79],[51.2,85],[60.3,74],[66.5,82]]){
    items.push([11773,Math.round(z*10),0,s]);
  }
}

export function funingWalls({D,ground,box,walls,cyl,buf}){
  if(!registered(D))return;
  for(const [x,start,a,b,end] of strips){
    const z=(a+b)/2,lo=Math.min(ground(x,a),ground(x,b))-.24;
    const h=ground(x,z)+3.06;
    box('plain',x+.096,lo,z,.209,h-lo,b-a+.035,'#e9e7de');
    box('plain',x+.096,h,z,.242,.052,b-a+.024,'#b9b7ae');
    walls.push([x,a,x,b]);
    // A continuous ground-cover bed against the wall. Sample the outer
    // and inner edges separately to follow the grade on both verges.
    const bed=buf('hedge',x,z),count=Math.ceil((end-start)/.8),step=(end-start)/count;
    const edge=(j,X)=>{
      const Z=start+j*step,Y=ground(X,Z)+.31+.025*Math.sin(j*.91);
      return [X,Y,Z];
    };
    const foot=([X,Y,Z])=>[X,Y-.54,Z];
    const vertical=(p,q,n)=>bed.quad(foot(p),foot(q),q,p,n,
      [[0,0],[1,0],[1,.65],[0,.65]],[.56,.625,.427]);
    for(let j=0;j<count;j++){
      const p=edge(j,1176.91),q=edge(j+1,1176.91),r=edge(j+1,x+.01),s=edge(j,x+.01);
      const dy=(q[1]-p[1])/step,u=1/Math.hypot(1,dy);
      bed.quad(p,q,r,s,[0,u,-u*dy],[[0,0],[1,0],[1,1.5],[0,1.5]],[.62,.735,.486]);
      vertical(p,q,[-1,0,0]);
      if(!j)vertical(s,p,[0,0,-1]);
      if(j===count-1)vertical(q,r,[0,0,1]);
    }
  }
  const x=1177.15,z=17.54,y=ground(x,z),steel='#ccd0c9';
  cyl('metal',x,y-.08,z,.051,4.412,steel,9);
  box('metal',x+.038,y+2.136,z-.057,.245,.433,.285,'#b1b7b4');
  box('metal',x-.252,y+4.011,z,.528,.06,.065,steel);
  box('metal',x-.507,y+4.012,z,.066,.159,.065,steel);
  // Small wall camera with a recessed dark face and separate rain hood.
  box('metal',x-.512,y+4.148,z,.147,.126,.296,steel,-.35);
  box('metal',x-.519,y+4.273,z+.021,.176,.029,.36,'#edefe5',-.35);
  box('metal',x-.563,y+4.162,z+.143,.124,.101,.023,'#262b29',-.35);
  walls.push([x-.057,z,x+.057,z]);
}

// A very small table and two open-backed chairs sit behind the clear east
// garden screen in the frontal view of 1325.
export function funingGarden(id,base,block){
  const frame='#cacbc1',seat='#c5a97b';
  if(id===1325){
    // A level tiled patio carries the seating on the sloping garden.
    const at=-5.76;
    block(at,base-1.12,.94,2.61,1.12,1.847,'#b8b5a9');
    block(at,base+.678,1.15,.67,.046,.69,'#c1b090');
    block(at,base,1.15,.063,.678,.063,frame,'metal');
    block(at,base,1.15,.49,.037,.46,frame,'metal');
    for(const s of [-1,1]){
      const u=at+s*.64;
      block(u,base+.41,1.15,.452,.068,.485,seat);
      block(u+s*.22,base+.714,1.15,.058,.216,.485,seat);
      for(const k of [-1,1])for(const l of [-1,1])
        block(u+s*k*.196,base,1.15+l*.212,.031,k<0?.42:.86,.034,frame,'metal');
    }
  }
}

// The small blue bottle and pots stand on the first west sill of 1325.
// The ledge hides each base. Emit only the exposed bands and top.
export function funingSill(batch,pt,dx,dz,start,y,d){
  const uv=[[0,0],[0,1],[1,1],[1,0]];
  function vessel(offset,r,bands){
    const ring=(j,h,r)=>{
      const a=j*Math.PI/3;
      return pt(start+offset+r*Math.cos(a),y+h,d+r*Math.sin(a));
    };
    let h=0;
    for(const [H,R,c] of bands){
      for(let j=0;j<6;j++){
        const a=(j+.5)*Math.PI/3,u=Math.cos(a),v=Math.sin(a);
        const normal=[u*dx-v*dz,0,u*dz+v*dx];
        const A=ring(j,H,R),B=ring(j+1,H,R);
        batch.quad(ring(j,h,r),A,B,ring(j+1,h,r),normal,uv,c);
      }
      h=H;r=R;
    }
    const top=j=>ring(j,h,r);
    for(const j of [5,3])batch.quad(top(0),top(j),top(j-1),top(j-2),[0,1,0],uv,bands.at(-1)[2]);
  }
  const blue=[.056,.265,.46];
  vessel(.151,.074,[[.124,.074,blue],[.179,.074,[.32,.59,.68]],
    [.252,.074,blue],[.291,.036,blue],[.34,.036,[.014,.055,.169]]]);
  for(const [u,r,c] of [[.39,.071,[.36,.119,.047]],[.66,.051,[.082,.189,.22]],
    [.842,.049,[.073,.124,.178]],[1.024,.05,[.119,.207,.209]]])
    vessel(u,r,[[.136,r+.013,c],[.146,r+.006,[.044,.036,.021]]]);
}
