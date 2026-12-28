// Fang gallery, exterior 4. See docs/qingyi-twelve.md. Coordinates from
// the mapped SW corner or stair centre, with positive depth out of the wall.
import {dryingRack} from './diewu-elevation.js';
import {wallSeed} from './architecture.js';
import {apartmentGlass} from './kangyi-walk.js';

const corners=[-3024,-3368,-2826,-3369,-2826,-3407,-2862,-3407,-2862,-3469,-2826,-3469,
  -2827,-3515,-2863,-3515,-2863,-3526,-2989,-3526,-2989,-3515,-3025,-3515,
  -3025,-3468,-2989,-3468,-2989,-3407,-3025,-3406];
export function atTwelve(p,site){
  return site?.address==='七街12栋'&&site.frontEdge===0&&p?.length===16&&
    p.every(([x,z],i)=>x===corners[2*i]/10&&z===corners[2*i+1]/10);
}

// Additional mirrored pairs along 青怡路. Check the SW corner in decimetres,
// doorway side and *all* offsets from it. Keep the photographed 12栋 fit
// separate from these estimates. See docs/qingyi-wings.md.
const pairs=new Map([
  ['一街10栋',[-3592,352,15,0]],['十街15栋',[-4559,-5239,8,11]],
  // Three flanks along 青怡路 and both east ends facing the kettle.
  ['五街9栋',[-3029,-1454,8]],['五街16栋',[-3438,-1829,0]],['五街11栋',[-3444,-1443,8]],
  ['六街7栋',[-3729,-2202,8]],['六街10栋',[-3728,-2611,0]],
  // End walls facing 青怡路 at the two lower courts.
  ['二街12栋',[-3017,-326,0]],['三街9栋',[-3020,-698,8]],
  ['三街12栋',[-3017,-1082,0]],['三街16栋',[-3447,-1075,0]],
  ['三街11栋',[-3430,-703,8]],
  ['七街16栋',[-3457,-3370,0]],['七街11栋',[-3450,-2991,8]],
  ['八街16栋',[-3456,-4126,0]],['八街9栋',[-3031,-3740,8]],
  ['八街12栋',[-3028,-4126,0]],['九街9栋',[-3035,-4498,8]],
  // For the outside ends, field four points away from 青怡路.
  ['九街26栋',[-4553,-4868,0,11]],['八街26栋',[-4542,-4119,0,11]],
  ['九街19栋',[-4549,-4491,8,11]],['八街19栋',[-4546,-3733,8,11]],
  ['八街1栋',[-1934,-3748,8,1]],['七街2栋',[-1927,-3376,0,1]],
  ['八街2栋',[-1930,-4134,0,1]],['九街1栋',[-1937,-4505,8,1]]
]);
export function wingStart(p,site){
  if(site?.shape!=='notched'||p?.length!==16)return;
  const row=pairs.get(site.address);
  if(!row||site.frontEdge!==row[2])return;
  // 一街10栋 starts at the SE corner, one corner after the usual SW.
  if(row[2]===15)p=[p[15],...p.slice(0,15)];
  if(p[0][0]!==row[0]/10||p[0][1]!==row[1]/10)return;
  // Resolve the small rotation of the long wall at 五街11栋 before
  // comparing its corners in the same 20 cm tolerance as the other ends.
  const a=Math.atan2(p[1][1]-p[0][1],p[1][0]-p[0][0])-
    Math.atan2(corners[3]-corners[1],corners[2]-corners[0]);
  const c=Math.cos(a),s=Math.sin(a);
  const fits=p.every(([x,z],i)=>{
    const u=corners[2*i]-corners[0],v=corners[2*i+1]-corners[1];
    return Math.abs(10*x-row[0]-u*c+v*s)<=2&&Math.abs(10*z-row[1]-u*s-v*c)<=2;
  });
  if(fits)return row[3]??(row[0]< -3200?1:11);
}

const uv=[[0,0],[1,0],[1,1],[0,1]];
const paneUV=[[0,0],[.25,0],[.25,.25],[0,.25]];
const trim=[.89,.87,.81],stone=[.65,.63,.595],shade=[.45,.447,.42],dark=[.048,.056,.061];
const glass=[.102,.164,.158];

