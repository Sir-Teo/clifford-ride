import {inlet} from './road-wear.js';
import {lin} from './mesh-buffer.js';
// Four square piers, joined in pairs. The panel seams and warm globes
// share the stone and light batches under the twin sails.
function pier({box,buf,ground,mats},x,z,base){
  const cream='#ecdbb1',side=.348;
  box('plain',x,ground(x,z)-.06,z,.909,base-ground(x,z)+.06,.909,cream);
  box('plain',x,base-.036,z,.929,.063,.929,'#e3d0a3');
  box('plain',x,base,z,.696,3.214,.696,cream);
  box('plain',x,base+3.17,z,.766,.136,.766,'#d6c69e');
  box('plain',x,base+3.298,z,.897,.224,.897,cream);
  const stone=buf(mats.lakeStone?'lakeStone':'plain',x,z);
  for(const [u,v] of [[0,1],[1,0],[0,-1],[-1,0]]){
    const row=(l,r,b,t,d,c)=>{
      const p=(a,h)=>[x+u*d+v*a,base+h,z+v*d-u*a];
      stone.quad(p(l,b),p(r,b),p(r,t),p(l,t),[u,0,v],
        [[0,0],[r-l,0],[r-l,t-b],[0,t-b]],c);
    };
    row(-.181,.181,.191,2.523,side+.003,[.173,.129,.085]);
    for(let i=0;i<8;i++){
      const h=.207+.285*i,l=.346+.066*Math.sin(x+z*.7+i*3.4+v*2);
      row(-.171,.171,h,h+.277,side+.006,[l,l*.804,l*.64]);
    }
  }
}

const uv=[[0,0],[1,0],[1,1],[0,1]];
function lamp({cyl,box,mats,buf},x,y,z,dx,dz,warm){
  const metal='#34322c',U=x+dx*.644,V=z+dz*.644;
  const light=mats.lakeDownlight?'lakeDownlight':'white',tone=warm?'#f3dca1':'#f1eee3';
  box('metal',x+.374*dx,y-.349,z+.374*dz,.135,.21,.135,metal);
  box('metal',x+.54*dx,y-.269,z+.54*dz,dx?.265:.044,.044,dz?.265:.044,metal);
  cyl('metal',U,y-.267,V,.045,.122,metal,4);
  // Join the lamp bands at their rims. Only the neck and crown close
  // the shell. Four flat straps follow the slope of the lower lens.
  const glass=buf(light,U,V),iron=buf('metal',U,V),dark=lin(metal),lit=lin(tone);
  const point=(i,r,h)=>[U+r*Math.cos(i*Math.PI/4),y+h,V+r*Math.sin(i*Math.PI/4)];
  // The pale globes in the two street views have a continuous highlight.
  // Share the two rings of each lens and use radial normals at the seams.
  for(let i=0;i<8;i++){
    const u=Math.cos(i*Math.PI/4),v=Math.sin(i*Math.PI/4),k=glass.nv;
    for(const [r,h] of [[.104,-.106],[.154,-.016],[.154,.016],[.076,.125]]){
      const l=Math.hypot(r,h);
      glass.v(U+r*u,y+h,V+r*v,r*u/l,h/l,r*v/l,0,0,...lit);
    }
    const j=i===7?k-28:k+4;
    glass.tri(k,k+1,j+1,k,j+1,j,k+2,k+3,j+3,k+2,j+3,j+2);
    const a=(i+.5)*Math.PI/4,c=Math.cos(a),s=Math.sin(a);
    function band(r,h,R,H){
      const l=Math.hypot(H-h,r-R),k=(H-h)/l;
      iron.quad(point(i,r,h),point(i,R,H),point(i+1,R,H),point(i+1,r,h),
        [c*k,(r-R)/l,s*k],uv,dark);
    }
    band(.031,-.145,.104,-.106);
    band(.154,-.016,.154,.016);
    if(i%2===0){
      const p=(r,h,d)=>[U+c*r-s*d,y+h,V+s*r+c*d];
      iron.quad(p(.1,-.108,-.014),p(.15,-.015,-.014),p(.15,-.015,.014),p(.1,-.108,.014),
        [.88*c,-.47,.88*s],uv,dark);
    }
  }
  cyl('metal',U,y+.125,V,.076,.022,metal,8,.048);
}

