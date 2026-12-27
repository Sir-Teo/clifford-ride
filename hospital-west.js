// 广东祈福医院 · No. 1. The surveyed arc is made of short straight
// chords. Keep the doors on those chords: the drive hugs the wall.
import {wallSeed} from './architecture.js';

const axis=-377.7,postZ=-756.6,postX=6.7;
const cream='#fffdf5',stone='#e0dace',shadow='#a19e91',red='#aa3829';
const rail='#647574',silver='#bcc9c4',bronze='#756448';
const tex=[[0,0],[1,0],[1,1],[0,1]];
// One framed and independently lit window in the hospital sheet.
const windowUV=[[18,846],[114,846],[114,970],[18,970]].map(([x,y])=>[x/1024,y/1024]);

export function hospitalWestBlocked({x,z}){
  return Math.abs(x-axis)<9.4&&z>=-759&&z<=-745;
}

function threshold(x){
  const u=axis-x;
  return -746.2-Math.abs(u)*(u<0?.5:.4)/7.4;
}

// Finish the walk between the two basins at the edge of drive 611.
// The slope changes at the nearest vertex of the curved drop-off.
function kerb(x){
  const slope=x< -377.5?.4/7.1:-.5/7;
  return -748.9+(x+377.5)*slope-2.52*Math.hypot(1,slope);
}
function coveredWalk(W){
  const sheet=W.buf(W.mats?.clinicStone?'clinicStone':'pave',axis,postZ);
  const edges=[-382.7,-381.38,-381.07,-377.5,-372.82,-372.51,-371.2];
  for(let i=1;i<edges.length;i++)for(let j=0;j<8;j++){
    const p=(x,k)=>{
      const z=-758.6+(kerb(x)+758.6)*k/8;
      return [x,W.ground(x,z)+.105,z];
    };
    const a=edges[i-1],b=edges[i],q=[p(a,j),p(a,j+1),p(b,j+1),p(b,j)];
    sheet.quad(...q,[0,1,0],q.map(([x,,z])=>[x/3,z/3]),W.lin(
      i===2||i===5?'#d5ac53':j===7?'#a19887':j%2?'#d5caba':'#d6cabb'));
  }
}
export function hospitalWestLift(x,z,ground){
  if(x>=-382.7&&x<=-371.2&&z>=-758.6&&z<=kerb(x))return .105;
  if(Math.abs(x-axis)>5.9)return 0;
  const d=threshold(x)-z;
  return d>=0&&d<=.28?Math.max(0,ground(axis,-746.2)+.14-ground(x,z)):0;
}

// Local s runs left to right as seen from outside, d points out. y is
// absolute so the continuous cornices stay level as the ground falls.
export function facade(W,[x,z],[u,v]){
  const L=Math.hypot(u-x,v-z),dx=(u-x)/L,dz=(v-z)/L;
  const yaw=Math.atan2(-dz,dx),normal=[-dz,0,dx];
  const at=(s,y,d)=>[x+s*dx-d*dz,y,z+s*dz+d*dx];
  const colours=new Map();
  function colour(c){
    if(typeof c!=='string')return c;
    if(!colours.has(c))colours.set(c,W.lin(c));
    return colours.get(c);
  }
  const block=(s,y,d,w,h,depth,c,m='white')=>
    W.box(m,...at(s,y,d),w,h,depth,colour(c),yaw);
  const panel=(l,r,y,Y,d,c,m='white',uv=tex,id)=>
    W.buf(m,x,z).quad(at(l,y,d),at(r,y,d),at(r,Y,d),at(l,Y,d),normal,uv,colour(c),id);
  function arc(l,r,y,Y,d,c,m,uv){
    W.buf(m,x,z).quad(at(l,y[0],d),at(r,y[1],d),at(r,Y[1],d),at(l,Y[0],d),normal,uv,colour(c));
  }
  const strip=(points,d,c)=>W.buf('white',x,z).quad(...points.map(([s,y])=>at(s,y,d)),normal,tex,colour(c));
  return {at,L,block,panel,arc,strip,yaw};
}

