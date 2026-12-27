// Fang, November 2011. The green backing has a low wave above a
// rectangular cream stone and two lines of dark bronze lettering.
import {MeshStandardMaterial} from './lib/three.module.min.js';

const X=1307.48,Z=189.54,radius=5.24;
const edge=a=>[X+radius*Math.cos(a),Z+radius*Math.sin(a)];
const tau=2*Math.PI;
export function horizonBed(x,z){
  return (x>1301&&x<1311&&z>249&&z<265)||
    (x>1299&&x<1316&&z>181&&z<198&&Math.hypot(x-X,z-Z)<7.38)||
    (x>1297&&x<1318&&z>206&&z<213.6);
}

function marker({ground,cv,tx,buf,mats,box,lin,walls,night,compact}){
  const x=1310.79,z=184.24,y=ground(x,z)+.056,angle=Math.PI-.39,c=Math.cos(angle),s=Math.sin(angle);
  const P=(u,h,d)=>[x+c*u+s*d,y+h,z-s*u+c*d];
  const block=(u,h,d,w,H,D,col,m='plain')=>box(m,...P(u,h,d),w,H,D,col,angle);
  const stone='#eee9d8';
  block(0,-.27,.02,2.62,1.84,.36,stone);
  block(0,-.31,.01,2.72,.42,.426,'#b8ac92');
  block(0,1.57,.023,2.63,.046,.37,'#faf4e4','white');
  for(const d of [-1,1])block(d*1.206,.091,.205,.133,1.419,.048,'#e4decd');
  block(0,1.451,.203,2.33,.059,.055,'#d5cfbd');
  const crest=u=>1.949+.044*Math.sin(u*7.25+.47);
  const green=buf('plain',x,z);
  for(let j=0;j<24;j++){
    const a=-1.73+j*.1,b=a+.1,A=crest(a),B=crest(b);
    const quad=(p,n,colour)=>green.quad(...p,n,p.map(([u,h,v])=>[(u+v)*.64,h*.67]),lin(colour));
    for(const [d,k] of [[-.183,1],[-.392,-1]]){
      quad([P(a,-.37,d),P(b,-.37,d),P(b,B,d),P(a,A,d)],[s*k,0,c*k],'#57998b');
    }
    quad([P(a,A,-.183),P(b,B,-.183),P(b,B,-.392),P(a,A,-.392)],[0,1,0],'#82b7a8');
  }
  for(const [u,k] of [[-1.73,-1],[.67,1]]){
    const h=crest(u);
    green.quad(P(u,-.37,-.392),P(u,-.37,-.183),P(u,h,-.183),P(u,h,-.392),
      [k*c,0,-k*s],[[0,0],[.18,0],[.18,1],[0,1]],lin('#498778'));
  }
  const [canvas,g]=compact?cv(160,96):cv(480,288);
  if(!compact)g.scale(3,3);
  g.fillStyle=stone;g.fillRect(0,0,160,96);
  g.fillStyle='#ad9b79';g.fillRect(26,54,108,1.5);
  g.textAlign='center';g.textBaseline='middle';
  function line(text,spacing,height,font){
    g.font=font;
    [...text].forEach((letter,i)=>{
      const u=80+(i-(text.length-1)/2)*spacing;
      g.fillStyle='#b8a793';g.fillText(letter,u+1.1,height+1.7);
      g.fillStyle='#513a21';g.fillText(letter,u,height);
    });
  }
  line('天湖居',40,34,'bold 30px "Songti SC","Noto Serif SC",serif');
  line('HORIZON',15.7,68,'bold 15px Georgia,serif');
  const tex=tx(canvas);
  const m=mats.horizonName=new MeshStandardMaterial({map:tex,roughness:.75,
    emissive:0xffddaa,emissiveMap:tex,emissiveIntensity:0});
  night.push([m,.31]);
  buf('horizonName',x,z).quad(P(-1.11,.115,.207),P(1.11,.115,.207),
    P(1.11,1.447,.207),P(-1.11,1.447,.207),[s,0,c],[[0,0],[1,0],[1,1],[0,1]],[1,1,1]);
  const corners=[[-1.73,-.392],[1.31,-.392],[1.31,.234],[-1.73,.234]].map(([u,d])=>P(u,0,d));
  for(let i=0;i<4;i++){
    const [x,,z]=corners[i],[a,,b]=corners[(i+1)%4];
    walls.push([x,z,a,b]);
  }
}

