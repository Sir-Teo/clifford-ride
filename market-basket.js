// Local coordinates inside the front basket. Two heads of 小白菜 on the
// left and mandarins in two layers on the right.
import * as T from './lib/three.module.min.js';

const {smoothstep}=T.MathUtils;
function surface(){
  const P=[],U=[],C=[],I=[];
  return {
    grid(rows,columns,point){
      const first=P.length/3;
      for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
        const u=i/columns,t=j/rows,[x,y,z,col]=point(u,t);
        P.push(x,y,z);U.push(u,t);C.push(col.r,col.g,col.b);
        if(i&&j){
          const a=first+(j-1)*(columns+1)+i-1,b=a+columns+1;
          I.push(a,a+1,b,b,a+1,b+1);
        }
      }
    },
    mesh(options){
      const g=new T.BufferGeometry();
      for(const [name,array,size] of [['position',P,3],['color',C,3],['uv',U,2]])
        g.setAttribute(name,new T.Float32BufferAttribute(array,size));
      g.setIndex(I);
      g.computeVertexNormals();
      return new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,...options}));
    }
  };
}

function texture(w,h,sample){
  const pixels=new Uint8Array(w*h*4);
  for(let i=0;i<w*h;i++){
    const [r,g,b]=sample((i%w+.5)/w,(Math.floor(i/w)+.5)/h);
    pixels.set([r,g,b,255],4*i);
  }
  const map=new T.DataTexture(pixels,w,h);
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return map;
}

export function greens(random){
  const bed=surface();
  for(const sign of [-1,1]){
    for(let i=0;i<9;i++){
      const outer=i/8,a=i*2.4+sign*.57;
      const height=.244+.114*outer+.03*random(),lean=.028+.063*outer;
      const green=new T.Color(['#639b2f','#4f972c','#48822e','#45732b'][i%4]);
      const petiole=new T.Color('#d8e799');
      bed.grid(18,8,(u,t)=>{
        const s=2*u-1,k=Math.abs(s);
        const blade=Math.max(0,Math.sin(Math.PI*Math.max(0,(t-.34)/.66)))**.47;
        const w=.012*(1-t**7)+.032*blade+.0003;
        const wave=Math.sin(a*4+t*24+s)*.0036+.0017*Math.cos(t*51);
        const across=s*w*(1+wave*16*blade);
        const radius=(.009+.018*outer)*(1-t)+lean*t*t+
          .008*Math.sin(5*t)-k*k*(.004*(1-t)+.012*blade)+k*k*wave*blade;
        const theta=a+.18*Math.sin(6*t+a),dx=Math.cos(theta),dz=Math.sin(theta);
        const x=-.079+dx*radius-dz*across,z=sign*.043+dz*radius+dx*across;
        const y=-.117+height*t-outer*.031*t**8+blade*k*wave;
        const c=petiole.clone().lerp(green,smoothstep(t+.13*k,.25,.6));
        c.multiplyScalar((.56+.48*t)*(.88+.25*outer)*(1-.26*k*k));
        return [x,y,z,c];
      });
    }
  }
  // Curved lateral veins fork from the pale rib. Both sides of a leaf
  // use the same map, with the ridges of the veins also catching the sun.
  const map=texture(128,256,(u,t)=>{
    const s=Math.abs(u*2-1),y=t*13-1.38*s-.41*s*s;
    const veins=Math.exp(-90*(y-Math.round(y))**2)*(1-s);
    const rib=Math.exp(-s*s*(24+205*t))*smoothstep(1-t,0,.28);
    const base=135+random()*14+7*Math.sin(t*64+u*21);
    const strength=veins*64+rib*74;
    return [Math.min(255,base+strength),base+.64*strength,Math.min(255,base+.78*strength)];
  });
  const leaves=bed.mesh({map,bumpMap:map,bumpScale:.001,roughness:.49});
  leaves.name='Market greens';
  return leaves;
}

export const pile=[
  ...[.038,.112].flatMap(x=>[-.073,0,.073].map(z=>[x,-.084,z,.036])),
  [.075,-.041,-.0365,.033],[.075,-.041,.0365,.033],[.135,-.022,0,.032]
];