// Segmented fanlight, radial stone voussoirs, inset frame and deep
// lower glazing. The portal uses the same geometry with a flatter arch.
export function arch(F,s,y,w,h,rise,d,glass,portal=false){
  const {arc,panel,block}=F,r=w/2,spring=y+h-rise;
  const steps=portal?32:12,border=portal?.48:.17;
  const glassTint=portal?[.62,1.21,1.2]:[.64,.87,.87];
  const height=(u,a=0)=>spring+(rise+a)*Math.sqrt(Math.max(0,1-(u/(r+a))**2));
  panel(s-r,s+r,y,spring,d,glassTint,glass);
  const pt=(t,a=0)=>[s+(r+a)*Math.cos(t),spring+(rise+a)*Math.sin(t)];
  for(let i=0;i<steps;i++){
    const t=Math.PI*(1-i/steps),T=Math.PI*(1-(i+1)/steps);
    const [l,b]=pt(t),[q,B]=pt(T);
    const U=a=>(a-s+r)/w;
    arc(l,q,[spring,spring],[b,B],d,glassTint,glass,
      [[U(l),0],[U(q),0],[U(q),(B-spring)/(spring-y)],[U(l),(b-spring)/(spring-y)]]);
    // Plaster follows the head of the arch, including the keystone.
    const [L,H]=pt(t,border),[R,K]=pt(T,border);
    const [a,level]=pt(t,.058),[A,upper]=pt(T,.058);
    F.strip([[l,b],[q,B],[A,upper],[a,level]],d+.019,rail);
    F.strip([[a,level],[A,upper],[R,K],[L,H]],d+.033,i%2?cream:'#eeeae0');
  }
  for(const side of [-1,1]){
    const u=s+side*(r+border/2);
    block(u,y,d,border,spring-y,.095,stone);
    block(u,spring-.14,d+.02,border+.16,.14,.12,cream);
  }
  const n=portal?10:4;
  for(let j=1;j<n;j++){
    const u=w*(j/n-.5),X=s+u;
    panel(X-.038,X+.038,y,height(u),d+.048,rail,'metal');
  }
  const bands=portal?[.23,.48,.73,1]:[.5,1];
  for(const f of bands){
    const Y=y+(spring-y)*f;
    panel(s-r,s+r,Y-.047,Y+.046,d+.055,silver,'metal');
  }
}

// The downhill return exposes several metres of foundation beneath
// the first row of windows. Keep the courses level across both wings.
function plinth(F,t,base,g,s,span,id){
  const {panel,block}=F,w=Math.min(2.35,span*.55);
  const floor=t.lo-.33;
  block(s,base,.067,span-.03,g+.34-base,.086,'#958e7b','plain');
  block(s,floor,.092,span-.023,.16,.173,shadow);
  block(s,floor+.164,.107,span-.016,.202,.197,cream);
  for(const h of [.26,.76,1.26,1.76,2.26,2.76,3.26]){
    if(floor-h<base)break;
    panel(s-span/2,s+span/2,floor-h-.023,floor-h,.071,'#c5bfb4');
  }
  const y=floor-1.745;
  if(y<g+.33)return;
  panel(s-w/2,s+w/2,y,floor-.4,.094,'#344647');
  if(id%3===0){
    for(let j=0;j<9;j++)
      block(s,y+.064+j*.144,.126,w,.077,.095,'#8c9288','metal');
  }else{
    panel(s-w/2+.06,s+w/2-.06,y+.055,floor-.47,.102,[.59,.72,.72],
      'hosp',windowUV,wallSeed(921,181+id,0));
    block(s,y,.127,.052,1.345,.061,rail,'metal');
    block(s,y+1.02,.127,w,.046,.054,rail,'metal');
  }
  block(s,y-.091,.14,w+.21,.106,.218,shadow);
  block(s,y-.034,.15,w+.25,.076,.23,cream);
}

