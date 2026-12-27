// The curled steel shell at the north end of Clifford Square. See
// docs/wonderland-basin.md for the district photograph and aerial checks.
import * as T from './lib/three.module.min.js';

export const basin=[535,-1007,32,14];
const [x,z,width,depth]=basin,corner=2.8,lip=.33;

// The two edges meet the water at different points. A third spline
// controls the crown between them. Coordinates are relative to the pool.
const tracks=[
  [[6.8,5.5,-.36],[5,6.09,-1.4],[3.57,5.4,-1.73],[3.24,3.4,-1.92],
   [2.57,1.18,-2.52],[1.3,.23,-3.05],[0,.09,-3.25],[-1.27,.53,-3.15],
   [-2.7,1.97,-2.63],[-3.82,3.02,-1.69],[-4.82,3.28,-.65],[-6.41,2.98,.29]],
  [[6.8,5.58,-.2],[4.94,8.1,.18],[3.06,7.85,.44],[2.68,6.25,.32],
   [2.3,5.11,.12],[1.2,4.8,-.12],[-.14,4.5,-.4],[-1.58,4.3,-.59],
   [-2.84,4.03,-.55],[-4.25,3.58,-.25],[-5.23,3.14,.51],[-6.58,2.78,.82]],
  [[6.8,5.47,0],[5,6.12,1.7],[3.65,5.12,2.2],[3.25,3.13,2.45],
   [2.71,1.47,2.87],[1.46,.78,3.02],[0,.85,3.16],[-1.46,1.12,3.1],
   [-2.92,.72,2.7],[-4.33,.09,2.4],[-5.44,.72,2.07],[-6.68,2.52,1.45]]
].map(points=>new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),false,'catmullrom',.48));

function shell(level,steel,image){
  const n=55,m=24,stride=m+1;
  const grid=[];
  for(let i=0;i<=n;i++){
    const [a,b,c]=tracks.map(path=>path.getPoint(i/n));
    for(let j=0;j<=m;j++){
      const t=j/m;
      grid.push(a.clone().multiplyScalar((1-t)**2).addScaledVector(b,2*t*(1-t)).addScaledVector(c,t*t));
    }
  }
  // Shared vertices keep the reflected sky continuous around the curl.
  // The second mesh is the virtual image beneath the water plane.
  const origin=steel.nv,mirrored=image.nv;
  for(const [k,p] of grid.entries()){
    const i=Math.floor(k/stride),j=k%stride;
    const u=grid[k+(i<n?stride:0)].clone().sub(grid[k-(i?stride:0)]);
    const v=grid[k+(j<m?1:0)].clone().sub(grid[k-(j?1:0)]);
    const normal=u.cross(v).normalize();
    const tint=.97-.32*Math.max(0,-normal.y);
    for(const [b,dir] of [[steel,1],[image,-1]]){
      b.v(x+p.x,level+dir*p.y,z+p.z,normal.x,dir*normal.y,normal.z,i/n,j/m,tint,tint,tint);
      if(i&&j){
        const d=(dir===1?origin:mirrored)+k;
        b.tri(d-stride-1,d-1,d,d-stride-1,d,d-stride);
      }
    }
  }
  // Rolled silver edges catch narrow highlights along the rim.
  const rim=[];
  for(let i=0;i<=n;i++)rim.push(grid[i*stride]);
  for(let j=1;j<=m;j++)rim.push(grid[n*stride+j]);
  for(let i=n-1;i>=0;i--)rim.push(grid[i*stride+m]);
  for(let j=m-1;j>0;j--)rim.push(grid[j]);
  const tube=new T.TubeGeometry(new T.CatmullRomCurve3(rim,true),144,.054,6,true);
  const {position,normal}=tube.attributes,base=steel.nv;
  for(let i=0;i<position.count;i++)steel.v(x+position.getX(i),level+position.getY(i),z+position.getZ(i),
    normal.getX(i),normal.getY(i),normal.getZ(i),0,0,.96,.94,.88);
  for(const i of tube.index.array)steel.tri(base+i);
  tube.dispose();
}

