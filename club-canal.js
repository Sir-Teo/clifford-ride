// East-facing letter bed and the bank viewed from across the canal.
// See docs/water-club.md for the night photograph and alignment.
import {MeshStandardMaterial,Vector3,DoubleSide,SphereGeometry} from './lib/three.module.min.js';

const tau=2*Math.PI,brass='#986144',gold='#ffcf68',cyan='#0675dc';
export function canalName(env,strip,surface){
  const {box,sign,buf,lin}=env;
  // The logo separates Chinese and English. Index colours by glyph,
  // including the space before WONDERLAND.
  const text='CLIFFORD WONDERLAND';
  const fg=[...text].map((_,i)=>({5:'#ed181c',7:'#ffbd19',10:'#6adb12',12:'#0587ff',18:'#29bb9c'}[i]||'#fffefe'));
  // Photo 1 shows a warm masonry face beneath the dark letter bed.
  // Its projecting lip turns back at both ends. Leave the lookout
  // planting and rail in place, including oblique occlusion from below.
  const edge=[[749.22,-803.18],[749.66,-802.91],[749.66,-783.88],[749.22,-783.58]];
  strip(env,'canalStone',env.compact?edge.slice(1,3):edge,33.64,34.47,'#e6c79e',false);
  surface(env,'canalStone',edge,34.47,'#f6e1bc');
  box('hedge',749.04,34.03,-793.38,.72,1.94,19.27,'#385238');
  sign('祈福缤纷世界',749.43,35.35,-786.47,Math.PI/2,5.53,1.34,{fill:.78,weight:700,fg:'#ffffff',glow:1.16});
  // Photo 1, between 世界 and C. The six middle stripes step down
  // on the right of a curved seam. Both caps are unbroken.
  const lamp=buf('canalLight',749.5,-790.02);
  const bands=['#fd1027','#ffbd1d','#fff141','#87e716','#03dc8f','#1358ff','#ce44fa','#ffac36'];
  const radius=h=>Math.sqrt(.49-h*h);
  for(const [i,colour] of bands.entries()){
    const tint=lin(colour);
    const vertex=(u,h)=>lamp.v(749.5,35.36+h,-790.02-u,1,0,0,0,0,...tint);
    if(i===0||i===7){
      const d=i===0?1:-1;
      const arc=[-.55,-.3,0,.3,.55].map(a=>vertex(.7*Math.sin(a*d),d*.7*Math.cos(a)));
      for(let j=1;j<4;j++)lamp.tri(arc[0],arc[j+1],arc[j]);
    }else{
      const seam=h=>1.12*h*h-.063;
      for(const side of [-1,1]){
        const h=(3.5-i)*.175-.022*side,lo=h-.064,hi=h+.064;
        const a=vertex(side*radius(lo),lo),b=vertex(seam(lo)+side*.009,lo);
        const c=vertex(seam(hi)+side*.009,hi),d=vertex(side*radius(hi),hi);
        if(side<0)lamp.tri(a,b,c,a,c,d);
        else lamp.tri(a,c,b,a,d,c);
      }
    }
  }
  sign(text,749.44,35.38,-797.08,Math.PI/2,12.54,1.28,{fill:.98,weight:900,fg,glow:1.27});
}

// Photo 1, just under the globe pair. Pin each tapered fitting to a
// single section of the curved bank, between the water and the blue rim.
function bankLights({buf,lin},face){
  for(const [j,t,y,s,bend] of [[3,.26,34.22,.68,-1],[3,.82,33.99,.86,1],[4,.23,34.13,1,-1]]){
    const [a,b]=face[j],[u,v]=face[j+1],L=Math.hypot(u-a,v-b);
    const x=a+(u-a)*t,z=b+(v-b)*t,dx=(u-a)/L,dz=(v-b)/L;
    const B=buf('canalLight',x,z);
    const add=(l,h,d,c)=>B.v(x+s*(dx*l-dz*d),y+s*h,z+s*(dz*l+dx*d),-dz,0,dx,0,0,...lin(c));
    const tip=add(-.13,0,0,'#ffda50'),low=add(-.08,-.075,0,gold),high=add(-.08,.075,0,gold);
    const bottom=add(0,-.085,0,gold),top=add(0,.085,0,gold),cap=add(-.016,0,.077,'#fff5ad');
    B.tri(cap,top,high,cap,high,tip,cap,tip,low,cap,low,bottom);
    const p=add(0,.085,0,'#074060'),q=add(0,-.085,0,'#041728'),r=add(-.016,0,.077,'#09557c');
    const fin=add(.16,.054,0,'#073352'),end=add(.33,bend*.072,0,'#09263b');
    const keel=add(.16,-.049,0,'#02101c'),ridge=add(.143,.016,.057,'#226593');
    B.tri(ridge,p,r,ridge,r,q,ridge,q,keel,ridge,keel,end,ridge,end,fin,ridge,fin,p);
  }
}

