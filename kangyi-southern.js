// South elevations seen from the May panoramas. The two outer air
// conditioning returns and garden rails at both ends of the street
// are modelled independently of the stairs on the opposite side.
import {firstRowHome} from './kangyi-first-plan.js';

const iron=[.035,.042,.041],grey=[.323,.323,.294];
export function southernTrim(i,bi,L,hi,{band,face,trim}){
  if(i!==12){
    // White air boxes and a short dark tray on the narrow returns.
    const left=i===14,x=left?.489:L-.489;
    const l=left?.502:.058,r=left?L-.058:L-.502,mid=(l+r)*.5;
    for(let f=0;f<6;f++){
      const y=hi+f*3.1;
      face(l,r,y+.792,y+2.456,.064,iron);
      face(l+.055,r-.055,y+.845,y+2.411,.077,f%3?[.129,.214,.211]:[.061,.124,.098]);
      face(mid-.025,mid+.025,y+.831,y+2.411,.093,iron);
      face(l,r,y+2.047,y+2.094,.093,iron);
      face(l-.019,r+.019,y+.667,y+.774,.142,trim);
    }
    for(const f of (bi===951&&i===14?[1,2,3,4,5]:bi===952&&i===10?[1,2,4]:[2,3,4])){
      const y=hi+f*3.1+.088;
      band(x-.474,x+.474,y,y+.064,.518,grey);
      band(x-.397,x+.397,y+.064,y+.679,.422,trim);
      face(x-.328,x+.14,y+.129,y+.601,.433,grey);
      for(let j=0;j<8;j++)face(x-.319,x+.136,y+.146+j*.056,y+.168+j*.056,.443,trim);
    }
    return;
  }
  const w=L/4;
  // Recessed bars behind the garden wall. The upstairs corners have
  // faceted panes, with an extra bar across the low tier.
  for(const x of [w*1.5,w*2.5]){
    for(let j=-8;j<=8;j++){
      const a=x+j*.147;
      face(a-.012,a+.012,hi+.179,hi+2.63,.244,iron);
    }
    for(const h of [.39,1.11,2.38])face(x-1.249,x+1.249,hi+h,hi+h+.03,.251,iron);
  }
  // Temporary fabrics reconstructed from colour and placement only.
  // The western pair hang over a drying rail in the small garden.
  function cloth(x,h,w,d,c,hem){
    const l=x-w/2,r=x+w/2;
    face(l,r,h-.762,h,d,c);
    for(const off of [-.733,-.691,-.091])
      face(l,r,h+off,h+off+.018,d+.007,hem);
    for(let j=0;j<6;j++){
      const u=l+(j+.5)*w/6;
      face(u-.023,u+.023,h-.759,h-.005,d+.004,c.map(q=>q*.745));
    }
  }
  const pink=[.803,.364,.412],blue=[.291,.422,.569],pale=[.807,.759,.686];
  if(bi===950){
    const x=2.52*w,y=hi+4.272;
    cloth(x,y,1.57,1.273,[.672,.447,.503],pale);
    face(x-.82,x+.82,y-.072,y+.016,1.28,pink);
  }
  if(bi===951){
    const x=1.49*w,y=hi+2.029;
    for(const side of [-1,1])band(x+side*1.477-.023,x+side*1.477+.023,y-.071,y,.864,grey);
    face(x-1.522,x+1.522,y-.039,y+.01,.867,iron);
    cloth(x-.72,y,.968,.894,pale,blue);
    cloth(x+.608,y,1.213,.89,pink,pale);
  }
  // The three red pendants hang under the uppermost curved slab,
  // behind the railing on the right-hand balcony of the middle home.
  if(bi===952){
    const y=hi+13.952;
    for(const u of [-.468,0,.468]){
      const x=2.5*w+u;
      face(x-.014,x+.014,y,y+1.4,.843,grey);
      face(x-.091,x+.091,y-.074,y+.109,.849,[.47,.041,.03]);
      face(x-.07,x+.07,y+.111,y+.143,.849,[.718,.31,.053]);
      face(x-.058,x+.058,y-.296,y-.074,.852,[.678,.057,.062]);
    }
  }
}