// Project the virtual image from its true depth. Compress its depth
// buffer values into the shallow gap between the water and the paving,
// so the sloping terrain cannot cut the reflection in half.
function mirrorMaterial(level){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.24,metalness:.74,side:T.DoubleSide});
  mat.onBeforeCompile=s=>{
    s.uniforms.poolOrigin={value:new T.Vector3(x,level,z)};
    s.uniforms.poolRect={value:new T.Vector3(width/2-corner,depth/2-corner,corner-lip)};
    const head='uniform vec3 poolOrigin, poolRect; varying vec3 poolRay;\n';
    s.vertexShader=head+s.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      poolRay=position-cameraPosition;
      float y=poolOrigin.y-.025+.012*(position.y-poolOrigin.y);
      float t=(cameraPosition.y-y)/max(.001,-poolRay.y);
      vec4 shallow=projectionMatrix*vec4(mvPosition.xyz*max(.001,t),1.);
      gl_Position.z=gl_Position.w*shallow.z/shallow.w;
    `);
    s.fragmentShader=head+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      if(poolRay.y>=0. || cameraPosition.y<poolOrigin.y)discard;
      vec2 hit=cameraPosition.xz-poolOrigin.xz+poolRay.xz*((poolOrigin.y-cameraPosition.y)/poolRay.y);
      if(length(max(abs(hit)-poolRect.xy,vec2(0.)))>poolRect.z)discard;
    `);
  };
  return mat;
}

// One closed run of rail panels and coping. Each panel follows the
// tangent of the curved ends instead of cutting diagonally across them.
function surround(y,{buf,box,solid}){
  const points=[];
  for(let k=0;k<4;k++){
    const a=k*Math.PI/2,dx=Math.round(Math.cos(a)),dz=Math.round(Math.sin(a));
    const u=(dx-dz)*(width/2-corner),v=(dz+dx)*(depth/2-corner);
    for(let j=0;j<=6;j++){
      const angle=a+j*Math.PI/12;
      points.push(r=>[x+u+(corner-r)*Math.cos(angle),z+v+(corner-r)*Math.sin(angle)]);
    }
  }
  const water=buf('pondMirror',x,z),stone=buf('white',x,z);
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  const floor=stone.v(x,y-.16,z,0,1,0,0,0,.012,.015,.018);
  const wet=water.v(x,y,z,0,1,0,0,0,.034,.075,.071);
  for(const point of points){
    const [a,b]=point(lip);
    stone.v(a,y-.16,b,0,1,0,0,0,.014,.015,.013);
    water.v(a,y,b,0,1,0,(a-x)/8,(b-z)/8,.032,.062,.059);
  }
  solid(x,z,width,depth);
  for(const [i,A] of points.entries()){
    const next=(i+1)%points.length,B=points[next];
    water.tri(wet,wet+1+next,wet+1+i);
    const [u,v]=A(0),[U,V]=B(0),L=Math.hypot(U-u,V-v),dx=(U-u)/L,dz=(V-v)/L;
    const at=(P,h,r=0)=>{const [a,b]=P(r);return [a,y+h,b]};
    stone.quad(at(A,-1.64),at(B,-1.64),at(B,.082),at(A,.082),[dz,0,-dx],uv,[.037,.032,.031]);
    stone.quad(at(A,.082),at(B,.082),at(B,.082,lip),at(A,.082,lip),[0,1,0],uv,[.088,.073,.06]);
    stone.quad(at(A,.082,lip),at(B,.082,lip),at(B,-.16,lip),at(A,-.16,lip),
      [-dz,0,dx],uv,[.04,.037,.035]);
    stone.tri(floor,floor+1+next,floor+1+i);
    const n=Math.max(1,Math.round(L/2)),yaw=Math.atan2(-dz,dx);
    const bar=(s,h,w,H,d,c)=>box('metal',u+dx*s-dz*.16,y+h,v+dz*s+dx*.16,w,H,d,c,yaw);
    for(let j=0;j<n;j++){
      const a=j*L/n,b=(j+1)*L/n,mid=(a+b)/2;
      bar(a,.082,.044,.739,.051,'#ab9e82');
      bar(a,.083,.075,.044,.31,'#837d74');
      bar(mid,.814,b-a-.02,.042,.051,'#f9efd6');
      bar(mid,.172,b-a-.02,.035,.035,'#a6977d');
      const count=Math.round((b-a)/.21);
      for(let l=1;l<count;l++)bar(a+(b-a)*l/count,.2,.018,.62,.019,'#c4baa3');
    }
  }
}

