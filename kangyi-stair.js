// The stair finishes below the two balcony wings. The depth of its roof
// cutout is an estimate shared with the main roof mesh and parapet.
export const stairSetback=1.6;

export function kangyiStair(plan,{a,b,top,hi,par,tint,trim,Q,buf,cx,cz,bi}){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
  const half=L/(2*plan.cells.length),s=half*(2*plan.sideDoor+1);
  const x=a[0]+s*dx,z=a[1]+s*dz;
  const pt=(u,y,d)=>[x+dx*u-dz*d,y,z+dz*u+dx*d];
  const front=[-dz,0,dx],up=[0,1,0],down=[0,-1,0];
  const uv=(w,h)=>[[0,0],[w,0],[w,h],[0,h]];
  const panel=(m,l,r,y,h,d,c,shade,st=uv((r-l)/3,(h-y)/3))=>
    m.quad(pt(l,y,d),pt(r,y,d),pt(r,h,d),pt(l,h,d),front,st,c,undefined,shade);
  const shelf=(w,y,out,back,c,shade,n=up)=>{
    const l=n===up?-w:w,r=-l;
    Q.quad(pt(l,y,out),pt(r,y,out),pt(r,y,back),pt(l,y,back),n,
      uv(w*2/3,(out-back)/3),c,undefined,shade);
  };
  const returns=(w,y,h,d,c)=>{
    // Outer faces on both sides of the recess, darkening into the corners.
    for(const sign of [-1,1]){
      const u=sign*w,l=sign<0?0:d,r=d-l;
      Q.quad(pt(u,y,l),pt(u,y,r),pt(u,h,r),pt(u,h,l),[-sign*dx,0,-sign*dz],
        uv(-d/3,(h-y)/3),c,undefined,sign<0?[.74,.42,.54,.94]:[.42,.74,.94,.54]);
    }
  };

  // The tiled porch meets this wall at d=0. Leave a narrow plaster
  // surround on both sides of the recessed glazing.
  const fh=(top-hi)/6,head=top+par-fh,sill=hi+3.32;
  const w=half*.47,recess=-.21,lintel=head-.59;
  const stone=[.58,.56,.52],shadow=[.24,.22,.2];
  panel(Q,-half,half,hi,sill,0,tint,[.74,.74,.94,.94]);
  for(const sign of [-1,1]){
    const l=sign<0?-half:w,r=sign<0?-w:half;
    panel(Q,l,r,sill,lintel,0,tint,sign<0?[.81,.64,.71,.86]:[.64,.81,.86,.71]);
  }
  returns(w,sill,lintel,recess,trim);
  shelf(w,sill,0,recess,stone);
  shelf(w,lintel,0,recess,shadow,undefined,down);

  // Four landing intervals and a narrow clerestory form a continuous
  // two-light screen. Twin repeats put the dark glazing gaskets on both
  // sides of the central mullion. Keep the frame proud of the glass.
  const glass=buf('foyer',cx,cz),metal=buf('metal',cx,cz);
  const frame=[.25,.24,.22],gasket=[.07,.073,.07],bronze=[.42,.39,.32];
  const cool=bi%2?[.91,1,1.11]:[.92,1.02,1.053];
  // Crop out the painted top and bottom rails. The actual transoms
  // span both leaves, with a single dark line at each landing.
  const panes=[[0,.045],[2,.045],[2,.935],[0,.935]];
  const pane=(y,h,level)=>panel(glass,-w,w,y,h,recess,cool,
    [level*.8,level,level*.88,level*.72],panes);
  for(let i=0;i<4;i++){
    const y=sill+fh*i;
    pane(y,y+fh,[.57,1.41,1.63,1.48][i]);
    // The daylight bands at the half-landings and the dark edges of
    // the floor slabs remain distinct in the view from the street.
    panel(metal,-w,w,y,y+.225,-.196,gasket);
    panel(metal,-w,w,y+.225,y+.258,-.188,bronze);
    panel(metal,-w,w,y+1.4,y+1.81,-.193,[.382,.625,.59],[.61,.79,1,.83]);
    for(const h of [.79,1.4,1.81,2.86])panel(metal,-w,w,y+h-.024,y+h+.024,-.178,frame);
  }
  pane(sill+4*fh,lintel,.56);
  // Return the three box sections to the glass. Side faces become
  // visible as the rider passes, especially along the central mullion.
  const jamb=(l,r,d)=>{
    panel(metal,l,r,sill,lintel,d,bronze,[.96,.53,.63,1]);
    for(const side of [-1,1]){
      const u=side<0?l:r;
      if(Math.abs(u)>=w)continue;
      const back=side<0?recess:d,fore=side<0?d:recess;
      metal.quad(pt(u,sill,back),pt(u,sill,fore),pt(u,lintel,fore),pt(u,lintel,back),
        [side*dx,0,side*dz],uv(1,1),frame);
    }
  };
  jamb(-w,-w+.058,-.165);
  jamb(-.03,.03,-.153);
  jamb(w-.058,w,-.165);

  // A stepped cornice and drip over the stair light. Keep the bottom
  // of the notch closed for the aerial view. Its inner parapet and the
  // coping above both wings are continuous with the main roof.
  panel(Q,-half,half,lintel,head-.38,0,tint,[.64,.64,.88,.88]);
  panel(Q,-half,half,head-.38,head-.32,0,stone);
  panel(Q,-half,half,head-.32,head-.181,0,tint,[.87,.87,.74,.74]);
  shelf(half,head-.181,.23,0,shadow,undefined,down);
  panel(Q,-half,half,head-.181,head-.112,.23,stone);
  shelf(half,head-.112,.31,.23,shadow,undefined,down);
  panel(Q,-half,half,head-.112,head,.31,trim);
  for(const side of [-1,1]){
    const u=side*half,n=[dx*side,0,dz*side];
    for(const [y,h,d] of [[head-.181,head-.112,.23],[head-.112,head,.31]]){
      const l=side<0?0:d,r=d-l;
      Q.quad(pt(u,y,l),pt(u,y,r),pt(u,h,r),pt(u,h,l),n,uv(d/3,(h-y)/3),stone);
    }
  }
  shelf(half,head,.31,-stairSetback,[.39,.36,.32],[.92,.92,.54,.54]);
  returns(half,head,top+par,-stairSetback,tint);
  panel(Q,-half,half,head,top+par,-stairSetback,tint,[.39,.39,.76,.76]);
}
