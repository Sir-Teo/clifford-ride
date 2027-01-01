// Fang, November 2011. The green backing has a low wave above a
// rectangular cream stone and two lines of dark bronze lettering.
import {pebbleGarden} from './tianhu-pebbles.js';
import {palmStrip,approachX,markerZ,onPalmStrip} from './tianhu-verge.js';
import {MeshStandardMaterial} from './lib/three.module.min.js';

const X=1307.48,Z=189.54,radius=5.24;
const edge=a=>[X+radius*Math.cos(a),Z+radius*Math.sin(a)];
const tau=2*Math.PI;
export function horizonBed(x,z){
  return (x>1329.6&&x<1337&&z>80&&z<88.3)||onPalmStrip(x,z)||(x>1301&&x<1311&&z>249&&z<265)||
    (x>1299&&x<1316&&z>181&&z<198&&Math.hypot(x-X,z-Z)<7.38)||
    (x>1297&&x<1318&&z>206&&z<213.6);
}

function marker({ground,cv,tx,buf,mats,box,lin,walls,night,compact}){
  const x=approachX(markerZ),z=markerZ,y=ground(x,z)+.48,angle=Math.PI+.0113,c=Math.cos(angle),s=Math.sin(angle);
  const P=(u,h,d)=>[x+c*u+s*d,y+h,z-s*u+c*d];
  const block=(u,h,d,w,H,D,col,m='plain')=>box(m,...P(u,h,d),w,H,D,col,angle);
  const stone='#eee9d8';
  block(0,-.27,.02,2.62,1.84,.36,stone);
  block(0,-.64,.01,2.72,.75,.426,'#b8ac92');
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
function basin({ground,buf,walls,cyl,lin,compact}){
  const n=64;
  const y=Math.max(...Array.from({length:n},(_,i)=>ground(...edge(i*tau/n))))+.036;
  const b=buf('plain',X,Z),pool=buf('yueWater',X,Z);
  const P=(a,r,h)=>[X+r*Math.cos(a),y+h,Z+r*Math.sin(a)];
  const profile=[[5.18,-1.81],[5.18,-.057,0],[5.24,-.057,1],[5.24,.112,2],
    [5.21,.143,3],[4.917,.143,2],[4.883,.108,3],[4.883,-.109,4]];
  const hues=['#8e8979','#675954','#d4c7ac','#eee6cd','#497573'].map(lin);
  // Only the annulus outside the raised pool is visible.
  for(const [r,R,col] of [[2.4,4.35,'#4d9693'],[4.35,4.93,'#357676']]){
    const start=pool.nv,c=lin(col);
    for(let i=0;i<n;i++)for(const d of [r,R]){
      const [x,h,z]=P(tau*i/n,d,0);
      pool.v(x,h,z,0,1,0,x*.33,z*.33,...c);
    }
    for(let i=0;i<n;i++){
      const a=start+i*2,k=start+(i+1)%n*2;
      pool.tri(a,k,k+1,a,k+1,a+1);
    }
  }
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
  }
  // The steps visible between the stone pots in the May 2017 panorama
  // end inside the pots. Leave out the hidden sectors and internal caps.
  const facets=compact?3:5,water=lin('#78bcbf');
  const upper=(x,z)=>pool.v(x,y+.685,z,0,1,0,x*.33,z*.33,...water);
  const centre=upper(X,Z),count=4*(facets+1);
  for(let j=0;j<count;j++)pool.tri(centre,centre+1+(j+1)%count,centre+1+j);
  const face=lin('#383939'),lip=lin('#777567'),wet=lin('#395a55');
  for(let i=0;i<4;i++){
    const angle=j=>i*tau/4+.20+(tau/4-.40)*j/facets;
    for(let k=0;k<10;k++){
      const r=2.46-.027*k,h=.0685*k,H=h+.0685;
      for(let j=0;j<=facets;j++){
        const a=angle(j),c=Math.cos(a),s=Math.sin(a),v=b.nv;
        const point=(d,l,n,m,t)=>b.v(X+d*c,y+l,Z+d*s,c*n,m,s*n,j*.57,l,...t);
        if(k===9)upper(X+r*c,Z+r*s);
        point(r,k?h:-.05,1,0,face);
        point(r,H,1,0,Math.abs(j-facets/2)<1?wet:face);
        if(k<9){
          point(r,H,0,1,lip);
          point(r-.027,H,0,1,wet);
        }
        if(j){
          const u=v-(k<9?4:2);
          b.tri(u,u+1,v,v,u+1,v+1);
          if(k<9)b.tri(u+2,u+3,v+2,v+2,u+3,v+3);
        }
      }
    }
  }
  const leaves=buf('hedge',X,Z);
  for(let i=0;i<4;i++){
    const a=i*tau/4,x=X+Math.cos(a)*2.56,z=Z+Math.sin(a)*2.56;
    cyl('plain',x,y-.05,z,.58,.8,'#bcab87',12,.71);
    cyl('plain',x,y+.75,z,.75,.09,'#b3a48a',12);
    // Cycad fronds arch out of the four stone planters.
    for(let j=0;j<24;j++){
      const t=a+j*2.4,c=Math.cos(t),s=Math.sin(t),h=.54+(j%5)*.23;
      const p=(r,H,d)=>[x+c*r-s*d,y+H,z+s*r+c*d];
      const w=.078+.021*Math.sin(t*7),r=1.06-.099*(j%5);
      const v=leaves.nv,col=lin(j%3?'#407238':'#799637');
      for(const d of [-1,1])leaves.v(...p(.12,.825,d*.048),-c*.8,.6,-s*.8,0,d,...col);
      for(const d of [-1,1])leaves.v(...p(r*.69,1.23+.12*(j%5),d*w),0,1,0,.62,d,...col);
      leaves.v(...p(r,h,0),c*.8,.6,s*.8,1,0,...col);
      leaves.tri(v,v+1,v+2,v+2,v+1,v+3,v+2,v+3,v+4);
    }
  }
  // Share the club spray shader and its clock. The first UV component
  // is elapsed flight time, including descent to the receiving pool.
  const spray=buf('clubCornerJet',X,Z),tint=lin('#ddfaff');
  for(let j=0;j<44;j++){
    const fan=j<20,outer=j>=28,t=fan?Math.floor(j/5)*tau/4+.29+(j%5)*(tau/4-.58)/4:(j+.5)*tau/(outer?16:8);
    const c=Math.cos(t),s=Math.sin(t);
    const r=fan?2.13:outer?4.14:.06,span=fan?-1.66:outer?.054:.34;
    const v=fan?4.44:outer?2.51:6.68+.29*Math.sin(j*3.9);
    const rise=fan?.14:0;
    if(fan)cyl('metal',X+r*c,y+.68,Z+r*s,.032,.15,'#524d3e',5);
    const flight=(v+Math.sqrt(v*v+19.62*rise))/9.81;
    const p=(u,d)=>{
      // The low outer bubblers narrow at the crest.
      const w=d*(outer?.021+.19*(u-.5)**2:(fan?.03:.048)*(1+u*.41));
      const a=r+span*u,b=u*flight;
      return [X+a*c-s*w,y+(outer?0:.685)+rise+v*b-4.905*b*b,Z+a*s+c*w];
    };
    const n=outer?4:compact?7:9;
    for(let i=0;i<=n;i++){
      const u=i/n,a=spray.nv;
      spray.v(...p(u,-1),0,1,0,u*flight,j,...tint);
      spray.v(...p(u,1),0,1,0,u*flight,j+.73,...tint);
      if(i)spray.tri(a-2,a-1,a+1,a-2,a+1,a);
    }
  }

  // The thin lime border opens into scallops against dark green. Its
  // inner edge follows the pool, the outer edge follows the grade.
  const bed=a=>{
    const r=5.91+.74*Math.pow(.5+.5*Math.cos(8*a),2);
    const q=(r,h)=>[X+r*Math.cos(a),h,Z+r*Math.sin(a)];
    const [x,,z]=q(7),base=ground(x,z);
    const top=u=>q(u,y+.015+(base+.56-y-.015)*(u-5.22)/1.78);
    return [top(5.22),top(r),top(6.9),q(7,base+.42),q(7,base-.14)];
  };
  const greens=['#c7de60','#62923e','#548637','#477931'].map(lin);
  const first=bed(0);
  let A=first;
  for(let i=0;i<n;i++){
    const a=tau*i/n,d=tau*(i+1)/n,B=i===n-1?first:bed(d);
    walls.push([A[3][0],A[3][2],B[3][0],B[3][2]]);
    for(let j=0;j<4;j++){
      const q=[A[j],B[j],B[j+1],A[j+1]],t=(a+d)/2,h=(j<2?0:j-1)*tau/8;
      leaves.quad(...q,[Math.cos(t)*Math.sin(h),Math.cos(h),Math.sin(t)*Math.sin(h)],
        q.map(([x,y,z])=>[x+y,z+y]),greens[j]);
    }
    A=B;
  }
}

