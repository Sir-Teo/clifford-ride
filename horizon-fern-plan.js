// Inside the two wings, u points into the court from the street and
// d towards 2座. The two ends meet the existing brick walk exactly.
const a=.977868924170432,b=.2092184674969255;
export const courtPoint=(u,d)=>[1265.8+a*u+b*d,332.7+b*u-a*d];
export const courtLocal=(x,z)=>[a*(x-1265.8)+b*(z-332.7),b*(x-1265.8)-a*(z-332.7)];
const mouth=[1261.6063010466185,319.222298243624],exit=[1260.551047170609,333.7751820146766];
const bend=[mouth,...[[-5.227,12.243],[-2.644,10.741],[.245,10.609],[2.35,10.943],
  [4.445,9.665],[5.362,7.245],[4.724,4.884],[3.036,3.066],[.051,2.556],
  [-2.109,1.148],[-3.483,-1.896]].map(q=>courtPoint(...q)),exit];

// Shared centre lines and section normals for the mesh and rider.
export function gardenRows(points){
  const rows=[];
  const extra=(p,q)=>p.map((x,i)=>x*2-q[i]);
  for(let j=0;j<points.length-1;j++){
    const x=points[j],y=points[j+1],A=points[j-1]??extra(x,y),B=points[j+2]??extra(y,x);
    const count=Math.max(3,Math.ceil(Math.hypot(y[0]-x[0],y[1]-x[1])/.428));
    for(let k=0;k<count||k===count&&j===points.length-2;k++){
      const f=k/count;
      const slope=x.map((v,i)=>(y[i]-A[i])*.5);
      const c=x.map((v,i)=>3*(y[i]-v)-2*slope[i]-(B[i]-v)*.5);
      const d=x.map((v,i)=>y[i]-v-slope[i]-c[i]);
      const p=x.map((v,i)=>v+f*(slope[i]+f*(c[i]+f*d[i])));
      const t=x.map((v,i)=>slope[i]+f*(2*c[i]+f*3*d[i])),l=Math.hypot(...t);
      const last=rows.at(-1);
      rows.push({p,u:-t[1]/l,v:t[0]/l,s:last?last.s+Math.hypot(p[0]-last.p[0],p[1]-last.p[1]):0});
    }
  }
  return rows;
}
function strip(points,half,road=false){
  const rows=gardenRows(points);
  if(road){
    const begin=rows[0],end=rows.at(-1);
    begin.u=-.1/Math.hypot(16.2,.1);begin.v=-162*begin.u;
    end.u=1.5/Math.hypot(16.1,1.5);end.v=-16.1*end.u/1.5;
  }
  if(points[0]===bend[10]){
    const L=Math.hypot(4.5,21.5);
    rows.at(-1).u=-4.5/L;rows.at(-1).v=21.5/L;
  }
  for(const row of rows){
    const {p:[x,z],u,v,s}=row;
    row.at=d=>[x+u*d,z+v*d];
    row.left=row.at(-half);row.right=row.at(half);
    const m=road?Math.min(s,rows.at(-1).s-s):s;
    row.h=road?.191-.064*Math.min(1,m/2.312):.109;
  }
  return {rows,half};
}
export const fernWalk=strip(bend,.749,true);
const arm=(i,...q)=>strip([bend[i],...q.map(a=>courtPoint(...a))],.699);
export const northArm=arm(4,[4.656,11.244],[7.407,11.045],[9.115,10.577]);
export const southArm=arm(8,[4.982,2.322],[7.061,2.237],[8.975,2.655]);
export const stepArm=arm(10,[-1.851,-.374],[-1.405,-1.654],[-.305,-2.182]);
export const trails=[fernWalk,northArm,southArm,stepArm];

const side=([a,b],[c,d],x,z)=>(x-a)*(d-b)-(z-b)*(c-a);
export function fernLift(x,z){
  if(x<1260||x>1278||z<318||z>336)return 0;
  return gardenLift(trails,x,z);
}
export function gardenLift(paths,x,z,level,reach=1.43){
  for(const {rows}of paths){
    for(let j=1;j<rows.length;j++){
      const A=rows[j-1],B=rows[j];
      if(Math.abs(A.p[0]-x)>reach||Math.abs(A.p[1]-z)>reach)continue;
      const l=side(A.left,A.right,x,z),r=side(B.right,B.left,x,z);
      if(l< -1e-6||r< -1e-6||side(A.right,B.right,x,z)< -1e-6||side(B.left,A.left,x,z)< -1e-6)continue;
      if(level)return level(A)+(level(B)-level(A))*l/(l+r);
      return A.h+(B.h-A.h)*l/(l+r);
    }
  }
  return 0;
}
export function fernTree([x,z,k]){
  if(k!==0||x<12675||x>12699)return;
  // Retain tree order for parking selections elsewhere.
  if(x===12695&&z===3272)return [12631,3248,k,84];
  if(x===12679&&z===3306)return [12624,3297,k,91];
}