// The aerial resolves a turquoise ring and a much paler centre in the
// island. Keep the water horizontal despite the fall across the circle.
function basin({ground,buf,walls,cyl,lin}){
  const n=64;
  const y=Math.max(...Array.from({length:n},(_,i)=>ground(...edge(i*tau/n))))+.036;
  const b=buf('plain',X,Z),pool=buf('yueWater',X,Z);
  const P=(a,r,h)=>[X+r*Math.cos(a),y+h,Z+r*Math.sin(a)];
  const profile=[[5.18,-1.81],[5.18,-.057,0],[5.24,-.057,1],[5.24,.112,2],
    [5.21,.143,3],[4.917,.143,2],[4.883,.108,3],[4.883,-.109,4]];
  const hues=['#8e8979','#675954','#d4c7ac','#eee6cd','#497573'].map(lin);
  for(let i=0;i<n;i++){
    const a=tau*i/n,B=tau*(i+1)/n,t=(a+B)/2;
    walls.push([...edge(a),...edge(B)]);
    for(let k=1;k<profile.length;k++){
      const [r,h]=profile[k-1],[R,H,j]=profile[k],l=Math.hypot(R-r,H-h);
      const normal=[Math.cos(t)*(H-h)/l,(r-R)/l,Math.sin(t)*(H-h)/l];
      const q=[P(a,r,h),P(B,r,h),P(B,R,H),P(a,R,H)];
      const s=1-(i%5)*.021;
      b.quad(...q,normal,q.map(([x,y,z])=>[(x+y)*.71,(y+z)*.57]),hues[j],undefined,[s,s,s,s]);
    }
    for(const [r,R,col] of [[.411,2.32,'#afccc2'],[2.32,4.35,'#4d9693'],[4.35,4.93,'#357676']]){
      const q=[P(a,r,0),P(B,r,0),P(B,R,0),P(a,R,0)];
      pool.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.33,z*.33]),lin(col));
    }
  }
  cyl('plain',X,y-.14,Z,.655,.25,'#d3cec0',32,.509);
  cyl('metal',X,y+.11,Z,.294,.04,'#807560',20);
}

// A clipped hedge on the rise beside the vestibule. Follow the slope
// at the front and rear separately so the downhill roots remain buried.
function border({buf,ground,lin},x,X,z,w){
  const b=buf('hedge',x,z),n=Math.ceil((X-x)/.71);
  const p=i=>{
    const u=x+(X-x)*i/n,h=.57+.035*Math.cos(5.1*i);
    return [[-w,-.12],[-w,h-.13],[-w*.74,h],[w*.74,h],[w,h-.13],[w,-.12]]
      .map(([d,y])=>[u,ground(u,z+d)+y,z+d]);
  };
  const green=lin('#acbf87');
  for(let i=0;i<n;i++){
    const a=p(i),beyond=p(i+1);
    for(let j=0;j<5;j++){
      const q=[a[j],a[j+1],beyond[j+1],beyond[j]],angle=j*Math.PI/4;
      b.quad(...q,[0,Math.sin(angle),-Math.cos(angle)],q.map(([x,y,z])=>[x,z+y]),green,
        undefined,[j?.92:.35,j===4?.35:1,j===4?.35:1,j?.92:.35]);
    }
  }
  for(const i of [0,n]){
    const a=p(i);
    b.quad(a[0],a[1],a[4],a[5],[i?1:-1,0,0],[[0,0],[0,.58],[1,.58],[1,0]],green);
    b.quad(a[1],a[2],a[3],a[4],[i?1:-1,0,0],[[0,.58],[0,.72],[1,.72],[1,.58]],green);
  }
}