export function sailGate(site,floor){
  const {box,solid}=site;
  for(const side of [-1,1]){
    const x=384+side*3.33,a=859.09,b=862.09;
    const base=floor(x,b)+1.075;
    for(const z of [a,b])pier(site,x,z,base);
    box('plain',x,base-1.425,(a+b)/2,.454,1.409,b-a,'#e6d3a8');
    solid(x,(a+b)/2,.929,b-a+.909);
    lamp(site,x,base+2.979,b,0,1,side>0);
    if(side>0)lamp(site,x,base+2.979,b,1,0,false);
  }

  // The visible wheel sits at the hedge end in the head-on view.
  for(const [i,z] of [862.439,863.237].entries()){
    const x=388.19,y=floor(x,z),blue=i?'#345b92':'#214a88';
    const b=site.buf(site.mats.lakeStone?'lakeStone':'plain',x,z);
    const paint=lin(blue),lip=lin('#152f56'),tyre=lin('#2d3135');
    const ring=(w,d,h)=>[[-w,d],[w,d],[w,-d],[-w,-d]].map(([u,v])=>[x+u,y+h,z+v]);
    const foot=ring(.23,.214,.021),body=ring(.27,.281,.821);
    const rim=ring(.314,.331,.874),lid=ring(.241,.246,.925);
    // A flared pull lip beneath the bevel replaces the separate grip.
    function sides(a,c,tint){
      for(let j=0;j<4;j++){
        const k=(j+1)%4,[u,v]=[[0,1],[1,0],[0,-1],[-1,0]][j];
        const d=(a[j][0]-c[j][0])*u+(a[j][2]-c[j][2])*v;
        const h=c[j][1]-a[j][1],l=Math.hypot(h,d);
        b.quad(a[j],a[k],c[k],c[j],[u*h/l,d/l,v*h/l],uv,tint);
      }
    }
    sides(foot,body,paint);
    sides(body,rim,lip);
    sides(rim,lid,paint);
    b.quad(...lid,[0,1,0],uv,paint);
    b.quad(...foot.reverse(),[0,-1,0],uv,lip);
    for(const s of [-1,1]){
      const X=x+.227,Z=z+s*.246,Y=floor(X,Z)+.071;
      const k=b.nv;
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3,u=Math.cos(a),v=Math.sin(a);
        for(const side of [-1,1]){
          const p=[X+.082*u,Y+.082*v,Z+side*.035];
          b.v(...p,u,v,0,0,0,...tyre);
          b.v(...p,0,0,side,0,0,...tyre);
        }
      }
      for(let j=0;j<6;j++){
        const a=k+j*4,c=k+(j+1)%6*4;
        b.tri(a,c,c+2,a,c+2,a+2);
        if(j>0&&j<5)b.tri(k+1,c+1,a+1,k+3,a+3,c+3);
      }
    }
    solid(x,z,.567,.599);
  }

  // West pier. The inlet sits on the brick crossing below the kerb,
  // distinct from the much smaller drain next to the east bins.
  const slots=[[-.425,-.275],[-.425,.275],[.425,.275],[.425,-.275]];
  const road=slots.map(([u,v])=>{
    const x=380.67+u,z=866.11+v;
    return [x,site.ground(x,z)+.191,z];
  });
  site.buf('kerb',380.67,866.11).quad(...road,[0,1,0],slots,[1,1,1],inlet);

  // Small rectangular drain between the last lid and the hedge.
  const grate=site.buf('metal',388.7,863.4);
  function strip(x,X,z,Z,h,c){
    const p=(a,b)=>[a,floor(a,b)+h,b];
    grate.quad(p(x,z),p(x,Z),p(X,Z),p(X,z),[0,1,0],uv,c);
  }
  strip(388.52,388.9,863.22,863.62,.0032,[.012,.011,.008]);
  const iron=[.116,.105,.077];
  for(let i=0;i<8;i++){
    const x=388.536+i*.047;
    strip(x,x+.019,863.23,863.61,.006,iron);
  }
  strip(388.53,388.89,863.4,863.43,.009,iron);
}
