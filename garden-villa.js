import {openRailing,terraceShade,gardenService,porchArch} from './garden-terraces.js';
import {gardenRowRoof} from './garden-row-roof.js';
import {gardenVeranda} from './garden-verandas.js';
import {gardenPorch} from './garden-porch.js';
import {wallSeed} from './architecture.js';
import {dquPlants} from './dqu-plants.js';

// Two facing rows, west to east in each row. The middle joints in the
// roof groups alternate sides. Finishes and particular renovations are
// representative of the estate, not a record of individual properties.
// Hand, jamb, hip rise, front eave drop, front hip rise, render, window bays.
const profiles=[
  [ 1,.72,1.95,.65,1.23,'#e7e1d6',3],
  [-1,.46,2.12,.12,1.52,'#f4f2eb',4],
  [-1,.89,1.68,.87,1.12,'#e2e0d6',3],
  [ 1,.51,2.14,.21,1.31,'#eae9e4',4],
  [ 1,.97,1.79,.47,1.08,'#ede8d9',3],
  [-1,.61,2.04,.18,1.47,'#f5f4ef',5],
  [-1,.49,1.88,.56,1.22,'#e8e6df',4],
  [ 1,.86,2.11,.82,1.36,'#dedacf',3],
  [ 1,.54,1.75,.24,1.27,'#f3f0ea',5],
  [-1,.78,1.99,.43,1.46,'#ebe8dd',3],
  [-1,.49,2.12,.15,1.52,'#f6f2ec',4]
];
export function villaPlan(style){
  const [mirror,jamb,rise,drop,hipRise,finish,lights]=profiles[style];
  return {mirror,jamb,rise,drop,hipRise,finish,lights};
}