export function southernRail(W){
  const {D,pts,box,ball,ground}=W;
  if(!D.kangyiFirst||![951,952,950].every(i=>D.buildings[i]&&firstRowHome(494,pts(D.buildings[i][4]))===i))return;
  // Meet the last gate pier. Sloping cap and lower plinth follow the
  // terrain while each post stays vertical. Stop at the break before
  // the paired infill block. No path crosses the iron in these views.
  // Low canopy over the eastern garden of the first block. Keep
  // the top beneath the first balcony and the stems behind the iron.
  for(const [x,z,h] of [[-420.61,834.08,2.535],[-419.21,833.96,2.319],[-417.87,834.05,2.588]]){
    const y=ground(x,z);
    box('plain',x,y-.094,z,.085,h,.096,'#756445');
    for(const q of [-1,1])ball('hedge',x+.378*q,y+h+.137*q,z+.069*q,.826,
      q<0?[.599,.85,.485]:[.717,.913,.545],.748);
  }
  const posts=[-433.39,-427.71,-422.64,-417.39,-412.35,-407.21,-401.73,
    -396.65,-391.31,-386.04,-380.28,-374.88,-369.68];
  const pier=x=>{
    const z=835.08-(x+433.39)*.011;
    return [x,ground(x,z)+.68,z];
  };
  southernPanels(W,posts.map(pier));
}

// Both court boundaries share the same post profile. In the western
// court the drive supplies the first pier. In the east the final post
// already belongs to the fence on the avenue.
export function southernPanels(W,posts,east=false){
  const {box,buf,ground,walls}=W;
  const cream='#e4e3d6',stone='#c8c3b4';
  function pier(x,y,z){
    // Retain the shoulder of the wider foot. Both ends of the shaft
    // are enclosed by other parts of the same detail batch.
    const B=W.details?.batch('plain',x,z,W.Buf)??buf('plain',x,z);
    for(const [r,a,b,c] of [[.1945,-.929,.319,stone],[.157,.265,1.667,cream]]){
      const tint=W.lin(c),u=2*r/3,v=(b-a)/3;
      const uv=[[0,0],[u,0],[u,v],[0,v]];
      for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const p=(s,d)=>[x+r*i+j*s,y+d,z+r*j-i*s];
        B.quad(p(-r,a),p(r,a),p(r,b),p(-r,b),[i,0,j],uv,tint);
      }
      if(c===stone){
        const Y=y+b;
        B.quad([x-r,Y,z+r],[x+r,Y,z+r],[x+r,Y,z-r],[x-r,Y,z-r],[0,1,0],
          [[0,0],[u,0],[u,u],[0,u]],tint);
      }
    }
    box('plain',x,y+1.609,z,.407,.096,.407,stone);
    box('plain',x,y+1.707,z,.456,.084,.456,cream);
    box('metal',x,y+1.791,z,.395,.048,.395,'#635f55');
  }
  if(east)pier(...posts[0]);
  for(let i=1;i<posts.length;i++){
    const [a,b,c]=posts[i-1],[x,y,z]=posts[i];
    if(!east||i<posts.length-1)pier(x,y,z);
    const L=Math.hypot(x-a,z-c),tan=(y-b)/L,ang=Math.atan2(c-z,x-a);
    const run=(h,H,d,col)=>box('plain',(x+a)/2,(y+b)/2+h,(z+c)/2,
      (L-.308)*Math.hypot(1,tan),H,d,col,ang,0,Math.atan(tan));
    run(-1.035,1.084,.228,cream);
    run(.049,.086,.301,stone);
    const screen=east&&i<=2;
    if(screen){
      const u=(x+a)/2+(z-c)*.067/L,v=(z+c)/2-(x-a)*.067/L;
      box('metal',u,(y+b)/2+.139,v,(L-.298)*Math.hypot(1,tan),1.237,.02,
        i===1?'#087263':'#095e56',ang,0,Math.atan(tan));
    }
    const m=buf('metal',x,z),n=Math.round((L-.31)/.18);
    const point=(s,t)=>[a+(x-a)*s/L,b+(y-b)*s/L+t,c+(z-c)*s/L];
    const grille=(l,r,h,H)=>m.quad(point(l,h),point(r,h),point(r,H),point(l,H),
      [(c-z)/L,0,(x-a)/L],[[0,0],[1,0],[1,1],[0,1]],iron);
    for(const h of [.169,1.42])grille(.143,L-.143,h,h+.038);
    for(let j=0;j<n;j++){
      const u=.155+(L-.31)*(j+.5)/n;
      grille(u-.014,u+.014,.125,1.543);
      if(j%4===2){
        if(screen){
          const [X,Y,Z]=point(u,.716);
          box('metal',X,Y,Z+.028,.076,.076,.037,'#ae8d41',ang,0,.785);
        }else grille(u-.037,u+.037,.704,.773);
      }
    }
    walls.push([a,c,x,z]);
    if(L<1.4)continue;
    for(let j=0;j<5;j++){
      const u=a+(x-a)*(j+.5)/5-(z-c)*.53/L,v=c+(z-c)*(j+.5)/5+(x-a)*.53/L;
      box('hedge',u,ground(u,v)-.168,v,L*.201,.646+.063*((i+j)%3),.663,'#587343',ang);
    }
  }
}