function podium(W,p,t,glass){
  for(const i of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,23]){
    const a=p[i],b=p[(i+1)%p.length],F=facade(W,a,b);
    const {L,at,panel,block}=F;
    const base=Math.min(W.ground(...a),W.ground(...b))-.55;
    panel(0,L,base,t.top,.031,cream,'plain',[[0,0],[L/3,0],[L/3,7],[0,7]]);
    panel(0,L,base,t.lo-.16,.047,stone);
    if(i===6||i===7)continue;
    const side=i===23||i===14,corner=i<3||i>10&&!side;
    const count=side?7:corner?2:1,span=L/count;
    if(L>3){
      for(let j=0;j<count;j++){
        const s=span*(j+.5),[x,,z]=at(s,0,0),g=W.ground(x,z);
        const r=span*(side?.395:.376),band=t.lo+9.35;
        if(corner){
          plinth(F,t,base,g,s,span,i*2+j);
          // The short outer returns have punched square windows.
          for(let f=0;f<4;f++){
            const y=t.lo+.66+4.7*f;
            panel(s-1.02,s+1.02,y,y+2.42,.084,[.94,.98,1],'hosp',windowUV,wallSeed(921,i*10+j,f));
            block(s,y-.12,.109,2.14,.13,.18,stone);
          }
          continue;
        }
        if(i===14){
          // The western side seen from 福怡路 has arched heads over
          // two rows of square dark openings, unlike the east curtain wall.
          plinth(F,t,base,g,s,span,32+j);
          for(let floor=0;floor<3;floor++){
            const y=t.lo+.67+floor*4.66;
            panel(s-1.8,s+1.8,y,y+2.76,.089,[.73,.88,.88],'hosp',windowUV,
              wallSeed(921,140+j,floor));
            block(s,y-.12,.12,3.83,.13,.19,stone);
            block(s,y,.125,.058,2.76,.069,rail,'metal');
          }
          arch(F,s,t.lo+14.15,3.8,3.97,1.23,.087,glass);
          block(s,t.lo+13.54,.162,span,.37,.34,stone);
          block(s,t.lo+13.91,.204,span,.16,.47,cream);
          continue;
        }
        const y=g+.53;
        panel(s-r,s+r,y,band-.19,.08,[.7,.89,.95],glass);
        for(let l=1;l<5;l++){
          const u=s-r+2*r*l/5;
          panel(u-.042,u+.042,y,band,.123,rail,'metal');
        }
        for(const Y of [y+2.89,t.lo+4.8,band-.5])
          panel(s-r,s+r,Y-.068,Y+.068,.132,silver,'metal');
        arch(F,s,band+.38,2*r,t.top-band-2.25,Math.min(2.34,r*.88),.087,glass);
        block(s,y-.12,.11,r*2+.29,.17,.2,stone);
        block(s,band-.22,.125,r*2+.46,.62,.215,cream);
        block(s,band-.26,.143,r*2+.52,.08,.243,shadow);
      }
    }
    // Low relief between the bays leaves the tight road edge clear.
    for(const s of [0,L])block(s,base,.069,.34,t.top-base-.47,.19,cream);
    block(L/2,t.top-1.35,.18,L+.16,.48,.65,stone);
    block(L/2,t.top-.89,.24,L+.22,.22,.88,cream);
    block(L/2,t.top-.67,.32,L+.34,.73,1.11,red);
    block(L/2,t.top+.06,.34,L+.38,.095,1.16,'#d76b46');
  }
}

export function emblem(g,w,h){
  const s=Math.min(h*.42,w*(w>h*2?.09:.42));
  g.save();g.translate(w/2,h/2);
  g.fillStyle='#008ba8';g.beginPath();g.roundRect(-s,-s,s*2,s*2,s*.18);g.fill();
  g.strokeStyle='white';g.lineWidth=.108*s;g.lineJoin='round';
  g.strokeRect(-s*.21,-s*.78,s*.42,s*1.56);
  g.strokeRect(-s*.78,-s*.21,s*1.56,s*.42);
  g.restore();
}

