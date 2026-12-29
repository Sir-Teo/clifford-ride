import {rowReturn,returnWindows} from './kangyi-rows.js';
import {sidePocket} from './kangyi-north.js';
import {southernTrim} from './kangyi-southern.js';
import {thirdServices} from './kangyi-third.js';
import {endWindows} from './diewu-bay.js';
import {southTenth,pairedSouth,wideSouth,fittedCourt,offsetRear} from './diewu-south.js';
import {westTenth} from './diewu-west.js';
import {tenthRow,tenthGarden} from './diewu-ten.js';
import {kangyiCentre} from './diewu-doors.js';
import {kangyiStair} from './kangyi-stair.js';
import {wallSeed} from './architecture.js';

// Site-specific wall elevations for the walk-ups in docs/diewu-evidence.md.
// All positions relative to a clockwise face, in metres. A wing has a
// windowless outer wall and a projecting stack on the adjacent long wall.
export function walkupPlan(p,site,door){
  const sides=p.map(([x,z],i)=>{
    const [u,v]=p[(i+1)%p.length],length=Math.hypot(u-x,v-z);
    return {i,length,x:(x+u)/2,z:(z+v)/2,dx:(u-x)/length,dz:(v-z)/length};
  });
  // Use the footprint axis. Four of the blocks follow the curve of 康怡径.
  const axis=sides.reduce((a,b)=>a.length>b.length?a:b);
  const along=([x,z])=>x*axis.dx+z*axis.dz;
  const xs=p.map(along),min=Math.min(...xs),max=Math.max(...xs);
  const north=site.side==='north',middle=fittedCourt(site.roadIndex,p);
  return sides.map(({i,length:L,x,z,dx,dz})=>{
    // The two south faces beside the pools have a pair of windows
    // under the little gable, then two swept stacks at the centre.
    const basin=site.roadIndex===486&&z>381.5&&z<382&&dx>.99&&
      (Math.abs(x+338)<.15?-1:Math.abs(x+287.85)<.15?1:0);
    const west=site.roadIndex===481&&westTenth(p[i],p[(i+1)%p.length]);
    const south=i===p.length/2-(offsetRear(middle)?1:0)&&(middle||site.roadIndex===481&&southTenth(p));
    const service=middle===1092&&(i===7||i===9||i===11)||
      middle===1073&&(i===15||i===17)?i:
      middle===1056&&(i===14||i===16)?i+1:
      middle===1061&&[3,5,7,9,11].includes(i)?i+100:0;
    const paired=west===1079||west===1080||pairedSouth(south);
    const count=paired?6:basin?8:Math.max(1,Math.round(L/3.4));
    const s=along([x,z]),end=Math.abs(dx*axis.dx+dz*axis.dz)<.25;
    const wing=end&&Math.min(max-s,s-min)<(site.shape==='twin'?3.55:.65)&&L>=4.15;
    const long=!end&&L>13,sideDoor=door?.edge===i?door.bay:-1;
    const centre=long&&kangyiCentre(site,L,sideDoor);
    const slot=site.firstRow?0:site.garden?site.frontEdge:23;
    // Corresponding outer recesses on the three streets. The west
    // end of Second Street has the service bay on the opposite wall.
    const face=site.upper?.bi===984?i-9:site.northRow===989?i:site.slotRow===1021||site.slotRow===1000?i+1:
      site.slotRow===999?i-9:0;
    const endBay=rowReturn(site.porch?.bi||site.upper?.bi,i);
    const pocket=[4,6,7,8,10].includes(face)?face:0;
    const cells=Array.from({length:count},(_,q)=>{
      if(q===sideDoor)return 'stair';
      if(centre&&Math.abs(q-sideDoor)===1)return 'loggia';
      if(service||endBay||pocket||wing||L<2.35||site.inset&&(i===(slot+1)%24||i===(slot+23)%24))return 'solid';
      if(site.inset&&i===(slot+22)%24)return q?'balcony':'bay';
      if(paired&&(q===1||q===4))return 'bay';
      if(long&&(q===0||q===count-1))return 'bay';
      // A paired stack at the centre in the wider plans. Short wings
      // opposite a single long wall have one balcony on each half.
      if(long&&Math.abs(q-(count-1)/2)<.9)return 'balcony';
      if(site.shape==='twin'&&!end&&L>5.5&&count===2)return q===0?'balcony':'bay';
      return 'window';
    });
    // Textured windows use rows 1–3 of the mid atlas (no printed doors).
    const cols=cells.map((kind,q)=>kind==='balcony'?2:kind==='stair'?1:q%2?3:1);
    const east=site.third===997||site.northRow===990;
    const utility=east&&i===2||site.third===994&&i===8||site.northRow===986&&i===9;
    const southern=site.firstRow&&[10,12,14].includes(i)?i:0;
    const fenced=i===11&&north&&tenthRow(p[i],p[i+1])===1101||southern===12||site.inset&&(i===(slot+2)%24||i===(slot+22)%24)||
      east&&(i===0||i===4)||site.third===994&&(i===6||i===10)||site.northRow===986&&(i===7||i===11);
    return {endBay,southern,pocket,fenced,cells:utility?cells.map(()=>'solid'):cells,cols,long,wing,basin,north,west,south,service,utility,kangyiCentre:centre,emblem:north&&wing&&!service&&sideDoor<0,
      pediment:north&&long&&L>19&&!west&&!pairedSouth(south)&&!wideSouth(south),cap:north&&(long||wing||service===105||service===109),sideDoor};
  });
}

