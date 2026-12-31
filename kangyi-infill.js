// Two continuous runs between the mapped 康怡一街 walk-ups. See
// docs/kangyi-infill.md for observed roof details and inferred elevations.
import {gardenWalk,gardenWalkLift,apartmentGlass} from './kangyi-walk.js';
import {wallSeed} from './architecture.js';

const sites=[[-366.1,816.3],[-301,815.8]],width=61.7,depth=13.6,slope=.5/width;
const stairs=[7.1,21.3,40.8,55.1],apron=1.87,pitch=3.1;
const hash=a=>a?.reduce((h,v)=>Math.imul(h,31)+v|0,0);
function occupied([x,z],buildings){
  // A later survey can fill the gap with several smaller records.
  const l=10*x,r=10*(x+width),n=10*(z-.5),s=10*(z+depth);
  return buildings.some(b=>{
    let west=Infinity,east=-Infinity,north=Infinity,south=-Infinity;
    const p=b[4];
    for(let i=0;i<p.length;i+=2){
      west=Math.min(west,p[i]);east=Math.max(east,p[i]);
      north=Math.min(north,p[i+1]);south=Math.max(south,p[i+1]);
    }
    return east>l&&west<r&&north<s&&south>n;
  });
}
export function kangyiInfillModel(data){
  if(data.kangyiInfill||data.zones?.[7]?.[0]!=='祈福新邨康怡居'||
    hash(data.buildings?.[950]?.[4])!==2119475534||hash(data.buildings?.[954]?.[4])!==-1760372241||
    hash(data.roads?.[494]?.[5])!==-126920380||hash(data.roads?.[647]?.[5])!==42969445||
    hash(data.roads?.[85]?.[5])!==-164469845||sites.some(s=>occupied(s,data.buildings)))return data;
  // The new records stay outside data.buildings and the 92 康怡居 sites.
  const kangyiInfill=sites.map(([x,z])=>[1,6,1,'',
    [x,z,x,z+depth,x+width,z+depth-.5,x+width,z-.5].map(v=>Math.round(v*10)),2]);
  return {...data,kangyiInfill};
}
export function atKangyiInfill({x,z,k,s}){
  if(z<810||z>835||x< -371||x> -235)return false;
  const gap=k===0||k===1?Math.min(3,2.35*(s||1)):k===4?2.6:.8;
  return sites.some(([a,b])=>{
    const u=x-a,v=z-b+u*slope;
    return u>=-gap&&u<=width+gap&&v<=depth+1+gap&&
      (v>=-gap-.3||v>=-apron-gap&&stairs.some(t=>Math.abs(t-u)<1.35+gap));
  });
}

function grade(x,z,ground){
  let hi=-Infinity,lo=Infinity;
  for(let i=0;i<=20;i++)for(const d of [0,depth]){
    const h=ground(x+width*i/20,z+d-.5*i/20);
    hi=Math.max(hi,h);lo=Math.min(lo,h);
  }
  return {lo:hi+.18,foot:lo-.36};
}
function approach(lo,x,z,ground){
  const h=lo-ground(x,z-1.52)-.062,count=Math.max(1,Math.ceil(h/.163));
  return {count,rise:h/count,run:.56+.24*(count-1)};
}
export function kangyiInfillLift(x,z,ground){
  if(z<813||z>816.4)return gardenWalkLift(x,z);
  for(const [a,b] of sites){
    const u=x-a,d=b-u*slope-z;
    if(d<0||d>apron||u<0||u>width)continue;
    for(const t of stairs)if(Math.abs(t-u)<1.32){
      const {lo}=grade(a,b,ground),{rise,run}=approach(lo,a+t,b-t*slope,ground);
      if(d>run)return .062;
      return lo-Math.max(0,Math.ceil((d-.56)/.24))*rise-ground(x,z);
    }
  }
  return 0;
}