export function sculpture({ground,box,buf,night,mats,solid}){
  const level=Math.max(...[-1,1].flatMap(i=>[-1,1].map(j=>ground(x+i*width/2,z+j*depth/2))))+.24;
  mats.chrome=polishedSteel(level);
  mats.poolImage=mirrorMaterial(level);
  mats.pondMirror=reflectingPool(level);
  const lamp=mats.poolLamp=new T.MeshStandardMaterial({emissive:0xffb570,color:0xffe3ac,roughness:.21});
  night.push([lamp,4.2,.36],[mats.chrome,.91,.027],[mats.poolImage,.11],[mats.pondMirror,.77,.054]);
  mats.poolImage.emissive.set(0xf5b274);
  surround(level,{buf,box,solid});
  shell(level,buf('chrome',x,z),buf('poolImage',x,z));
  for(const [u,v] of [[0,-3.25],[-4.33,2.4]])
    box('metal',x+u,level-.14,z+v,.28,.26,.24,'#615342');
  // Uplights face the sculpture from both long banks.
  for(const d of [-1,1])for(let j=-6;j<=6;j++){
    const a=x+j*1.87,b=z+d*5.67;
    box('metal',a,level-.16,b,.15,.35,.16,'#302c2e');
    box('metal',a,level+.14,b,.29,.3,.33,'#302c2e',0,d*.57);
    box('poolLamp',a,level+.293,b-d*.121,.234,.232,.023,'#ffe3ac',0,d*.57);
  }
}

// The sky probe does not contain buildings. Intersect reflection rays
// with the dark north curtain wall, using the same 8 bays and 15 bands
// as suitesFacade. Below the horizon pick up the two banks of uplights.
function polishedSteel(level){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.095,metalness:.91,
    emissive:0xffc581,side:T.DoubleSide});
  mat.onBeforeCompile=s=>{
    s.uniforms.poolOrigin={value:new T.Vector3(x,level,z)};
    s.vertexShader='varying vec3 steelPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      steelPoint=position;
    `);
    s.fragmentShader='uniform vec3 poolOrigin; varying vec3 steelPoint;\n'+s.fragmentShader
      .replace('#include <lights_fragment_maps>',`
        #include <lights_fragment_maps>
        vec3 p=steelPoint-poolOrigin;
        vec3 r=inverseTransformDirection(reflect(-geometryViewDir,geometryNormal),viewMatrix);
        vec2 hit=steelPoint.xy+r.xy*(22.-p.z)/max(r.z,.001);
        vec2 wall=vec2(hit.x-530.5,hit.y-poolOrigin.y-50.);
        vec2 cells=wall/vec2(3.625,6.);
        vec2 joint=abs(fract(cells)-.5),blur=min(fwidth(cells),vec2(.5));
        vec2 trim=smoothstep(.4-blur,.49+blur,joint);
        vec2 extent=1.-smoothstep(vec2(13.,48.),vec2(16.,52.),abs(wall));
        float cover=extent.x*extent.y*step(.001,r.z);
        vec3 facade=mix(vec3(.17,.32,.42),vec3(.085),max(trim.x,trim.y));
        radiance*=mix(vec3(1.),facade,cover);
        vec2 pool=p.xz+r.xz*(.3-p.y)/min(-.001,r.y);
        float row=abs(abs(pool.y)-5.67);
        float lamp=fract(pool.x/1.87+.5)-.5;
        float dots=exp(-row*row*5.-lamp*lamp*17.)*smoothstep(.01,.3,-r.y)*step(abs(pool.x),12.1);
        float rim=pow(1.-saturate(abs(dot(geometryViewDir,geometryNormal))),3.);
        float underside=1.-smoothstep(-.78,.05,r.y);
        radiance*=mix(vec3(1.),vec3(.39,.25,.32),underside);
        totalEmissiveRadiance*=.046+.26*rim+2.6*dots+.09*underside;
      `);
  };
  return mat;
}

function reflectingPool(level){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.17,metalness:.25,
    emissive:0xffaf67,transparent:true,opacity:.71,depthWrite:false});
  mat.onBeforeCompile=s=>{
    s.uniforms.poolOrigin={value:new T.Vector3(x,level,z)};
    s.vertexShader='varying vec2 poolPoint; uniform vec3 poolOrigin;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        poolPoint=position.xz-poolOrigin.xz;
      `);
    s.fragmentShader='varying vec2 poolPoint;\n'+s.fragmentShader
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec2 p=poolPoint;
        float wave=sin(33.*p.y+12.*p.x+2.*sin(5.*p.x-3.*p.y));
        float ripple=sin(57.*p.y-18.*p.x+wave)*sin(13.*p.x-8.*p.y);
        float nearWave=1.-smoothstep(.028,.125,length(fwidth(p)));
        normal=normalize(normal+mat3(viewMatrix)*vec3(wave*.013,0.,ripple*.048)*nearWave);
        float row=abs(p.y)-5.67;
        float lamp=fract(p.x/1.87+.5)-.5;
        float beams=exp(-row*row*2.-lamp*lamp*22.)*step(abs(p.x),12.1);
        totalEmissiveRadiance*=beams*(.45+.34*ripple*nearWave);
        diffuseColor.a+=nearWave*(.089*wave+.14*ripple);
      `);
  };
  return mat;
}
