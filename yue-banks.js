// Planting between the retaining walls and the sloping drives. The broad
// leaves at the pool are dark red behind a lower green verge in the photo.
const uv=[[0,0],[1,0],[1,1],[0,1]];
export function yueFringe({ground,buf},x,z,seed,r=.61,H=.91,burgundy=false,lift=0){
  const b=buf('dquFoliage',x,z);
  for(let i=0;i<20;i++){
    const a=i*2.4+seed,u=Math.cos(a),v=Math.sin(a),reach=r*(.23+.158*Math.sin(a*4));
    const X=x+u*reach,Z=z+v*reach,Y=ground(X,Z)+lift;
    const at=(w,t)=>[X+r*(u*t*.51-v*w),Y-.049+H*t*(.89+.22*Math.sin(a*7)),Z+r*(v*t*.51+u*w)];
    const col=i%3,tint=burgundy?[1.92,.16,.45]:[.92,1.16,.59];
    b.quad(at(-.49,0),at(.49,0),at(.49,1),at(-.49,1),
      [u*.831,.556,v*.831],uv.map(([s,t])=>[(col+.02+.96*s)/4,.012+.48*t]),tint);
  }
}

export function islandBed(e,island,y,edge){
  const {ground,panel,walls}=e,{x,z}=island;
  const n=edge.length;
  // Concentric strips take their outer levels directly from the slope.
  // Ease the crown towards the basin and close all gaps under the coping.
  const at=(i,r,h)=>{
    const t=i*Math.PI*2/n,u=x+r*Math.cos(t),v=z+r*Math.sin(t);
    return [u,ground(u,v)+h,v];
  };
  const strips=[
    [5.34,-.28,5.34,.18,'plain','#b8a484'],
    [5.34,.18,5.31,.231,'plain','#d3c0a5'],
    [5.31,.231,5.1,.231,'white','#ecdcc3'],
    [5.1,.231,5.06,.163,'plain','#9b8673'],
    [5.06,.163,4.99,.145,'plain','#604322'],
    [4.99,.145,4.93,.41,'hedge','#8ca453'],
    [4.93,.41,4.75,.552,'hedge','#9fb665'],
    [4.75,.552,4.38,.573,'hedge','#a3b863'],
    [4.38,.573,4.13,.454,'hedge','#9fba71'],
    [4.13,.454,4.01,.181,'hedge','#7d9447'],
    [4.01,.181,3.45,.172,'plain','#695134']
  ];
  for(let i=0;i<n;i++){
    const a=(i+.5)*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a);
    walls.push([...edge[i],...edge[(i+1)%n]]);
    for(const [r,h,R,H,m,col] of strips){
      const norm=Math.hypot(r-R,h-H),side=(H-h)/norm;
      panel(m,[at(i,r,h),at(i,R,H),at(i+1,R,H),at(i+1,r,h)],
        [c*side,(r-R)/norm,s*side],col);
    }
    yueFringe(e,x+c*4.5,z+s*4.5,i,.39,.42,false,.231);
    const on=(j,Y)=>{const [u,,v]=at(j,3.49,0);return [u,Y,v]};
    for(const h of [-.347,-.137,.018]){
      if(y+h<at(i,3.49,0)[1])continue;
      panel('plain',[on(i,y+h),on(i,y+h+.03),on(i+1,y+h+.03),on(i+1,y+h)],
        [c,0,s],'#897158');
    }
  }
}

