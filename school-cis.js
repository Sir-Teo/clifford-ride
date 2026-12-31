// Real entrance axis in the graduation film at 03:34–36. World +X is
// east along the long side of the planted court, not into the building.
import {Box3,Group,Vector3} from './lib/three.module.min.js';
import {makeSchoolRoom} from './school-room.js';
import {makeCisLobby,makeWell,wellViews,liftCars,liftPadWidth} from './school-well.js';
import {makeShelves,shelfViews} from './school-shelves.js';
import {makeArt,makeMaker,artViews,makerViews} from './school-studios.js';
import {makeDrama,dramaViews} from './school-drama.js';
import {landings} from './school-landings.js';
import {doorFor,names,roomDoors} from './school-entries.js';

// The upper passage connects the library to the two steel lift doors.
function passage(W){
  const b=(...args)=>W.box('plain',...args);
  b(0,-.116,0,2.54,.12,10.22,'#e1dacd');
  b(0,3.21,0,2.57,.144,10.2,'#f4f2ef');
  for(let i=-7;i<=7;i++)W.plane('plain',0,.006,.67*i,2.5,.008,'#b5ad9f');
  for(const x of [-.63,0,.63])W.plane('plain',x,.006,0,.008,10.2,'#b5ad9f');
  const wall=(s,a,c)=>{
    b(s*1.274,0,(a+c)/2,.143,3.23,c-a,'#edece7');
    b(s*1.194,.012,(a+c)/2,.037,.94,c-a,'#bea48c');
    b(s*1.168,.93,(a+c)/2,.025,.035,c-a,'#eedfcc');
  };
  wall(1,-5.1,5.1);wall(-1,-5.1,1.48);wall(-1,3.02,5.1);
  b(-1.29,2.36,2.25,.4,.88,1.54,'#edf0ec');
  b(-1.33,0,2.25,.55,.009,1.54,'#a39d91');
  for(const s of [-1,1])b(-1.31,0,2.25+s*.77,.47,2.36,.068,'#863837');
  for(const z of [-3,0,3]){
    b(0,3.131,z,.4,.08,1.24,'#a8aaab');
    for(const x of [-.113,0,.113])W.box('glow',x,3.122,z,.084,.024,1.2,'#fffdf2');
  }
  for(const s of [-1,1])b(1.04*s,.002,-4.95,.398,3.23,.29,'#ededec');
  b(0,2.36,-4.95,1.7,.87,.29,'#ededec');
  // At 03:32 the door beside the lifts is open. Its maroon frame
  // and teal leaf sit against the return wall on the passage side.
  for(const s of [-1,1])b(s*.838,.004,-4.94,.069,2.36,.34,'#823234');
  b(0,2.338,-4.94,1.74,.071,.34,'#823234');
  b(.852,.017,-4.372,.075,2.265,.805,'#007874');
  b(.808,.952,-4.277,.023,1.05,.286,'#294b56');
  b(.793,.978,-4.277,.014,.998,.234,'#9ac3ca');
  b(.793,.89,-4.109,.051,.064,.15,'#8c8c84');
  b(.784,.022,-4.372,.016,.116,.79,'#a6aaa6');
  roomDoors(W,[{id:'shelves',x:-1.13,z:2.25,h:-Math.PI/2},
    {id:'well',x:0,z:-4.734,h:0,label:['Lifts  ·  Atrium','电梯  ·  中庭'],y:2.464}],0,0);
}

