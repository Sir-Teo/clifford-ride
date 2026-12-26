// Street 18. Treatments are illustrative, inspired by the nearby red-roof
// villas with dark diamond railings and recessed glazed loggias.
import {wallSeed} from './architecture.js';
import {dquPlants} from './dqu-plants.js';

// First and second upper levels. Adjacent houses retain the same frame
// finish even where only one of the two levels has been enclosed.
const screens=[
  ['diamond','open'],['glass','glass'],['open','shade'],
  ['diamond','diamond'],['glass','open'],['glass','diamond'],
  ['shade','diamond'],['open','glass'],['glass','shade'],
  ['diamond','open'],['shade','glass']
];

export function gardenVeranda({style,j,block,point,buf,x,z,lin,left,right,edge,f,fh,y,rng}){
  const type=screens[style][j-1],closed=type==='glass';
  const iron=lin(['#272d29','#384741','#342f28','#222724'][style%4]);
  const frame=closed&&style%3===1?lin('#807f74'):iron;
  const porcelain=lin('#e2dfce');
  const metal=(u,h,v,w,H,d,c=iron)=>block(u,y+h,v,w,H,d,c,'metal');
  const l=left+.065,r=right-.065,a=edge-.065,m=(l+r)/2;
  const top=j===1?fh-.19:fh-.57;
  const origin=point(0,0,0),rightAxis=point(1,0,0),frontAxis=point(0,0,1);
  // Derive the local axes from the house itself so mirrored corner bays,
  // side glazing and sunshades all retain outward-facing normals.
  const normal=(s,h,t)=>[s*(rightAxis[0]-origin[0])+t*(frontAxis[0]-origin[0]),h,
    s*(rightAxis[2]-origin[2])+t*(frontAxis[2]-origin[2])];
  const uv=[[.0015,.0015],[.2485,.0015],[.2485,.2485],[.0015,.2485]];
  const panel=(mat,p,n,c,seed)=>buf(mat,x,z).quad(
    ...p.map(([u,h,v])=>point(u,y+h,v)),normal(...n),uv,c,seed);

  // One run along the front and one return to the existing wall at each
  // end. Each diamond is folded from flat bars, with a narrow exposed edge.
  function run(side){
    const L=side?a-f:r-l;
    const at=(s,h,d=0)=>side?[(side<0?l:r)+side*d,h,f+s]:[l+s,h,a+d];
    const part=(s,h,d,w,H,D,c)=>metal(...at(s,h,d),side?D:w,H,side?w:D,c);
    const n=side?[side,0,0]:[0,0,1];
    const count=closed?(side?2:style%2?4:5):(side?2:3);
    const w=L/count;
    if(closed){
      const bottom=.799,transom=top-.395;
      for(const h of [bottom,transom,top-.055])
        part(L/2,h,0,L,.055,.084,frame);
      for(let i=0;i<=count;i++){
        if(side&&i===count)continue;
        const jamb=i===0||i===count;
        part(i*w,bottom,0,jamb?.082:.047,top-bottom,.083,frame);
      }
      for(let i=0;i<count;i++){
        const u=i*w+.019,b=(i+1)*w-.019;
        const id=wallSeed(29001+style,j*3+side,i);
        const tint=[[.024,.089,.078],[.029,.074,.082],[.032,.103,.092]][id%3];
        const d=i%2?-.018:.005;
        for(const [lo,hi] of [[bottom+.038,transom-.021],[transom+.02,top-.035]]){
          panel('dquPane',[at(u,lo,d),at(b,lo,d),at(b,hi,d),at(u,hi,d)],n,tint,id);
        }
        part((u+b)/2,bottom+.032,d,w-.036,.018,.064,iron);
        if(i%2===0){
          part(b-.038,bottom+.53,d+.032,.016,.196,.044,frame);
          part(b-.032,bottom+.524,d+.032,.053,.019,.044,frame);
        }
      }
      return;
    }
    const rail=type==='open'?1.24:1.375;
    part(L/2,rail,0,L,.046,.056);
    part(L/2,.838,0,L,.031,.041);
    for(let i=0;i<=count;i++){
      if(side&&i===count)continue;
      part(w*i,.799,0,.039,rail-.79,.039);
      part(w*i,.799,0,.079,.043,.078);
    }
    const bar=(u,h,v,H)=>{
      const len=Math.hypot(v-u,H-h),du=(H-h)*.013/len,dh=(u-v)*.013/len;
      panel('metal',[at(u-du,h-dh,.009),at(u+du,h+dh,.009),
        at(v+du,H+dh,.009),at(v-du,H-dh,.009)],n,iron);
      panel('metal',[at(u+du,h+dh,-.01),at(u+du,h+dh,.009),
        at(v+du,H+dh,.009),at(v+du,H+dh,-.01)],
        side?[0,dh/.013,du/.013]:[du/.013,dh/.013,0],iron);
    };
    for(let i=0;i<count;i++){
      const mid=w*(i+.5);
      if(type==='open'){
        for(let k=1;k<5;k++)part(i*w+k*w/5,.85,0,.022,rail-.85,.022);
      }else{
        const b=(rail+.84)/2;
        for(const sign of [-1,1]){
          const p=mid+sign*w*.304;
          bar(p,b,mid,.843);bar(p,b,mid,rail);
          part(mid+sign*w*.381,.85,0,.021,rail-.85,.022);
        }
        if(style%2)part(mid,b-.047,0,.092,.094,.029);
      }
    }
  }
  for(const side of [0,-1,1])run(side);

  if(closed&&j===2){
    // An independent thin roof below the main eave.
    block(m,y+top,(a+f)/2,r-l+.163,.093,a-f+.11,porcelain,'white');
    metal(m,top-.026,a+.098,r-l+.165,.058,.034);
  }
  if(type==='shade'){
    // Striped fabric with a sloped face, hanging valance and support arms.
    const near=a-.58,far=a+.54,H=top-.14;
    const dye=lin(style===2?'#a47252':style===8?'#6c7675':'#487769');
    const stripes=15,step=(r-l)/stripes;
    for(let i=0;i<stripes;i++){
      const u=l+i*step,v=u+step,c=i%2?porcelain:dye;
      panel('white',[[u,H,near],[v,H,near],[v,H-.271,far],[u,H-.271,far]],
        [0,.972,.235],c);
      block((u+v)/2,y+H-.405,far,step,.134,.022,c,'white');
    }
    metal(m,H-.022,near,r-l,.048,.063);
    metal(m,H-.316,far-.042,r-l,.053,.055);
    for(const u of [l,r]){
      metal(u,.798,near,.041,H-.79,.041);
      metal(u,H-.323,a-.018,.037,.036,far-near);
    }
  }
  if(!closed&&rng&&(j===1||style%3)){
    const s=m+(style%2?-.7:.7),d=edge-.263;
    block(s,y+.747,d,1.36,.051,.21,iron,'metal');
    for(const k of [-.46,.46])metal(s+k,.57,d+.056,.055,.182,.046);
    // The plant mesh expects a right-handed local basis. Reverse its
    // along-axis on mirrored houses, keeping the vines on the street side.
    const [nx,,nz]=normal(0,0,1);
    const sign=normal(1,0,0)[0]*nz<0?-1:1;
    const pot=(u,h,v)=>point(s+u*sign,h,v);
    dquPlants({s:0,y:y+.798,d,w:1.31,point:pot,buf,x,z,dx:nz,dz:-nx,
      rng,seed:5107+style*3+j});
  }

  if((style+j*2)%5===1){
    // Condenser held off the parapet, below the coping and away from the room.
    const u=m-.823,v=edge+.225;
    for(const t of [-.289,.289]){
      metal(u+t,.014,v-.013,.053,.04,.445);
      metal(u+t,.014,edge+.025,.051,.47,.041);
    }
    block(u,y+.054,v,.837,.554,.334,porcelain,'white');
    const c=u-.114;
    metal(c,.112,v+.17,.453,.45,.015);
    for(let k=-8;k<=8;k++){
      const h=k*.025;
      const w=2*Math.sqrt(.047-h*h);
      metal(c,.332+h,v+.181,w,.009,.012,porcelain);
    }
    metal(c,.285,v+.192,.094,.093,.018,porcelain);
    for(let i=0;i<4;i++)metal(u+.261,.148+i*.037,v+.169,.119,.012,.009);
  }
  return {skipRail:true,skipPlants:true};
}
