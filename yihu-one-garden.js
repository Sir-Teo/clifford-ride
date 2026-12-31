// Short, unmarked drive behind the palm island. Distances are fitted to
// the ride's bend, not the (south-shifted) panorama camera tracks.
const up=[0,1,0],grey=[.339,.316,.283],border=[.212,.188,.157];
const white=[.853,.839,.812],pale=[.642,.613,.565];
const uv=[[0,0],[1,0],[1,1],[0,1]];
// Raised numerals on the inset bronze plates. The 3 and 5 plates are
// unobstructed. The others follow the same lettering convention.
const strokes=[
  [[0,.48],[.22,.393],[.292,.183],[.292,-.189],[.214,-.394],[0,-.48],[-.214,-.394],[-.292,-.189],[-.292,.183],[-.22,.393],[0,.48]],
  [[-.205,.273],[.04,.458],[.04,-.447],[-.215,-.447],[.276,-.447]],
  [[-.285,.251],[-.197,.417],[.04,.478],[.236,.389],[.281,.186],[.216,.009],[-.283,-.448],[.301,-.448]],
  [[-.269,.286],[-.166,.436],[.106,.464],[.251,.34],[.231,.134],[.044,.011],[-.092,.011],[.044,.011],[.258,-.096],[.284,-.28],[.154,-.436],[-.111,-.452],[-.272,-.31]],
  null,
  [[.283,.43],[-.221,.43],[-.266,.033],[-.085,.112],[.115,.102],[.271,-.033],[.288,-.214],[.2,-.382],[.027,-.463],[-.173,-.442],[-.276,-.334]],
  [[.243,.356],[.109,.451],[-.066,.429],[-.228,.262],[-.281,.049],[-.277,-.227],[-.177,-.406],[.015,-.466],[.211,-.401],[.286,-.23],[.242,-.057],[.12,.057],[-.078,.056],[-.244,-.029]],
  [[-.301,.293],[-.278,.423],[.282,.423],[.038,-.017],[-.081,-.439]],
  [[0,.024],[.219,.155],[.222,.328],[.073,.458],[-.083,.457],[-.236,.332],[-.208,.154],[.207,-.092],[.262,-.289],[.099,-.451],[-.098,-.452],[-.268,-.301],[-.231,-.081],[0,.024]],
  [[-.209,-.36],[-.11,-.451],[.049,-.42],[.219,-.24],[.28,.063],[.229,.339],[.103,.444],[-.127,.44],[-.267,.298],[-.261,.09],[-.111,-.041],[.052,-.033],[.24,.068]]
];
export function digit(batch,n,point,colour,normal=[0,0,1]){
  const line=strokes[n];
  for(let i=1;i<line.length;i++){
    const [x,y]=line[i-1],[u,v]=line[i],len=Math.hypot(u-x,v-y);
    const a=(u-x)/len,b=(v-y)/len,w=.061;
    const p=(d,t)=>point(x+a*d-b*t,y+b*d+a*t);
    batch.quad(p(-.018,-w),p(len+.018,-w),p(len+.018,w),p(-.018,w),normal,uv,colour);
  }
}
export function crest({box,ground,buf},x,z,n=1,yaw=0){
  const y=ground(x,z),B=buf('plain',x,z);
  const c=Math.cos(yaw),s=Math.sin(yaw),front=[s,0,c],back=[-s,0,-c];
  const face=(u,h,d)=>[x+u*c+d*s,y+h,z-u*s+d*c];
  const block=(u,h,d,w,H,D,col,m='plain')=>box(m,...face(u,h,d),w,H,D,col,yaw);
  const trim=(w,h,d,col)=>{
    const top=s=>h-.21*(s/w)**2;
    for(let j=-6;j<6;j++){
      const a=w*j/6,b=w*(j+1)/6,L=top(a),R=top(b);
      B.quad(face(a,.52,d),face(b,.52,d),face(b,R,d),face(a,L,d),front,uv,col);
      B.quad(face(b,.52,-d),face(a,.52,-d),face(a,L,-d),face(b,R,-d),back,uv,pale);
      B.quad(face(a,L,-d),face(a,L,d),face(b,R,d),face(b,R,-d),up,uv,white);
      B.quad(face(a,L-.061,d+.031),face(b,R-.061,d+.031),face(b,R+.016,d+.031),
        face(a,L+.016,d+.031),front,uv,white);
    }
  };
  const drop=yaw?.45:.11;
  block(0,-drop,0,3.31,1.083+drop,.271,white);
  for(const s of [-1,1]){
    block(s*1.311,1.061,0,.839,.079,.36,pale);
    block(s*.952,.57,0,.081,.773,.349,white);
    block(s*.555,.7,.192,.056,.467,.086,white);
  }
  trim(.975,1.55,.167,white);trim(.564,1.278,.194,pale);
  block(0,.661,.201,n>9?.55:.432,.423,.052,'#473929','metal');
  const rosette=buf('metal',x,z);
  const ray=(a,r)=>face(r*Math.cos(a),.87+r*Math.sin(a),.232);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    rosette.quad(ray(a-.19,.047),ray(a-.093,.179),ray(a+.093,.179),ray(a+.19,.047),
      front,uv,[.326,.254,.172]);
  }
  const gold=[.965,.537,.151];
  if(n<10)digit(rosette,n,(u,v)=>face(.329*u,.87+.329*v,.246),gold,front);
  else for(const [j,k] of [1,n-10].entries())
    digit(rosette,k,(u,v)=>face(.315*u+(j?.112:-.112),.87+.329*v,.246),gold,front);
}

