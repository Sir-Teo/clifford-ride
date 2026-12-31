// The drive slopes separately from the terrain. Keep these same two
// triangles for tyres and for small street scenes placed on the apron.
import {hupanCars} from './hupan-cars.js';

export function apronSurface({point,quad,lin,buf},site){
  const [parked]=hupanCars([site]);
  const faces=site.apronFaces=[];
  const batch=buf('pave',site.x,site.z);
  const ca=parked?Math.cos(parked.s):1,sa=parked?Math.sin(parked.s):0;
  // Skip whole faces where the rotated shadow darkens the paving
  // by less than 0.15 percent. Keep their two contact triangles.
  function outside(p,q,r,s){
    let left=true,right=true,front=true,back=true;
    for(const [x,,z] of [p,q,r,s]){
      const dx=x-parked.x,dz=z-parked.z;
      const side=dx*ca-dz*sa,along=dx*sa+dz*ca;
      left&&=side< -1.65;
      right&&=side>1.65;
      front&&=along>3.1;
      back&&=along< -3.1;
    }
    return left||right||front||back;
  }
  function shade(x,z){
    const dx=x-parked.x,dz=z-parked.z;
    const side=dx*ca-dz*sa,along=dx*sa+dz*ca;
    return 1-.88*Math.exp(-((side/1.035)**4+(along/2.19)**6));
  }
  const spacing=.25;
  // Start at the end of the original diagonal opposite the short
  // edge. Both halves take the same number of steps along the diagonal,
  // while the number across each row follows its actual width.
  function triangle(a,b,c,n,rgb){
    const u=b.map((p,k)=>p-a[k]),v=c.map((p,k)=>p-b[k]);
    const width=Math.min(n,Math.ceil(Math.hypot(...v)/spacing));
    let prev,count=0;
    for(let i=0;i<=n;i++){
      const m=Math.ceil(i*width/n),row=batch.nv,s=i/n;
      for(let j=0;j<=m;j++){
        const t=m?j/m:0;
        const x=a[0]+s*(u[0]+t*v[0]),y=a[1]+s*(u[1]+t*v[1]),z=a[2]+s*(u[2]+t*v[2]);
        const h=shade(x,z),f=site.front;
        batch.v(x,y,z,0,1,0,(z-site.z)*f*.4,(x-site.x)*f*.4,
          rgb[0]*h,rgb[1]*h,rgb[2]*h);
      }
      // Advance the nearer row end first to avoid long, slanted edges.
      for(let j=0,k=0;j<count||k<m;){
        if(k===m||j<count&&(j+1)*m<=(k+1)*count){
          batch.tri(prev+j,row+k,prev+j+1);
          j++;
        }else{
          batch.tri(prev+j,row+k,row+k+1);
          k++;
        }
      }
      prev=row;
      count=m;
    }
  }
  return (points,c)=>{
    const [a,b,d,e]=points.map(p=>point(...p)),pair=[[a,b,d],[a,d,e]];
    faces.push(...pair);
    if(parked&&!outside(a,b,d,e)){
      const rgb=lin(c),n=Math.ceil(Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2])/spacing);
      if(Math.abs(b[0]-a[0])>Math.abs(e[2]-a[2])){
        triangle(a,d,b,n,rgb);
        triangle(d,a,e,n,rgb);
      }else{
        triangle(d,b,a,n,rgb);
        triangle(a,e,d,n,rgb);
      }
    }else quad('pave',points,c,points.map(([u,,v])=>[u*.4,v*.4]));
  };
}

export function apronHeight(sites,x,z){
  if(x<158||x>172||z<352||z>856)return;
  for(const s of sites){
    if(Math.abs(s.z-z)>s.pitch/2||s.front*(x-s.facade)<0)continue;
    for(const [a,b,c] of s.apronFaces){
      const dx=x-a[0],dz=z-a[2],u=b[0]-a[0],v=b[2]-a[2],p=c[0]-a[0],q=c[2]-a[2];
      const area=u*q-v*p;
      if(Math.abs(area)<1e-8)continue;
      const i=(dx*q-dz*p)/area,j=(dz*u-dx*v)/area;
      if(i>=-1e-6&&j>=-1e-6&&i+j<=1.000001)
        return a[1]+i*(b[1]-a[1])+j*(c[1]-a[1]);
    }
  }
}

// Blue enamel just below the entrance lamp in the street photograph.
// Leave the number unreadable. Plot indices describe the model only.
export function entryPlate({buf,lin},s,door,compact){
  const {front:f,width,z,base}=s,west=f>0;
  const u=door-(compact?.982:west?.146*width-.127:1.01);
  const depth=compact?(west?.29:.63)+.038+(west?0:.82):west?.008:.715;
  const x=s.facade+f*depth,y=base+(west?1.53:1.34),Z=z+u*f;
  const b=buf('metal',x,Z),uv=[[0,0],[1,0],[1,1],[0,1]];
  const face=(w,h,d,c,j=0)=>{
    const p=(a,b)=>[x+f*d,y+j+h*b,Z+f*w*a];
    b.quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),[f,0,0],uv,lin(c));
  };
  face(.101,.064,.009,'#d7dbd9');
  face(.095,.059,.012,'#0b397e');
  face(.074,.004,.014,'#c3d6db',.029);
}
