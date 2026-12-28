// The six-storey wing east of the star in 山泉居. Its recessed side
// faces west and the paired living room windows face north.
// Only the front of a thin crosspiece is visible against the glazing.
function stripe(quad,u,y,z,w,h,tint){
  const a=u+w/2,b=u-w/2;
  quad('metal',[[a,y,z],[b,y,z],[b,y+h,z],[a,y+h,z]],tint);
}

const plaster='#f0efea',frame='#d4d6d2',steel='#a5a6a4',pitch=2.96;
export const starWing=s=>s.source===5445&&s.row==='w4'&&s.type==='L'&&s.levels===6;

function service({block,quad,windowBay},s,compact){
  const end=-s.width/2,back=end+s.cut,b=s.depth/2,h=s.well;
  const u=end+.826;
  // Unbroken tile above the plinth and a sand-coloured fin projecting
  // through the coping. The deep throat keeps its small bathroom sash.
  if(compact){
    for(const sign of [-1,1]){
      const d=sign*(h+b)/2;
      block(end-.034,0,d,.067,18.07,b-h,plaster);
      block(end-.077,0,sign*(h+.36*(b-h)),.133,18.56,.201,'#e4d5c5');
    }
    block(back-.034,0,0,.068,17.78,h*2,plaster);
    for(let i=0;i<6;i++)windowBay(back-.077,i*pitch+.88,0,1.83,1.56,2,frame,-2);
  }
  // Two white drain pipes run up the outer corner. The pipe collars
  // line up with the shelves on the sunny side of the service court.
  for(const v of [h-.137,h+.116]){
    block(end-.087,-.62,v,.093,18.81,.093,'#d7d9d6','metal');
    for(let i=0;i<6;i++)block(end-.092,i*pitch+1.94,v,.129,.068,.122,steel,'metal');
  }
  block(end+s.cut/2,0,h-.033,s.cut,17.81,.066,plaster);
  for(let i=0;i<6;i++){
    const y=i*pitch,base=y+1.76;
    windowBay(u,y+.312,h-.073,.623,1.306,1,frame,-1);
    windowBay(end+2.943,y+.844,h-.073,1.267,1.357,2,frame,-1);
    for(let j=1;j<=3;j++)stripe(quad,u,y+.313+j*.313,h-.165,.618,.036,frame);
    const at=h-.414;
    block(u,base-.113,at,1.142,.104,.665,'#b8b6ad');
    block(u,base,at,.913,.647,.479,i===2?'#b9b6a5':'#dad9ce','metal');
    stripe(quad,u+.081,base+.057,at-.252,.639,.526,'#535856');
    for(let j=0;j<9;j++){
      const z=at-.26,Y=base+.083+j*.056;
      quad('metal',[[u+.405,Y,z],[u-.243,Y,z],[u-.243,Y+.02,z],[u+.405,Y+.02,z]],steel);
    }
    block(u-.517,base+.263,h-.257,.186,.069,.342,frame,'metal');
    stripe(quad,u-.69,base+.25,h-.182,.495,.064,frame);
  }
}

export function starWindows(local,s,compact){
  const {block,windowBay}=local;
  service(local,s,compact);
  const near=s.bow+.19,far=s.width/2-3.372,x=-(near+far)/2,w=far-near,b=-s.depth/2;
  // Two stacked rows stand proud of the flat wall. Their lower and upper
  // edges return to the pier beside the rounded corner bedroom.
  if(compact)block(x,0,b-.045,w,17.81,.09,plaster);
  for(let i=0;i<6;i++){
    const y=i*pitch,proud=i===2||i===3;
    const d=b-(proud?.393:compact?.09:.012);
    if(proud)block(x,y,b-.224,w,pitch,.339,plaster);
    for(const hand of [-1,1]){
      const u=x+hand*w/4;
      windowBay(u,y+.467,d,w/2-.137,2.086,3,frame,-1);
      stripe(local.quad,u,y+.93,d-.084,w/2-.186,.04,frame);
    }
    if(proud||i===4)block(x,y-.078,b-.23,w+.145,.136,.51,'#c9c9c2');
  }
  // Curved guards stand in front of the glass. Fit each rail to the
  // actual chords of the compact shell or the detailed corner.
  const corner=[];
  if(compact)corner.push(...s.outline.slice(38,42));
  else for(let i=0;i<6;i++){
    const a=(i/5-.5)*2.33;
    corner.push([-s.width/2+1.799-1.38*Math.sin(a)/Math.sin(1.165),
      b-1.062*(Math.cos(a)-Math.cos(1.165))/(1-Math.cos(1.165))]);
  }
  for(let j=1;j<corner.length;j++){
    const [u,v]=corner[j-1],[U,V]=corner[j],w=Math.hypot(U-u,V-v);
    const dx=(v-V)/w,dz=(U-u)/w;
    const p=(t,y,r)=>[u+t*(U-u)+r*dx,y,v+t*(V-v)+r*dz];
    for(let i=1;i<6;i++){
      const y=i*pitch+.51;
      for(const a of [y,y+.49])local.quad('metal',[p(0,a,.13),p(1,a,.13),
        p(1,a+.043,.13),p(0,a+.043,.13)],'#858988');
      for(let k=0;k<4;k++){
        const t=k/4;
        local.quad('metal',[p(t,y,.137),p(t+.016,y,.137),p(t+.016,y+.53,.137),p(t,y+.53,.137)],steel);
      }
    }
  }
}

// The trunk lines up with the rounded corner when viewed from the five
// posts. Short overlapping sprays curl up from each tier of branches.
export function starConifer({buf,cyl,ground,compact,walls,rng}){
  const x=-1297.44,z=122.29,y=ground(x,z),h=13.39;
  const b=buf('hedge',x,z),random=rng(5445),n=compact?11:15;
  cyl('plain',x,y-.17,z,.161,h,'#66574a',10,.046);
  walls.push([x-.151,z,x+.151,z]);
  const uv=[[0,.13],[.15,0],[.41,.27],[.3,.45]];
  for(let i=0;i<23;i++){
    const f=i/22,H=1.84+f*(h-2.35),r=1.42-1.265*f**2;
    for(let j=0;j<n;j++){
      const a=i*2.398+(j+.48*random())*2*Math.PI/n;
      const dx=Math.cos(a),dz=Math.sin(a),radius=r*(.89+.21*random());
      const level=y+H+.27*random(),rise=.24+.27*random();
      const point=(u,t,v)=>[x+radius*(u*dx-v*dz),level+t,z+radius*(u*dz+v*dx)];
      const tint=.87+.25*random()+.16*f;
      const colour=[.47*tint,.74*tint,.91*tint];
      const norm=[.6*dx,.8,.6*dz];
      const half=2.99/n;
      b.quad(point(.03,0,0),point(.72,.02,-half),point(1,rise,0),point(.68,.07,half),
        norm,uv,colour,undefined,[.34,.72,1,.82]);
      b.quad(point(.13,-.13,0),point(.86,rise*.24,half*.39),point(1,rise,0),
        point(.78,rise*.21,-half*.49),[.8*dx,-.6,.8*dz],uv,colour,undefined,[.39,.56,.86,.58]);
      for(const side of [-1,1]){
        const q=.69+.18*random(),v=half*side;
        b.quad(point(.19,.12,0),point(q-.08,.05,v*.65),point(q,rise+.22,v*1.12),
          point(q-.22,rise+.32,v*.6),[.8*dx,.6,.8*dz],uv,colour,undefined,[.52,.77,.93,.83]);
      }
    }
  }
}