function lobby(W){
  makeCisLobby(W);
  const b=(...args)=>W.box('plain',...args);
  b(0,-.126,8.41,8.61,.13,11.66,'#e4ded1');
  b(0,3.279,7.591,8.66,.137,10.12,'#edece8');
  // Only the top of each two-millimetre grout strip is visible.
  for(let i=0;i<19;i++)W.plane('plain',0,.006,2.77+i*.625,8.6,.009,'#b9ae9e');
  for(let i=-6;i<=6;i++)W.plane('plain',i*.626,.006,8.41,.009,11.65,'#b9ae9e');
  for(const s of [-1,1]){
    b(4.362*s,0,7.651,.129,3.32,10.1,'#ecece6');
    b(4.282*s,0,7.614,.044,1.046,10.04,'#bca189');
    b(4.252*s,1.034,7.614,.037,.033,10.04,'#ecdecd');
  }
  // Glazing and clipped planting return behind both shoulders of the
  // display. Keep the two through paths clear beside the planters.
  for(const s of [-1,1]){
    const x=s*4.028;
    b(x,0,7.53,.43,.311,5.78,'#e3e1d7');
    b(x,.31,7.53,.411,.776,5.73,'#507d30');
    for(let j=0;j<3;j++){
      const z=5.62+j*1.91;
      W.panel('boards',s*3.817,.312,z,1.91,.779,-s*half,'#deecbe',
        [[.888,.012],[.993,.012],[.993,.975],[.888,.975]]);
      b(s*4.21,1.13,z,.076,1.62,1.71,'#a4c4d1');
      for(const level of [1.21,2.32,2.668])b(s*4.147,level,z,.069,.051,1.64,'#e0e2de');
      b(s*4.147,1.21,z,.072,1.5,.053,'#eaece9');
    }
    W.panel('boards',x,.312,10.402,.41,.78,0,'#deecbe',
      [[.888,.025],[.992,.025],[.992,.49],[.888,.49]]);
  }
  for(const z of [4.12,7.38,10.66])for(const x of [-2.76,0,2.76]){
    b(x,3.218,z,.392,.062,1.24,'#939798');
    for(const a of [-.116,0,.116])W.box('glow',x+a,3.204,z,.075,.022,1.152,'#fffff3');
  }
}