export function horizonCourt(env){
  marker(env);
  basin(env);
  border(env,1286.44,1304.14,212.29,.44);
  border(env,1310.21,1327.58,212.56,.44);
}

export function horizonPlants(plants){
  for(const [x,z,s] of [[1303.33,184.95,.93],[1313.30,187.36,1.01],
    [1302.41,193.03,.88],[1312.1,193.79,.84],[1301.10,210.36,.82],[1313.85,210.32,.87]]){
    plants.push({x,z,k:1,s,horizonEntry:true});
  }
  // Low greenery against the garden-facing plinth.
  for(let i=-16;i<=16;i++){
    const u=i*.86;
    plants.push({x:1307.6+u,z:250.31-.021*u*u,k:2,s:.79+.18*Math.cos(i*2.91),
      c:i%8?[.89,1.17,.64]:[1.89,.62,.59]});
  }
  for(let j=0;j<60;j++){
    const a=tau*j/60,r=5.92+.21*Math.sin(j*1.73);
    const x=X+r*Math.cos(a),z=Z+r*Math.sin(a);
    if(x>1308.89&&x<1313.02&&z<185.6)continue;
    plants.push({x,z,k:2,s:.61+.13*Math.cos(1.61*j),c:j%6?[.84,1.15,.61]:[1.85,.62,.51]});
  }
  for(const d of [-1,1])for(let j=0;j<15;j++){
    const x=1307.16+d*(3.39+j*.86),z=211.39+.16*Math.cos(j*2.58);
    plants.push({x,z,k:2,s:.67+.33*Math.sin(2.3*j),c:j%5?[.82,1.12,.61]:[1.76,.44,.54]});
  }
}

// The north panes look across the planted island. Project the reflected
// sightline onto its two rows of palms. The screen is an approximation
// for the glazing, without a second scene render or extra picture map.
export function horizonGlass({mats,night}){
  if(!mats?.foyer)return;
  const m=mats.horizonGlass=mats.foyer.clone();
  m.roughness=.184;
  m.metalness=.22;
  m.emissive.setHex(0xffdfac);
  m.emissiveIntensity=0;
  night.push([m,.42]);
  m.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>',
      '#include <common>\nvarying vec3 facade;varying vec2 pane;').replace('#include <begin_vertex>',
      '#include <begin_vertex>\nfacade=position; pane=uv;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`
      #include <common>
      varying vec3 facade;
      varying vec2 pane;
      float palmShade(vec2 point){
        float trunk=(1.-smoothstep(.14,.27,abs(point.x)))*step(point.y,0.);
        vec2 p=point*vec2(.76,1.);
        float a=atan(p.x,p.y);
        float edge=1.55+.17*sin(9.*a)+.25*cos(17.*a)+.16*sin(43.*a);
        return max(trunk,1.-smoothstep(edge-.19,edge+.12,length(p)));
      }
    `).replace('#include <emissivemap_fragment>',`
      vec3 V=normalize(facade-cameraPosition);
      vec3 R=reflect(V,inverseTransformDirection(normal,viewMatrix));
      vec2 q=facade.xy+R.xy*(facade.z-209.95)/max(.16,-R.z);
      vec2 p=facade.xy+R.xy*(facade.z-189.54)/max(.16,-R.z);
      float tree=max(palmShade(q-vec2(1301.1,32.49)),palmShade(q-vec2(1313.85,33.02)));
      tree=max(tree,max(palmShade(p-vec2(1302.5,34.29)),palmShade(p-vec2(1313.,35.85))));
      float sky=smoothstep(32.2,38.,p.y);
      diffuseColor.rgb*=mix(vec3(.61,.72,.66),vec3(1.3,1.17,1.25),sky)*(1.-tree*.57);
      float edge=min(min(pane.x,1.-pane.x),min(pane.y,1.-pane.y));
      diffuseColor.rgb*=.71+.29*smoothstep(.015,.116,edge);
      float light=(1.-smoothstep(.025,.044,abs(pane.y-.798)))*smoothstep(.055,.135,edge);
      totalEmissiveRadiance*=(.061+.42*light+.056*(1.-pane.y))*(1.-.56*tree);
    `);
  };
}
