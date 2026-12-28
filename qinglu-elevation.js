import {westWall} from './luyi-west-plan.js';
import {southWall} from './luyi-south-plan.js';
import {sevenEnd,sevenRecess} from './qingyi-seven-end.js';
import {northFront,northWing} from './cuiyi-seventeen-north.js';
import {seventeenFront,seventeenWing,seventeenRacks,terraceLine} from './cuiyi-seventeen-front.js';
import {sixteenFront,sixteenWindows,sixteenRack} from './cuiyi-sixteen-west.js';
import {tenthStart,tenthRecess} from './qingyi-tenth-ends.js';
import {sixthRow,sixthGallery} from './qingyi-eight.js';
import {atTwelve,wingStart,twelveWing,twelveWash,galleryInset} from './qingyi-twelve.js';
import {firstAddress,firstGarden} from './qingyi-first.js';
// The three low-rise sections on either side of the main gate.
// See docs/qinglu-evidence.md for photographs and limits of the estimates.
import {casementWing,casements} from './cuiyi-casements.js';
import {sixteenCrown,stairArch,stairWashing,balconyCrown,balconyRelief} from './cuiyi-crowns.js';
import {westCourt,westPanels} from './cuiyi-west.js';
import {serviceCourt,servicePanels} from './cuiyi-flanks.js';
import {courtStair,courtLandings,courtTowels} from './cuiyi-stairs.js';
import {tenthBay} from './luyi-ten-frame.js';
import {southStair,tenthStair} from './luyi-streets.js';
import {lvyiEave} from './lvyi-roofs.js';
import {entranceBays} from './diewu-doors.js';
import {dryingRack} from './diewu-elevation.js';

