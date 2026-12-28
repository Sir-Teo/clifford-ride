// 海晴居. The broad flat decks have a narrow cap of red tile that
// steps around the bays. See docs/haiqing-evidence.md for the side view.
import {fourth,fourthEnd} from './haiqing-fourth.js';
import {haiqingService} from './haiqing-service.js';

export function haiqingRoof(env,site){
  const {block,quad,windowBay,point,fits,rng,lin}=env;
  const {width,depth,half:h,seed,fx,fz}=site;
  const a=width/2,b=depth/2,c=a-2.1,w=1.9,back=1.68-b,front=b-2.92;
  const rand=rng(seed+376),grey=lin('#918c82'),trim=lin('#f5f1e6');
  const ledge=lin('#d1cdc0'),line=lin('#aeaca4'),pipe=lin('#dbdad0');
  const tile=[1.02+rand()*.19,.83+rand()*.12,.78+rand()*.09];
  const deck=lin(['#9b9287','#948d83','#98938a'][Math.floor(rand()*3)]);

  // Follow all four notches at the same distance from the wall. Miter
  // each right-angle corner once, sharing points between adjacent faces.
  const outline=[
    [-a,-b],[-h,-b],[-h,back],[h,back],[h,-b],[a,-b],
    [a,-w],[c,-w],[c,w],[a,w],[a,b],
    [h,b],[h,front],[-h,front],[-h,b],[-a,b],
    [-a,w],[-c,w],[-c,-w],[-a,-w]
  ];
  const offset=outline.map(([u,v],i)=>{
    const [U,V]=outline[(i+outline.length-1)%outline.length];
    const [x,z]=outline[(i+1)%outline.length];
    return (d,y)=>[u+Math.sign(z-V)*d,y,v-Math.sign(x-U)*d];
  });
  // Projecting shadow courses, then the sloping tiles and raised coping.
  const profile=[
    [0,17.63], [.135,17.63,grey], [.135,17.74,trim],
    [.21,17.74,ledge], [.21,17.97,trim], [.29,17.97,ledge],
    [.29,18.073,trim], [.306,18.073,grey], [.306,18.148,'#a45e49'],
    [-.97,18.88,tile,'tile'], [-.97,18.946,'#b8654c'],
    [-1.07,18.946,'#c77c60'], [-1.07,17.7,ledge]
  ];
  outline.forEach(([u,v],i)=>{
    const j=(i+1)%outline.length,[U]=outline[j];
    const P=offset[i],Q=offset[j];
    for(let k=1;k<profile.length;k++){
      const [d,y]=profile[k-1],[D,Y,col,mat='plain']=profile[k];
      const corners=[P(d,y),P(D,Y),Q(D,Y),Q(d,y)];
      const rise=Math.hypot(D-d,Y-y)/1.7;
      const uv=corners.map((p,k)=>[p[U===u?2:0]/2.2,k===1||k===2?rise:0]);
      quad(mat,corners,col,uv);
    }
  });

  // Flat concrete between the roof returns, with a short stair cover
  // and ventilation slots above the recessed entrance.
  const slab=(l,r,t,f)=>quad('plain',[[l,17.72,f],[r,17.72,f],[r,17.72,t],[l,17.72,t]],
    deck,[[l,f],[r,f],[r,t],[l,t]].map(([u,v])=>[u/4,v/4]));
  slab(-h,h,back,front);
  for(const s of [-1,1]){
    const l=s>0?h:-a,r=s>0?a:-h;
    slab(l,r,-b,-w);slab(l,r,w,b);
    slab(s>0?h:-c,s>0?c:-h,-w,w);
  }
  const p=front-2.62,span=Math.min(3.3,h*1.6);
  block(0,17.72,p,span,1.78,2.52,ledge);
  block(0,19.5,p,span+.23,.149,2.74,trim);
  block(0,19.649,p,span+.04,.054,2.54,grey);
  block(0,17.73,p-1.28,.91,1.55,.065,'#636861','metal');
  for(let k=0;k<4;k++){
    const y=18.68+k*.118;
    quad('metal',[[-.71,y,p+1.27],[.71,y,p+1.27],[.71,y+.08,p+1.27],[-.71,y+.08,p+1.27]],'#595851');
  }

  // Condensers use the same instanced model as the other walk-ups.
  // Their brackets sit on cantilevered concrete shelves on each wing.
  for(const s of [-1,1]){
    if(s===1&&fourth(site)){fourthEnd(env,site);continue}
    if(haiqingService(env,site,s))continue;
    const yaw=Math.atan2(s*fz,-s*fx);
    const side=(v,V,y,Y,d,col,mat='white')=>{
      const u=s*(a+d);
      const q=[[u,y,V],[u,y,v],[u,Y,v],[u,Y,V]];
      quad(mat,s>0?q:q.reverse(),col);
    };
    const shelf=(v,y)=>block(s*(a+.202),y-.091,v,.404,.091,1.016,ledge);
    const drain=-1.38;
    block(s*(c+.091),.055,drain,.113,17.56,.113,pipe);
    block(s*(c+.077),.19,1.47,.102,17.46,.102,pipe);
    for(let j=0;j<6;j++){
      const y=j*2.95;
      for(const k of [-1,1]){
        const v=k*(w+b)*.5,level=y+1.57+(k===1?.17:0);
        if(j>0)side(k<0?-b:w,k<0?-w:b,y,y+.028,.013,line);
        shelf(v,level);
        if(rand()<.84){
          const at=point(s*(a+.011),level+.35,v);
          fits.push([3,...at,yaw,1,1,rand()<.32?[.79,.77,.69]:[.95,.94,.91]]);
        }
        if(j<5&&rand()<.46)shelf(v,level+.87);
      }
      // The kitchen faces the service court. Narrow bathroom lights
      // look into the recess from its two returns.
      windowBay(s*c,y+.924,.024,1.72,1.46,3,'#9ba5a1',2*s);
      for(const k of [-1,1]){
        const u=s*(a-1.015),v=k*w;
        windowBay(u,y+1.09,v,.71,1.18,1,'#d9dcd9',-k);
        for(let n=1;n<=2;n++){
          const t=y+1.09+n*.39,z=v-k*.052;
          const strip=[[u-.35,t,z],[u+.35,t,z],[u+.35,t+.043,z],[u-.35,t+.043,z]];
          quad('metal',k>0?strip.reverse():strip,trim);
        }
      }
      block(s*(c+.091),y+.32,drain,.156,.069,.162,grey,'metal');
    }
  }
}
