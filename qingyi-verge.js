// North shoulder of 绿怡南路 between 福怡路 and the median booth.
// Registered to the painted row by the booth. See docs/qingyi-verge.md.
import {entryParking} from './qingyi-entry.js';

const left=-451.3,right=-370.7,step=3.1;
const axis=x=>88.7-(x+185.6)*1.5/291.3;
const blue=[.019,.034,.083],ink=[.021,.023,.027],silver=[.413,.41,.402],white=[.748,.717,.676];
const cars=[
  [2,blue,1],[3,ink],[4,[.61,.56,.044],1],[5,silver],[6,[.118,.073,.041],1],[7,white,1],[8,silver],
  [11,silver],[14,silver],[15,ink,0,true],[19,silver,1],[21,ink],[25,silver,1]
];
export const vergeCut=(x,z)=>x>=left&&x<=right&&z<89;
export const vergeBay=(x,z)=>vergeCut(x,z)&&axis(x)-z>4.996&&axis(x)-z<=10.72;

export function vergePlan(D){
  if(!D.qiJunction||D.qiVerge||D.roads[6]?.[5]?.join()!=='-7128,912,-4929,889,-4769,902,-1856,887')return D;
  const stale=new Set([-4431,-4369,-4307,-4183]);
  const paint=new Map(D.qiBays.paint),row=cars.map(([i,c,parkModel=0,reverse])=>{
    const x=left+(i+.5)*step,v=[Math.round(x*10),Math.round(10*(axis(x)-7.86)),4,reverse?1:315];
    paint.set(v,{c,parkModel});
    return v;
  });
  const roots=[];
  let next=0;
  const items=D.items.map(t=>{
    const [X,Z,k,a]=t,x=X/10;
    if(x<left||x>=right||Z<805||Z>862)return t;
    if(k===4&&a===472&&stale.delete(X))return row[next++];
    if(k===3&&a===472){
      const u=X===-4408?-448.6:-403.4;
      return [10*u,Math.round(10*(axis(u)-11.38)),k,a];
    }
    if(k!==0&&k!==2)return t;
    // The largest root flare is visible beyond the black saloon.
    const u=X===-4015?-399.6:x;
    const v=k===0?11.92:Math.abs(u+399.6)<2.6?14.21:13.31;
    const q=[Math.round(10*u),Math.round(10*(axis(u)-v)),k,a];
    if(k===0&&[-4015,-3945,-3895,-3834].includes(X))roots.push(q);
    return q;
  });
  if(stale.size||roots.length!==4)return D;
  items.push(...row.slice(next));
  return {...D,items,qiVerge:{cars:row,roots},qiBays:{...D.qiBays,paint}};
}
export function vergePaving(W){
  entryParking(W,left,26,-1,step);
}

// Carry the grate with the kerb when a parking row widens the street.
// Sample the actual outer triangle of each half stall, keeping clear
// of the white stripe even at the two closely spaced grates.
export function vergeInlet(ground,batch,emit,d,side){
  const south=side>0;
  if(south?d!==370.5:d!==292.5&&d!==316.5)return false;
  const centre=south?-363.4+6.5*step:left+(d===292.5?9.5:17.5)*step;
  const height=(x,t)=>ground(x,axis(x)+side*t);
  for(const half of south?[-1,1]:[1]){
    const a=centre+(half-1)*step/4,b=a+step/2,outer=10.72;
    const y=height(a,outer),slope=(height(b,outer)-y)/(b-a);
    // entryParking reverses the winding in the southern row, which
    // puts the third vertex at the inner right there.
    const edge=south?b:a;
    const fall=(height(edge,4.96)-height(edge,outer))/(outer-4.96);
    const point=(u,v)=>{
      const x=centre+half*.572-side*u;
      return [x,y+(x-a)*slope+v*fall+.157,axis(x)+side*(outer-v)];
    };
    emit(batch,point,d+(half-1)*.45,side);
  }
  return true;
}

// At the open spaces the roots fan over bare earth, stopping short
// of the kerb. The leftmost tree has a much broader, tangled skirt.
export function vergeRoots({ground,buf,lin,rng},trees){
  for(const [X,Z] of trees){
    const x=X/10,z=Z/10,s=X===-3996?1:.63;
    const random=rng(7111-X),mesh=buf('plain',x,z);
    const colours=['#69513c','#836549','#644a36','#795d44'].map(c=>lin(c));
    const radial=(a,r,w=0)=>[x+1.64*s*(r*Math.cos(a)-w*Math.sin(a)),z+.92*s*(r*Math.sin(a)+w*Math.cos(a))];
    const oval=(angle,r,h)=>{
      const [u,v]=radial(angle,r);
      return [u,ground(u,v)+h,v];
    };
    const n=s===1?22:13;
    // Raised earth under the larger roots. Use a buried outer edge so
    // the mound blends into the original sloping turf.
    const rim=Array.from({length:n},(_,i)=>{
      const a=i*Math.PI*2/n;
      return [oval(a,.076,.268*s),oval(a,.49,.102*s),oval(a,.91+random()*.109,-.054)];
    });
    const uv=[[0,0],[0,1],[1,1],[1,0]];
    const soil=lin('#493829');
    for(let i=0;i<n;i++){
      const a=rim[i],b=rim[(i+1)%n];
      for(let k=0;k<2;k++)mesh.quad(a[k],a[k+1],b[k+1],b[k],[0,1,0],uv,soil);
    }
    // Cross sections share the ridge and both lower edges. A short
    // lateral root forks off every other ridge about midway down.
    function strand(angle,scale,start,end,bend){
      const paint=colours[Math.floor(random()*colours.length)];
      let last;
      for(let j=0;j<=5;j++){
        const t=j*.2,r=start+t*(end-start);
        const off=bend*t+.028*Math.sin(t*8),w=(.071-.062*t)*scale;
        const h=s*(.081+.39*(1-r)**2+.096*(1-t))-.124*t**5;
        const row=[-1,0,1].map(k=>{
          const [u,v]=radial(angle,r,off+w*k);
          return [u,ground(u,v)+h-(k===0?0:.15*s*(1-t)+.071),v];
        });
        if(last)for(let k=0;k<2;k++){
          const a=last[k],b=row[k],c=row[k+1];
          const u=b[0]-a[0],h=b[1]-a[1],v=b[2]-a[2];
          const U=c[0]-a[0],H=c[1]-a[1],V=c[2]-a[2];
          const normal=[h*V-v*H,v*U-u*V,u*H-h*U],length=Math.hypot(...normal);
          const inverse=Math.sign(normal[1])/length;
          mesh.quad(a,b,c,last[k+1],normal.map(t=>t*inverse),uv,paint,undefined,
            k?[1,.96,.52,.58]:[.56,.49,.93,1]);
        }
        last=row;
      }
    }
    for(let i=0;i<n;i++){
      const a=(i+random()*.38)*Math.PI*2/n;
      const bend=random()*.26-.13;
      strand(a,.89+random()*.39,.108,.88+random()*.13,bend);
      if(i%2===0)strand(a+bend*.43,.57,.32,.81+random()*.176,bend+(i%4?.17:-.17));
    }
  }
}