export function qingluPlan(p,{qingyi,cuiyi,luyi,walkup}){
  const entrance=luyi?.door||walkup,stair=southStair(luyi)??tenthStair(luyi);
  const twelve=atTwelve(p,qingyi),start=wingStart(p,qingyi);
  const tenth=tenthStart(p,qingyi),east=sevenEnd(p,qingyi);
  const south=seventeenFront(p,cuiyi,walkup);
  const north=northFront(p,cuiyi,walkup);
  const court=p.length===20?(north||south||sixteenFront(p,cuiyi,walkup)):undefined;
  const avenue=cuiyi?westCourt(p):undefined;
  const pocket=cuiyi?serviceCourt(p):undefined,first=firstAddress(qingyi);
  return p.map(([x,z],i)=>{
    const seven=east&&i>=11;
    const offset=(i+20-tenth)%20,service=offset<5?offset:undefined;
    const ei=court&&(i+20-court.i)%20;
    const courtWing=!court?undefined:court.wide?(ei===0?0:undefined):ei===2?1:ei===18?-1:undefined;
    const westCourtSide=i>=avenue&&i<avenue+5?i-avenue:undefined;
    const flank=i>=pocket&&i<pocket+5?i-pocket:undefined;
    const [X,Z]=p[(i+1)%p.length],length=Math.hypot(X-x,Z-z);
    // The wide elevation is edge 0 except on the rotated 一街10栋 ring.
    const shoulders=start!==undefined&&i===(start===0?15:0);
    const wingEdge=i>=start&&i<start+5?11+i-start:undefined;
    const firstBack=first&&firstGarden(x,z,X,Z);
    const gallery=firstBack&&qingyi.cx< -320;
    const pair=firstBack&&p.length===16&&i===0;
    const curve=first&&p.length===25&&i>=22&&firstGarden(...p[21],...p[22]);
    const tenFront=!!tenthBay(luyi,i),southFront=southWall(luyi,i),endWall=westWall(luyi,i)||luyi?.eastEnd?.i===i||luyi?.eastEnd?.front===i;
    const side=luyi?.edges[i],count=gallery?(length>30?8:6):pair?6:side?.count??entranceBays(length,true);
    const wing=cuiyi&&p.length===16?northWing(north,i)??seventeenWing(south,i)??casementWing(p[i],p[(i+1)%p.length]):undefined;
    const second=cuiyi?.courtEdge===i;
    const sideDoor=second?(count-1)/2:i===entrance?.edge?entrance.bay:-1;
    const principal=sideDoor>=0,wide=Math.abs(X-x)>9&&Math.abs(Z-z)<.18*length;
    const rear=!principal&&(wide||side?.kind==='rear');
    const blank=side?.kind==='party'||(!luyi&&Math.abs(X-x)<.25*length&&length>3);
    const cells=Array.from({length:count},(_,q)=>{
      if(sideDoor===q)return 'stair';
      if(tenFront||southFront||endWall||seven||service!==undefined||wingEdge||twelve&&i>=11||(shoulders||twelve&&principal)&&(q===0||q===count-1))return 'solid';
      if(courtWing!==undefined&&(courtWing!==0||Math.abs(q-sideDoor)>1))return 'solid';
      if(gallery)return q===count/2-1||q===count/2?'balcony':'window';
      if(curve||pair&&(q===2||q===3))return 'balcony';
      if(wing||westCourtSide!==undefined||flank!==undefined||length<2||blank||(side&&!side.exposed[q]))return 'solid';
      if(side){
        if(stair!==undefined&&side.kind==='front'){
          // The slatted balcony sits on the outer wing, clear of the
          // central glazing and the condensers on the shared stair.
          const outer=(luyi.cx<stair)===(X>x)?0:count-1;
          const u=x+q*(X-x)/count,v=x+(q+1)*(X-x)/count;
          return q===outer&&side.projects[q]&&Math.min(Math.abs(u-stair),Math.abs(v-stair))>2.51?
            'balcony':'window';
        }
        if(side.projects[q]&&length/count>2.3&&
          (side.kind==='front'&&q===(sideDoor===0?1:0)||rear&&count>=2&&q===count-1))return 'balcony';
      }else if(principal&&Math.abs(q-sideDoor)===1||
               rear&&count>=5&&Math.abs(q-(count-1)/2)===1)return 'balcony';
      return 'window';
    });
    const cols=cells.map((c,q)=>c==='balcony'?2:luyi&&side.kind!=='side'?0:
      cuiyi&&(q===0||q===count-1)?0:q%2?3:1);
    const pediment=!!cuiyi&&p.length===16&&cuiyi.seams.includes(i)&&length<14;
    const crown=pediment?sixteenCrown(p[i],p[(i+1)%p.length]):undefined;
    return {cells,cols,tenFront,southFront,endWall,fenced:!!north?.project&&i===north.i,courtWing,riseFront:ei===0||i===south?.i||i===north?.i,service,seven,twelve,shoulders,wingEdge,curve,gallery,firstBack,westCourt:westCourtSide,flank,pediment,crown,wing,edge:i,court:second||principal&&courtStair(cuiyi,walkup),tile:!!luyi&&lvyiEave(p,i),sideDoor,principal,wide,rear,blank,party:side?.kind==='party',
      family:luyi?'luyi':qingyi?'qingyi':'cuiyi',floors:luyi?4:5};
  });
}

// Procedural iron panels. Clay-coloured finials and paired gold leaves at
// Qingyi, crossed rods and a central diamond at Cuiyi.
export function ironPattern(g,qing){
  g.fillStyle=g.strokeStyle='#fff';g.lineWidth=6;
  for(const y of [0,25,223,246])g.fillRect(0,y,256,y%2?5:10);
  const line=(x,y,u,v)=>{g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()};
  if(qing){
    for(let x=0;x<=256;x+=32)line(x,0,x,256);
    for(let x=64;x<256;x+=128){
      for(const s of [-1,1]){
        g.beginPath();g.moveTo(x,125);g.bezierCurveTo(x+s*56,63,x+s*65,153,x+s*24,117);g.stroke();
        g.beginPath();g.moveTo(x,125);g.bezierCurveTo(x+s*56,187,x+s*62,115,x+s*27,149);g.stroke();
      }
      g.fillStyle='#ffcc67';
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3;
        g.beginPath();g.ellipse(x+17*Math.sin(a),125-17*Math.cos(a),8,14,a,0,2*Math.PI);g.fill();
      }
      for(const y of [45,199])g.fillRect(x-6,y,12,12);
    }
  }else{
    for(let x=0;x<=256;x+=128)line(x,0,x,256);
    for(const x of [0,128]){
      line(x,28,x+128,226);line(x,226,x+128,28);
      for(const s of [-1,1])for(const h of [-1,1])line(x+64+s*25,125,x+64,125+h*34);
    }
  }
}