// Both end piers are blank. The service bays turn into the cut between
// them. Number the five faces in the same order as the west end of 12栋.
export function twelveWing(i,{L,P,dx,dz,n,Q,metal,course,panel,hi,roof,fits,pair}){
  const front=i===0,outer=i===11||i===15;
  const c=front?1.21:outer?.37:.244;
  const flare=(s,t,d,D,y,Y)=>{
    const f=(d-D)/(Y-y),g=Math.hypot(1,f);
    Q.quad(P(s,y,d),P(t,y,d),P(t,Y,D),P(s,Y,D),[n[0]/g,f/g,n[2]/g],uv,trim);
    for(const side of [-1,1]){
      const x=side<0?s:t,a=side<0?0:d,b=d-a;
      Q.quad(P(x,y,a),P(x,y,b),P(x,Y,b?D:0),P(x,Y,a?D:0),[side*dx,0,side*dz],uv,stone);
    }
  };
  course(-.08,L+.08,roof-.115,roof,c+.242,trim,true);
  flare(-.065,L+.065,c-.012,c+.224,roof-.5,roof-.115);
  course(-.061,L+.061,roof-.566,roof-.5,c+.029,trim,true);
  course(0,L,roof-.98,roof-.566,c-.02,trim,true);
  course(-.05,L+.05,roof-1.074,roof-.98,c+.046,stone,true);
  if(outer){
    // Fine movement joints just visible across the tall light end panels.
    for(const f of [1,2,3,4])panel(Q,0,L,hi+3.1*f,hi+3.1*f+.017,.009,shade);
    return;
  }
  const ac=(u,h,d)=>fits.push([3,...P(u,h,d),-Math.atan2(dz,dx),1,1,[.855,.853,.822]]);
  const pocket=(u,y,depth,empty)=>{
    panel(Q,u-.465,u+.465,y-.44,y+.39,depth,dark);
    course(u-.51,u+.51,y-.452,y-.35,depth+.471,stone,true);
    course(u-.51,u+.51,y+.39,y+.47,depth+.46,shade,true);
    if(!empty)ac(u,y,depth+.01);
  };
  if(front){
    for(const sign of [-1,1]){
      const u=L*.5+sign*7.748;
      for(let f=0;f<5;f++){
        const empty=pair?(pair+f+(sign>0?2:0))%4===0:f===4||sign>0&&f===1;
        pocket(u,hi+f*3.1+1.42,.036,empty);
      }
    }
    return;
  }
  if(i===13){
    // The two kettle recesses have a distinct four-window pattern, kept
    // with their pipes and sills in qingyi-circle.js.
    if(pair===369||pair===408)return;
    for(const u of [1.84,4.19]){
      course(u+.62,u+.71,hi-.17,roof-1.04,.127,stone,true);
      for(let f=0;f<5;f++){
        const y=hi+f*3.1+1;
        panel(Q,u-.53,u+.53,y-.061,y+1.47,.017,shade);
        panel(metal,u-.466,u+.466,y,y+1.43,.035,glass);
        panel(metal,u-.462,u+.462,y+.96,y+1.002,.052,dark);
        course(u-.556,u+.556,y-.069,y+.011,.15,stone,true);
      }
    }
    return;
  }
  const u=i===12?.99:L-.99;
  const pipe=u+(i===12?-.59:.59);
  course(pipe-.054,pipe+.054,hi-.28,roof-.96,.114,trim,true);
  for(let f=0;f<5;f++){
    const y=hi+3.1*f;
    course(pipe-.075,pipe+.075,y+.54,y+.61,.146,stone,true);
    const empty=pair?(pair+i+f)%4===1:i===12?f===2||f===4:f===1;
    pocket(u,y+1.87,.032,empty);
  }
  // Low infill beneath the grille behind the corner palm.
  panel(metal,u-.48,u+.48,hi-.23,hi+1.24,.025,[.09,.17,.145]);
  for(const h of [.71,1.21])panel(metal,u-.49,u+.49,hi+h,hi+h+.043,.05,dark);
}

export function twelveWash({P,n,metal,cloth,linen,left,right,y,f,west}){
  const loads=west?{1:[0,1,1,3],2:[3,2],3:[0]}:{2:[0],4:[3,0]};
  const load=loads[f];
  if(!load)return;
  const colors=[[.76,.708,.565],[.22,.26,.59],[.112,.099,.096],[.46,.08,.121]];
  const pos=left+(west?.32:.58)*(right-left);
  const a=P(left+.35,y),b=P(right-.35,y),d=.61,H=y+2.28;
  dryingRack(metal,a[0],a[2],b[0],b[2],H,n,d);
  for(const [j,m] of load.entries()){
    const l=pos+.62*j-.27,r=l+.58,base=H-(m===1?1.14:.85);
    if(m===1){
      // Two blue pieces hanging low, without extending through the railing.
      for(let k=0;k<4;k++){
        const a=l+k*.145,b=a+.145,D=t=>d+(t%2?.079:.028);
        linen.quad(P(a,base-.07,D(k)),P(b,base-.07,D(k+1)),P(b,H,d),P(a,H,d),n,uv,
          k%2?[.19,.227,.48]:colors[m]);
      }
      continue;
    }
    const u=(m===3?1:m)/4;
    cloth.quad(P(l,base,d),P(r,base,d),P(r,H,d),P(l,H,d),n,
      [[u+.004,0],[u+.246,0],[u+.246,1],[u+.004,1]],colors[m]);
  }
}