// Detached courtyard house. Local +u is to the right from the garden and
// +v faces the garden. Heights are measured from the entry landing.
export function gardenVilla({x,z,width,depth,front,base,lo,box,buf,lin,rng,seed,feature,style,plan,rowPlan}){
  const design=plan??rowPlan;
  const dx=front,dz=0,yaw=Math.atan2(-dz,dx);
  const mirror=design?.mirror??1,hand=mirror*dx;
  const P=(u,h,v)=>[x+hand*u-dz*v,base+h,z+dz*u+dx*v];
  const N=(u,h,v)=>[hand*u-dz*v,h,dz*u+dx*v];
  const a=width/2-.12,b=depth/2-.12,f=b-2.2,k=design?.jamb??a-4.02;
  // The wider southern houses add a room on each side of the entry.
  // Keep the landing, canopy and columns aligned to the original bay.
  const core=width>15?4.68:a,entry=width>15?.66:k;
  const r=rng(seed),fh=3.16,high=3*fh,low=rowPlan?high:high-(plan?.drop??.5);
  const cream=lin(design?.finish??['#f0efeb','#eeeae0','#f4f2ec'][r()*3|0]);
  const white=lin('#f7f6ef'),grey=lin('#c8c7be'),aluminium=lin(plan?['#354644','#242e31','#807d70','#554038'][style%4]:rowPlan?.frame??'#393d39');
  const pane=buf('dquPane',x,z),tile=buf('tile',x,z),ceramic=buf('white',x,z);
  const glassUV=[[.0015,.0015],[.2485,.0015],[.2485,.2485],[.0015,.2485]];
  const block=(u,h,v,w,H,d,c=cream,m='plain',rx=0,rz=0)=>{
    box(m,...P(u,h,v),w,H,d,c,yaw,rx,rz*mirror);
  };
  // Each panel has recessed glazing. Stop the wall at the jambs so the
  // overhanging head and the exposed sill cast real shadows in the reveal.
  let opening=0;
  function wall(A,B,y,Y,sill,head,light,split,wide=false){
    const [u,v]=A,U=B[0]-u,V=B[1]-v,L=Math.hypot(U,V),s=U/L,t=V/L;
    const point=(i,h,d)=>P(u+i*s-d*t,h,v+i*t+d*s);
    const put=(i,j,h,H,d,D,c,m='plain')=>box(m,...point((i+j)/2,h,(d+D)/2),
      j-i,H-h,D-d,c,yaw-Math.atan2(t,s*mirror));
    const [l,q]=light;
    put(0,l,y,Y,-.21,0,cream);
    put(q,L,y,Y,-.21,0,cream);
    put(l,q,y,sill,-.21,0,cream);
    put(l,q,head,Y,-.21,0,cream);
    put(l-.033,q+.033,sill-.071,sill,-.17,.051,grey);
    const inset=wide?-.17:-.106;
    put(l,q,sill,head,inset-.033,inset,aluminium,'metal');
    const id=wallSeed(seed,opening++);
    const tint=plan&&style%3===1?[.024,.082,.089]:[[.028,.052,.051],[.048,.078,.071],[.033,.056,.061]][id%3];
    const glass=(i,h)=>point(i,h,inset+.007);
    pane.quad(glass(l+.044,sill+.045),glass(q-.044,sill+.045),
      glass(q-.044,head-.045),glass(l+.044,head-.045),N(-t,0,s),glassUV,tint,id);
    for(let j=1;j<split;j++){
      const i=l+(q-l)*j/split;
      put(i-.024,i+.024,sill,head,inset,inset+.041,aluminium,'metal');
    }
    const cross=head-(wide?.417:.305);
    put(l,q,cross-.019,cross+.019,inset+.007,inset+.049,aluminium,'metal');
    if(wide){
      for(const side of [-1,1]){
        const mid=(q+l)/2+side*.08;
        put(mid-.011,mid+.011,sill+.82,sill+1.15,inset+.015,inset+.086,grey,'metal');
      }
    }
  }

  // Main slab and projecting corner share a datum but have distinct roofs.
  const foundation=Math.min(-.14,lo-base);
  block(0,foundation,(f-b)/2,2*a,-foundation,b+f,grey);
  block((a+k)/2,foundation,(b+f)/2,a-k,-foundation,b-f,grey);
  for(let j=0;j<3;j++){
    const y=j*fh,Y=y+fh,H=j===2?low:Y;
    const sill=y+.793,head=y+2.456;
    // Rear dining room, service light and staircase, then both side walls.
    if(width>15){
      const wing=a-core;
      wall([a,-b],[core,-b],y,Y,sill,head,[.54,wing-.36],3);
      wall([-core,-b],[-a,-b],y,Y,sill,head,[.36,wing-.54],3);
      wall([-a,f],[-core,f],y,Y,sill,head,[.33,wing-.41],3);
      wall([entry,f],[k,f],y,Y,sill,head,[.45,wing-.44],3);
    }
    wall([core,-b],[1.24,-b],y,Y,sill,head,[.46,core-1.69],3);
    wall([1.24,-b],[-1.24,-b],y,Y,y+1.08,head,[.71,1.77],2);
    wall([-1.24,-b],[-core,-b],y,Y,sill,head,[.41,core-1.71],3);
    const terrace=rowPlan&&j===2;
    for(const side of [-1,1]){
      const stops=side>0?[f,.4,-2.96,-b]:terrace?[-b,-2.96,.4]:[-b,-2.96,.4,f];
      for(let i=0;i<stops.length-1;i++){
        const span=Math.abs(stops[i+1]-stops[i]);
        if(rowPlan?.service&&side<0&&i<2){
          if(i===0||j!==1){
            // Blank side wall above the small red-tiled service door.
            block(-a+.105,y,(stops[i]+stops[i+1])/2,.21,H-y,span);
          }else{
            wall([-a,stops[i]],[-a,stops[i+1]],y,H,y+1.433,y+2.051,[1.359,1.998],1);
          }
          continue;
        }
        wall([side*a,stops[i]],[side*a,stops[i+1]],y,Y,i===1?y+1.26:sill,
          head,i===1?[1.1,span-1.1]:[.65,span-.65],i===1?2:3);
      }
    }
    // Wrap the broad front window around a narrow corner post.
    const bayHead=Math.min(head,H-.29);
    const setBack=(style??rowPlan?.variant)%3===0?.32:.118;
    const baySill=(style??rowPlan?.variant)%4===1&&j>0?y+.46:sill;
    wall([k,b],[a,b],y,H,baySill,bayHead,[.31,a-k-setBack],design?.lights??4);
    wall([a,b],[a,f],y,H,baySill,bayHead,[setBack,1.885],2);
    if(plan){
      // A projecting sill and painted pilasters frame the wraparound window.
      const trim=style%3===0?grey:white;
      block((k+a)/2,baySill-.115,b+.034,a-k,.095,.124,trim,'white');
      block(a+.038,baySill-.115,(b+f)/2,.127,.095,b-f,trim,'white');
      if(style%3!==1){
        for(const u of [k+.12,a-setBack/2])
          block(u,y,b+.047,u>a-.4?setBack*.94:.22,H-y-.084,.107,trim,'white');
      }
      if(j===2||style%2===1)
        block((a+k)/2,H-.194,b+.071,a-k+.173,.096,.212,trim,'white');
    }
    block(k+.105,y,(b+f)/2,.21,H-y,b-f);
    if(j>0){
      block((k+a)/2,y-.074,b+.026,a-k+.052,.123,.059,white,'white');
      block(a+.026,y-.074,(b+f)/2,.059,.123,b-f,white,'white');
    }
    if(terrace){
      // The third storey steps back almost six metres. Full-height doors
      // face the outdoor room, with another window in the inside return.
      wall([-a,.4],[k,.4],y,Y,y+.106,head,[.34,a+k-.42],5,true);
      wall([k,.4],[k,f],y,Y,sill,head,[.56,3.12],3);
      const left=-a+.06,right=k,span=right-left,mid=(left+right)/2;
      const edge=b-.295,run=edge-.4;
      block(mid,y-.172,.4+run/2,span,.188,run,grey,'white');
      if(rowPlan.upperIron){
        openRailing({block,P,N,buf,lin,x,z,left,right,y,f:.4,edge,upper:true});
      }else{
        for(const h of [.01,.636,.967]){
          const H=h===.01?.63:.068,thick=h===.967?.051:.159;
          const mat=h===.967?'metal':'white',color=h===.967?aluminium:white;
          block(mid,y+h,edge-.073,span,H,thick,color,mat);
          block(left+.073,y+h,.4+run/2,thick,H,run-.036,color,mat);
        }
        for(let i=0;i<=5;i++){
          block(left+.073+i*(span-.174)/5,y+.698,edge-.073,.039,.283,.039,aluminium,'metal');
          if(i<5)block(left+.073,y+.698,.51+i*(run-.14)/5,.039,.283,.039,aluminium,'metal');
        }
      }
      terraceShade({rowPlan,y,fh,left,right,block,buf,x,z,P,N,lin});
      continue;
    }
    // Sliding terrace doors and the narrow sheltered entry or stair light.
    wall([-core,f],[-1.18,f],y,Y,y+(j?.105:.63),head,[.255,core-1.475],4,!!j);
    if(j)wall([-1.18,f],[entry,f],y,Y,y+.56,head,[.476,entry+.751],2);
    else{
      const center=(entry-1.18)/2;
      block(center,0,f-.194,entry+1.18,fh,.28);
      block(center,0,f-.036,1.405,2.53,.105,aluminium,'metal');
      block(center,.068,f+.029,1.282,2.363,.053,'#564339','metal');
      for(const s of [-1,1]){
        block(center+s*.31,.18,f+.068,.531,1.82,.031,'#3d3129','metal');
        block(center+s*.078,.924,f+.119,.033,.405,.104,'#c49245','metal');
      }
      block(center,2.127,f+.063,1.23,.247,.025,'#426362','metal');
      for(let i=0;i<6;i++)block(center+(i-2.5)*.205,2.117,f+.089,.019,.269,.023,aluminium,'metal');
      if(!rowPlan)for(let i=0;i<3;i++)block(center,foundation,f+.6+i*.153,1.79,
        -foundation*(1-i/3),1.2+i*.306,grey);
    }

    if(j){
      // White box balcony with returned parapets, coping, rail and brackets.
      const left=-core+.06,right=-1.024,mid=(left+right)/2,span=right-left;
      const edge=b-.35;
      block(mid,y-.186,(edge+f)/2,span,.215,edge-f);
      if(rowPlan?.lowerIron){
        openRailing({block,P,N,buf,lin,x,z,left,right,y,f,edge});
        continue;
      }
      block(mid,y+.01,edge-.065,span,.714,.13);
      block(mid,y+.724,edge-.065,span+.066,.075,.182,white,'white');
      const infill=rowPlan?.glazed;
      if(infill){
        const roof=y+fh-.172;
        // A glazed loggia closes both exposed edges of the lower terrace.
        wall([left,edge],[right,edge],y+.789,roof,y+.848,roof-.087,[.085,span-.085],4);
        wall([left,f],[left,edge],y+.789,roof,y+.848,roof-.087,[.085,edge-f-.085],2);
        block(right-.066,y+.789,(edge+f)/2,.132,roof-y-.789,edge-f);
      }else if(plan)gardenVeranda({style,j,block,point:P,buf,x,z,lin,left,right,edge,f,fh,y,rng});
      else block(mid,y+1.005,edge-.065,span,.045,.046,aluminium,'metal');
      for(const u of [left+.065,right-.065]){
        block(u,y+.01,(edge+f)/2,.13,.714,edge-f);
        block(u,y+.724,(edge+f)/2,.182,.075,edge-f,white,'white');
        if(plan||infill)continue;
        block(u,y+1.005,(edge+f)/2,.044,.045,edge-f,aluminium,'metal');
        block(u,y+.795,f+.14,.033,.216,.033,aluminium,'metal');
      }
      if(!plan&&!infill)for(let i=0;i<=4;i++)block(left+.065+i*(span-.13)/4,y+.795,edge-.065,.034,.231,.034,aluminium,'metal');
      if(!plan&&!infill&&(feature||r()<.46)){
        const s=mid+(r()<.5?.851:-.851);
        block(s,y+.669,edge-.243,1.39,.063,.267,grey,'white');
        dquPlants({s:s*mirror,y:y+.732,d:edge-.242,w:1.32,point:(u,h,v)=>P(mirror*u,h,v),
          buf,x,z,dx,dz,rng,seed:wallSeed(seed,61,j)});
      }
    }
  }
  if(feature){
    // The additional balcony overlooks the end of 18th Street.
    const mid=(a+k)/2,span=a-k+.12,edge=b+1.17;
    block(mid,fh-.17,b+.56,span,.2,1.25,cream);
    for(const h of [.08,.94,1.015])block(mid,fh+h,edge,span,.045,.054,aluminium,'metal');
    for(let i=0;i<28;i++)block(mid-span/2+span*i/27,fh,edge,.026,1.04,.029,aluminium,'metal');
    for(const side of [-1,1]){
      const u=mid+side*(span-.052)/2;
      block(u,fh,b+.58,.052,1.04,1.17,cream);
      block(u,fh+1.04,b+.58,.072,.044,1.22,aluminium,'metal');
    }
  }
  // Portico roof ties into the first balcony. Smooth columns with a base
  // and capital distinguish the entrance from the tiled living-room bay.
  block(-.19,fh-.203,f+.92,1.91,.223,1.84,white,'white');
  for(const u of [-core+.215,-1.13,entry-.138]){
    block(u,foundation,f+1.637,.258,fh-foundation-.17,.258,white,'white');
    for(const h of [foundation,fh-.353])
      block(u,h,f+1.637,.324,h===foundation?.219-foundation:.166,.324,grey,'white');
  }
  // Visitor bell on the sheltered face, paired overhead light fittings.
  block(entry-.109,1.228,f+.033,.108,.196,.081,aluminium,'metal');
  block(entry-.109,1.252,f+.079,.046,.046,.017,grey,'metal');
  for(const u of [-.653,.197]){
    block(u,fh-.258,f+.69,.193,.056,.193,aluminium,'metal');
    block(u,fh-.275,f+.69,.142,.018,.142,'#fff1c2','white');
  }
  if(plan){
    gardenPorch({style,block,point:P,buf,x,z,lin,foundation,fh,f,b,a,k,entry,core});
    // Actual depth at the eaves is visible from the street. Narrow shadow
    // bands wrap the projecting room and continue along the return walls.
    for(const [h,d,w,c] of [[high-.34,.14,.082,grey],[high-.24,.22,.14,white]]){
      block(0,h,f+d/2,2*a+.16,w,d,c,'white');
      for(const side of [-1,1])block(side*(a+d/2),h,(f-b)/2,d,w,b+f,c,'white');
    }
  }
  // Collect the eaves at the blank rear corners, clear of the windows.
  for(const side of [-1,1]){
    const u=side*(a-.22);
    block(u,foundation,-b-.061,.079,high-foundation,.077,grey,'white');
    for(let j=0;j<6;j++)block(u,.51+j*1.55,-b-.058,.097,.052,.115,aluminium,'metal');
  }

  // Slopes are mapped in metres along each eave. Round terracotta covers
  // follow the four hips in 3D and meet the short horizontal ridge.
  const red=rowPlan?rowPlan.red:plan?[[.94,.65,.59],[1.11,.82,.71],[.89,.71,.65],[1.04,.69,.58]][style%4]
    :[1.05,.745+r()*.111,.65],clay=lin('#b45940');
  function ridge(A,B){
    const X=B[0]-A[0],Y=B[1]-A[1],Z=B[2]-A[2],w=Math.hypot(X,Z),len=Math.hypot(w,Y);
    if(w<.001)return;
    const side=[Z/w,0,-X/w],top=[-Y*X/(w*len),w/len,-Y*Z/(w*len)];
    const start=ceramic.nv;
    for(let i=0;i<=8;i++){
      const q=i*Math.PI/4,n=side.map((v,k)=>v*Math.cos(q)+top[k]*Math.sin(q));
      for(const p of [A,B])
        ceramic.v(...P(...p.map((v,k)=>v+n[k]*.093)),...N(...n),0,0,...clay);
      const j=start+2*i;
      if(i)ceramic.tri(j-2,j-1,j,j,j-1,j+1);
    }
  }
  function hip(L,R,D,F,h,rise){
    const w=R-L,d=F-D,half=Math.min(w,d)/2;
    const corners=[[L,F],[R,F],[R,D],[L,D]],H=h+rise;
    const foot=corners.map(([u,v])=>[u,h,v]);
    const peak=corners.map(([u,v])=>[u+(u===L?half:-half),H,v+(v===D?half:-half)]);
    block((L+R)/2,h-.135,(F+D)/2,w,.13,d,white,'white');
    block((L+R)/2,h-.049,(F+D)/2,w+.02,.049,d+.02,'#994634','white');
    for(let i=0;i<4;i++){
      const j=(i+1)%4,A=foot[i],B=foot[j],U=peak[i],V=peak[j];
      const length=i%2?d:w,slant=Math.hypot(half,rise),s=rise/slant/length;
      const n=N((A[2]-B[2])*s,half/slant,(B[0]-A[0])*s);
      const t=tile.nv;
      for(const [p,u,v] of [[A,0,0],[B,length,0],[V,length-half,slant],[U,half,slant]])
        tile.v(...P(...p),...n,u/2.27,v/2.27,...red);
      tile.tri(t,t+1,t+2);
      if(length>2*half+.001)tile.tri(t,t+2,t+3);
      ridge(A,U);
    }
    ridge(peak[0],peak[2]);
  }
  if(rowPlan){
    if(rowPlan.arch)porchArch({entry,f,fh,block,P,N,buf,x,z,lin});
    if(rowPlan.service)gardenService({a,fh,block,P,N,x,z,lin,buf,foundation});
    gardenRowRoof({a,b,k,high,block,P,N,tile,ridge,red,rowPlan});
    return;
  }
  hip(-a-.476,a+.476,-b-.476,f+.483,high+.097,plan?.rise??2.15);
  hip(k-.37,a+.37,f-2.56,b+.412,low+.097,plan?.hipRise??1.12);
}