const white='#f2f1e7',trim='#fbf8ee',stone='#c3b69f',iron='#43504e',red='#a65b46';
const uv=[[0,0],[1,0],[1,1],[0,1]],room=uv.map(([u,v])=>[.002+u*.246,.002+v*.246]);
const tones=['#617977','#52635f','#606a70','#4b5b60','#71695e'];
export function kangyiInfill(W,p,b){
  const {ground,box,cyl,buf,lin,solid}=W;
  const [x,z]=p[0],west=x< -310,floors=b[1],roof=pitch*floors;
  const {lo,foot}=grade(x,z,ground),yaw=Math.atan(slope);
  const P=(u,h,v)=>[x+u,lo+h,z+v-slope*u];
  const block=(u,h,v,w,H,d,c,m='plain')=>box(m,...P(u,h,v),w,H,d,c,yaw);
  const colors={};
  function q(m,pts,n,c,t=uv,id){
    buf(m,x,z).quad(...pts,n,t,colors[c]??=lin(c),id);
  }
  const face=(u,h,v,w,H,dir,c,m='plain',id,t)=>{
    const pt=(s,y)=>P(u+s*w/2,h+y,v);
    q(m,[pt(-1,0),pt(1,0),pt(1,H),pt(-1,H)],[slope*dir,0,dir],c,t??(id===undefined?uv:room),id);
  };
  // Shear the shell with the street while keeping the end walls on the
  // two mapped axes. The short ends borrow the district's blank joints.
  for(const dir of [-1,1]){
    const u=dir<0?0:width,v=dir<0?0:depth;
    for(const [y,Y,c] of [[foot-lo,.42,stone],[.42,roof,white]]){
      face(width/2,y,v,width,Y-y,dir,c);
      q('plain',[P(u,y,0),P(u,y,depth),P(u,Y,depth),P(u,Y,0)],[dir,0,0],c);
    }
    for(const h of [4.65,9.3,13.95])
      box('plain',...P(u+dir*.012,h,depth/2),.04,.041,depth,'#b4ad9f');
    for(const y of [.36,pitch*4-.16,roof-.24])
      block(width/2,y,v+dir*.066,width+.15,.17,.18,trim);
  }

  function opening(u,y,w,dir,id,tall=false){
    const h=tall?.1:.79,H=2.54-h,v=dir<0?0:depth;
    const glass=(t,Y,d,W,ht,...args)=>face(u+t,y+Y,v+dir*d,W,ht,dir,...args);
    glass(0,h-.06,.018,w+.12,H+.12,iron);
    glass(0,h,.041,w,H,tones[id%tones.length],apartmentGlass(W,id),id);
    for(const s of [-1,1])glass(s*w/6,h,.056,.05,H,iron);
    glass(0,2.09,.058,w,.047,iron);
    if(!tall)block(u,y+h-.12,v+dir*.092,w+.28,.095,.23,trim);
  }
  // Four shallow stair heads are visible along the north edge. Infer
  // the approaches here, keeping the apron short at the 青怡路 junction.
  for(const u of stairs){
    const {count,rise,run}=approach(lo,x+u,z-u*slope,ground);
    for(let j=0;j<count;j++){
      const d=j?.24:.56;
      block(u,foot-lo,-.56-j*.24+d/2,2.64,lo-foot-j*rise,d,j?stone:trim);
    }
    const walk=(a,d)=>{const [X,,Z]=P(u+a,0,-d);return [X,ground(X,Z)+.062,Z]};
    q('pave',[walk(-1.32,run),walk(1.32,run),walk(1.32,apron),walk(-1.32,apron)],[0,1,0],stone);
    block(u,0,-.09,1.77,2.56,.2,'#425a56','lobbyGlass');
    block(u,0,-.2,.06,2.56,.05,iron,'metal');
    block(u,2.05,-.2,1.8,.08,.06,iron,'metal');
    for(const s of [-1,1]){
      block(u+s*.124,.81,-.24,.042,.49,.12,'#ad9568','metal');
      block(u+s*1.15,0,-.265,.32,roof+.68,.57,trim);
      // Continue each jamb collision along the exposed stair edge.
      // The eastern flights otherwise allow a side step across five risers.
      const [X,,Z]=P(u+s*1.15,0,(.02-run)/2);
      solid(X,Z,.32,run+.02,yaw);
    }
    block(u,2.64,-.645,3.04,.19,1.33,trim);
    block(u,2.83,-.645,3.13,.09,1.39,red);
    block(u,2.92,-.18,2,roof-2.31,.4,'#d7d1bf');
    for(let f=1;f<floors;f++){
      const y=f*pitch;
      face(u,y+.055,-.392,1.84,2.76,-1,'#64877f','foyer');
      face(u,y+.055,-.409,.058,2.76,-1,iron);
      for(const h of [.86,2.33])face(u,y+h,-.421,1.85,.054,-1,iron);
    }
    block(u,roof+.62,-.27,2.82,.13,.71,trim);
  }
  const north=[[.24,5.5,1],[8.7,19.7,3],[22.9,39.2,4],[42.4,53.5,3],[56.7,61.5,1]];
  const seed=west?950:954;
  for(let f=0;f<floors;f++){
    let j=0;
    for(const [a,b,n] of north)for(let i=0;i<n;i++)
      opening(a+(i+.5)*(b-a)/n,f*pitch,2.3,-1,wallSeed(seed,100,f*16+j++));
  }
  // Shallow paired galleries behind the belt of trees on 湖景一街.
  for(let j=0;j<16;j++){
    const bay=width/16,u=(j+.5)*bay,open=j%4===1||j%4===2;
    for(let f=0;f<floors;f++){
      const y=f*pitch,id=wallSeed(seed,101,f*16+j);
      opening(u,y,open?2.82:2.35,1,id,open&&f>0);
      if(!open){
        // The return photograph shows the compressors above small steel
        // shelves, to one side of the adjacent casement.
        if(f&&id%5!==2){
          const c=u+(j%4===0?-1:1)*1.44,h=y+.19;
          block(c,h,depth+.215,.89,.059,.44,'#948d81','metal');
          block(c,h+.059,depth+.222,.79,.51,.36,id%3?'#e3e1d9':'#c8c6bd','metal');
          face(c-.105,h+.104,depth+.409,.39,.39,1,'#4b5351','metal');
          face(c-.105,h+.104,depth+.418,.39,.39,1,trim,'rail',undefined,[[0,0],[1.4,0],[1.4,1],[0,1]]);
          face(c+.235,h+.371,depth+.41,.149,.081,1,'#6e9497','metal');
          for(const t of [-.28,.28])block(c+t,h-.105,depth+.11,.052,.107,.22,iron,'metal');
        }
        continue;
      }
      const rail=(l,r,d,D,h,H,color,mat,uv)=>{
        const len=Math.hypot(D-d,r-l);
        q(mat,[P(l,h,d),P(r,h,D),P(r,H,D),P(l,H,d)],[(d-D)/len,0,(r-l)/len],color,uv);
      };
      // The neighbouring pairs meet at a narrow pier with a separate
      // bow, coping and shaded soffit on each side of the divider.
      for(let a=0;a<5;a++){
        const l=u+bay*(a/5-.5),r=l+bay/5;
        const d=depth+.93+.32*Math.sin(a*Math.PI/5)**2;
        const D=depth+.93+.32*Math.sin((a+1)*Math.PI/5)**2;
        for(const [h,ny,col] of [[y+pitch-.206,-1,'#b8b4a7'],[y+pitch+.034,1,trim]])
          q('plain',[P(l,h,depth),P(r,h,depth),P(r,h,D),P(l,h,d)],[0,ny,0],col);
        rail(l,r,d,D,y+pitch-.206,y+pitch+.034,trim,'plain');
        rail(l,r,d+.012,D+.012,y+pitch-.136,y+pitch-.077,stone,'plain');
        if(!f)continue;
        const U=a*.4;
        rail(l,r,d-.057,D-.057,y+.034,y+1.05,iron,'walkupIron',[[U,0],[U+.4,0],[U+.4,1],[U,1]]);
        rail(l,r,d-.052,D-.052,y+1.021,y+1.079,iron,'metal');
      }
      // One continuous plaster pier per pair avoids five buried floor joints.
      if(!f&&j%4===1)block(u+bay*.5,0,depth+.425,.162,roof,.89,trim);
      const dir=j%4===1?-1:1,a=u+dir*bay*.5;
      q('plain',[P(a,y+pitch-.206,depth),P(a,y+pitch-.206,depth+.93),
        P(a,y+pitch+.034,depth+.93),P(a,y+pitch+.034,depth)],[dir,0,0],trim);
      if(!f)continue;
      q('rail',[P(a,y,depth),P(a,y,depth+.874),P(a,y+1.06,depth+.874),P(a,y+1.06,depth)],[dir,0,0],iron);
      if(id%5===2){
        block(u,y+2.318,depth+.66,bay-.13,.045,.048,iron,'metal');
        for(const hand of [-1,1])block(u+hand*(bay/2-.11),y+2.318,depth+.34,.039,.043,.67,iron,'metal');
        for(let k=0;k<3;k++){
          const U=((id+k)%4)*.25;
          face(u+(k-1)*.72,y+1.57,depth+.668,.7,.75,1,['#e7e2d8','#758ca2','#b36960','#415460'][(id+k)%4],
            'cloth',undefined,[[U,0],[U+.25,0],[U+.25,1],[U,1]]);
        }
      }else if(id%4===1){
        face(u,y+.079,depth+.765,bay-.22,.875,1,id%7?'#856346':'#655e54');
      }
    }
  }

  // Dark perimeter and pale coping around a continuous red roof field.
  const lid=(a,d,h,w,H,c)=>q('pave',[P(a,h,d),P(a,h,d+H),P(a+w,h,d+H),P(a+w,h,d)],
    [0,1,0],c,[[0,0],[0,H/4],[w/4,H/4],[w/4,0]]);
  lid(0,0,roof,width,depth,'#837567');
  lid(2.43,2.09,roof+.028,width-4.86,depth-3.58,red);
  for(const side of [-1,1]){
    const v=side<0?.12:depth-.12,u=side<0?.12:width-.12;
    block(width/2,roof,v,width,.68,.24,white);
    block(width/2,roof+.68,v,width+.09,.09,.33,trim);
    block(u,roof,depth/2,.24,.68,depth-.48,white);
    block(u,roof+.68,depth/2,.33,.09,depth-.57,trim);
  }
  for(let j=0;j<8;j++)for(const v of [4.6,8.05]){
    const u=6.36+7*j;
    if(west&&Math.abs(u-52)<3.45&&v>6)continue;
    block(u,roof+.028,v,.73,.28,.73,'#b6a599');
    cyl('plain',...P(u,roof+.308,v),.203,.46,white,8);
    cyl('metal',...P(u,roof+.768,v),.268,.081,stone,8);
  }
  if(west){
    block(52,roof+.025,9.38,5.9,2.44,5.08,'#dbd3c4');
    block(52,roof+2.465,9.38,6.14,.15,5.32,trim);
    face(52,roof+.24,6.82,1.23,2.05,-1,iron);
  }
  if(!west)gardenWalk(W);
  return {lo,top:lo+roof+(west?2.615:.849),floors};
}