const uv=(w=1,h=1)=>[[0,0],[w,0],[w,h],[0,h]];
const accent=[.49,.46,.42],shade=[.35,.34,.32],gold=[.71,.56,.34];
export function walkupTrim(plan,{a,b,top,hi,par,trim,tint,Q,buf,cx,cz,bi}){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;
  const n=[-uz,0,ux],P=(s,y,d)=>[a[0]+ux*s-uz*d,y,a[1]+uz*s+ux*d];
  const face=(s,t,y,Y,d,col)=>Q.quad(P(s,y,d),P(t,y,d),P(t,Y,d),P(s,Y,d),n,uv((t-s)/3,(Y-y)/3),col);
  const band=(s,t,y,Y,d,col)=>{
    face(s,t,y,Y,d,col);
    Q.quad(P(s,Y,d),P(t,Y,d),P(t,Y,0),P(s,Y,0),[0,1,0],uv(),col);
    Q.quad(P(s,y,0),P(t,y,0),P(t,y,d),P(s,y,d),[0,-1,0],uv(),shade);
    for(const sign of [-1,1]){
      const u=sign<0?s:t,i=sign<0?0:d,j=d-i;
      Q.quad(P(u,y,i),P(u,y,j),P(u,Y,j),P(u,Y,i),[sign*ux,0,sign*uz],uv(),col);
    }
  };
  const w=L/plan.cells.length,roof=top+par;
  if(plan.long&&plan.north&&bi&&(plan.west===bi||plan.south===bi||tenthRow(a,b)===bi))
    tenthGarden(bi,{P,Q,n,trim,w,hi,count:plan.cells.length});
  if(plan.southern)southernTrim(plan.southern,bi,L,hi,{band,face,trim});
  if(plan.endBay)returnWindows(bi,plan.endBay-1,L,hi,{face,band,trim});
  if(plan.pocket)sidePocket(plan.pocket,L,hi,{face,band,trim},bi);
  if(plan.utility)thirdServices(L,hi,{band,face,trim});
  if(plan.service)endWindows(plan.service,L,hi,{band,face,trim});
  if(plan.wing){
    // Shallow expansion joints on the rendered blank walls.
    for(let f=1;f<=3;f++)face(0,L,hi+f*4.65,hi+f*4.65+.032,.012,accent);
    band(.04,L-.04,roof-.31,roof-.17,.22,trim);
  }
  if(plan.cap){
    const e=.34,depth=1.23,rise=.69,sl=Math.hypot(depth+e,rise);
    const tile=buf('tile',cx,cz);
    tile.quad(P(-e,roof,e),P(L+e,roof,e),P(L-e,roof+rise,-depth),P(e,roof+rise,-depth),
      [n[0]*rise/sl,(depth+e)/sl,n[2]*rise/sl],uv((L+e*2)/2.1,.82),[1,.93,.86]);
    band(-e,L+e,roof-.14,roof,e,trim);
    // Close the back of each pitched coping above the flat roof.
    Q.quad(P(L-e,roof,-depth),P(e,roof,-depth),P(e,roof+rise,-depth),P(L-e,roof+rise,-depth),
      [uz,0,-ux],uv(L/3,.23),tint);
    for(const sign of [-1,1]){
      const s=sign<0?-e:L+e,t=sign<0?e:L-e,k=Q.nv;
      for(const p of [P(s,roof,e),P(t,roof,-depth),P(t,roof+rise,-depth)])
        Q.v(...p,sign*ux,0,sign*uz,0,0,...trim);
      if(sign<0)Q.tri(k,k+2,k+1);else Q.tri(k,k+1,k+2);
    }
  }
  if(plan.kangyiCentre){
    kangyiStair(plan,{a,b,top,hi,par,trim,tint,Q,buf,cx,cz,bi});
    // Each half has its own parapet and cornice. Leave the central
    // skylight open, including the top of its one-storey roof recess.
    for(const [l,r] of [[0,w*plan.sideDoor],[w*(plan.sideDoor+1),L]]){
      face(l,r,top,roof,0,trim);
      band(l,r,top-.26,top-.12,.23,trim);
      band(l,r,top-.12,top+.05,.34,trim);
      band(l,r,hi+2.94,hi+3.06,.134,trim);
    }
  }else if(plan.long){
    // Recessed dark line and cream lintel under the top two floors.
    const y=top-6.2;
    band(.04,L-.04,y-.18,y+.025,.16,trim);
    face(.04,L-.04,y-.23,y-.18,.04,shade);
    for(let q=1;q<plan.cells.length;q++){
      const s=q*w;
      if(plan.cells[q]==='balcony'||plan.cells[q-1]==='balcony')continue;
      band(s-.1,s+.1,y+.03,top-.31,.13,trim);
    }
  }
  // The twin balcony stacks share a short pale return and a divider.
  for(let i=1;i<plan.cells.length;i++){
    if(plan.cells[i-1]!=='balcony'||plan.cells[i]!=='balcony')continue;
    const u=i*w;
    band(u-.072,u+.072,hi+2.9,top,.66,trim);
    for(let f=1;f<6;f++){
      const y=hi+3.1*f;
      band(u-.19,u+.19,y-.22,y+.1,.58,trim);
    }
  }
  if(plan.pediment){
    // Raised triangular front with a double moulding and a small diamond.
    const center=(plan.basin<0?6.02:plan.basin?1.98:1.92)*w,half=Math.min(3.36,w*.96),y=roof-.1,h=1.83;
    const tri=(offset,d,c)=>{
      const k=Q.nv;
      for(const [s,H] of [[-half+offset,0],[half-offset,0],[0,h*(1-offset/half)]])
        Q.v(...P(center+s,y+H,d),...n,s/3,H/3,...c);
      Q.tri(k,k+1,k+2);
    };
    tri(0,.4,trim);tri(.28,.415,accent);tri(.39,.43,tint);
    const X=(u,v)=>P(center+u,y+.68+v,.46);
    Q.quad(X(0,-.32),X(.44,0),X(0,.32),X(-.44,0),n,uv(),gold);
    band(center-half-.15,center+half+.15,y-.22,y,.52,trim);
    if(plan.basin){
      // Dentils, square end blocks and the fine raised bars either
      // side of the central diamond. Both gables look into the court.
      for(let i=-4;i<=4;i++){
        const x=center+i*half*.174;
        band(x-.078,x+.078,y+.08,y+.26,.47,trim);
      }
      for(const s of [-1,1]){
        const u=center+s*half;
        band(u-.213,u+.213,y-.162,y+.209,.568,trim);
        band(u-.262,u+.262,y+.198,y+.29,.607,accent);
        const l=center+s*.384,r=center+s*1.124;
        face(Math.min(l,r),Math.max(l,r),y+.647,y+.71,.457,shade);
      }
    }
    const tile=buf('tile',cx,cz),sl=Math.hypot(half,h);
    for(const s of [-1,1]){
      const e=center+s*half,foot=P(e,y,.48),ridge=P(center,y+h,.48);
      const v=[foot,ridge,P(center,y+h,-1.52),P(e,y,-1.52)];
      tile.quad(...(s>0?v.reverse():v),[s*ux*h/sl,half/sl,s*uz*h/sl],uv(sl/2.2,1),[1,.95,.87]);
      const q=[P(e,y-.15,.49),P(center,y+h-.15,.49),P(center,y+h+.055,.49),P(e,y+.055,.49)];
      Q.quad(...(s>0?q.reverse():q),n,uv(),trim);
    }
    const k=Q.nv;
    for(const [s,H] of [[half,0],[-half,0],[0,h]])Q.v(...P(center+s,y+H,-1.52),uz,0,-ux,0,0,...tint);
    Q.tri(k,k+1,k+2);
  }
  if(plan.emblem){
    // Painted relief high on the blank flank. Mirror the two halves of
    // the original drawing so the wings share their outline at any angle.
    const m=buf('white',cx,cz),x=L/2;
    const near=bi===1037&&n[0]>.99||bi===1048&&n[0]<-.99;
    const high=a[1]+b[1]>752;
    const y=top-(near?(bi===1037?(high?4.63:2.71):(high?1.88:6.42)):bi%3===0?4.16:2.55);
    const c=[[.12,.22,.48],[.52,.13,.15],[.29,.13,.41]][bi%3];
    const petal=(s,pts,d,color)=>{
      const k=m.nv;
      for(const [u,v] of pts)m.v(...P(x+s*u,y+v,d),...n,0,0,...color);
      for(let j=1;j<pts.length-1;j++)m.tri(k,k+j+(s<0?1:0),k+j+(s<0?0:1));
    };
    for(const s of [-1,1]){
      petal(s,[[.02,0],[.93,.05],[1.24,.61],[1.25,1.26],[.85,1.15],[.31,.75]],.035,c);
      petal(s,[[.03,0],[.36,-.88],[.68,-1.02],[.99,-.63],[.93,-.13]],.035,c);
      petal(s,[[.18,.17],[.85,.29],[1.09,.97],[.51,.73]],.052,[.77,.4,.14]);
      petal(s,[[.19,-.14],[.52,-.69],[.78,-.56],[.72,-.25]],.052,[.21,.57,.68]);
      petal(s,[[.03,.32],[.35,.99],[.3,1],[0,.42]],.06,shade);
    }
    face(x-.048,x+.048,y-.53,y+.51,.07,[.054,.043,.04]);
  }
}

