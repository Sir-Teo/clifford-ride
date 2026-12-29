// Recesses facing 绿怡东路 on the paired five-storey blocks.
// See docs/cuiyi-flanks.md for photographs and fitting limits.
const ends=[
  // X, outer south edge, two returns, outer north edge, inset X
  [91.8,-533.6,-539.1,-543.2,-548.7,86.5],
  [91.9,-503.3,-508.8,-512.9,-518.4,86.5],
  [91.5,-473.7,-479.2,-483.3,-488.8,86.2],
  [91.1,-440.4,-445.8,-450,-455.4,85.8],
  [90.8,-410.8,-416.3,-420.4,-425.9,85.5],
  [90.9,-349.3,-354.8,-359,-364.4,85.6],
  [92.7,-317.6,-323.1,-327.2,-332.7,87.4],
  [91.4,-287.1,-292.6,-296.7,-302.2,86.1],
  [91.5,-256.8,-262.3,-266.4,-271.9,86.2],
  [91.2,-378.9,-384.4,-388.6,-394,85.9],
];

export function serviceCourt(p){
  if(p.length!==16)return;
  for(const [x,a,b,c,d,X] of ends){
    const i=p.findIndex(([u,v])=>u===x&&v===a);
    if(i>=0&&p.slice(i,i+6).join()=== [x,a,x,b,X,b,X,c,x,c,x,d].join())return i;
  }
}

const pipe=[.82,.793,.695],cap=[.63,.586,.516],iron=[.108,.103,.092],
  stone=[.49,.46,.395],grime=[.245,.235,.212],dark=[.036,.042,.041];
const uv=[[0,0],[1,0],[1,1],[0,1]];

// Two round risers carried by cuiyiEast use the same coordinates as the
// half pipes. Align the brackets to the pocket openings on both faces.
export function serviceRun(z,L,dir){
  // Both ends of 575 have the drains on the very edge of the reveal.
  if(z< -500)return {u:dir>0?L-2.56:2.56,r:dir>0?L-.137:.137};
  const u=dir>0?L-2.19:2.19;
  return {u,r:u+(z>-370?.64:.895)*dir,round:z===-473.7||z===-450};
}

