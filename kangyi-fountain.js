// Three open shells around the centre of the Kornville fountain. See
// Fang's ground-level view and the three lobes in the aerial references.
import * as T from './lib/three.module.min.js';

function valve(top,inner){
  const points=[],indices=[];
  // Keep the angular samples for the scallops. The radial bowl is quadratic.
  const n=48,m=8;
  for(let j=0;j<=m;j++){
    const t=j/m;
    for(let i=0;i<=n;i++){
      const a=(i/n-.5)*2.66;
      const fan=t*(1+.023*Math.cos(a*30)*t);
      const u=1.5*fan*Math.sin(a);
      const v=(top?2.51:2.76)*fan*Math.cos(a);
      const bowl=(1.18*t*(1-t)+.038*t*Math.cos(a*30))*(inner?.93:1);
      const y=top?.18+.59*v+bowl:.18-.008*v-bowl;
      const thickness=.09*Math.min(1,j,m-j,i,n-i);
      points.push(u,y+(inner?(top?-thickness:thickness):0),v);
      if(j&&i){
        const k=points.length/3-1,l=k-n-1;
        if(top===inner)indices.push(l-1,l,k,k,k-1,l-1);
        else indices.push(l-1,k,l,k,l-1,k-1);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function pearlFountain({ground,put,at,ball,cyl,water,walls,rng}){
  const x=-593.35,z=511,h=ground(x,z),random=rng(8503);
  const blue='#719fae',ivory='#f4efe5';
  // A rolled lip above a pale wall and a narrow blue foot. One open
  // section replaces the two complete toruses at each water level.
  const profile=[[0,-.22],[.013,-.113],[.069,-.083],[.077,-.036],[.039,.006],[-.044,.006],[-.083,-.034],[-.08,-.113]];
  for(const [radius,rise] of [[11,.49],[8.96,.71],[7.25,1]]){
    const y=h+rise;
    put('plain',new T.CylinderGeometry(radius,radius,rise+.55,80,1,true),
      at(x,h+(rise-.99)/2,z),blue);
    const rim=profile.map(([d,b])=>new T.Vector2(radius+d,b));
    put('white',new T.LatheGeometry(rim,80),at(x,y,z),ivory);
    const disk=new T.CircleGeometry(radius-.02,80).rotateX(-Math.PI/2),uv=disk.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*radius/3,uv.getY(i)*radius/3);
    water(disk,x,y-.07,z);
  }
  const rim=angle=>[x+Math.sin(angle)*11,z+Math.cos(angle)*11];
  for(let i=0;i<36;i++)walls.push([...rim(i*Math.PI/18),...rim((i+1)*Math.PI/18)]);
  cyl('plain',x,h+.9,z,2.4,.42,'#968571',22,1.84);
  for(let i=0;i<28;i++){
    const t=i/14*Math.PI,d=1.02+random()*1.03;
    const r=.43+random()*.42;
    put('plain',new T.DodecahedronGeometry(r),at(x+d*Math.cos(t),h+1.22,z+d*Math.sin(t),t,.09,.32),
      ['#97886f','#887960','#b7a790','#afa592'][i%4]);
  }
  const halves=[false,true].flatMap(top=>[false,true].map(inner=>valve(top,inner)));
  // Short jets at the rocks, visible from the north arm. Repeat three
  // fixed curves inside the existing white batch. See docs/kornville-ring.md.
  const jets=[-1,0,1].map(side=>new T.TubeGeometry(new T.QuadraticBezierCurve3(
    new T.Vector3(0,.90,3.01),new T.Vector3(side*.31,2.08-.23*Math.abs(side),3.14),
    new T.Vector3(side*.68,.91,3.58)),9,.018,4));
  for(let j=0;j<3;j++){
    const a=j*2*Math.PI/3+.35,s=Math.sin(a),c=Math.cos(a),y=h+1.86+j*.062;
    const spray=at(x,h,z,a);
    for(const g of jets)put('white',g,spray,'#d9f3fa');
    const origin=at(x+s*.68,y,z+c*.68,a);
    for(const [i,half] of halves.entries())put('white',half,origin,i%2?'#fff9ed':'#e7dfca');
    ball('white',x+2.41*s,y+.46,z+2.41*c,.48,'#fff7dd');
  }
}
