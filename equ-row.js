// E区 terrace bands. V follows a narrow private stair and its mirror.
// S, B and L use a shared stair, with extra rooms on the long elevations.
// Apertures and conversions are illustrative, not unit-by-unit records.
import {wallSeed} from './architecture.js';
import {glazedVerge} from './equ-gardens.js';

const level=3.05,white='#f6f4eb',sand='#d1cec0',shade='#aca99f',iron='#454641';
const panes=[[.034,.043,.047],[.038,.056,.061],[.058,.063,.058],[.048,.061,.065]];
const uv=(w=1,h=1,x=0,y=0)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const unit=uv(),room=uv(.247,.247,.0015,.0015);
const hands=[-1,1];

// Door coordinates follow the survey ring (+v south). Buildings use
// a separate plinth per repeat; a single run may be 80 metres long.
function courses(s,ground){
  const c=Math.cos(s.a),t=Math.sin(s.a),w=s.w/s.n,b=s.d/2;
  return Array.from({length:s.n},(_,i)=>{
    const x=w*(i+.5)-s.w/2;
    let lo=Infinity,hi=-Infinity;
    for(let m=0;m<=6;m++)for(let n=0;n<=6;n++){
      const u=x+w*(m/6-.5),v=s.d*n/6-b;
      const h=ground(s.x+c*u-t*v,s.z+t*u+c*v);
      lo=Math.min(lo,h);hi=Math.max(hi,h);
    }
    const shift=s.k==='V'?(w/2-.87)*(i%2?-1:1):0;
    return {x,u:x+shift,v:s.side*(b-.65),base:hi+.16,foot:lo-hi-.46};
  });
}
export function rowDoors(s,ground){
  return courses(s,ground).map(({u,v,base})=>({u,v,base}));
}

// Three top-hung lights and the pale head visible over the stair slot.
// Open sashes reuse the transom as their dark bottom rail. The vertical
// plaster returns back onto the stair wall, so the rear face is hidden.
export function stairSlot(quad,depth,H){
  const panel=(l,r,y,Y,v,V,col)=>quad([[l,y,v],[r,y,v],[r,Y,V],[l,Y,V]],col);
  const pitch=(H-3.25)/10;
  for(let j=0;j<10;j++){
    const y=3.06+j*pitch,open=j%3===1,v=depth+(open?.365:.063);
    panel(-.24,.24,y,y+.052,v,v,iron);
    if(open)panel(-.208,.208,y+.052,y+pitch, v,depth+.06,'#9daeb1');
  }
  panel(-.31,.31,H-.21,H-.074,depth+.102,depth+.102,sand);
  for(const d of hands){
    const x=d*.64;
    panel(x-.046,x+.046,2.94,H,depth+.11,depth+.11,white);
    for(const k of hands){
      const u=x+k*.046,a=depth+(k>0?.11:0),b=depth+(k>0?0:.11);
      quad([[u,2.94,a],[u,2.94,b],[u,H,b],[u,H,a]],white);
    }
  }
}