// The inner edge of each bowed railing approaches the narrow stair.
export const galleryInset=1.047;
export function twelvePorch(W,{P,n,e,lo,angle,bi=413,back=false,short=false}){
  const {buf,box}=W,Q=buf('plain',e.x,e.z),M=buf('metal',e.x,e.z);
  const panel=(m,u,w,y,h,d,c,id)=>m.quad(P(u-w/2,y,d),P(u+w/2,y,d),
    P(u+w/2,y+h,d),P(u-w/2,y+h,d),n,id===undefined?uv:paneUV,c,id);
  const block=(u,d,y,w,h,D,c='#efece6')=>box('plain',...P(u,y,d),w,h,D,c,angle);
  const beam=(u,w,y,h,d,D)=>{
    const line=(s,h,d)=>P(u+s*w,h,d);
    const f=(d-D)/h,g=Math.hypot(1,f);
    Q.quad(line(-.5,y,d),line(.5,y,d),line(.5,y+h,D),line(-.5,y+h,D),[n[0]/g,f/g,n[2]/g],uv,trim);
    for(const sign of [-1,1]){
      const s=sign*.5,a=sign<0?0:d,b=d-a;
      Q.quad(line(s,y,a),line(s,y,b),line(s,y+h,b?D:0),line(s,y+h,a?D:0),
        [sign*e.dx,0,sign*e.dz],uv,stone);
    }
  };
  if(!back){
    // A wide square hood and its two stepped capitals clear the existing
    // number tile below. Keep the original stairs, lights and door hardware.
    for(const side of [-1,1]){
      const u=side*1.165;
      block(u,.73,e.y+2.287,.586,.063,1.437,'#cdc9bb');
      block(u,.734,e.y+2.445,.695,.066,1.493);
      block(u,.733,e.y+2.514,.763,.095,1.54);
    }
    block(0,.716,e.y+2.827,3.44,.089,1.592,'#d4d0c2');
    block(0,.847,e.y+2.953,3.816,.136,1.795);
    beam(0,3.579,e.y+2.884,.074,1.532,1.739);
    // Flared head capping the narrow run of stair lights.
    for(const [h,w,d] of [[14.32,1.94,.37],[14.78,2.02,.41],[15.05,2.21,.48]])
      block(0,d/2,lo+h,w,.116,d);

    if(short)return;
  }

  for(const side of [-1,1]){
    const west=side===-1;
    // Two narrow window stacks flank a recessed column of shelves.
    // The inner sill steps up one floor on the photographed western bay.
    for(const [j,U] of [6.624,8.993].entries()){
      const u=side*U,wall=j?1.57:1.32,width=j?1.214:1.033,depth=j?.417:.573,Y=lo+(j?6.2:9.3);
      block(u,depth/2,lo-1.33,wall,16.80,depth);
      block(u,(depth+.04)/2,Y-.204,wall+.064,.139,depth+.04,'#dedbd0');
      beam(u,wall+.064,Y-.072,.141,depth+.04,depth+.245);
      block(u,(depth+.264)/2,Y+.058,wall+.11,.089,depth+.264);
      for(const sign of [-1,1])block(u+sign*(wall/2-.066),depth+.05,Y+.15,.117,lo+15.235-Y,.112);
      for(let f=0;f<5;f++){
        const y=lo+f*3.1+.748,h=1.584,id=wallSeed(bi,0,12+2*f+j+(west?0:32));
        panel(Q,u,width+.108,y-.06,h+.119,depth+.01,shade);
        panel(buf(apartmentGlass(W,id),e.x,e.z),u,width,y,h,depth+.023,glass,id);
        panel(M,u,.046,y,h,depth+.036,dark);
        if(bi===413&&west&&f>=3){
          for(let k=0;k<10;k++)panel(M,u+(k-4.5)*width/10,.019,y,h,depth+.068,stone);
          for(const h0 of [.415,1.04])panel(M,u,width,y+h0,.024,depth+.07,stone);
        }
      }
    }
    // The porch pair is set inside a deep square frame. Small transverse
    // AC brackets attach to its inward faces, clear of the balcony glass.
    block(side*5.929,.556,lo-1.33,.293,16.85,1.145);
    if(!back)for(let f=1;f<=4;f++){
      const y=lo+3.1*f+2.07;
      block(side*5.574,.556,y-.428,.482,.072,.917,'#ccc7b9');
    }
  }
  if(bi!==413)return;
  block(-7.565,.716,lo+2.927,4.66,.135,1.46,'#b8b7a9');
  block(-7.565,1.426,lo+2.898,4.71,.171,.107,'#8e8b7e');
}