// Raised central key and two curved mouldings following the slab edge.
export function balconyKey(Q,A,B,y,normal,trim,center){
  const pt=(p,h,d)=>[p[0]+normal[0]*d,y+h,p[1]+normal[2]*d];
  const H=(a,b,h,k,d,c)=>Q.quad(pt(a,h,d),pt(b,h,d),pt(b,k,d),pt(a,k,d),normal,uv(),c);
  H(A,B,-.048,.015,.015,shade);
  H(A,B,.015,.075,.04,trim);
  H(A,B,.16,.22,.026,accent);
  if(center){
    const inside=t=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t];
    const a=inside(.19),b=inside(.81);
    H(a,b,-.13,.2,.092,trim);
    Q.quad(pt(a,-.13,0),pt(b,-.13,0),pt(b,-.13,.092),pt(a,-.13,.092),[0,-1,0],uv(),shade);
    for(const sign of [-1,1]){
      const v=sign<0?a:b,i=sign<0?0:.092,j=.092-i;
      Q.quad(pt(v,-.13,i),pt(v,-.13,j),pt(v,.2,j),pt(v,.2,i),[normal[2]*sign,0,-normal[0]*sign],uv(),trim);
    }
  }
}

// Keep the entrance cell out of the repeating window atlas. Stairs get a
// run of smaller panes between levels, separate from the flats' windows.
export function walkupPanels(plan,{a,b,top,hi,tint,Q,buf,cx,cz,bi},B,i){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
  const n=[-dz,0,dx],P=(s,y,d=0)=>[a[0]+dx*s-dz*d,y,a[1]+dz*s+dx*d];
  const floors=plan.floors||6,w=L/plan.cells.length,fh=(top-hi)/floors;
  for(let q=0;q<plan.cells.length;q++){
    const kind=plan.cells[q],s=q*w,t=s+w,col=plan.cols[q],seed=wallSeed(bi,i,q);
    if(plan.kangyiCentre&&(kind==='loggia'||kind==='stair'))continue;
    if(kind==='window'||kind==='balcony'){
      for(let f=0;f<floors;f+=3){
        const rows=Math.min(3,floors-f);
        const y=hi+fh*f,Y=y+fh*rows,u=col/4,v=f?1.25:.25;
        B.quad(P(s,y),P(t,y),P(t,Y),P(s,Y),n,
          [[u,v],[u+.25,v],[u+.25,v+rows/4],[u,v+rows/4]],tint,seed);
      }
      continue;
    }
    Q.quad(P(s,hi),P(t,hi),P(t,top),P(s,top),n,uv(w/3,6),tint);
    if(kind!=='stair'||plan.family)continue;
    const center=(s+t)/2;
    const panel=(m,l,r,y,h,d,c)=>m.quad(P(center+l,y,d),P(center+r,y,d),
      P(center+r,y+h,d),P(center+l,y+h,d),n,uv(),c);
    const glass=buf('foyer',cx,cz);
    for(let k=1;k<6;k++){
      const y=hi+fh*k+.29;
      panel(Q,-.86,.86,y,1.67,.05,shade);
      panel(glass,-.79,.79,y+.08,1.5,.065,[.43,.59,.56]);
      panel(Q,-.036,.036,y+.08,1.5,.075,shade);
      panel(Q,-.79,.79,y+1.06,.06,.085,shade);
      panel(Q,-.91,.91,y-.08,.1,.105,accent);
    }
  }
}