export function oneGarden(W,items){
  const {ground,box,buf,walls,cyl}=W;
  const pave=buf('lane',149,912),soil=buf('hedge',151,915);
  // North margin of the 5.5 m lane through the bend, with a small lap
  // under its edge to leave no turf seam at either end of the drop-off.
  const kerb=x=>Math.min(917.16,916.13+(x-142.9)*.15,
    912.292+(x-135.5)*3.4/7.4,911.766+(x-135.5)*5.2/6.2);
  const near=x=>Math.max(910.005,910.22+(139.85-x)*1.42,910.1+(x-162.1)*1.48);
  function pad(points,col,h=.119){
    const q=points.map(([x,z])=>[x,ground(x,z)+h,z]);
    pave.quad(...q,up,points.map(([x,z])=>[x*.63,z*.63]),col);
  }
  for(let i=0;i<66;i++){
    const a=138.05+i*.4,b=a+.4;
    const A=near(a),B=near(b),C=kerb(a),D=kerb(b);
    const line=(u,v)=>[[a,u],[b,v]];
    const rows=[line(A,B),line(A+.23,B+.23),line(C-.24,D-.24),line(C,D)];
    for(let j=1;j<rows.length;j++)
      pad([rows[j-1][0],...rows[j],rows[j-1][1]],j===2?grey:border);
  }
  // The bed is widest opposite the doors. A clipped yellow-green edge
  // stands in front of a taller dark hedge with return kerbs at both ends.
  const radius=5.295;
  const bed=(x,r,h)=>{
    const a=(x-151.4)/radius,t=Math.sqrt(Math.max(0,1-a**6));
    const z=915.538+.188*a+r*t;
    return [x,ground(x,z)+h,z];
  };
  const rows=[[-.924,.069],[-.924,.228],[-.843,.228],[-.822,.534],[-.369,.624],
    [.328,.64],[.414,.435],[.846,.412],[.876,.224],[.923,.224],[.923,.077]];
  const colours=[border,border,[.528,.622,.39],[.619,.706,.428],[.653,.783,.449],
    [.749,.798,.415],[1.19,1.011,.438],[1.035,.962,.385],border,border];
  let a=151.4-radius,left=rows.map(q=>bed(a,...q));
  for(let j=1;j<=20;j++){
    const b=151.4-radius*Math.cos(j*Math.PI/20),right=rows.map(q=>bed(b,...q));
    for(let i=0;i<10;i++){
      const q=[left[i],left[i+1],right[i+1],right[i]];
      const d=rows[i+1][0]-rows[i][0],h=rows[i+1][1]-rows[i][1],s=Math.hypot(d,h);
      (i<=1||i>=8?pave:soil).quad(...q,[0,d/s,-h/s],
        [[a*.5,i*.26],[a*.5,(i+1)*.26],[b*.5,(i+1)*.26],[b*.5,i*.26]],colours[i]);
    }
    for(const i of [0,10])walls.push([left[i][0],left[i][2],right[i][0],right[i][2]]);
    a=b;left=right;
  }
  crest(W,151.4,915.842);
  for(const [x,z] of [[138.17,912.14],[139.15,911.38],[139.18,910.52],
      [164.64,911.51],[165.27,912.8],[165.43,913.87]])
    items.push({k:2,x,z,s:.953,c:[.616,.784,.508]});
  // A second lower strip of dense shrubs lines the stone wall on the west.
  for(let j=0;j<10;j++){
    const x=127.02+j*.327,z=892.603+j*.953;
    items.push({k:2,x,z,s:1.154,c:j%3?[.615,.783,.449]:[.905,.826,.463]});
  }
  const chain=buf('metal',151,916);
  for(let j=0;j<3;j++){
    const x=148.16+j*3.63,z=[916.471,916.668,916.745][j];
    const y=ground(x,z)+.11;
    box('metal',x,y,z,.201,.061,.223,'#5e513f');
    for(let i=0;i<4;i++)cyl('metal',x,y+.05+i*.158,z,.046,.16,i%2?'#352e26':'#d8a335',8);
    walls.push([x-.065,z,x+.065,z]);
    if(j===2)break;
    function p(k,h){
      const X=x+k*3.63/16,Z=z+(j?.077:.197)*k/16;
      return [X,ground(X,Z)+.693-.118*Math.sin(Math.PI*k/16)+h,Z];
    }
    for(let i=0;i<16;i++)chain.quad(p(i,0),p(i+1,0),p(i+1,.025),p(i,.025),
      [0,0,1],uv,i%4<2?white:[.62,.078,.043]);
  }
  // The descending passage disappears into vegetation in the reference.
  // Keep the mouth above grade and model the tiled cheeks and white rails.
  const ramp=(s,d)=>[134.975+.978*s-.207*d,909.669-.207*s-.978*d];
  const mouth=s=>{
    const [x]=ramp(s,0);
    return [x,kerb(x)];
  };
  pad([mouth(-.978),mouth(.978),ramp(.978,0),ramp(-.978,0)],grey);
  for(let j=0;j<14;j++){
    const a=j*.49,b=a+.49;
    pad([ramp(-.978,a),ramp(.978,a),ramp(.978,b),ramp(-.978,b)],j===3?border:grey,.096);
  }
  const beam=(s,d,w,D,h,H,m,c)=>{
    const [x,z]=ramp(s,d);
    box(m,x,ground(x,z)+h,z,w,H,D,c,.209);
  };
  // A dark transverse drain below the tiled cheeks and a flush
  // inspection cover beside the bend. The road-side pad is 23 mm higher.
  const cover=(r,h,c)=>pad([[-r,0],[0,-r],[r,0],[0,r]].map(([a,b])=>ramp(.269+a,-.87+b)),c,h);
  cover(.465,.127,[.117,.106,.092]);
  cover(.428,.132,[.526,.505,.47]);
  const grate=buf('metal',134.87,909.19);
  // Share the four corner heights across all slats. The separate
  // dark sheet is visible between them even at a shallow angle.
  const corners=[.342,.642].map(d=>[-.96,.96].map(s=>{
    const [x,z]=ramp(s,d);
    return [x,ground(x,z)+.105,z];
  }));
  const edge=(i,t,h)=>corners[i][0].map((v,k)=>v+(corners[i][1][k]-v)*t+(k===1?h:0));
  const strip=(l,r,h,c)=>grate.quad(edge(0,l,h),edge(0,r,h),edge(1,r,h),edge(1,l,h),up,uv,c);
  strip(0,1,0,[.012,.011,.01]);
  for(let j=0;j<=32;j++)strip(Math.max(0,j-.14)/32,Math.min(32,j+.14)/32,.009,[.102,.087,.068]);
  pad([ramp(-.96,.642),ramp(.96,.642),ramp(.96,.748),ramp(-.96,.748)],border,.108);
  for(const s of [-.912,.912]){
    walls.push([...ramp(s,.981),...ramp(s,6.346)]);
    for(let i=0;i<5;i++){
      const d=1.517+i*1.073;
      beam(s,d,.127,1.076,-.13,.704-.065*i,'plain',white);
      for(const h of [.741,1.09])beam(s,d,.047,1.115,h,.044,'metal',white);
    }
    for(let i=0;i<=5;i++)beam(s,.981+i*1.073,.051,.053,.227,.889,'metal',white);
  }
  for(const s of [-1,1]){
    for(let i=0;i<5;i++)beam(s*1.537,1.12+i*1.164,1.07,1.17,-.094,.705,'hedge',
      i%3?[.612,.738,.417]:[.719,.382,.476]);
  }
}
