// East-facing letter bed and the bank viewed from across the canal.
// See docs/water-club.md for the night photograph and alignment.
import {MeshStandardMaterial,Vector3,DoubleSide,IcosahedronGeometry,Matrix4} from './lib/three.module.min.js';

const tau=2*Math.PI,brass='#986144',gold='#ffcf68',cyan='#0675dc';
export function canalName({box,sign}){
  // The logo separates Chinese and English. Index colours by glyph,
  // including the space before WONDERLAND.
  const text='CLIFFORD WONDERLAND';
  const fg=[...text].map((_,i)=>({5:'#ed181c',7:'#ffbd19',10:'#6adb12',12:'#0587ff',18:'#29bb9c'}[i]||'#fffefe'));
  box('hedge',749.04,34.03,-793.38,.72,1.5,19.27,'#385238');
  sign('祈福缤纷世界',749.43,34.91,-786.59,Math.PI/2,5.53,1.34,{fill:.78,weight:700,fg:'#ffffff',glow:1.16});
  const logo=['#f21c25','#ff8922','#ffe331','#58dc2d','#1489fb','#733bdb','#f454ad'];
  for(let i=0;i<logo.length;i++){
    const width=1.4*Math.sqrt(1-((i-3)/3.5)**2);
    box('canalLight',749.5,35.52-i*.2,-790.02,.15,.159,width,logo[i]);
  }
  sign(text,749.44,34.94,-796.88,Math.PI/2,12.54,1.28,{fill:.98,weight:900,fg,glow:1.27});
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

export function canalBank(env,{canal,expanded,strip,surface}){
  const {mats,night,ball,beam,cyl}=env;
  const lamps=mats.canalLight=new MeshStandardMaterial({side:DoubleSide,vertexColors:true,emissive:0xffffff,emissiveIntensity:0});
  lamps.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n totalEmissiveRadiance*=diffuseColor.rgb;');
  };
  const stone=mats.canalStone=new MeshStandardMaterial({side:DoubleSide,vertexColors:true,
    roughness:.52,emissive:0xffd296,emissiveIntensity:0});
  stone.onBeforeCompile=lamps.onBeforeCompile;
  night?.push([stone,.225],[lamps,1.82]);
  // Follow each existing riser and stop at the high parapet.
  for(let j=0;j<3;j++){
    const rim=expanded(canal,.321+.29*j).slice(73,91);
    strip(env,'canalLight',rim,33.728+j*.135,33.794+j*.135,gold,false);
  }
  // A separate raised part of the promenade with blue edge lighting.
  const face=expanded(canal,-.018).slice(65,74);
  const back=expanded(canal,2.14).slice(65,74);
  const line=(a,b,w,c=brass)=>{
    const u=new Vector3(...a),v=new Vector3(...b);
    if(!env.compact)return beam('metal',u,v,w,w,c);
    // Keep the curl's silhouette in the east elevation. A second
    // ribbon gives the rail depth when looking along it or down on it.
    const axis=v.clone().sub(u).normalize();
    const flat=axis.clone().cross(new Vector3(1,0,0)).normalize();
    const metal=env.buf('metal',a[0],a[2]);
    for(const d of [flat,flat.clone().cross(axis)]){
      const n=d.clone().cross(axis);
      const edge=(p,s)=>p.clone().addScaledVector(d,s*w*.5).toArray();
      metal.quad(edge(u,-1),edge(u,1),edge(v,1),edge(v,-1),n.toArray(),
        [[0,0],[1,0],[1,1],[0,1]],env.lin(c));
    }
  };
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
  const globe=env.compact&&env.put&&new IcosahedronGeometry(.245,1);
  for(const j of [4,7]){
    const [x,z]=face[j];
    for(const d of [-1,1]){
      let p=[x-.45,34.68,z];
      for(let i=1;i<=14;i++){
        const a=i*tau/14;
        const q=[x-.45,35.04-.34*Math.cos(a)+.055*i,z+d*(.37*Math.sin(a)+.43)];
        line(p,q,.052);
        p=q;
      }
      const q=[x-.45,d>0?36.07:36.4,z+d*.56];
      line(p,q,.048);
      if(globe)env.put('canalLight',globe,new Matrix4().makeTranslation(...q),gold);
      else ball('canalLight',...q,.245,gold);
    }
  }
  // The low reflective crescent projects over the edge of the water.
  const arc=Array.from({length:25},(_,i)=>{
    const a=tau*i/24;
    return [756.71+1.74*Math.cos(a),-790.84+2.31*Math.sin(a)];
  });
  surface(env,'canalStone',arc,34.119,'#847e76');
  strip(env,'canalStone',arc,33.76,34.119,'#7e776f');
  strip(env,'canalLight',arc.slice(17,23),34.119,34.15,gold,false);
  for(let j=-7;j<=6;j++){
    const p=(i,k)=>{
      const [x,z]=arc[(i+24)%24];
      return [x+.18*k,34.118+k*(.35+.57*(i/7)**2),z];
    };
    for(const k of [0,.43,1])line(p(j,k),p(j+1,k),.036,'#e0d8c3');
    if(j%2===0)line(p(j,0),p(j,1),.024);
  }
}

export function canalWalk(env,{upperWalk,lowerWalk,walkTop,strip,surface}){
  if(env.compact)for(const ring of [upperWalk,lowerWalk]){
    surface(env,'plain',ring,walkTop,'#ded5c2');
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
  const bay=(mat,l,y,w,h,tint,d=.052)=>env.box(mat,x+c*l-s*d,y,z-s*l-c*d,w,h,.08,tint,yaw);
  bay('canalStone',6.97,37.51,14,.93,'#dfc5a2',.11);
  bay('canalLight',6.97,37.43,14,.068,'#ffdd95',.12);
  for(let i=0;i<3;i++){
    const a=i*4.44+2.36;
    bay('canalStone',a,33.47,3.84,3.74,'#c2dfea');
    for(const l of [-1.94,0,1.94])bay('metal',a+l,33.47,.055,3.78,'#8b867d',.10);
    bay('metal',a,36.53,3.88,.058,'#8b867d',.1);
  }
}
