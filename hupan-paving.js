// The drive slopes separately from the terrain. Keep these same two
// triangles for tyres and for small street scenes placed on the apron.
import {hupanCars} from './hupan-cars.js';

export function apronSurface({point,quad,lin,buf},site){
  const [parked]=hupanCars([site]);
  const faces=site.apronFaces=[];
  const batch=buf('pave',site.x,site.z);
  const ca=parked?Math.cos(parked.s):1,sa=parked?Math.sin(parked.s):0;
  function shade(x,z){
    const dx=x-parked.x,dz=z-parked.z;
    const side=dx*ca-dz*sa,along=dx*sa+dz*ca;
    return 1-.88*Math.exp(-((side/1.035)**4+(along/2.19)**6));
  }
  function triangle([a,b,c],rgb){
    const u=b.map((n,i)=>n-a[i]),v=c.map((n,i)=>n-a[i]);
    const n=Math.ceil(Math.max(Math.hypot(...u),Math.hypot(...v))/ .35);
    // A barycentric grid retains the original diagonal and the height
    // at every wheel. Darkening lives in vertex colour, with no extra
    // mesh projecting beyond the car on a steep drive.
    for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){
      const [x,y,z]=a.map((p,k)=>p+(u[k]*i+v[k]*j)/n);
      const m=shade(x,z),f=site.front;
      const t=batch.v(x,y,z,0,1,0,(z-site.z)*f*.4,(x-site.x)*f*.4,
        rgb[0]*m,rgb[1]*m,rgb[2]*m);
      if(!i)continue;
      const prev=t-(n-i+2);
      batch.tri(prev,prev+1,t);
      if(j)batch.tri(prev,t-1,t);
    }
  }
  return (points,c)=>{
    const [a,b,d,e]=points.map(p=>point(...p)),pair=[[a,b,d],[a,d,e]];
    faces.push(...pair);
    const near=parked&&Math.min(a[2],e[2])<parked.z+3.2&&Math.max(a[2],e[2])>parked.z-3.2;
    if(near){
      const rgb=lin(c);
      for(const p of pair)triangle(p,rgb);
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