// The approach and both ends of 241 have an outward-facing roundel
// planted in the hedge. Keep the white backs visible across the water.
function islandSigns({buf,ground,cyl,lin}){
  const b=buf('plain',X,Z),white=lin('#ebece7'),blue=lin('#174999'),back=lin('#bcc2be');
  for(const [dx,dz] of [[.14,-1],[1,.65],[-1,.62]]){
    const length=Math.hypot(dx,dz),s=dx/length,c=dz/length,x=X+6.49*s,z=Z+6.49*c;
    const y=ground(x,z)+2.31;
    cyl('metal',x,y-2.39,z,.042,2.821,'#eef1ec',7);
    const vertex=(u,h,d,tint,side=1)=>b.v(x+c*u+s*d,y+h,z-s*u+c*d,s*side,0,c*side,u,h,...tint);
    // A pale rim and a blue centre with three circular arrows. Use
    // indexed triangles rather than a separate texture and draw call.
    for(const [r,d,tint,side] of [[.382,.049,back,-1],[.382,.067,white,1],[.351,.073,blue,1]]){
      const centre=vertex(0,0,d,tint,side),first=centre+1;
      for(let j=0;j<20;j++){
        const angle=tau*j*side/20;
        vertex(r*Math.cos(angle),r*Math.sin(angle),d,tint,side);
      }
      for(let j=0;j<20;j++)b.tri(centre,first+j,first+(j+1)%20);
    }
    const mark=(a,r)=>vertex(Math.cos(a)*r,Math.sin(a)*r,.081,white);
    for(let j=0;j<3;j++){
      const a=j*tau/3+.15;
      let p=mark(a,.19),q=mark(a,.246);
      for(let k=1;k<=4;k++){
        const u=mark(a+k*.328,.19),v=mark(a+k*.328,.246);
        b.tri(p,q,v);b.tri(p,v,u);p=u;q=v;
      }
      b.tri(mark(a+1.28,.129),mark(a+1.28,.306),mark(a+1.84,.216));
    }
  }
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
  palmStrip(env);pebbleGarden(env);
  marker(env);
  basin(env);
  islandSigns(env);
  border(env,1286.44,1304.14,212.29,.44);
  border(env,1310.21,1327.58,212.56,.44);
}

export function horizonPlants(plants){
  for(const [x,z,s] of [[1297.12,210.53,.93],[1317.48,210.67,1.01],
    [1301.10,210.36,.82],[1313.85,210.32,.87]]){
    plants.push({x,z,k:1,s,horizonEntry:true});
  }
  // The old trunk at z91.7 would screen the title. Centre the next
  // four palms on the clipped bed at their existing stations.
  for(const [z,s] of [[98.9,.80],[107.1,.97],[113.6,.93],[118.9,1.11]])
    plants.push({x:approachX(z),z,k:1,s,horizonEntry:true});
  // Burgundy border behind the dry pebble bed.
  for(let i=0;i<8;i++)plants.push({x:1331.09+i*.754,z:88.97-i*.453,
    k:2,s:.66+.09*Math.cos(i*1.3),c:[1.89,.57,.87]});
  // Low greenery against the garden-facing plinth.
  for(let i=-16;i<=16;i++){
    const u=i*.86;
    plants.push({x:1307.6+u,z:250.31-.021*u*u,k:2,s:.79+.18*Math.cos(i*2.91),
      c:i%8?[.89,1.17,.64]:[1.89,.62,.59]});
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
  m.customProgramCacheKey=()=>'tianhu-horizon-glass';
}