const X=304.5,Z=-347.21,scale=.732,join=-341.5,half=Math.PI/2;
const label=id=>names(id).slice(0,2).join(' · ');
export function cisRooms(S,compact,height,layer){
  const branches={},studios=[],plates=[];
  const court={id:'well',name:label('well'),x:X,z:Z,i:0,draw:W=>makeWell(W,true),turn:half,sx:scale};
  const front={name:'International lobby · 国际楼大堂',x:X,z:-344.15,i:0,draw:lobby};
  const link={name:'Library passage · 图书馆走廊',x:291.28,z:-336.5,i:4,draw:passage};
  const place=(id,x,z)=>({id,labels:names(id),outer:doorFor(id),body:{},doors:[],exit:{x,z}});
  court.place=place('well',X,-329.31);
  branches.well=wellViews.map(([x,y,z,h,...rest],j)=>j===4?[X+x,height(0)+y,front.z+z,h,...rest]:
    [X+z,height(0)+y,Z-scale*x,h-90,...rest]);
  for(const [id,draw,views,w,d,sy] of [
    ['maker',makeMaker,makerViews,5.1,11.8,.957],
    ['art',makeArt,artViews,5.1,11.8,.957],
    ['drama',makeDrama,dramaViews,4.8,9.6,.918],
    ['shelves',makeShelves,shelfViews,7.2,8,1]
  ]){
    const {storey:i,z}=doorFor(id),sill=id==='shelves'?289.69:289.7;
    const x=sill-w,entry=landings[id][1],oz=z+entry;
    const r={id,draw,w,d,x,z:oz,i,sy,sill,entry,turn:Math.PI,name:label(id),place:place(id,-w-.42,entry)};
    studios[i]=r;plates.push(r);
    branches[id]=views.map(([u,h,v,b,...rest])=>[x-u,height(i)+sy*h,oz-v,b-180,...rest]);
  }
  const pieces=[front,court,link,...plates];
  let time=0,rain=0;
  function prepare(r){
    if(!r.model){
      r.model=makeSchoolRoom(r.draw,compact,r===court?[0,14.4]:[0]);
      const g=r.group=new Group();
      g.name=r.name;g.position.set(r.x,height(r.i),r.z);g.rotation.y=r.turn||0;
      g.scale.set(r.sx||1,r.sy||1,1);
      g.add(...r.model.scene.children.filter(o=>o.isMesh));
      g.traverse(m=>r===front||r===court?m.layers.enable(layer):m.layers.set(layer));
      S.add(g);
    }
    r.model.setSky(time,rain,r===court);
    return r.model;
  }
  function release(r){
    if(!r.model)return;
    S.remove(r.group);r.group.clear();r.model.dispose();r.model=r.group=null;
  }
  const inCourt=(x,z)=>x>287.45&&x<321.82&&z<=join&&z> -350.24;
  const inLink=(x,z)=>x>289.95&&x<292.58&&z<=-331.49&&z>join;
  const inFront=(x,z)=>Math.abs(x-X)<4.3&&z<=-331.49&&z>join;
  function at(x,z,i){
    if((!i||i===4)&&inCourt(x,z))return court;
    if(!i&&inFront(x,z))return front;
    if(i===4&&inLink(x,z))return link;
    const r=studios[i];
    if(r&&x<=289.95&&x>r.x-r.w&&z<r.z&&z>r.z-r.d)return r;
  }
  function inside(x,z){
    return inCourt(x,z)||inFront(x,z)||z>join&&z< -327&&x>275.27&&x<292.58;
  }
  function update(x,z,i,t,rainfall){
    time=t;rain=rainfall;
    const here=at(x,z,i);
    // Only warm the last metre before a studio or the fifth-floor lift
    // threshold. Longer views load through visible() on the same frame,
    // and pass() can still acquire a floor before the camera turns.
    for(const r of pieces){
      if(r===here||r===front&&!i&&Math.abs(x-X)<6.8&&z< -317&&z> -342||
         r===court&&(here===front||here===link&&z<join+1.1||!i&&Math.abs(x-X)<3.5&&z< -320&&z> -331.55)||r===link&&i===4&&x<295&&z< -327||
         r===studios[i]&&Math.abs(x-r.sill)<1.1&&Math.abs(z-(r.z-r.entry))<1.2)prepare(r);
      else if(r.model&&(z> -316||z< -352||x<266||x>340||
        (r===court?i!==0&&i!==4:i!==r.i)))release(r);
    }
  }
  function pass(x,z,i,eye){
    const cam=eye!=null,h=cam?eye-height(i):0;
    const r=studios[i],u=Math.abs(x-X);
    if(r&&x>r.sill-.52&&x<290.52&&Math.abs(z-(r.z-r.entry))<1.01)
      return Math.abs(z-(r.z-r.entry))<(cam?.554:.405)&&(!cam||h>.08&&h<2.19);
    if(!i&&u<4.3&&z> -332&&z< -330.1)
      return u<(cam?4.14:3.97)&&(!cam||h>.06&&h<3.04)&&
        prepare(front).floors[0].safe(x-X,z-front.z,cam);
    if(i===4&&Math.abs(x-291.28)<1.32&&z> -332.21&&z< -330.83)
      return Math.abs(x-291.28)<(cam?.98:.79)&&(!cam||h>.06&&h<2.54);
    if(z>join-.47&&z<join+.62&&x>287.42&&x<321.81&&(!i||i===4)){
      if(i)return Math.abs(x-291.28)<(cam?.645:.463)&&(!cam||h>.06&&h<2.3);
      return u<(cam?4.09:3.93)&&(!cam||h>.06&&h<3.05);
    }
    const p=at(x,z,i);
    if(!p)return;
    if(cam&&(h<.06||h>(p===court?3.23:3.01)))return false;
    const f=prepare(p).floors[p===court&&i?1:0];
    if(p===court)return f.safe((Z-z)/scale,x-X,cam);
    return p===r?f.safe(p.x-x,p.z-z,cam):f.safe(x-p.x,z-p.z,cam);
  }
  function arrival(_,turn,id){
    if(id==='well')return {x:X,y:height(0),z:-331.68,h:0,dx:0,dz:0};
    const r=plates.find(p=>p.id===id),[x,z]=landings[id];
    return {x:r.x-x-1.16,y:height(r.i),z:r.z-z,h:-half,dx:0,dz:0};
  }
  function location(p,i){
    const r=at(p.x,p.z,i);
    if(!r||r===link)return;
    const well=r===front||r===court,place=well?court.place:r.place;
    const b=place.body;
    b.x=well?p.x:r.x-p.x;b.z=well?p.z:r.z-p.z;
    b.h=well?p.h:p.h+Math.PI;b.y=well&&i?14.4:0;
    if(well)b.guide=returnWay;
    return place;
  }
  // Keep the wall between the cars inert and exit in front of the
  // same door, facing back along the gallery.
  function lift(p){
    if(p.x>=X-15.13||p.x<X-16.04||p.dx>=0)return;
    const u=(Z-p.z)/scale;
    const car=liftCars.find(x=>Math.abs(x-u)<liftPadWidth/2);
    if(car===undefined)return;
    Object.assign(p,{x:X-14.2,z:Z-car*scale,y:height(p.y>height(2)?0:4),h:half,dx:0,dz:0});
    return p;
  }
  function aperture(x,z,w,d,i){
    return new Box3(new Vector3(x-w,height(i),z-d),new Vector3(x+w,height(i)+3.2,z+d));
  }
  const arch=aperture(X,-331.49,4.31,.15,0),hedge=aperture(X,join,4.31,.14,0);
  const aisle=aperture(291.28,-331.49,1.2,.15,4),upper=aperture(291.28,join,.91,.15,4);
  for(const p of plates)p.opening=aperture(p.sill,p.z-p.entry,.32,.8,p.i);
  // Across the library sill the normal runs east–west.
  const swap=({min,max})=>({min:{x:min.z,z:min.x},max:{x:max.z,z:max.x}});
  const bookTurn=swap(studios[4].opening),liftEnd=swap(upper);
  // Project a far doorway onto the near end of the passage. Both
  // can be in the camera frustum even when the return wall hides one.
  function through(x,z,near,far){
    const {min,max}=far,low=near.min.x,high=near.max.x;
    const cut=(near.min.z+near.max.z)*.5;
    if((z-cut)*(min.z-cut)>=0||(z-cut)*(max.z-cut)>=0)return true;
    const t=(cut-z)/(min.z-z),u=(cut-z)/(max.z-z);
    return Math.max(x+t*(max.x-x),x+u*(max.x-x))>=low&&
      Math.min(x+t*(min.x-x),x+u*(min.x-x))<=high;
  }
  function visible(x,z,i,view,inClass){
    const here=at(x,z,i),sight=a=>view.intersectsBox(a);
    const hall=!here&&!inClass;
    const lobbyView=here===front||!i&&sight(arch)&&(hall||here===court&&sight(hedge));
    const sideView=i===4&&(here===link||hall&&sight(aisle)||here===court&&sight(upper)||here===studios[4]&&sight(here.opening));
    const books=studios[4].opening;
    const wellView=here===court||lobbyView&&sight(hedge)&&(!hall||through(x,z,arch,hedge))||
      sideView&&sight(upper)&&(hall?through(x,z,aisle,upper):here===link||through(z,x,bookTurn,liftEnd));
    const libraryView=sideView&&(here===link||through(x,z,hall?aisle:upper,books));
    for(const r of pieces){
      const show=r===front?lobbyView:r===court?wellView:r===link?sideView:r===here||
        i===r.i&&sight(r.opening)&&(i===4?libraryView:hall);
      if(show)prepare(r);
      if(r.group)r.group.visible=!!show;
    }
    const interior=here===court?!(i?sideView&&sight(aisle)&&through(x,z,upper,aisle):
      lobbyView&&through(x,z,hedge,arch)):here===front?!sight(arch):
      here===link?!sight(aisle):here?i===4||!sight(here.opening):false;
    return {interior,inside:!!here};
  }
  function exterior(){
    if(front.group)front.group.visible=true;
    if(court.group)court.group.visible=true;
  }
  return {inside,update,pass,at,arrival,location,lift,visible,exterior,branches};
}

