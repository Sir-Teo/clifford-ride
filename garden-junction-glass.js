// Upper-storey details visible as the phone moves from the gate to the
// opposite corner. All offsets are metres along the existing wall planes.
import {wallSeed} from './architecture.js';

const uv=[[0,0],[1,0],[1,1],[0,1]];

// Folds behind the casement. Place the ridges just above the opaque room
// layer and behind the outer edges of the frame. The slivers between the
// folds and the reveals still expose the room and its evening light.
function curtain({sheet,at,N,lin},a,b,y,Y,tone,n){
  const c=lin(tone);
  for(let j=0;j<n;j++){
    const u=j/n,v=(j+1)/n;
    const fold=(t,h)=>{
      const st=t*n,r=.5+.5*Math.cos(st*2.97);
      const f=(h-y)/(Y-y);
      return at(a+t*(b-a)+.007*(1-f)*Math.sin(t*7),h,.008+.011*r);
    };
    const light=t=>.73+.22*Math.cos(2.97*t)+.09*Math.sin(1.6*t);
    const s=light(j),e=light(j+1);
    sheet.quad(fold(u,y),fold(v,y),fold(v,Y),fold(u,Y),N,uv,c,undefined,
      [s,e,.81*e,.81*s]);
  }
}

// The end house's upper window has two dark side panels and a distinct
// patterned centre shade in the last 1.6 seconds. The neighbouring house
// has paler, partly drawn curtains behind the lower sliding doors.
export function junctionWindow({style,point,inset,lin,buf,x,z,N,l,q,sill,head,split}){
  const at=(s,h,d)=>point(s,h,inset+.008+d);
  const sheet=buf('white',x,z),w=(q-l)/split;
  const panel=(a,b,y,Y,d,c,shade)=>sheet.quad(at(a,y,d),at(b,y,d),at(b,Y,d),at(a,Y,d),
    N,uv,lin(c),undefined,shade);
  if(style===5&&sill>6){
    // Fine woven horizontal stripes, two broad running motifs and a dark
    // roller across the head. Leave a hairline around the glazing beads.
    const a=l+w+.033,b=q-w-.033,y=sill+.061,Y=head-.349;
    const tone=['#837f73','#9a9382','#726d5a','#968e77','#827760','#a79f8d'];
    for(let i=0;i<30;i++){
      const v=y+i*(Y-y)/30,V=y+(i+1)*(Y-y)/30;
      const border=i%15<5;
      panel(a,b,v,V,.011,border?tone[i%6]:i%2?'#aba28d':'#afa694',[.92,1,.96,.94]);
    }
    for(let j=0;j<2;j++)for(let i=0;i<7;i++){
      const c=a+(b-a)*(i+.5)/7,h=y+(j*.5+.115)*(Y-y);
      sheet.quad(at(c-.038,h,.016),at(c,h+.043,.016),at(c+.038,h,.016),
        at(c,h-.043,.016),N,uv,lin('#706a5b'));
    }
    panel(a,b,Y-.032,Y+.021,.023,'#736b61');
    for(const u of [l,q-w]){
      panel(u+.047,u+w-.04,sill+.057,head-.061,.004,'#484857',[.76,1,.68,.57]);
      curtain({sheet,at,N,lin},u+.049,u+w-.047,sill+.072,Y,'#4a4f60',18);
    }
    return;
  }
  for(let j=0;j<split;j++){
    const p=l+j*w,r=p+w;
    const open=style===4?[.77,.88,.16,.64]:[.12,.67,.86,.8];
    const tint=style===4?'#b9c2b6':'#777371';
    curtain({sheet,at,N,lin},p+.051,p+.051+(w-.108)*open[j],
      sill+.063,head-.454,tint,Math.max(3,Math.floor(12*open[j])));
  }
}

// At 1.65–3.75 s the neighbour beyond No. 2 has tall, dark-framed glass
// wrapping the pale parapet. The knee lights continue below the transom.
export function westSunroom({left,right,edge,y,fh,block,P,N,lin,x,z,buf,seed}){
  const top=y+fh-.256,back=.4,front=edge-.054,side=left+.044;
  const charcoal=lin('#434748'),cap=lin('#b2b2a4'),stone=lin('#edeadc');
  const glassUV=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
  const sheet=buf('white',x,z),glass=buf('dquPane',x,z);
  const run=(turn,n)=>{
    const L=(turn?front-back:right-side)-.145;
    const at=(u,h,d)=>turn?P(side-d,h,back+u):P(side+.145+u,h,front+d);
    const normal=turn?N(-1,0,0):N(0,0,1);
    const bar=(u,h,d,w,H,D,c=charcoal,m='metal')=>
      block(turn?side-d:side+.145+u,h,turn?back+u:front+d,turn?D:w,H,turn?w:D,c,m);
    const foot=y+.212,mid=y+.966;
    bar(L/2,y+.021,0,L,.191,.154,stone,'white');
    glass.quad(at(0,foot,0),at(L,foot,0),at(L,top,0),at(0,top,0),
      normal,glassUV,[.293,.419,.52],wallSeed(seed,268,Number(turn)));
    for(const h of [foot,mid,top-.341,top-.077])bar(L/2,h,.016,L,.078,.099);
    const w=L/n;
    for(let j=0;j<=n;j++)bar(j*w,foot,.018,.082,top-foot,.108);
    for(let j=0;j<n;j++){
      const l=w*j,r=w*(j+1);
      for(const p of [l+.077,r-.077])bar(p,mid+.081,.029,.026,top-mid-.424,.064);
      const width=(w-.23)*(turn?[.74,.41,.89,.69][j]:[.8,.67,.9][j]);
      curtain({sheet,at,N:normal,lin},l+.104,l+.104+width,mid+.093,top-.365,'#b1bbca',14);
      // Short lower blinds on alternate leaves and a dark latch at the jamb.
      if(j%2===0)curtain({sheet,at,N:normal,lin},l+.066,r-.061,foot+.096,mid-.016,'#a2aaa6',10);
      bar(l+.098,mid+.222,.078,.039,.148,.037,cap);
    }
  };
  run(false,3);
  run(true,4);
  block(side+.061,y+.956,front-.061,.204,top-y-.956,.204,charcoal,'metal');
  block(side,y+.032,front,.296,.924,.296,stone);
  block(side,y+.956,front,.351,.087,.351,cap,'white');
  const w=right-side+.292,d=front-back+.282;
  block((right+side)/2,top,(front+back)/2,w,.109,d,stone,'white');
  block((right+side)/2,top-.028,front+.118,w+.046,.129,.066,charcoal,'metal');
  block(side-.14,top-.028,(front+back)/2,.074,.129,d,charcoal,'metal');
}