export function servicePanels(edge,{a,L,hi,top,floor,dx,dz,P,panel,course,Q,metal,fits}){
  const dir=edge<2?1:-1,n=[-dz,0,dx],t=[dx,0,dz];
  const by575=a[1]< -500;
  const fit=(type,u,y,w,h,col)=>fits.push([type,...P(u,y,.01),Math.atan2(-dz,dx),w,h,col]);

  // Open half of each pipe, with its hidden back against the wall.
  const stack=(u,r,d)=>{
    // On both sides of 576 the sill sits well above the verge. Return
    // these pipes into the plinth where the lower end would be exposed.
    if(a[1]< -440)course(u-r-.01,u+r+.01,hi,hi+.138,d+r+.012,cap,true);
    const point=(i,y)=>P(u+r*Math.sin(i*Math.PI/3),y,d+r*Math.cos(i*Math.PI/3));
    for(let i=-2;i<2;i++){
      const q=(i+.5)*Math.PI/3,c=Math.cos(q),s=Math.sin(q);
      metal.quad(point(i,hi),point(i+1,hi),point(i+1,top),point(i,top),
        [n[0]*c+t[0]*s,0,n[2]*c+t[2]*s],uv,pipe);
    }
  };
  if(edge===0||edge===4){
    const south=a[1]>-370,{u,r,round}=serviceRun(a[1],L,dir);
    // A sagging hose to one side of the recess, a short upturned
    // connection to the other. Small loops on Eleventh's two stacks.
    const hose=(y,points)=>{
      for(let j=1;j<points.length;j++){
        const [p,h]=points[j-1],[q,g]=points[j],w=.017/Math.hypot(p-q,h-g);
        const x=w*(h-g),v=w*(q-p);
        metal.quad(P(u+p-x,y+h-v,.109),P(u+q-x,y+g-v,.109),
          P(u+q+x,y+g+v,.109),P(u+p+x,y+h+v,.109),n,uv,grime);
      }
    };
    if(!round)stack(r,.063,.129);
    for(let f=0;f<5;f++){
      const cross=a[1]===-378.9,above=f===1&&(cross||a[1]===-266.4||a[1]===-450)||f===2&&a[1]===-440.4;
      const y=hi+floor*(f+(above?.456:.618)),m=y+.685;
      panel(Q,.18,L-.18,m-.119,m-.101,.019,stone);
      panel(Q,u-.451,u+.451,y-.015,m,.024,dark);
      course(u-.54,u+.54,y-.124,y,.53,cap,true);
      course(u-.55,u+.55,m,m+.086,.55,pipe,true);
      panel(Q,u-.55,u+.55,m,m+.032,.558,grime);
      if(!round){
        panel(metal,r-.072,r+.072,y+.043,y+.081,.197,iron);
        panel(metal,r-.074,r+.074,y-.872,y-.82,.198,cap);
      }
      // The first two ledges carry narrow dark runoff marks.
      if(by575&&f<2)for(const k of [-1,1]){
        const v=u+.451*k,h=y-.62-.17*(k+1);
        Q.quad(P(v-.018,h,.012),P(v+.018,h,.012),P(v+.046,y-.122,.012),P(v-.046,y-.122,.012),
          n,uv,pipe,undefined,[.91,.94,.48,.53]);
      }
      // At Seventeenth an extra unit sits on the first hood. A pale
      // loop reaches toward the vacant second shelf. Across the walk
      // another empty slot is one floor higher and on the other side.
      if(a[1]===-543.2&&f===0){
        fit(3,u,m+.436,1,1,[.89,.85,.74]);
        hose(y,[[.38,.88],[.69,1.24],[.69,1.61],[.54,1.79],[.35,1.81],[.12,1.53]]);
      }
      if(a[1]===-543.2&&f===1||a[1]===-503.3&&f===2)continue;
      if(a[1]===-503.3&&f===0)
        hose(y,[[.4,.28],[.581,-.08],[.622,-.39],[.585,-.7],[.513,-.824]]);
      // At Sixteenth an empty niche below a dark grille and a second
      // unit slung beneath its shelf, riding on two metal brackets.
      if(a[1]===-483.3&&f===0){
        hose(y,[[.39,.049],[.578,.198],[.607,.528],[.5,.708]]);
        continue;
      }
      if(a[1]===-483.3&&f===1){
        for(const k of [-.266,.266]){
          course(u+k-.033,u+k+.033,y-1.047,y-.935,.51,iron,true);
          panel(metal,u+k-.042,u+k+.042,y-1.24,y-.85,.059,grime);
        }
        fit(3,u,y-.935+.35,1,1,[.91,.9,.86]);
        hose(y,[[.46,.33],[.632,.169],[.574,-.41],[.471,-.769],[.23,-1.07],[.06,-1.11],[.02,-.87]]);
      }
      if(f===0&&a[1]===-287.1)hose(y,[[-.4,.236],[-.68,.21],[-1.12,.19],[-1.7,.246],[-2.24,.35],[-2.55,.474]]);
      if(f===0&&a[1]===-296.7)hose(y,[[.38,.071],[.66,.093],[.75,.171],[.798,.539]]);
      if(a[1]===-256.8&&f===0)continue; // Empty recess facing Eleventh.
      if(a[1]===-256.8&&f===1||a[1]===-266.4&&f===2){
        const c=a[1]===-256.8?-1:1;
        hose(y,Array.from({length:13},(_,i)=>[c*(.4+.264*Math.sin(i*Math.PI/12)),.329+.195*Math.cos(i*Math.PI/12)]));
      }
      if(above&&!cross)hose(y,[[.29,.065],[.34,.386],[.485,.578],[.5,.836],[.395,.929]]);
      // Several north wings have dark box units on the second floor.
      // On the opposite wing at Thirteenth the compressor sits on
      // the hood instead and two exposed lines cross the empty niche.
      if(edge===4&&!south&&a[1]!==-450&&f===1||a[1]===-317.6&&f===0){
        course(u-.3,u+.3,y,y+.395,.44,pipe,true);
        panel(metal,u-.268,u+.268,y+.05,y+.369,.448,dark);
        for(let k=0;k<5;k++)panel(metal,u-.248,u+.248,y+.082+.06*k,y+.097+.06*k,.452,iron);
      }else{
        if(above&&cross)for(const k of [-1,1])metal.quad(
          P(u-.432,y+.245+.155*k,.16),P(u+.424,y+.245-.155*k,.16),
          P(u+.424,y+.269-.155*k,.16),P(u-.432,y+.269+.155*k,.16),n,uv,cap);
        fit(3,u,(above?m+.086:y)+.35,1,1,f%3===0?[.77,.75,.68]:[.91,.9,.86]);
      }
    }
    return;
  }

  if(edge===2){
    // The recessed rear windows have deep vertical guards.
    const u=L/2;
    if(by575)Q.quad(P(.01,hi,.011),P(L-.01,hi,.011),P(L-.01,top,.011),P(.01,top,.011),
      n,uv,cap,undefined,[.44,.44,.88,.88]);
    if(a[1]===-508.8){
      stack(u,.048,.344);
      panel(Q,u-1.25,u-.075,hi,hi+.808,.037,[.176,.066,.029]);
      panel(metal,u-.68,u-.648,hi,hi+.808,.046,stone);
    }
    if(a[1]===-445.8)stack(u,.049,.357);
    for(let f=0;f<5;f++){
      const y=hi+floor*(f+.267);
      panel(Q,u-1.32,u+1.32,y,y+1.76,.018,dark);
      course(u-1.425,u+1.425,y-.104,y,.286,stone,true);
      course(u-1.425,u+1.425,y+1.76,y+1.884,.25,cap,true);
      for(const q of [-1,1])fit(1,u+q*.662,y+.927,1.27,1.67,iron);
    }
    return;
  }

  // Two narrow service windows on each return, the outer sash swung
  // outwards on some floors. Measure from the open end on both sides.
  const s=u=>dir>0?u:L-u;
  for(const p of [.48,1.81,2.08,4.52])stack(s(p),p===.48?.031:.057,.087);
  // Grouped meter branches near the mouth of the recess.
  if([-359,-327.2,-266.4,-543.2,-508.8].includes(a[1])){
    for(const h of [.122,.33,.538]){
      const u=s(.421);
      course(u-.192,u+.073,hi+h,hi+h+.092,.131,grime,true);
      course(u-.061,u+.046,hi+h-.028,hi+h+.119,.189,iron,true);
      panel(metal,u-.045,u+.03,hi+h,hi+h+.082,.193,[.19,.282,.25]);
    }
  }
  for(let f=0;f<5;f++){
    const y=hi+(f+.243)*floor;
    for(const u of [s(1.093),s(3.81)]){
      panel(Q,u-.365,u+.365,y-.035,y+1.87,.021,iron);
      panel(metal,u-.309,u+.309,y+.028,y+1.811,.029,dark);
      course(u-.41,u+.41,y-.092,y,.175,cap,true);
      course(u-.412,u+.412,y+1.88,y+1.965,.194,stone,true);
      const tilt=f===0&&edge===1&&a[1]>-370&&u===s(1.093);
      const open=!tilt&&u===s(1.093)&&(f===0||f===2||f===3);
      const left=u-.29,right=left+(open?.28:.58),d=open?.565:.062;
      const normal=open?[n[0]*.486-t[0]*.874,0,n[2]*.486-t[2]*.874]:n;
      const pt=(q,h)=>P(left+(right-left)*q,y+h,.062+(d-.062)*q);
      const pane=(l,r,y,Y,c)=>metal.quad(pt(l,y),pt(r,y),pt(r,Y),pt(l,Y),normal,uv,c);
      if(tilt)metal.quad(P(left,y+.476,.338),P(right,y+.476,.338),P(right,y+1.112,.062),P(left,y+1.112,.062),
        [.917*n[0],.398,.917*n[2]],uv,[.067,.136,.124]);
      pane(.062,.938,.094,1.112,open?[.129,.245,.219]:[.076,.136,.119]);
      pane(0,.062,.094,1.112,dark);
      pane(.938,1,.094,1.112,dark);
      pane(0,1,.049,.094,dark);
      pane(0,1,1.112,1.17,dark);
      panel(metal,left,left+.58,y+1.17,y+1.78,.062,[.056,.094,.089]);
      course(u-.537,u-.432,y+1.553,y+1.756,.237,grime,true);
    }
    // Short offset branches into the soil stack, clips and couplings.
    for(const p of [1.81,2.08,4.52]){
      const u=s(p),v=u+.288*dir,h=y+2.086;
      panel(metal,u-.077,u+.077,h-.11,h-.042,.152,stone);
      panel(metal,u-.068,u+.068,y+.46,y+.51,.155,grime);
      metal.quad(P(u,h,.141),P(v,h+.105,.141),P(v,h+.177,.141),P(u,h+.072,.141),n,uv,pipe);
    }
  }
}