function build(env,s,rows,i){
  const {base,x,foot,u}=rows[i],w=s.w/s.n,a=w/2,b=s.d/2,villa=s.k==='V';
  const door=u-x,core=villa ? .87:1.1,top=level*s.floors,deck=top-level;
  const front=b-1.41,upper=b-2.18,back=-b;
  const cos=Math.cos(s.a),sin=Math.sin(s.a),seed=wallSeed(s.seed,i);
  const rnd=env.rng(seed),id=(j,k)=>wallSeed(seed,j,k)%65535;
  const wall=env.mats?.bquTile?'bquTile':'plain';
  const paint=['#f3f2ec','#f7f7f2','#eeeee7','#f9f9f5'][id(7,0)%4];
  const frame=['#403d3a','#5a5148','#74746d','#353f3e'][id(6,0)%4];
  // Elevation geometry below is unmirrored: +v always faces the street.
  const at=(u,y,v)=>[s.x+cos*(x+u)-sin*v*s.side,base+y,s.z+sin*(x+u)+cos*v*s.side];
  const batch={},palette=new Map();
  function color(c){
    if(typeof c!=='string')return c;
    if(!palette.has(c))palette.set(c,env.lin(c));
    return palette.get(c);
  }
  function block(u,y,v,w,h,d,c,m='plain'){
    env.box(m,...at(u,y,v),w,h,d,color(c),-s.a);
  }
  function panel(p,c,m,tex=unit,key){
    const points=p.map(q=>at(...q));
    if(s.side<0){points.reverse();tex=[tex[3],tex[2],tex[1],tex[0]]}
    const [A,B,,D]=points;
    const x=B[0]-A[0],y=B[1]-A[1],z=B[2]-A[2],X=D[0]-A[0],Y=D[1]-A[1],Z=D[2]-A[2];
    const l=y*Z-z*Y,h=z*X-x*Z,d=x*Y-y*X,f=Math.hypot(l,h,d);
    const buf=batch[m]??=env.buf(m,s.x,s.z);
    buf.quad(...points,[l/f,h/f,d/f],tex,color(c),key);
  }
  const face=(l,v,r,V,y,Y,c,m=wall,tex,key)=>panel(
    [[l,y,v],[r,y,V],[r,Y,V],[l,Y,v]],c,m,tex??uv(Math.hypot(r-l,V-v)/2.56,(Y-y)/2.56),key);
  const strip=(l,r,v,...args)=>face(l,v,r,v,...args);
  const flat=(l,r,v,V,y,c,m='plain')=>panel(
    [[l,y,v],[l,y,V],[r,y,V],[r,y,v]],c,m,uv((V-v)/3,(r-l)/3));
  const drip=(l,r,v,y,h)=>strip(l,r,v,y,y+h,white,'dquTrim',uv((r-l)/5.8,.23,.004,.01+id(9,y*10)%4*.25));
  const ac=(u,y,v,d=1)=>env.fits?.push([3,...at(u,y,v+.01*d),-s.a+(s.side*d<0?Math.PI:0),1,1,[.88,.89,.83]]);
  function window(u,y,v,w,h,n,key,dir=1,trim=frame){
    const plane=(l,r,y,Y,d,c,m='metal',tex,k)=>{
      if(Math.abs(dir)===1)strip(u+l*dir,u+r*dir,v+d*dir,y,Y,c,m,tex,k);
      else face(u+d*dir/2,v-l*dir/2,u+d*dir/2,v-r*dir/2,y,Y,c,m,tex,k);
    };
    const a=w/2,Y=y+h;
    plane(-a,a,y,Y,.009,trim);
    plane(.052-a,a-.052,y+.054,Y-.054,.018,panes[key%4],'dquPane',room,key);
    for(let j=1;j<n;j++){
      const p=w*j/n-a;
      plane(p-.023,p+.023,y,Y,.033,trim);
    }
    if(h>1.32)plane(-a,a,Y-.41,Y-.37,.035,trim);
    if(dir===1&&w>1){
      for(const l of [-a,a])face(u+l,v,u+l,v+.049,y,Y,trim,'metal');
      flat(u-a,u+a,v,v+.06,Y,trim,'metal');
      flat(u-a,u+a,v+.06,v,y,trim,'metal');
    }
  }
  function clay(l,r,v,V,y,h){
    panel([[l,y+h,v],[l,y,V],[r,y,V],[r,y+h,v]],[1.24,.84,.72],'tile',
      [[0,.52],[0,0],[(r-l)*.84,0],[(r-l)*.84,.52]]);
    strip(l,r,V,y-.097,y,white);
    flat(l,r,V,v,y-.097,shade);
    for(const u of [l,r])panel([[u,y-.097,v],[u,y-.097,V],[u,y,V],[u,y+h,v]],sand,wall);
  }

  // Rear alleys: bathroom lights flank broad sashes; risers terminate
  // at the coping. Lift or drop the party wall at each change of grade.
  strip(a,-a,back,foot,0,shade,'pave');
  strip(a,-a,back,0,top+.36,paint);
  strip(-a,a,front,foot,0,shade,'pave');
  strip(-a,a,front,0,deck,paint);
  strip(-a,a,upper,deck,top,paint);
  flat(-a,a,upper,front,deck,sand,'pave');
  flat(-a,a,back+.14,upper,top,'#cac6b8','pave');
  strip(-a,a,back+.14,top,top+.36,sand);
  flat(-a,a,back,back+.14,top+.36,white);
  for(const d of hands){
    const next=rows[i+d],u=d*a;
    const cheek=(v,V,y,Y,c)=>face(u,d>0?V:v,u,d>0?v:V,y,Y,c);
    if(!next){
      cheek(back,front,foot,0,shade);
      cheek(back,front,0,deck,paint);
      cheek(back,upper,deck,top,paint);
      for(let j=0;j<s.floors;j++){
        window(u,j*level+1.02,-3.41,1.45,1.38,2,id(21,j),2*d);
        window(u,j*level+1.38,1.28,1.24,.91,2,id(23,j),2*d);
      }
    }else if(base>next.base){
      const delta=next.base-base;
      cheek(back,upper,top+delta,top,paint);
      cheek(upper,front,deck+delta,deck,paint);
      cheek(back,back+.14,top,top+.36,sand);
    }
    block(u-d*.064,top,(back+.14+upper)/2,.128,.36,upper-back-.14,sand);
    block(u-d*.071,deck,(upper+front)/2,.142,.97,front-upper,white);
  }
  for(let j=0;j<s.floors;j++){
    const y=j*level;
    for(const d of villa?[1]:hands){
      const k=villa?w:a,p=villa?0:d*a/2;
      window(p-.19*k,y+.85,back,Math.min(2.82,k*.48),1.55,3,id(17+d,j),-1);
      window(p+.266*k,y+1.46,back,k*.28,.82,2,id(13+d,j),-1);
      if(j>0&&rnd()<.38)ac(p+.266*k,y+.73,back,-1);
    }
    strip(a-.13,a-.32,back-.12,y+.49,y+.55,iron,'metal');
  }
  block(a-.225,foot,back-.056,.093,top-foot+.22,.105,sand,'metal');
  if(rnd()<.56){
    block(.23*a,top,back+2.1,1.14,.214,1.28,white);
    block(.23*a,top+.214,back+2.1,.98,.057,1.12,'#787973','metal');
  }

  // Recessed steel gate and stepped portico. There is no external
  // approach geometry in this module; rowDoors is the landing line.
  const l=door-core,r=door+core,jamb=villa ? .67:.92,entry=b-.65,lip=b-.065;
  strip(l,r,entry,foot,0,shade,'pave');
  strip(l,r,entry,0,2.54,iron,'metal');
  for(const d of hands){
    const U=door+d*core,X=door+d*jamb;
    face(U,d>0?lip:front,U,d>0?front:lip,foot,2.54,paint);
    face(X,d>0?entry:lip,X,d>0?lip:entry,0,2.54,sand);
    strip(Math.min(U,X),Math.max(U,X),lip,foot,2.54,white);
    const p=(U+X)/2;
    block(p,2.21,lip+.031,core-jamb,.082,.17,sand);
    // The paired lanterns have dark housings against the jambs.
    // Keep both the case and its inset light in the instanced trim.
    block(p,1.573,lip+.074,.15,.386,.148,iron,'metal');
    block(p,1.675,lip+.154,.099,.198,.012,'#f2ddb0','white');
  }
  for(const d of hands){
    const u=door+d*jamb/2;
    strip(u-jamb*.43,u+jamb*.43,entry+.013,.33,2.18,'#3a433f','foyer');
    for(let j=-2;j<=2;j++){
      const p=u+j*.157*jamb;
      strip(p-.014,p+.014,entry+.031,.32,2.19,'#89867b','metal');
    }
    block(door+d*.081,.865,entry+.061,.034,.374,.065,'#ac955d','metal');
  }
  strip(door-jamb,door+jamb,entry+.038,.738,.804,'#848074','metal');
  flat(door-jamb,door+jamb,lip,entry,2.54,shade);
  const tower=villa?front+.515:lip-.24;
  block(door,2.54,(front+lip)/2,2*core,.23,lip-front,paint);
  if(villa)clay(l,r,tower,lip+.28,2.77,.38);
  else block(door,2.77,(front+lip)/2,2*core+.24,.128,lip-front+.32,sand);
  const crown=villa?deck+1.01:top+.34;
  strip(l,r,tower,2.77,crown,paint);
  for(const d of hands){
    const p=door+d*core;
    face(p,d>0?tower:front,p,d>0?front:tower,2.77,crown,paint);
    if(crown>deck)face(p,d>0?front:upper,p,d>0?upper:front,deck,crown,paint);
  }
  if(villa){
    window(door,3.83,tower,1.39,.84,2,id(1,1));
    block(door,4.695,tower+.18,1.46,.086,.395,sand);
    if(rnd()<.84)ac(door,5.14,tower);
    strip(r,l,front,deck,crown,sand);
  }else{
    const slot=glazedVerge(s),H=crown-3.26;
    if(slot){
      window(door,3.03,tower,.48,H,1,id(1,4));
      stairSlot((p,c)=>panel(p,c,'plain'),tower,crown-.12);
    }else for(let j=0;j<6;j++)window(0,3.19+j*level/2,tower,.69,.79,1,id(1,j));
    if(!slot)for(const d of hands)block(d*.637,2.91,tower+.031,.071,crown-3.02,.065,white);
    strip(r,l,upper,top,crown,sand);
  }
  flat(l,r,villa?front:upper,tower,crown,sand);
  block(door,crown,tower-.045,core*2,.105,.29,white);

  // Private terraces have broad arched openings over a low parapet.
  // The S and B bands omit L's extra bedroom between stair and lounge.
  function bay(L,R,key){
    const m=(L+R)/2,w=R-L,A=L+.174,B=R-.174;
    if(!villa){
      // The top balcony has a double-edged white projecting sunshade,
      // aligned to the slab below the private terrace.
      block(m,deck-.236,b-.67,w,.163,1.478,paint);
      block(m,deck-.074,b-.619,w+.035,.121,1.58,white);
      strip(L,R,b+.173,deck-.054,deck-.022,'#aca999','metal');
    }
    const floor=villa&&s.tag==='W1',arcDepth=.21;
    window(m,.338,front,w-.34,2.15,4,id(key,0));
    if(rnd()<.47){
      for(let j=1;j<13;j++){
        const u=A+(B-A)*j/13;
        strip(u-.012,u+.012,front+.088,.35,2.5,'#828076','metal');
      }
      strip(A,B,front+.091,1.31,1.346,iron,'metal');
    }
    for(let j=1;j<s.floors;j++){
      const y=j*level,isTop=j===s.floors-1;
      const curve=villa&&(floor?isTop:!isTop);
      const view=isTop&&!curve?front:b;
      const closed=!isTop&&rnd()<.32;
      const y0=y-.175,sill=y+(villa ? .984:.814);
      const v=closed?view-.118:isTop?upper:front;
      const start=closed?sill:y+.054;
      window(m,start,v,w-.36,y+2.58-start,4,id(key,j),1,closed?'#98978d':frame);
      const deep=isTop?upper:front;
      if(view>front+.01){
        flat(L,R,front,view,y,sand,'pave');
        flat(L,R,view,front,y0,shade);
        drip(L,R,view,y0,.175);
      }
      strip(L,R,view,y,sill,paint);
      strip(R,L,view-.124,y,sill,sand);
      flat(L,R,view-.124,view,sill,white);
      for(const d of hands){
        const U=d>0?R:L;
        const h=curve?y+level+.12:sill;
        if(view>front+.01)face(U,d>0?view:front,U,d>0?front:view,y0,y,sand);
        face(U,d>0?view:deep,U,d>0?deep:view,y,h,paint);
        const X=U-.174*d;
        face(X,d>0?deep:view,X,d>0?view:deep,y,h,sand);
        if(curve)strip(Math.min(X,U),Math.max(X,U),view,sill,h,paint);
        flat(Math.min(X,U),Math.max(X,U),deep,view,h,white);
      }
      if(curve){
        const crest=y+level+.12,span=(B-A)/2,rise=floor?Math.min(span,.97):.284;
        const point=j=>[m-span*Math.cos(j*Math.PI/12),y+2.744-rise+rise*Math.sin(j*Math.PI/12)];
        // Two fans share the crown of the arch. The flat tiled face
        // needs only the two top corners and the 13 points of the curve.
        // The soffit keeps its separate normals along all twelve facets.
        const Q=batch[wall],side=s.side;
        const vertex=(u,h)=>Q.v(...at(u,h,b),-sin*side,0,cos*side,u/2.56,h/2.56,...color(paint));
        const tri=(a,b,c)=>side>0?Q.tri(a,b,c):Q.tri(c,b,a);
        const left=vertex(A,crest),right=vertex(B,crest);
        let [l,h]=point(0),prev=vertex(l,h);
        for(let j=1;j<=12;j++){
          const [r,H]=point(j),next=vertex(r,H);
          tri(prev,next,j<=6?left:right);
          if(j===6)tri(next,right,left);
          panel([[l,h,b-arcDepth],[r,H,b-arcDepth],[r,H,b],[l,h,b]],sand,wall);
          l=r;h=H;prev=next;
        }
        flat(A,B,b-arcDepth,b,crest,sand);
        flat(A,B,b-arcDepth,deep,crest-.104,shade);
        flat(A,B,deep,b-arcDepth,crest,sand);
        strip(B,A,deep,crest-.104,crest,sand);
        block(m,crest,b-.083,w,.092,.251,white);
        if(!floor)block(m,crest-.519,b+.032,.229,.519,.082,white);
      }else if(!closed){
        block(m,sill+.204,view-.071,w-.11,.048,.051,iron,'metal');
        for(let j=0;j<4;j++){
          const u=A+j*(B-A)/3;
          strip(u-.015,u+.015,view-.07,sill,sill+.208,iron,'metal');
        }
      }
      if(!closed&&rnd()<.48){
        const p=m+(rnd()-.5)*(w-1.32);
        block(p,sill,view-.1,.664,.173,.185,rnd()<.5?'#925a42':'#908373');
        for(let j=-1;j<2;j++)
          strip(p+j*.2-.204,p+j*.2+.204,view-.114+j*.026,sill+.165,sill+.41+rnd()*.21,
            [1,1,1],'dquFoliage',uv(.243,.486,.25*(rnd()*4|0)+.003,.506));
      }
    }
  }
  for(const d of villa?[-Math.sign(door)]:hands){
    const inner=door+d*core,edge=d*a;
    const W=s.k==='L'?3.24:Math.abs(inner-edge);
    const split=edge-W*d;
    bay(Math.min(split,edge)+.046,Math.max(split,edge)-.046,d+5);
    if(s.k==='L'){
      const p=(inner+split)/2,width=Math.abs(inner-split)-.31;
      for(let j=0;j<s.floors;j++){
        const y=j*level,V=j===s.floors-1?upper:front;
        window(p,y+.67,V,width,1.55,3,id(4+d,j));
        block(p,y+.59,V+.076,width+.124,.081,.172,sand);
        if(rnd()<.74)ac(p+d*.264,y+2.61,V);
      }
      const l=Math.min(inner,split),r=Math.max(inner,split);
      strip(l,r,front,deck,deck+.91,paint);
      flat(l,r,front-.14,front,deck+.91,sand);
    }
  }
  if(villa)window(door,deck+1.12,upper,1.14,1.15,2,id(7,3));
  // Short eaves dress the edge of the set-back room; the remainder
  // is an accessible flat roof, not a fully pitched villa roof.
  const spans=villa?[[-a,a]]:[[-a,l],[r,a]];
  for(const [L,R] of spans){
    clay(L,R,upper-.093,upper+.472,top-.18,.401);
    strip(L,R,upper-.093,top,top+.221,paint);
  }
}

export function equRow(env,s){
  const rows=courses(s,env.ground);
  for(let i=0;i<rows.length;i++)build(env,s,rows,i);
}