// Never send a visitor through the clipped hedges or through the display.
function returnWay(x,y,z){
  const u=x-X,a=Math.abs(u),lane=X+(u<0?-3:3);
  // Clear the end cupboards and step around the nearest pot or bench
  // before joining the east-west aisle. Approach the lift facing west.
  if(z< -344.34&&(u< -12||u>16.3))return [X+(u<0?-11.3:15.5),z];
  if(u< -15.13)return [X-14.5,z];
  // After stepping out, either car is directly behind the walker.
  // Avoid pointing sideways to the aisle while already on its approach.
  if(y&&u< -13.2)for(const car of liftCars){
    if(Math.abs((Z-z)/scale-car)<liftPadWidth/2)return [X-15.34,z];
  }
  if(z< -343.48&&a<9){
    const obstacle=u<0?(a<5?-2.95:-7.39):(a<5?2.64:6.92);
    if(Math.abs(obstacle-u)<1.31)return [x+(u<obstacle?-1:1),z];
  }
  if(z< -343.04||z> -342.25&&z<=join&&(y||a>3.64))return [x,-342.67];
  if(y)return [X-15.34,-342.32];
  if(a>3.64&&z< -341.94)return [lane,-342.67];
  // Follow one side of the display all the way past the planters.
  // Turn inwards between the display and the two round columns.
  if(z< -334)return [lane,a>3.52||z> -334.67&&a<2.79?z:-333.91];
  if(z< -332.18&&a>1.8)return [lane,a>3.15||a<2.83&&z< -332.72?z:-332.04];
  if(a>1.8)return [X,-332.01];
}