// Use the same material as the perimeter walls. Pale masonry returns
// and dark tile risers connect the ends of the three level shelves.
export function pondEdges(e,pools,levels,plants){
  const {ground,box,rail,panel}=e;
  const buff='#deccab',sand='#b39c74',tile='#877658';
  const wall=(a,b,y,width,rise,c,m='plain')=>rail(a,b,y,width,rise,c,m);
  for(let j=0;j<2;j++){
    const x=j?-919.15:-928.15,z=j?670.32:670.19,Z=j?682.51:677.92;
    const y=levels[j],lo=levels[j+1],step=(y-lo)/3;
    box('plain',x,lo-.4,(z+Z)/2,.855,y-lo+.452,Z-z,sand);
    for(let i=0;i<3;i++){
      const X=x-.26+.26*i;
      box('plain',X,lo-.16,(z+Z)/2,.264,.267+(2-i)*step,Z-z,tile);
      box('white',X,lo+.105+(2-i)*step,(z+Z)/2,.277,.066,Z-z,buff);
    }
    for(const v of [z+.37,Z-.39]){
      box('plain',x,lo-.52,v,1.13,y-lo+1.08,.825,buff);
      box('plain',x,y+.555,v,1.215,.104,.923,sand);
    }
    for(const v of [z+2.4,z+4.44,z+6.49]){
      box('plain',x,lo-.21,v,.513,y-lo+.764,.461,buff);
    }
    // A pierced balustrade above the low dividers.
    for(const h of [.246,.493])box('plain',x,y+h,z+3.45,.264,.121,6.26,sand);
  }
  // Low continuous paved walk around the upper and southern shores.
  // Vary the width of the outer margin to keep the existing roads clear.
  const walk=(p,q)=>{
    const [a,b]=p,[c,d]=q;
    const at=(u,t)=>{
      const x=a+(c-a)*u,z=b+(d-b)*u-t;
      return [x,ground(x,z)+.052,z];
    };
    const n=Math.ceil(Math.hypot(c-a,d-b)/.84);
    for(let j=0;j<n;j++){
      const l=j/n,r=(j+1)/n;
      panel('pave',[at(l,0),at(r,0),at(r,2.12),at(l,2.12)],[0,1,0],'#c5ae91');
      panel('plain',[at(l,2.12),at(r,2.12),at(r,2.28),at(l,2.28)],[0,1,0],'#dfc69f');
      const [x,,z]=at(l,2.74);
      yueFringe(e,x,z,j,.49,.61+.26*Math.sin(x)**2,j%7===1);
    }
  };
  const rim=[...pools[0].slice(0,4),...pools[1].slice(0,3),...pools[2].slice(0,4)];
  for(let i=1;i<rim.length;i++)walk(rim[i-1],rim[i]);
  for(const [j,p]of pools.entries()){
    const y=levels[j];
    for(const [i,a]of p.entries()){
      const b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);
      if(Math.abs(dx)<.01&&Math.abs(dz)>4)continue;
      const n=[dz/L,-dx/L];
      wall(a,b,y-.126,.423,.114,tile);
      wall(a,b,y+.164,.423,.064,buff);
      const upper=a[1]<673&&b[1]<673;
      if(!upper){
        const P=(p,r)=>{const x=a[0]+dx*p+n[0]*r,z=a[1]+dz*p+n[1]*r;return [x,ground(x,z)+.111,z]};
        for(let k=0;k<5;k++){
          const p=k/5,q=(k+1)/5;
          panel('hedge',[P(p,.1),P(p,1.28),P(q,1.28),P(q,.1)],[0,1,0],'#76904a');
        }
        for(let k=.18;k<L;k+=.482){
          const t=.77+.172*Math.sin(i+k);
          yueFringe(e,a[0]+dx*k/L+n[0]*t,a[1]+dz*k/L+n[1]*t,i+k,.61,.72+.38*Math.sin(k)**2,k>1&&j!==1);
        }
      }
    }
  }
  for(const [x,z,s]of [[-938.57,671,.91],[-938.65,667,.86],[-930.54,680.81,.94],[-925,683,.81],[-913,664.9,.74],[-908,675.6,.85]])
    plants.push({x,z,k:0,s,crown:1,stretch:1.05});
  for(const [x,z,s]of [[-931.6,665.68,1.04],[-935.4,665.36,.96],[-929.76,664.24,.93]])
    plants.push({x,z,k:1,s});

}
