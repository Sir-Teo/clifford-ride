// The fully detailed courtyard shares the exact footprint of the outdoor
// shell. The locker-side gym entrance faces its bowed south wall.
import {Box3,Vector3} from './lib/three.module.min.js';
import {stairHeight,walkLevels} from './school-walk.js';
import {names,doorstep,doorFor} from './school-entries.js';
import {landings} from './school-landings.js';
import {makeAtrium,atriumViews,behindBow} from './school-atrium.js';
import {makeGym,gymViews} from './school-gym.js';
import {makeSchoolGarden,gardenViews} from './school-garden.js';
import {gymLink,gardenLink} from './school-court-links.js';

// Fill in return directions once per visited level. Use the same grid
// and clearance as walking so even a narrow gap beside a pot is usable.
// Only the byte of direction per paving cell survives the initial walk.
function gallery(f,x,z){
  const a=f.y?-9.45:2.45,b=-11.32;
  if(f.y&&x< -9.1&&z< -11.12)
    return Math.abs(x+9.48)>.27&&z> -11.75?[-9.48,-11.39]:[-9.48,-12.78];
  if(!f.y&&Math.abs(x-a)<.27&&z< -11.04)return;
  if(!f.y&&z< -11.7&&x< -8.6)return [-9.43,-11.28];
  if(!f.y&&z>8.45&&Math.abs(x-2)<.7)return [2,7.36];
  const {w,h,cell,x0,z0}=f.grid;
  const X=i=>x0+(i%w+.5)*cell,Z=i=>z0+((i/w|0)+.5)*cell;
  const index=(x,z)=>Math.floor((z-z0)/cell)*w+Math.floor((x-x0)/cell);
  const home=index(a,b),start=index(x,z),dirs=[0,w,-w,1,-1];
  if(!f.route){
    const p=f.route=new Uint8Array(w*h),q=new Int32Array(w*h);
    let end=1;
    p[home]=5;q[0]=home;
    for(let i=0;i<end;i++)for(let d=1;d<=4;d++){
      const j=q[i]-dirs[d];
      if(p[j])continue;
      if(!f.safe(X(j),Z(j))){p[j]=6;continue}
      p[j]=d;q[end++]=j;
    }
  }
  const p=f.route;
  if(!p[start]||p[start]===6)return [a,b];
  // Look through successive bends, stopping at the last visible one.
  function clear(k){
    const u=X(k)-x,v=Z(k)-z,dx=u>0?1:-1,dz=v>0?w:-w;
    const sx=Math.abs(v)*cell,sz=Math.abs(u)*cell;
    let tx=(X(start)-x+dx*.5*cell)*dx*Math.abs(v);
    let tz=((Z(start)-z)*Math.sign(dz)+.5*cell)*Math.abs(u);
    for(let i=start;i!==k;){
      if(tx<tz){i+=dx;tx+=sx}else{i+=dz;tz+=sz}
      if(!p[i]||p[i]===6)return false;
    }
    return true;
  }
  let i=start;
  while(i!==home){
    const d=dirs[p[i]];
    let k=i+d;
    while(dirs[p[k]]===d)k+=d;
    if(!clear(k))break;
    i=k;
  }
  return [X(i),Z(i)];
}