export function mandarins(random){
  const fruit=surface();
  for(const [x,y,z,r] of pile){
    const orange=new T.Color().setHSL(.064+.029*random(),.93,.48+.075*random(),T.SRGBColorSpace);
    const stem=new T.Color('#62501c');
    const phase=6.28*random();
    const rotate=new T.Euler(.48*random()-.24,phase,.6*random()-.3);
    function point(u,t){
      const a=u*Math.PI*2,b=(t-.5)*Math.PI;
      const lobes=.019*Math.sin(9*a)*Math.sin(b)**4;
      const radius=Math.cos(b)*r*(1+lobes);
      const h=.95*r*Math.sin(b)*(1-.091*Math.sin(b)**24);
      const p=new T.Vector3(Math.cos(a)*radius,h,Math.sin(a)*radius).applyEuler(rotate);
      const c=orange.clone().lerp(stem,smoothstep(t,.85,1)*.5);
      let shade=.48+.57*smoothstep(p.y+y,-.122,-.035);
      // Fruit against the basket and neighbouring peels loses skylight.
      for(const [X,Y,Z,R] of pile)if(X!==x||z!==Z){
        const d=Math.hypot(x+p.x-X,y+p.y-Y,z+p.z-Z);
        shade*=.32+.68*smoothstep(d,R,R+.016);
      }
      return [x+p.x,y+p.y,z+p.z,c.multiplyScalar(shade)];
    }
    fruit.grid(12,18,(u,t)=>point(1-u,t));
    fruit.grid(2,10,(u,t)=>{
      const a=2*Math.PI*u,R=t===0?.0041+.0013*Math.cos(a*5):t===.5?.002:.0012;
      const p=new T.Vector3(R*Math.cos(a),.89*r+(t===0?.0005:t===1?.004:0),R*Math.sin(a)).applyEuler(rotate);
      return [x+p.x,y+p.y,z+p.z,stem];
    });
    if(y>-.08&&z!==0){
      const direction=z>0?-1:1;
      const tip=new T.Vector3(0,.89*r+.004,0).applyEuler(rotate);
      fruit.grid(9,4,(u,t)=>{
        const d=2*u-1,w=d*Math.sin(Math.PI*t)*.011;
        const l=.051*t;
        const h=.023*Math.sin(t*Math.PI*.74)+Math.abs(w)*.24;
        const c=new T.Color(d===0?'#95a74a':'#3a681f');
        return [x+tip.x+l*direction,y+tip.y+h,z+tip.z+w+.019*t,c];
      });
    }
  }
  const rind=texture(192,96,()=>{
    const v=132+random()*31-94*random()**12;
    return [v,v,v];
  });
  const bag=fruit.mesh({bumpMap:rind,bumpScale:.00038,roughness:.48});
  bag.name='Mandarins';
  return bag;
}

// Damp the stems about the basket floor. The exact spring solution keeps
// the same response on a 50 ms frame and on a high refresh rate display.
export function basketMotion(load){
  const base=new T.Vector3(-.079,-.117,0);
  load.geometry.translate(-base.x,-base.y,-base.z);
  load.position.copy(base);
  // Rock onto the outer stalks as the bicycle leans. The lower edge of
  // each petiole stays above the floor even during a hard stop.
  const feet=[],p=load.geometry.attributes.position;
  for(let i=0;i<p.count;i++)if(p.getY(i)<.001)feet.push(p.getX(i),p.getZ(i));
  const axis=()=>{
    let speed=0,angle=0;
    return (dt,target)=>{
      if(!dt){speed=angle=0;return 0}
      const a=angle-target,b=(speed+12*a)/17,d=17*dt;
      const e=Math.exp(-12*dt),c=Math.cos(d),s=Math.sin(d);
      const q=e*(a*c+b*s);
      speed=17*e*(b*c-a*s)-12*q;
      angle=target+q;
      return angle;
    };
  };
  const forward=axis(),side=axis();
  return (dt,acceleration=0,lean=0,pitch=0)=>{
    load.rotation.x=forward(dt,T.MathUtils.clamp(.009*acceleration-.7*pitch,-.055,.035));
    load.rotation.z=side(dt,T.MathUtils.clamp(.16*lean,-.039,.039));
    const x=Math.cos(load.rotation.x)*Math.sin(load.rotation.z),z=-Math.sin(load.rotation.x);
    let low=0;
    for(let i=0;i<feet.length;i+=2)low=Math.min(low,x*feet[i]+z*feet[i+1]);
    load.position.y=base.y-low;
  };
}
