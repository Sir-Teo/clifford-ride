// East side of the name stone. The arching planting hides the end of
// this branch, so the path returns to grass instead of assuming an exit.
const stations=[[1327.8,84.53],[1329.97,84.21],[1331.42,83.78],[1332.79,83.21],
  [1334.11,82.48],[1335.32,81.63],[1336.46,80.62]];
// Match the kerb first, then ease into the grade of the garden.
const rise=[.168,.123,.058,.058,.058,.058,.046];
export function pebbleLift(x,z){
  if(x<1327.8||x>1336.46||z<79||z>85)return 0;
  for(let i=1;i<stations.length;i++){
    const [u,v]=stations[i];
    if(u<x)continue;
    const [a,b]=stations[i-1],f=(x-a)/(u-a),d=z-b-f*(v-b);
    return d>=-1.58&&d<=-.18?rise[i-1]+f*(rise[i]-rise[i-1]):0;
  }
  return 0;
}

export function pebbleGarden({ground,buf,cyl,walls,lin}){
  const bed=buf('plain',1332,84),walk=buf('pave',1332,84);
  const tint=lin('#c3a275'),stone='#c4b7a0',dark='#393536';
  const at=(x,z,h)=>[x,ground(x,z)+h,z];
  const surface=(B,P,C,s)=>B.quad(...P,[0,1,0],P.map(([x,,z])=>[s*x,s*z]),C);
  let before;
  for(const [i,[x,z]] of stations.entries()){
    const point=(d,h)=>at(x,z+d,h),q=[point(-1.58,rise[i]),point(-.18,rise[i]),point(.1,rise[i]+.017),
      point(.12,.04),point(2.23,.043),point(4.2,.04)];
    if(i){
      for(let j=0;j<5;j++){
        if(i===1&&j>0)break;
        surface(j?bed:walk,[before[j],before[j+1],q[j+1],q[j]],
          j===0?[.76,.69,.6]:j<3?[.51,.46,.39]:tint,j<3?.73:2.2);
      }
    }
    before=q;
    if(!i)continue;
    const y=ground(x,z);
    cyl('plain',x,y-.042,z,.124,.591,stone,9);
    cyl('metal',x,y+.549,z,.111,.032,'#625c55',9);
    cyl('plain',x,y+.581,z,.128,.095,stone,9,.102);
    if(i===1)continue;
    // Flecks over the sandy ground. Interpolate the same sloping strip
    // so the larger stones stay inside the photographed border.
    for(let j=0;j<49;j++){
      const t=(j+.5)/49,p=x+(stations[i-1][0]-x)*t;
      const q=z+(stations[i-1][1]-z)*t+.26+(j*73+i*17)%97*.039;
      const r=.023+.008*((i+j)%5);
      surface(bed,[at(p-r,q,.058),at(p,q+r,.062),at(p+r,q+.37*r,.059),at(p+.12*r,q-r,.058)],
        [[.49,.31,.16],[.72,.55,.36],[.29,.22,.12],[.78,.63,.45]][j%4],1);
    }
    const [u,v]=stations[i-1];
    walls.push([u,v,x,z]);
    const chain=(t,h)=>at(u+(x-u)*t,v+(z-v)*t,.51-.84*t*(1-t)+h);
    for(let k=0;k<8;k++){
      const a=k/8,b=(k+1)/8;
      bed.quad(chain(a,0),chain(b,0),chain(b,.027),chain(a,.027),[0,0,1],
        [[0,0],[1,0],[1,1],[0,1]],lin(dark));
    }
  }
  for(const [x,z,r] of [[1330.22,85.83,.38],[1333.25,85.31,.17],[1335.1,85.4,.47],
    [1335.81,84.96,.33],[1336.36,84.61,.26]]){
    const y=ground(x,z);
    cyl('plain',x,y-.155,z,r,.155+.44*r,'#84735f',7,r*.911);
    cyl('plain',x,y+.44*r,z,r*.911,.36*r,'#998a79',7,r*.46);
  }
}