// One repeated forged panel shared by the balcony and garden rails.
export function walkupIron(g){
  g.fillStyle=g.strokeStyle='#fff';
  g.lineWidth=6;
  for(const y of [0,25,220,246])g.fillRect(0,y,256,y===0||y===246?10:5);
  for(let x=0;x<=256;x+=32)g.fillRect(x-3,0,6,256);
  for(let x=32;x<256;x+=64){
    for(const side of [-1,1]){
      g.beginPath();
      g.moveTo(x,56);
      g.bezierCurveTo(x+side*34,98,x+side*34,151,x,194);
      g.stroke();
    }
    g.beginPath();g.arc(x,125,16,0,2*Math.PI);g.stroke();
    for(const y of [56,194])g.fillRect(x-7,y-4,14,8);
  }
}

// Small wall brackets support the drying pole through the upper seam
// of the hanging shirts. The shirt texture has an 8 px transparent margin.
export function dryingRack(m,x,z,X,Z,y,n,d){
  const w=Math.hypot(X-x,Z-z),dx=(X-x)/w,dz=(Z-z)/w,h=y-.063;
  const p=(s,t,H)=>[x+s*dx+t*n[0],H,z+s*dz+t*n[2]],iron=[.12,.14,.15];
  m.quad(p(0,d,h),p(w,d,h),p(w,d,h+.036),p(0,d,h+.036),n,uv(),iron);
  for(const s of [.055,w-.055]){
    m.quad(p(s,0,h),p(s,d,h),p(s,d,h+.055),p(s,0,h+.055),[dx,0,dz],uv(),iron);
    m.quad(p(s,0,h-.38),p(s,d*.64,h),p(s,d*.64,h+.035),p(s,0,h-.33),[dx,0,dz],uv(),iron);
  }
}