// Opposite views show two narrow ribs with pendants. Anchor both
// ends on the dry side of the steps. See docs/club-canal-lights.md.
function rainbowBow({buf,lin,compact}){
  const b=buf('canalStone',750,-802),n=compact?14:32;
  const colors=['#ff633d','#dd528d','#966fdd','#4b9bee','#31cfc7','#8bd05e','#ffce55'];
  // The orange end sits in the high bed. The yellow end meets the
  // lower pool apron. Offset along the ellipse normal at each spring.
  const point=(t,d,h,drop=0)=>{
    const a=Math.PI*t,f=(1-Math.cos(a))/2,k=h*Math.cos(a);
    return [752.35-3.75*f+d+.31*k,34.26-.64*f+(4.48+h)*Math.sin(a)-drop,
      -797.28-11.49*f-.326*d+.95*k];
  };
  const uv=[[0,0],[0,1],[1,1],[1,0]],normal=[.95,0,-.31];
  for(let i=0;i<n;i++){
    const t=i/n,u=(i+1)/n,c=lin(colors[Math.floor(t*colors.length)]);
    for(const d of [-.12,.12]){
      b.quad(point(t,d,-.075),point(t,d,.075),point(u,d,.075),point(u,d,-.075),normal,uv,c);
    }
    b.quad(point(t,-.12,0),point(t,.12,0),point(u,.12,0),point(u,-.12,0),[0,1,0],uv,c);
    if(t>.12&&t<.88){
      const l=.33+.39*Math.sin(i*1.57)**2;
      b.quad(point(t,0,0),point(t,0,0,l),point(t+.004,0,0,l),point(t+.004,0,0),normal,uv,lin('#eafcff'));
    }
  }
}