const uv=(w=1,h=1)=>[[0,0],[w,0],[w,h],[0,h]];
const iron=[.032,.036,.035],stone=[.7,.67,.61],shadow=[.34,.30,.27];
const up=[0,1,0],down=[0,-1,0];
export function qingluTrim(plan,{a,b,top,hi,par,trim,tint,Q,buf,cx,cz,bi,fits,rng,env={}}){
  if(plan.party||plan.tenFront||plan.southFront||plan.endWall)return;
  const qing=plan.family==='qingyi',row=plan.family==='luyi',cui=!qing&&!row;
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
  const n=[-dz,0,dx],P=(s,y,d=0)=>[a[0]+dx*s-dz*d,y,a[1]+dz*s+dx*d];
  const w=L/plan.cells.length,roof=top+par,floor=(top-hi)/plan.floors;
  const full=plan.principal||plan.wide||plan.rear;
  const panel=(m,l,r,y,Y,d,col,uvs=uv())=>m.quad(P(l,y,d),P(r,y,d),P(r,Y,d),P(l,Y,d),n,uvs,col);
  const course=(l,r,y,Y,d,c,sides=false)=>{
    const tex=uv((r-l)/3,(Y-y)/3);
    panel(Q,l,r,y,Y,d,c,tex);
    Q.quad(P(l,Y,d),P(r,Y,d),P(r,Y),P(l,Y),up,tex,c);
    Q.quad(P(l,y),P(r,y),P(r,y,d),P(l,y,d),down,tex,stone);
    if(sides)for(const k of [-1,1]){
      const s=k<0?l:r,u=k<0?0:d,v=d-u;
      Q.quad(P(s,y,u),P(s,y,v),P(s,Y,v),P(s,Y,u),[dx*k,0,dz*k],tex,c);
    }
  };
  // Paired horizontal profiles at the cornice. The ground and top courses
  // continue around the outside, stopping at the party walls.
  if(plan.seven){
    sevenRecess(plan.edge,{L,P,n,dx,dz,hi,roof,floor,bi,buf,cx,cz,Q,fits,course,panel,env});
    return;
  }
  if(plan.service!==undefined){
    tenthRecess(plan.service,{L,P,n,dx,dz,hi,roof,floor,bi,buf,cx,cz,Q,fits,course,panel,env});
    return;
  }
  if(plan.wingEdge||plan.shoulders||plan.twelve&&(plan.principal||plan.edge>=11)){
    twelveWing(plan.wingEdge??(plan.shoulders?0:plan.edge),{L,P,dx,dz,n,Q,metal:buf('metal',cx,cz),course,panel,hi,roof,
      fits,pair:plan.twelve?undefined:bi});
    if(!plan.principal&&!plan.shoulders)return;
  }else if(L>2){
    course(0,L,roof-.22,roof-.035,.24,trim);
    if(full||plan.blank&&plan.westCourt===undefined){
      course(0,L,roof-.46,roof-.34,.16,stone);
      course(0,L,hi+floor*2-.21,hi+floor*2+.04,.17,trim);
      panel(Q,0,L,hi+floor*2-.28,hi+floor*2-.21,.04,shadow);
    }
    if((cui&&full&&!plan.pediment)||(row&&plan.tile)){
      const e=row?.1:.24,low=roof-.035,high=roof+.63,slope=Math.hypot(1+e,high-low);
      const rise=(high-low)/slope;
      buf('tile',cx,cz).quad(P(0,low,e),P(L,low,e),P(L,high,-1),P(0,high,-1),
        [n[0]*rise,(1+e)/slope,n[2]*rise],uv(L/2.18,.68),cui?[.30,.25,.25]:[.41,.38,.37]);
      Q.quad(P(L,low,-1),P(0,low,-1),P(0,high,-1),P(L,high,-1),
        [-n[0],0,-n[2]],uv(L/3,.25),tint);
      // Stepped neighbours expose both ends. Tuck the lower inside
      // corner into the roof to keep adjoining cheeks off the same plane.
      for(const sign of [-1,1]){
        const s=sign<0?0:L,k=Q.nv,nx=sign*dx,nz=sign*dz;
        Q.v(...P(s,low,e),nx,0,nz,0,0,...trim);
        Q.v(...P(s-sign*.016,low,-1),nx,0,nz,(1+e)/3,0,...trim);
        Q.v(...P(s,high,-1),nx,0,nz,(1+e)/3,(high-low)/3,...trim);
        if(sign<0)Q.tri(k,k+2,k+1);else Q.tri(k,k+1,k+2);
      }
    }
  }
  if(plan.courtWing!==undefined){
    sixteenWindows(plan,{P,L,hi,top,floor,n,dx,dz,Q,course,panel,buf,cx,cz,bi,fits,env});
    if(plan.courtWing!==0)return;
  }
  if(plan.wing){
    casements(plan,{P,L,Q,metal:buf('metal',cx,cz),hi,roof,course,panel,buf,cx,cz,bi,fits,env});
    return;
  }
  if(plan.westCourt!==undefined){
    westPanels(plan,{P,L,hi,top,floor,n,dx,dz,Q,course,panel,buf,cx,cz,bi,fits,env});
    return;
  }
  if(plan.flank!==undefined){
    servicePanels(plan.flank,{a,L,hi,top,floor,dx,dz,P,panel,course,Q,metal:buf('metal',cx,cz),fits});
    return;
  }
  if(plan.blank){
    // Visible flanks carry a stack of outdoor condenser units and a riser.
    if(L>3.2){
      const u=L*.33;
      course(u+.5,u+.59,hi,top,.09,stone,true);
      for(let f=0;f<plan.floors;f++){
        const y=hi+(f+.63)*floor;
        course(u-.52,u+.52,y-.08,y,.54,stone,true);
        const [x,,z]=P(u,y,.035);
        fits.push([3,x,y+.27,z,Math.atan2(-dz,dx),1,1,[.84,.84,.79]]);
      }
    }
    return;
  }
  const rowNumber=qing&&plan.principal&&sixthRow(bi,a,b);
  if(rowNumber){
    for(const side of [-1,1]){
      const l=side<0?.08:L-w*2,r=side<0?w*2:L-.08;
      course(l,r,hi+3*floor-.132,hi+3*floor+.064,.225,trim,true);
      course(l,r,hi+3*floor-.287,hi+3*floor-.203,.138,stone,true);
    }
  }
  const glass=buf('foyer',cx,cz),paired=plan.crown==='pair';
  if(plan.riseFront&&[898,905,903].includes(bi))
    terraceLine({bi,hi,L,P,n,metal:buf('metal',cx,cz),cloth:buf('cloth',cx,cz)});
  for(let j=0;j<plan.cells.length;j++){
    const cell=plan.cells[j],l=j*w,r=l+w,m=l+w/2;
    if(cell==='solid')continue;
    if(cell==='stair'&&plan.court){
      courtLandings({Q,rail:buf('crossRail',cx,cz),P,course,panel,hi,top,m,paired});
      if(plan.crown==='arch')stairArch({Q,P,n,course,roof,m});
      continue;
    }
    if(cell==='stair'){
      const base=hi+(row?3.72:3.18),end=top-.34;
      const d=qing?.53:row?.45:.64;
      panel(Q,m-d-.09,m+d+.09,base-.09,end+.09,.08,shadow);
      for(let f=1;f<plan.floors;f++){
        const y=base+(end-base)*(f-1)/(plan.floors-1),Y=base+(end-base)*f/(plan.floors-1);
        panel(glass,m-d,m+d,y,Y,.11,[.53,.63,.65]);
        panel(Q,m-d,m+d,y,y+.12,.14,iron);
        panel(Q,m-d,m+d,(y+Y)/2,(y+Y)/2+.045,.14,iron);
      }
      for(const s of [-1,1]){
        const x=m+s*(d+.19);
        course(x-.12,x+.12,base-.13,top+.06,.26,trim,true);
      }
    }else if(cell==='window'&&full){
      // Follow the fan centres on the mid-rise atlas and keep the shelf
      // under the steel rails on both the street and the compact shell.
      if(plan.firstBack)for(let f=0;f<5;f++){
        const x=l+w*215/256,y=hi+(f+97/256)*floor-.35;
        course(x-.48,x+.48,y-.082,y,.448,stone,true);
      }
      if(!row){
        const x=l+.12;
        course(x-.1,x+.1,hi+2*floor,top+.12,.15,trim,true);
      }
      if(cui||row){
        // Circular stucco medallion in the spandrel above the second storey.
        const y=hi+2*floor+.04;
        const D=(k,r,d)=>P(m+Math.cos(k*Math.PI/6)*r,y+Math.sin(k*Math.PI/6)*r,d);
        for(let k=0;k<12;k++)Q.quad(D(k,.222,.2),D(k,.3,.2),D(k+1,.3,.2),D(k+1,.222,.2),n,uv(),k<6?stone:trim);
      }
    }
    if(cell!=='balcony'||plan.curve||plan.gallery)continue; // one continuous gallery in firstRear
    const inset=rowNumber||(plan.twelve||plan.shoulders)&&plan.principal;
    const left=inset&&j>plan.sideDoor?L/2+galleryInset:paired&&j>0?l-.437:l+.15,
      right=inset&&j<plan.sideDoor?L/2-galleryInset:paired&&j===0?r+.437:r-.15;
    const W=right-left,depth=row?1.07:1.26;
    const R=buf(row?'foyer':qing?'flowerRail':'crossRail',cx,cz);
    const rng0=rng(791*bi+53*j+Math.floor(Math.abs(a[1])*10));
    // Two square supports frame each open bay at Cuiyi.
    if(paired){
      for(const s of [left+.103,right-.103]){
        course(s-.293,s+.293,hi+floor-.22,roof+.21,1.046,trim,true);
        for(const h of [hi+5.79,hi+7.52,hi+12.47]){
          course(s-.341,s+.341,h-.087,h,1.112,stone,true);
          course(s-.392,s+.392,h,h+.14,1.153,trim,true);
        }
      }
      balconyCrown({Q,P,dx,n,roof,l:left-.19,r:right+.19,course});
      balconyRelief({Q,P,n,hi,floor,l:left,r:right});
    }else if(cui){
      for(const s of [left+.08,right-.08]){
        course(s-.125,s+.125,hi+floor-.2,roof+.48,.87,trim,true);
        course(s-.18,s+.18,top-.25,top-.07,.95,stone,true);
      }
      course(l,r,roof+.28,roof+.52,1.02,trim,true);
      course(l,r,roof-.02,roof+.29,.96,tint,true);
    }
    const count=row?1:5;
    const pt=(k,y,o=0)=>P(left+W*k/count,y,depth+o-(row?0:.49*(2*k/count-1)**2));
    for(let f=1;f<=plan.floors;f++){
      if((plan.twelve&&plan.principal||plan.shoulders)&&f===plan.floors)break; // continuous square roof beam
      const y=hi+floor*f,Y=y+(row&&f<plan.floors?.53:.07),H=y+1.01;
      for(let k=0;k<count;k++){
        const A=pt(k,y-.19),B=pt(k+1,y-.19),s=left+W*k/count,t=s+W/count;
        const len=Math.hypot(B[0]-A[0],B[2]-A[2]),N=[(A[2]-B[2])/len,0,(B[0]-A[0])/len];
        Q.quad(A,B,pt(k+1,Y),pt(k,Y),N,uv(),trim);
        Q.quad(P(s,y-.19),P(t,y-.19),B,A,down,uv(),stone);
        Q.quad(pt(k,Y),pt(k+1,Y),P(t,Y),P(s,Y),up,uv(),trim);
        Q.quad(pt(k,y-.1,.03),pt(k+1,y-.1,.03),pt(k+1,y-.035,.03),pt(k,y-.035,.03),N,uv(),stone);
        if(f===plan.floors||paired&&f===2)continue;
        const u=k/count*3,v=(k+1)/count*3;
        R.quad(pt(k,Y,-.038),pt(k+1,Y,-.038),pt(k+1,H,-.038),pt(k,H,-.038),N,
          [[u,0],[v,0],[v,1],[u,1]],row?[.39,.53,.53]:[.9,.9,.9]);
        Q.quad(pt(k,H-.05),pt(k+1,H-.05),pt(k+1,H),pt(k,H),N,uv(),iron);
      }
      for(const side of [-1,1]){
        const k=side<0?0:count,s=k===0?left:right,N=[dx*side,0,dz*side];
        Q.quad(P(s,y-.19),pt(k,y-.19),pt(k,Y),P(s,Y),N,uv(),trim);
        if(f<plan.floors&&!(paired&&f===2))R.quad(P(s,Y),pt(k,Y,-.038),pt(k,H,-.038),P(s,H),N,uv(),row?[.39,.53,.53]:[.9,.9,.9]);
      }
      if(plan.riseFront){
        if(plan.court&&bi===905&&j===plan.sideDoor+1&&f===3) courtTowels(buf('white',cx,cz),pt,y);
        sixteenRack({M:buf('metal',cx,cz),C:buf('cloth',cx,cz),P,pt,y,left,right,n,bi,first:j<plan.sideDoor,f,floor,
          rack:seventeenRacks(bi,j<plan.sideDoor,f)});
        continue;
      }
      if(plan.crown==='arch'){
        if(f===2||f===3)stairWashing({M:buf('metal',cx,cz),C:buf('cloth',cx,cz),P,n,left,right,y,j,f});
        continue;
      }
      if(rowNumber){
        sixthGallery({row:rowNumber,west:j<plan.sideDoor,P,pt,n,left,right,y,f,Q,
          metal:buf('metal',cx,cz),cloth:buf('cloth',cx,cz),linen:buf('white',cx,cz),leaf:buf('hedge',cx,cz)});
        continue;
      }
      if(plan.twelve&&plan.principal){
        if(f!==plan.floors)twelveWash({P,n,metal:buf('metal',cx,cz),cloth:buf('cloth',cx,cz),linen:buf('white',cx,cz),
          left,right,y,f,west:j<plan.sideDoor});
        continue;
      }
      if(f===plan.floors||rng0()>.36)continue;
      const x=P(left,y),z=P(right,y),d=depth*.72;
      dryingRack(buf('metal',cx,cz),x[0],x[2],z[0],z[2],y+2.31,n,d);
      const cloth=buf('cloth',cx,cz),colors=[[.68,.72,.79],[.09,.15,.21],[.5,.16,.14],[.12,.29,.23]];
      const shirts=2+Math.floor(rng0()*3);
      for(let k=0;k<shirts;k++){
        const u=left+W*(k+.5)/shirts,h=y+2.31,idx=Math.floor(4*rng0());
        panel(cloth,u-.29,u+.29,h-.84,h,d,colors[Math.floor(4*rng0())],
          [[idx/4+.004,0],[idx/4+.246,0],[idx/4+.246,1],[idx/4+.004,1]]);
      }
    }
  }
}
