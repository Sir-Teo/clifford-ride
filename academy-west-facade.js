// Upper Elementary, the west face of survey building 5776.
// Positions follow the surveyed steps. See docs/academy-west-facade.md.
const white='#f4f3ef',grey='#d7d9d9',metal='#a9b5b9',rim='#596974';
const uv=[[0,0],[1,0],[1,1],[0,1]],normal=[-1,0,0];

// Front faces against glazing, solid boxes on projecting profiles.
// A single reflection extends across the lights in each window.
function wall(W,t,x){
  const box=(z,y,d,w,h,r,c=white,m='plain')=>W.box(m,x-d,t.lo+y,z,r,h,w,c);
  function face(z,y,d,w,h,c,m='metal',crop=uv){
    const p=(a,b)=>[x-d,t.lo+y+b,z+a],r=w/2;
    W.buf(m,x,z).quad(p(-r,0),p(r,0),p(r,h),p(-r,h),normal,crop,Array.isArray(c)?c:W.lin(c));
  }
  function sash(z,y,w,h,n,k,d,mat='foyer'){
    face(z,y-.042,d-.017,w+.092,h+.084,rim);
    const a=.173+.138*Math.sin(2.21*k),b=.11+.065*Math.cos(.73*k),L=.39+.09*Math.sin(k);
    const glass=mat==='foyer';
    face(z,y,d,w,h,glass?[L,L*1.19,L*1.38]:[.43,.55,.64],mat,
      glass?[[a,b],[a+.66,b],[a+.66,b+.78],[a,b+.78]]:uv);
    for(let i=1;i<n;i++)face(z+w*(i/n-.5),y,d+.018,.052,h,metal);
    // The existing curtain print already carries its own two transoms.
    for(const v of !glass?[.279,.584]:n===2?[.5]:[.324,.691])face(z,y+h*v-.026,d+.024,w,.052,metal);
  }
  return {box,face,sash};
}

// The May 2017 street view shows three rows of panes above blue-green
// panels. A few upper lights are dark against the reflected sky.
export function westClassrooms(W,t){
  const H=t.top-t.lo,step=(H-1)/t.floors;
  const {box,face,sash}=wall(W,t,277.2);
  for(let i=0;i<8;i++){
    const z=-269+10*i;
    for(let j=0;j<t.floors;j++){
      const y=j*step+.86,k=i*7+j;
      if(j){
        face(z,y-step+1.97,.142,5.32,step-1.97,'#397f90','plain');
        face(z,y-step+1.97,.153,5.32,.057,'#366574');
      }
      sash(z,y,5.28,1.97,7,k,.162);
      if(k%4===1)face(z+(k%7-3)*5.28/7,y+1.401,.17,.693,.556,'#344c55');
    }
    box(z,.762,.086,5.34,.076,.235,grey);
    box(z,H-step+1.85,.094,5.34,.092,.244,grey);
    for(const s of [-1,1])box(z+s*2.83,-.38,.172,.34,H+.17,.446);
    box(z,H-.27,.29,6.1,.37,.94);
  }
}

export function westReturns(W,t){
  const H=t.top-t.lo,step=(H-1)/t.floors;
  const {box,face,sash}=wall(W,t,279);
  for(let i=0;i<8;i++){
    const z=-264+10*i;
    face(z,-.43,.019,4,H+.37,'#d5dadc','plain');
    for(let j=0;j<t.floors;j++){
      const y=j*step+.91;
      sash(z,y,2.09,1.85,3,i+j,.083,(i+j)%4?'academyQuiet':'academyPane');
      box(z,y-.124,.132,2.27,.083,.31,grey);
    }
    box(z-1.59,-.29,.109,.105,H-.12,.11,'#8b999c','metal');
    for(let j=0;j<t.floors;j++)face(z-1.59,j*step+.68,.174,.196,.097,metal);
    box(z,H-.29,.1,4,.235,.326);
  }
  // Northern return at the end of the bus line. Pairs of small crossed
  // lights flank a white rib with a wider collar above the fourth floor.
  const end=wall(W,t,280);
  for(let j=0;j<t.floors;j++){
    const y=j*step;
    end.sash(-286.97,y+.86,2.82,1.97,4,j,.068);
    for(const z of [-283.37,-280.76,-277.11,-274.5])
      end.sash(z,y+1.32,1.18,1.21,2,j-z,.049);
  }
  for(const z of [-284.97,-278.94,-272.81]){
    end.box(z,-.51,.079,.8,H+.29,.222,grey);
    end.box(z,H-6.96,.271,1.07,1.14,.58);
    end.box(z,H-5.82,.321,.289,5.61,.866);
  }
  end.box(-280.5,H-.29,.567,17.014,.234,1.38);
  end.box(-280.5,H-.414,.342,16.99,.124,.908,grey);
}