function title(W,F,s,y,d,w,h){
  W.sign('祈福      医院',...F.at(s,y,d),F.yaw,w,h,
    {fg:'#193647',glow:.58,fill:.82,draw:emblem});
}

// Deep glazed drop-off. The front line of columns is entirely on the
// garden side of the lane. The wall side rests on the portal piers.
function entrance(W,p,t,glass){
  const sill=W.ground(axis,-746.2)+.14;
  const F=facade(W,[axis,-746.2],[axis-1,-746.2]),{block,at}=F;
  const roof=t.top,soffit=sill+5.12;
  for(const i of [6,7]){
    const door=facade(W,p[i],p[i+1]),{panel,L,block}=door;
    const left=i===6?L-5.88:0;
    block(left+2.94,sill-.39,.14,5.88,.39,.28,'#bcb6a9','plain');
    for(let j=0;j<4;j++){
      const l=left+j*1.47,r=l+1.47;
      // One interior continues around the shallow bend between doors.
      const a=(i===6?j:j+4)/8;
      panel(l,r,sill,soffit,.089,[.88,1.07,1.09],W.mats?.clinicNorth?'clinicNorth':glass,
        [[a,0],[a+.125,0],[a+.125,1],[a,1]]);
      for(const u of [l+.025,r-.025])block(u,sill,.112,.045,5.12,.063,rail,'metal');
      for(const y of [.06,2.86,3.25,4.4])block(l+.735,sill+y,.12,1.47,.099,.069,silver,'metal');
      for(const y of [1.11,1.19])panel(l,r,sill+y,sill+y+.044,.158,'#faf5de');
      if(j===1||j===2){
        const u=j===1?r-.139:l+.139;
        block(u,sill+.83,.18,.046,.87,.054,bronze,'metal');
      }
    }
    block(left+2.94,sill+2.94,.145,5.9,.22,.124,stone);
    block(left+2.94,sill+2.98,.214,.34,.136,.04,rail,'metal');
    const u=i===6?.78:L-.78;
    block(u,sill-.45,.094,1.45,5.65,.207,cream);
  }
  // The cornice above the turning lane projects further than the doors.
  block(0,soffit,.54,16.8,roof-soffit+1.31,1.63,cream,'plain');
  arch(F,0,soffit+1.03,12.08,9.27,2.86,1.42,W.mats?.clinicTransom?'clinicTransom':glass,true);
  for(const sign of [-1,1]){
    const u=sign*8.05;
    block(u,soffit+.14,1.12,1.77,roof-soffit+1.73,1.97,cream);
    block(u,roof+1.79,1.14,2.21,.46,2.42,stone);
    block(u,roof+2.25,1.14,2.48,.28,2.69,cream);
    block(u,roof+2.53,1.14,2.31,.24,2.55,red);
    block(u,soffit+.75,2.12,1.28,.34,.29,stone);
    const x=axis+sign*postX,g=W.ground(x,postZ);
    W.cyl(W.mats?.clinicStone?'clinicStone':'white',x,g-.18,postZ,.326,soffit-g+.22,cream,16);
    W.cyl('metal',x,g-.18,postZ,.45,1.01,silver,16);
    W.cyl('metal',x,soffit-.42,postZ,.34,.42,silver,16,.61);
    W.solid(x,postZ,.9,.9);
  }
  block(0,roof+.84,1,16.57,.45,2.08,stone);
  block(0,roof+1.29,1.19,16.56,.24,2.64,cream);
  title(W,F,0,roof-2.19,1.407,12.57,3.19);
  W.sign('CLIFFORD HOSPITAL',...at(0,roof-4.31,1.413),F.yaw,10.6,1.04,
    {fg:'#263838',fill:.88,glow:.52});
  const depth=11.66;
  block(0,soffit+.32,depth/2,15.96,.148,depth,'#9fbdbc','plain');
  for(const u of [-7.88,-postX,postX,7.88])
    block(u,soffit,depth/2,.185,.49,depth,silver,'metal');
  for(let i=-4;i<=4;i++)block(i*1.45,soffit+.156,depth/2,.089,.164,depth,cream);
  for(let i=0;i<8;i++){
    const d=1.18+i*1.46;
    block(0,soffit+.17,d,15.96,.16,.103,silver,'metal');
    if(i>0&&i%2)for(const u of [-4.36,0,4.36])
      block(u,soffit+.103,d,.91,.066,.29,'#fff3ce',W.mats?.clinicLight?'clinicLight':'white');
  }
  block(0,soffit,depth,16.12,.57,.184,cream);
  block(0,soffit+.07,depth+.094,16.14,.055,.059,bronze,'metal');
}