// Photo 1 shows a golden web around each lamp. Negative U identifies
// the four shells inside the existing light batch. Fade the weave before
// individual strands get too small to sample in the view across the pool.
function lanterns(s){
  const varying='varying vec2 canalUV;\n';
  s.vertexShader=varying+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n canalUV=uv;');
  s.fragmentShader=varying+s.fragmentShader.replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    if(canalUV.x<-.5){
      vec2 p=canalUV*vec2(13.,8.);
      vec2 mesh=vec2(p.x+p.y,p.x-p.y);
      mesh+=.18*sin(mesh.yx*6.2831853);
      vec2 d=abs(fract(mesh)-.5);
      float wire=1.-smoothstep(.07,.17,min(d.x,d.y));
      float knot=1.-smoothstep(.07,.23,length(d));
      float detail=1.-smoothstep(.3,1.,length(fwidth(p)));
      diffuseColor.rgb*=mix(.68,.12+.54*wire+1.7*knot,detail);
    }
    totalEmissiveRadiance*=diffuseColor.rgb;
  `);
}

export function poolBeam(env,mat,a,b,w,c){
  const u=new Vector3(...a),v=new Vector3(...b);
  if(!env.compact)return env.beam(mat,u,v,w,w,c);
  // Keep the curl's silhouette in the east elevation. A second
  // ribbon gives the rail depth when looking along it or down on it.
  const axis=v.clone().sub(u).normalize();
  const flat=axis.clone().cross(Math.abs(axis.x)>.99?new Vector3(0,1,0):new Vector3(1,0,0)).normalize();
  const metal=env.buf(mat,a[0],a[2]);
  for(const d of [flat,flat.clone().cross(axis)]){
    const n=d.clone().cross(axis);
    const edge=(p,s)=>p.clone().addScaledVector(d,s*w*.5).toArray();
    metal.quad(edge(u,-1),edge(u,1),edge(v,1),edge(v,-1),n.toArray(),
      [[0,0],[1,0],[1,1],[0,1]],env.lin(c));
  }
}

export function canalBank(env,{canal,expanded,strip,surface}){
  const {mats,night,cyl}=env;
  const lamps=mats.canalLight=new MeshStandardMaterial({side:DoubleSide,vertexColors:true,emissive:0xffffff,emissiveIntensity:0});
  lamps.onBeforeCompile=lanterns;
  lamps.customProgramCacheKey=()=>'club-canal-lanterns';
  const stone=mats.canalStone=new MeshStandardMaterial({side:DoubleSide,vertexColors:true,
    roughness:.52,emissive:0xffd296,emissiveIntensity:0});
  stone.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n totalEmissiveRadiance*=diffuseColor.rgb;');
  };
  stone.customProgramCacheKey=()=>'emissive-diffuse';
  night?.push([stone,.225],[lamps,1.82]);
  // Follow each existing riser and stop at the high parapet.
  for(let j=0;j<3;j++){
    const rim=expanded(canal,.321+.29*j).slice(73,91);
    strip(env,'canalLight',rim,33.728+j*.135,33.794+j*.135,gold,false);
  }
  // A separate raised part of the promenade with blue edge lighting.
  const face=expanded(canal,-.018).slice(65,74);
  const back=expanded(canal,2.14).slice(65,74);
  const line=(a,b,w,c=brass)=>poolBeam(env,'metal',a,b,w,c);
  const platform=[...face,...back.reverse()];
  surface(env,'canalStone',platform,34.68,'#9d8971');
  strip(env,'canalStone',platform,33.57,34.68,'#dfc9b4');
  strip(env,'canalLight',expanded(canal,-.04).slice(65,74),34.53,34.605,cyan,false);
  bankLights(env,face);
  for(let j=0;j<3;j++){
    const path=expanded(canal,2.13+j*.27).slice(65,73);
    const end=expanded(canal,2.4+j*.27).slice(65,73);
    surface(env,'canalStone',[...path,...end.reverse()],34.79+.13*j,'#ac987d');
    strip(env,'canalStone',path,33.62,34.79+.13*j,'#d9c0a4',false);
    if(j===2)strip(env,'canalStone',end,33.62,35.05,'#cfbb98',false);
    for(const k of [0,7])strip(env,'canalStone',[path[k],end[7-k]],33.62,34.79+.13*j,'#c6ad91',false);
    strip(env,'canalLight',expanded(canal,2.1+j*.27).slice(65,73),34.72+.13*j,34.78+.13*j,gold,false);
  }
  for(let j=0;j<face.length;j++){
    const [x,z]=face[j];
    line([x,34.68,z],[x,35.55,z],.062,'#807c6b');
    if(j%2===0)cyl('canalLight',x+.043,33.643,z,.078,.093,'#1462ff',6,.021);
    if(j)for(const y of [34.88,35.52]){
      const [u,v]=face[j-1];
      line([x,y,z],[u,y,v],.042,'#b3b4a5');
    }
  }
  // Two pairs of wire globes on curling bronze stems.
  const globe=new SphereGeometry(.245,9,5);
  const {position,normal,uv}=globe.attributes,tint=env.lin('#ffcb54');
  const turns=env.compact?11:19;
  for(const j of [4,7]){
    const [x,z]=face[j];
    for(const d of [-1,1]){
      const stem=x-.45;
      let p=[stem,34.68,z];
      for(let i=1;i<=turns;i++){
        const t=i/turns,a=t*tau*1.12;
        const q=[stem+.09*Math.sin(a),34.69+.36*(1-Math.cos(a))+.25*t*t,
          z+d*(.43*Math.sin(a)+.31-.19*t)];
        line(p,q,.052);
        p=q;
      }
      const q=[stem,d>0?36.07:36.4,z+d*(d>0?.75:.31)];
      line(p,q,.048);
      const b=env.buf('canalLight',stem,q[2]),base=b.nv;
      for(let i=0;i<position.count;i++){
        b.v(stem+position.getX(i),q[1]+position.getY(i),q[2]+position.getZ(i),
          normal.getX(i),normal.getY(i),normal.getZ(i),uv.getX(i)-2,uv.getY(i),...tint);
      }
      for(let i=0;i<globe.index.count;i+=3)b.tri(base+globe.index.getX(i),
        base+globe.index.getX(i+1),base+globe.index.getX(i+2));
    }
  }
  // Two raised beds return around the lookout. Their east sides
  // follow the landward edge of the illuminated steps.
  for(const ring of [
    [[752.84,-790.43],[753.33,-790.98],[753.73,-790.79],[754.72,-789.23],
      [755.4,-788.62],[755.26,-788.09],[754.01,-787.94],[752.88,-788.68]],
    [[751.44,-797.36],[752.34,-797.68],[753.06,-796.17],[753.58,-793.52],
      [753.72,-792.36],[752.95,-791.71],[752.06,-792.14],[751.94,-794.88]]
  ]){
    strip(env,'canalStone',ring,33.62,34.29,'#e8c6a4');
    surface(env,'canalStone',ring,34.29,'#617144');
    strip(env,'canalLight',ring.slice(1,6),34.14,34.181,'#e4a456',false);
  }
  rainbowBow(env);
  // The low reflective crescent projects over the edge of the water.
  const arc=Array.from({length:24},(_,i)=>{
    const a=tau*i/24;
    return [756.71+1.74*Math.cos(a),-790.84+2.31*Math.sin(a)];
  });
  surface(env,'canalStone',arc,34.119,'#847e76');
  strip(env,'canalStone',arc,33.76,34.119,'#7e776f');
  // The daytime view resolves a fan of fine uprights between two
  // continuous rims. Keep the upper wires on the handrail chord, even
  // at the coarser mobile spacing and on the raised ends.
  const guard=env.buf('canalStone',756.71,-790.84);
  const point=(j,t)=>{
    const a=j*tau/24,r=.32*t*t;
    return [756.71+(1.74+r)*Math.cos(a),34.12+t*(.46+.76*(j/7)**2),
      -790.84+(2.31+r)*Math.sin(a)];
  };
  const wires=env.compact?3:8,step=env.compact?1:.5;
  const railUV=[[0,0],[0,1],[1,1],[1,0]];
  const lower=p=>[p[0],p[1]-.046,p[2]];
  const along=(p,q,t)=>p.map((x,k)=>x+t*(q[k]-x));
  for(let j=-7;j<7;j+=step){
    const a=(j+step/2)*tau/24,n=[Math.cos(a),0,Math.sin(a)];
    const bottom=point(j,0),end=point(j+step,0),top=point(j,1),tip=point(j+step,1);
    guard.quad(lower(top),top,tip,lower(tip),n,railUV,env.lin('#f4faff'));
    const base=t=>along(bottom,end,t),rail=t=>along(top,tip,t);
    for(let i=0;i<wires;i++){
      // Leave neither raised end unsupported.
      const w=.29/wires,f=(i+(7+j)/(14-step)*.71)/wires;
      guard.quad(base(f),rail(f),rail(f+w),base(f+w),
        n,railUV,env.lin(i%2?'#acb9c9':'#dee8ed'));
    }
  }
  const edge=[...arc.slice(17),...arc.slice(0,8)].map(([x,z])=>[x+.011*(x-756.71),z+.009*(z+790.84)]);
  strip(env,'canalLight',edge,34.037,34.078,'#f1ad62',false);
}

export function canalWalk(env,{upperWalk,lowerWalk,walkTop,strip,surface,opening}){
  if(env.compact)for(const ring of [upperWalk,lowerWalk]){
    surface(env,'plain',ring,walkTop,'#ded5c2',ring===upperWalk?[opening]:[]);
    strip(env,'plain',ring,31.46,walkTop,'#e7e4dc');
    strip(env,'metal',ring,walkTop+1.17,walkTop+1.23,'#aab6bc');
    for(let i=0;i<ring.length;i++){
      const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
      env.walls.push([x,z,u,v]);
      const n=Math.ceil(Math.hypot(x-u,z-v)/3);
      const offset=.036/Math.hypot(u-x,v-z);
      const point=t=>[x+(u-x)*t,z+(v-z)*t];
      for(let j=0;j<n;j++)strip(env,'metal',[point(j/n-offset),point(j/n+offset)],
        walkTop,walkTop+1.2,'#b9b7b1',false);
    }
  }
  // The terrace turns into a glazed bay on the short diagonal.
  const [x,z]=lowerWalk[1],[u,v]=lowerWalk[2],yaw=Math.atan2(z-v,u-x);
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const bay=(mat,l,y,w,h,tint,d=.052)=>{
    if(!env.compact||mat==='canalLight')return env.box(mat,x+c*l-s*d,y,z-s*l-c*d,w,h,.08,tint,yaw);
    // Flush inserts on the solid compact podium need only their outer
    // faces. Retain the original 48 mm stand-off of the transoms.
    const face=(a,b)=>[x+c*a-s*(d+.04),b,z-s*a-c*(d+.04)];
    env.buf(mat,x,z).quad(face(l-w/2,y),face(l+w/2,y),face(l+w/2,y+h),face(l-w/2,y+h),
      [-s,0,-c],[[0,0],[1,0],[1,1],[0,1]],env.lin(tint));
  };
  bay('canalStone',6.97,37.51,14,.93,'#dfc5a2',.11);
  bay('canalLight',6.97,37.43,14,.068,'#ffdd95',.12);
  for(let i=0;i<3;i++){
    const a=i*4.44+2.36;
    bay('canalStone',a,33.47,3.84,3.74,'#c2dfea');
    for(const l of [-1.94,0,1.94])bay('metal',a+l,33.47,.055,3.78,'#8b867d',.10);
    bay('metal',a,36.53,3.88,.058,'#8b867d',.1);
  }
}
