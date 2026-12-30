// The planted terrace on the west side of the 迎风阁 pool.
// See docs/breeze-landing.md for the 2015 overhead and 2017 street views.
const cream='#e5d3b2',dark='#424842',stone='#ab9382',glass='#407875';
const tau=2*Math.PI,polar=(x,z,t,r)=>[x+Math.cos(t)*r,z+Math.sin(t)*r];

// Circular planters on the corners of the terrace and both sides of
// the neck. The last pair has to stay clear of the curved steps.
const pots=[
  [-1094.81,326.77],[-1094.81,344.19],
  [-1087.86,326.74],[-1087.86,344.21],
  [-1087.64,331.35],[-1087.64,339.48],
  [-1083.97,332.8],[-1083.97,338.09],
  [-1080.31,332.63],[-1080.31,337.93]
];
function planters({cyl,walls,box},h){
  for(const [i,[x,z]] of pots.entries()){
    const r=i<6?.774:.62;
    cyl('white',x,h-.68,z,r-.12,1.03,stone,16,r);
    cyl('white',x,h+.336,z,r+.039,.13,cream,16);
    cyl('plain',x,h+.46,z,r-.095,.02,'#504230',16);
    for(let j=0;j<12;j++){
      const t=tau*j/12,[X,Z]=polar(x,z,t,r-.012),[a,b]=polar(x,z,t+tau/12,r-.012);
      walls.push([X,Z,a,b]);
      if(!(j%2)){
        const [u,v]=polar(x,z,t,r*.39);
        cyl('plain',u,h+.464,v,.296,.28+.088*Math.cos(i+j),'#43722c',7,.171);
      }
    }
    if(i===2||i===5){
      cyl('plain',x,h+.44,z,.07,1.33,'#58452b',7,.046);
      for(let j=0;j<6;j++){
        const t=tau*j/6,[X,Z]=polar(x,z,t,.286);
        box('hedge',X,h+1.49,Z,.637,.46,.512,j%2?'#b1d077':'#84ad63',-t);
      }
    }
  }
}

export function landing({bar,cyl,box,walls,face,skirt},x,z,h,R){
  planters({cyl,box,walls},h);
  // A narrow charcoal border with stone coping flanks the approach.
  // Stop each piece at the light kerb along the crossing path.
  for(const [a,b] of [[326.3,332.45],[336.75,344.7]]){
    box('pave',-1096.19,h-.83,(a+b)/2,1.78,.808,b-a,'#51534f');
    box('white',-1097.025,h-.87,(a+b)/2,.152,1.03,b-a,cream);
    walls.push([-1097.025,a,-1097.025,b]);
  }
  for(const [i,j] of [[0,2],[1,3],[2,4],[3,5],[4,6],[5,7],[6,8],[7,9]]){
    bar(pots[i],pots[j],h+.043,.164,.132,cream);
    walls.push([...pots[i],...pots[j]]);
  }
  const point=(j,r=R)=>polar(x,z,j*tau/40,r);
  // Two narrow concentric steps wrap the open water side. Stop both
  // at the passage instead of running a riser across the brick paving.
  for(let j=-18;j<18;j++){
    const a=point(j),b=point(j+1);
    walls.push([...a,...b]);
    for(let k=0;k<2;k++){
      const r=R+k*.317,H=h-.128*(k+1),u=point(j,r+.317),v=point(j+1,r+.317);
      face([point(j,r),u,v,point(j+1,r)],H,k?stone:cream);
      skirt(u,v,H,H,h-.73,'#74695e');
    }
  }
  for(let j=-18;j<=18;j+=4){
    const t=j*tau/40,[u,v]=point(j,R+.146);
    box('white',u,h-.78,v,1.385,.881,.835,stone,-t);
    box('white',u,h+.101,v,1.426,.113,.883,cream,-t);
    cyl('plain',u,h+.214,v,.256,.948,cream,8,.214);
    cyl('metal',u,h+1.149,v,.285,1.534,glass,8,.244);
    cyl('metal',u,h+2.683,v,.263,.067,dark,8);
    for(let i=0;i<4;i++){
      const [X,Z]=polar(u,v,t+i*tau/4,.279);
      box('metal',X,h+.215,Z,.047,2.511,.057,dark,-t);
    }
    if(j===18)continue;
    const A=point(j,R-.03),B=point(j+4,R-.03);
    walls.push([...A,...B]);
    for(const dy of [.46,.862])bar(A,B,h+dy,.043,.044,dark,'metal');
  }
  // Slim vertical rails rise from the circular planter's pale lip.
  for(let i=0;i<36;i++){
    const p=point(i*40/36,2.502),q=point((i+1)*40/36,2.502);
    // A closer pitch gives the dark band around the tree in the overhead.
    // Stop the square pickets inside the lip and cap, leaving both ends open.
    for(const [X,Z] of [p,[(p[0]+q[0])/2,(p[1]+q[1])/2]]){
      const corners=Array.from({length:4},(_,k)=>polar(X,Z,tau*(i/36+k/4+.125),.033));
      for(const [j,a] of corners.entries()){
        const b=corners[(j+1)%4],d=Math.hypot(b[0]-a[0],b[1]-a[1]);
        face([a,a,b,b],[h+.56,h+1.13,h+1.13,h+.56],dark,[(b[1]-a[1])/d,0,(a[0]-b[0])/d],'metal');
      }
    }
    bar(p,q,h+1.135,.042,.049,dark,'metal');
  }
}