// One narrow sign for the west face as seen from the median. The
// English words sit in two columns, each letter upright under the next.
function westName(g,w,h){
  g.save();
  g.scale(w/128,h/850);
  emblem(g,128,128);
  g.fillStyle='#263a3b';
  g.textAlign='center';g.textBaseline='middle';
  g.font='bold 96px "PingFang SC","Noto Sans SC",sans-serif';
  for(const [j,ch] of [...'祈福医院'].entries())g.fillText(ch,64,181+j*98);
  g.font='bold 37px sans-serif';
  for(const [i,word] of ['HOSPITAL','CLIFFORD'].entries())
    for(const [j,ch] of [...word].entries())g.fillText(ch,42+i*44,568+j*36);
  g.restore();
}

function westTower(W,p,t,base){
  const F=facade(W,p[5],p[6]),{block,panel,L}=F;
  const h=t.top-base;
  panel(0,L,base-.22,t.top,.053,cream,'plain',[[0,0],[L/3,0],[L/3,18],[0,18]]);
  for(const s of [.47,8.34,L-.47])block(s,base,.178,.68,h,.59,cream);
  for(const y of [base+.13,t.top-5.56,t.top-1.36]){
    block(L/2,y,.26,L+.51,.31,1.16,cream);
    block(L/2,y-.105,.27,L+.41,.098,.88,shadow);
  }
  block(L/2,t.top-.82,.31,L+.37,.8,1.21,red);
  block(L/2,t.top-.02,.29,L+.46,.14,1.41,'#db7255');
  for(let j=0;j<14;j++){
    const y=base+.7+j*(h-1.82)/14;
    for(const [q,s] of [10.2,14.3,18.4,25.82].entries()){
      const width=q===1?3.7:1.54;
      panel(s-width/2,s+width/2,y,y+2.12,.094,[.78,.83,.87],
        'hosp',windowUV,wallSeed(920,50+q,j));
      panel(s-width/2-.08,s+width/2+.08,y-.1,y+.015,.133,stone);
    }
    // The central stack of projecting sills is visible above the shops.
    block(14.3,y-.24,.44,4.32,.44,1.04,stone);
    block(14.3,y+.2,.84,4.47,.11,.38,cream);
  }
  block(4.47,base,.31,6.98,h-.96,1.16,cream);
  W.sign('',...F.at(4.47,t.top-25.53,.921),F.yaw,6.4,42.5,
    {draw:westName,glow:.38,pixelsPerMetre:20});
}