export function courtWalk(y,base,prepare,release,branches){
  function room(id,draw,views,ox,height,oz,exit,sign=1){
    const labels=names(id),body={y:0};
    const angle=sign>0?0:Math.PI;
    branches[id]=views.map(([a,h,b,c,...rest])=>[ox+sign*a,height+h,oz+sign*b,c-(sign>0?0:180),...rest]);
    return {id,draw,ox,height,oz,angle,sign,levels:walkLevels(id),
      place:{id,body,labels,outer:doorFor(id),doors:[],exit}};
  }
  const yard=room('atrium',makeAtrium,atriumViews,305.2,base,-83.4,{x:2.45,z:-12.86});
  yard.place.body.guide=(x,y,z)=>{
    const f=yard.model?.floors[Math.round(y/3.6)];
    if(f)return gallery(f,x,z);
  };
  const gym=room('gym',makeGym,gymViews,307.2,base,-56.4,{x:0,z:11.89},-1);
  const garden=room('garden',makeSchoolGarden,gardenViews,326.5,y,-82.8,{x:0,z:-12.42});
  const link=(draw,name,ox,height,oz)=>({draw,name,ox,height,oz,angle:0,levels:[]});
  const sport=link(gymLink,'Gym approach · 体育馆入口',307.2,base,-74.25);
  const east=link(gardenLink,'Courtyard walk · 花园廊',310.306,y,-97.3);
  const rooms=[yard,gym,garden],all=[...rooms,sport,east];
  const stairs=(x,z)=>x>293.2&&x<296.56&&z> -102.38&&z< -95.4;
  const inYard=(x,z)=>z>=-95.4&&z< -71.4&&x>294.8&&x<315.6||stairs(x,z);
  const inGym=(x,z)=>z>=-67.8&&z< -45&&Math.abs(x-307.2)<16.55;
  const inSport=(x,z)=>z>=-74.25&&z< -67.8&&Math.abs(x-307.2)<1.02;
  const inGarden=(x,z)=>x>317.5&&x<335.5&&z>=-94.8&&z< -70.8;
  const inEast=(x,z)=>x>=309.99&&x<327.52&&Math.abs(z+97.3)<1.08||
    z>=-96.29&&z< -94.8&&Math.abs(x-326.5)<.94;
  const at=(x,z)=>inGym(x,z)?gym:inGarden(x,z)?garden:inEast(x,z)?east:inSport(x,z)?sport:inYard(x,z)?yard:null;
  function location(p){
    const r=at(p.x,p.z);
    if(!r?.place)return;
    const b=r.place.body;
    b.x=(p.x-r.ox)*r.sign;b.z=(p.z-r.oz)*r.sign;
    b.h=p.h+r.angle;b.dx=p.dx*r.sign;b.dz=p.dz*r.sign;
    b.y=r===yard&&(p.y>base+1||stairs(p.x,p.z))?p.y-base:0;
    return r.place;
  }
  function arrival(id){
    const r=rooms.find(m=>m.id===id);
    if(!r)return;
    const [a,b,h]=landings[id],p=doorstep({x:a,z:b,h:h*Math.PI/180},-1.16);
    return {x:r.ox+r.sign*p.x,y:r.height,z:r.oz+r.sign*p.z,h:p.h-r.angle,dx:0,dz:0};
  }
  function update(x,z,eye){
    if(x<286||x>341||z< -128||z> -40||eye>base+24){
      for(const r of all)release(r);
      return;
    }
    const here=at(x,z);
    for(const r of all){
      const keep=r===yard?z> -103&&x<319:r===sport||r===gym?z> -82&&x<326:
        r===east?z< -86&&x>306:r===garden&&x>320&&z< -68;
      if(r===here||r.model&&keep||r===yard&&z> -99&&z< -74&&Math.abs(x-307)<4||
        r===east&&Math.abs(z+97.3)<2.5&&x>306&&x<329||
        r===sport&&Math.abs(z+74.25)<3.8&&Math.abs(x-307.2)<3)prepare(r);
      else if(r.model&&(z< -106&&r===garden||z< -126||z> -66&&(r===east||r===garden)||x>323&&r!==garden&&r!==east))release(r);
    }
  }
  function level(x,z,feet=base){
    const r=at(x,z);
    if(!r)return;
    if(r!==yard)return r.height;
    const y=feet-base;
    if(z< -94.68&&Math.abs(x-307.65)<.92&&y<1)return;
    const rise=stairHeight('atrium',x-305.2,z+83.4,y);
    return base+(rise??Math.max(0,Math.min(2,Math.round(y/3.6)))*3.6);
  }
  function pass(x,z,eye,feet=base){
    const cam=eye!=null,d=Math.abs(x-307.2),u=Math.abs(x-326.5),dz=Math.abs(z+97.3);
    const r=at(x,z);
    if(x>309.4&&x<310.84&&dz<1.02)return dz<(cam?.727:.56)&&(!cam||eye<y+2.36&&eye>y+.09);
    if(!r)return;
    const floor=level(x,z,feet)??base;
    if(cam&&(eye<floor+.06||eye>floor+(r===gym?10.8:r===garden?20:3.25)))return false;
    if(u<1.3&&z> -95.61&&z< -94.31)
      return u<(cam?.704:.561)&&(!cam||eye<y+2.36);
    if(r===east)return (dz<(cam?.849:.685)&&x<(cam?327.16:327.01))||
      x>325.9&&x<327.1&&z> -97.3;
    if(r===sport||d<1.33&&(r===gym&&z< -67.28||r===yard&&z> -74.93&&feet<base+1.4&&d<(cam?.77:.606))){
      return d<(cam?.77:.606)&&(!cam||eye<base+(z< -73.31||z> -68.46?2.34:2.837));
    }
    if(r===yard&&z< -95.1&&Math.abs(x-307.65)<1.03&&feet<base+1.6)
      return Math.abs(x-307.65)<(cam?.55:.395)&&(!cam||eye<base+2.56);
    if(!r.model)prepare(r);
    const a=(x-r.ox)*r.sign,b=(z-r.oz)*r.sign;
    if(r===yard&&(behindBow(a,b)||feet>base+1.4&&b>10.32))return false;
    if(r===yard&&stairHeight('atrium',a,b,feet-base)!=null)return true;
    const i=r===yard?Math.round((floor-base)/3.6):0;
    return r.model.floors[i].safe(a,b,cam);
  }

  const box=(x,z,w,t,h=base)=>new Box3(new Vector3(x-w,h,z-t),new Vector3(x+w,h+2.52,z+t));
  const throat=box(307.2,-74.25,1,.42),basket=box(307.2,-67.8,.96,.16);
  const turn=box(326.5,-94.8,.91,.18,y),mouth=box(310.14,-97.3,.16,.91,y);
  const north=box(307.65,-95.4,.8,.16,y);
  function visible(view,x,z,h,here,corridor,back){
    const sight=b=>view.intersectsBox(b);
    const fromCourt=here===yard,fromGym=here===gym,onPath=here===sport;
    const atTurn=here===east,planted=here===garden;
    const near=onPath||fromCourt&&sight(throat)||fromGym&&sight(basket);
    const line=Math.abs(x-307.2)*6.45<6.45+1.98*Math.max(0,-74.25-z,z+67.8)&&h<base+3.2;
    const showYard=fromCourt||back||near&&sight(throat)&&(onPath||line);
    const showGym=fromGym||(near||back&&sight(throat))&&sight(basket)&&(onPath||line);
    const showLink=atTurn||corridor&&sight(mouth)||planted&&sight(turn);
    const showGarden=planted||atTurn&&x>324.23&&sight(turn);
    for(const [r,on] of [[yard,showYard],[gym,showGym],[sport,near||back&&sight(throat)],
      [garden,showGarden],[east,showLink]]){
      if(on)prepare(r);
      if(r.group)r.group.visible=!!on;
    }
  }
  function hallView(view,x,z,h,here){
    if(here===east)return view.intersectsBox(mouth)&&x<326.96;
    if(here===garden)return false;
    if(here===gym&&(!view.intersectsBox(basket)||Math.abs(x-307.2)>1+.06*(z+67.8)))return false;
    return view.intersectsBox(north)&&h<base+3.3;
  }
  return {update,level,pass,inYard,at,location,arrival,visible,hallView};
}
