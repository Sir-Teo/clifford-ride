// Pale garden strip and wider patch between the approaches to 977 and
// 979. The route is fitted north of the parking row. See kangyi-fifth.md.
const start=-262.09,end=-235.015,height=.082;
const rise=[0,.53,2.12,3.04,3.35,3.14,2.55,2.46,1.84,.57,0];
const steps=40,dx=(end-start)/steps;
function station(i){
  const x=start+i*dx,t=i/steps;
  const z=556.48+1.27*Math.sin(Math.PI*t)**2-.24*Math.sin(2*Math.PI*t);
  return [x,z-.83-(rise[i-10]??0),z+.83];
}
const rows=Array.from({length:steps+1},(_,i)=>station(i));

export function fifthWalkLift(x,z){
  if(x<start||x>end||z<553||z>559)return 0;
  const f=(x-start)/dx,i=Math.min(steps-1,Math.floor(f)),t=f-i;
  const a=rows[i],b=rows[i+1];
  return z>=a[1]+(b[1]-a[1])*t&&z<=a[2]+(b[2]-a[2])*t?height:0;
}

export function fifthWalk({buf,ground}){
  const B=buf('pave',-249,557),up=[.014,1,-.035],edge=[.52,.268,.202];
  const pale=[.73,.79,.69],sand=[.86,.746,.567],side=[.39,.33,.28];
  const q=(p,n,c)=>B.quad(...p,n,p.map(([x,,z])=>[x*.81,z*.81]),c);
  function skirt(a,b){
    const foot=([x,y,z])=>[x,y-.19,z];
    const x=b[0]-a[0],z=b[2]-a[2],d=Math.hypot(x,z);
    q([foot(a),a,b,foot(b)],[z/d,0,-x/d],side);
  }
  const section=([x,n,s])=>[n,n+.115,(n+s)*.5,s-.115,s]
    .map(z=>[x,ground(x,z)+height,z]);
  // Collapse the centre seam only where neither cross section bends.
  // The terrain diagonal can cross the path in either direction.
  const flat=p=>Math.abs(p[1][1]+p[3][1]-2*p[2][1])<1e-5;
  const miss=([x,y,z],[u,h,v])=>Math.abs((y+h)*.5-ground((x+u)*.5,(z+v)*.5)-height);
  let a=section(rows[0]);
  for(let i=1;i<=steps;i++){
    const b=section(rows[i]),c=i>10&&i<=20?sand:pale;
    const join=flat(a)&&flat(b);
    for(let j=0,k;j<4;j=k){
      k=join&&j===1?3:j+1;
      const p=[a[j],a[k],b[k],b[j]];
      if(miss(p[1],p[3])<miss(p[0],p[2]))p.push(p.shift());
      q(p,up,j===0||j===3?edge:c);
      if(i===1)skirt(a[k],a[j]);
      if(i===steps)skirt(b[j],b[k]);
    }
    skirt(a[0],b[0]);
    skirt(b[4],a[4]);
    a=b;
  }
}