function wards(W,p,t,base,glass){
  westTower(W,p,t,base);
  const step=(t.top-base-5.31)/13;
  for(let i=0;i<=4;i++){
    const F=facade(W,p[i],p[i+1]),{at,panel,block,L}=F;
    const side=i===0,span=L/(side?6:5);
    panel(0,L,base-.35,t.top,.052,cream,'plain',[[0,0],[L/3,0],[L/3,18],[0,18]]);
    for(let q=0;q<(side?6:5);q++){
      if(side&&(q===1||q===2))continue;
      const s=(q+.5)*span,w=span*(side?.47:.771);
      for(let floor=0;floor<13;floor++){
        const y=base+.78+step*floor;
        panel(s-w/2,s+w/2,y,y+step-.88,.092,[.72,.79,.82],
          'hosp',windowUV,wallSeed(920,i*10+q,floor));
        panel(s-w/2-.14,s+w/2+.14,y-.106,y,.116,stone);
        panel(s-.033,s+.033,y,y+step-.88,.138,rail,'metal');
      }
      if(!side&&(i===1||i===4))
        arch(F,s,t.top-5.15,w*.91,3.73,1.1,.129,glass);
      else if(side)panel(s-w/2,s+w/2,t.top-5,t.top-1.64,.098,[.9,.93,.96],'hosp',
        windowUV,wallSeed(920,i*10+q,13));
    }
    for(const u of [.43,L-.43]){
      block(u,base,.19,.89,t.top-base,.62,cream);
      block(u,t.top-1.46,.26,1.32,.47,.94,stone);
    }
    for(const y of [base+.13,base+step*2+.11,t.top-5.56,t.top-1.36]){
      block(L/2,y,.27,L+.51,.31,1.16,cream);
      block(L/2,y-.105,.28,L+.41,.098,.88,shadow);
    }
    block(L/2,t.top-.82,.31,L+.37,.8,1.21,red);
    block(L/2,t.top-.02,.29,L+.46,.14,1.41,'#db7255');
    if(side){
      const u=2*span;
      block(u,base,.15,span*1.88,t.top-base-.95,.63,stone);
      for(const sign of [-1,1])block(u+sign*span*.81,base,.49,.46,t.top-base-.82,.59,cream);
      // The illuminated vertical name faces No. 2 across the drive.
      block(u,t.top-30.2,.57,6.13,27.78,.87,cream);
      W.sign([...'祈福医院'],...at(u,t.top-19.02,1.07),F.yaw,5.49,19.11,
        {fg:'#b1812b',glow:1.11,fill:.91});
      W.sign('',...at(u,t.top-6.31,1.08),F.yaw,5.04,5.04,{glow:1.18,draw:emblem});
    }
  }
  // The gently bowed ward wings meet beneath a raised, straight crest.
  const F=facade(W,p[2],p[4]),{L,block,at}=F;
  const s=L/2;
  block(s,t.top-5.74,-.53,25.1,7.06,2.82,cream);
  block(s,t.top+1.32,-.32,26.13,.41,3.61,stone);
  block(s,t.top+1.73,-.32,26.66,.29,4.02,red);
  block(s,t.top-5.77,.68,26.3,.49,1.05,cream);
  for(let i=-3;i<=3;i++)arch(F,s+i*3.3,t.top-5.24,2.21,2.88,.68,.97,glass);
  title(W,F,s,t.top-.52,1.03,17.54,3.73);
  for(const sign of [-1,1])W.sign(sign<0?'CLIFFORD':'HOSPITAL',
    ...at(s+sign*16.31,t.top-2.02,.37),F.yaw,7.94,1.76,{fg:'#29373b',glow:.36});
}

export function makeHospitalWest(W){
  const records=W.D.buildings;
  if(records[920]?.[6]?.height!==78||records[921]?.[6]?.height!==20)return;
  const tower=W.tops.find(t=>t.st===8&&t.floors===19&&t.p[0][0]===-327.3);
  const base=W.tops.find(t=>t.st===8&&t.name==='一号楼'&&t.floors===4);
  if(!tower||!base)return;
  const glass=W.compact&&W.mats?.clinicHall?'clinicHall':W.mats?.lobbyGlass?'lobbyGlass':'foyer';
  coveredWalk(W);
  podium(W,base.p,base,glass);
  entrance(W,base.p,base,glass);
  wards(W,tower.p,tower,base.top,glass);
}
