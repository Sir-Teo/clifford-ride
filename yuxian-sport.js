// The mapped track is 140 m by 61 m. A nominal 300 m inside lap fixes
// the radius of the two turns once the straight is known.
import {yuxianForecourt} from './yuxian-forecourt.js';
export const straight=79,radius=(300-2*straight)/(Math.PI*2),lane=1.22;
const cx=1025,cz=194.5;
export const halfPitch=26.5;
export function paintAthletics(g,w,h){
  g.translate(w/2,h/2);
  const oval=(r,fill)=>{
    g.beginPath();
    g.arc(-straight/2,0,r,Math.PI/2,1.5*Math.PI);
    g.arc( straight/2,0,r,1.5*Math.PI,2.5*Math.PI);
    g.closePath();
    if(fill){g.fillStyle=fill;g.fill()}else g.stroke();
  };
  const arc=(x,z,r,a=0,b=Math.PI*2)=>{g.beginPath();g.arc(x,z,r,a,b);g.stroke()};
  const line=(x,z,X,Z)=>{g.beginPath();g.moveTo(x,z);g.lineTo(X,Z);g.stroke()};
  const outer=radius+6*lane;
  g.fillStyle='#ac5946';g.fillRect(-straight/2,radius,109,6*lane);
  oval(outer+.3,'#b66c57');
  for(let i=6;i>0;i--)oval(radius+i*lane,i%2?'#a85144':'#a24d42');
  oval(radius,'#aa5c49');
  g.strokeStyle='#e3c0a7';g.lineWidth=.065;
  for(let i=0;i<=6;i++){
    const r=radius+i*lane;oval(r);
    line(straight/2,r,69,r);
    if(i===6)break;
    const a=i*lane*Math.PI/(r+.61);
    line(-straight/2-Math.sin(a)*r,Math.cos(a)*r,
         -straight/2-Math.sin(a)*(r+lane),Math.cos(a)*(r+lane));
    line(straight/2+Math.sin(a)*r,-Math.cos(a)*r,
         straight/2+Math.sin(a)*(r+lane),-Math.cos(a)*(r+lane));
    g.fillStyle='#fff5e0';g.textAlign='center';g.font='bold .86px sans-serif';
    g.fillText(i+1,41.4,r+.92);
  }
  line(39.5,radius,39.5,outer);
  g.strokeStyle='#e7e0cd';g.lineWidth=.28;oval(radius-.15);
  g.strokeStyle='#68544c';g.lineWidth=.25;oval(radius-.46);
  // The north field photo shows sun-bleached turf and much darker
  // rectangular patches in the goal mouths.
  // The planted infield continues past both short goal ends. A narrow
  // red strip projects from the west and a broad fan from the east.
  oval(radius-.57,'#88834f');
  g.fillStyle='#87804b';g.fillRect(-49,-19,98,38);
  for(let i=0;i<14;i++){
    g.fillStyle=i%2?'#908653':'#897f4d';g.fillRect(-49+i*7,-19,7,38);
  }
  g.fillStyle='#a95b48';g.fillRect(-60,-1.92,22,3.84);
  g.beginPath();g.moveTo(38,-1.36);g.lineTo(48,-9.91);g.lineTo(54,-8.82);
  g.lineTo(54,8.82);g.lineTo(48,9.91);g.lineTo(38,1.36);g.closePath();g.fill();
  let seed=127;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  for(let i=0;i<22000;i++){
    g.fillStyle=i%2?'rgba(90,74,29,.09)':'rgba(249,212,122,.12)';
    g.fillRect(-49+rnd()*97.6,-19+rnd()*37.7,rnd()*.53,rnd()*.32);
  }
  g.strokeStyle='rgba(244,235,202,.56)';g.lineWidth=.11;
  for(const s of [-1,1]){
    g.fillStyle='#647341';g.fillRect(s*halfPitch,-5,-s*6,10);
    g.strokeRect(s*halfPitch,-10.1,-s*10,20.2);g.strokeRect(s*halfPitch,-5.3,-s*4,10.6);
    arc(s*(halfPitch-8),0,.15);arc(s*(halfPitch-8),0,5.5,s<0?-1.19:Math.PI-1.19,s<0?1.19:Math.PI+1.19);
  }
  g.strokeRect(-halfPitch,-17.5,2*halfPitch,35);line(0,-17.5,0,17.5);arc(0,0,5.5);arc(0,0,.16);
}
function court(g,w,h){
  g.fillStyle='#9f5448';g.fillRect(0,0,w,h);
  g.fillStyle='#426c57';g.fillRect(.5,.6,w-1,h-1.2);
  g.strokeStyle='#e9e1c7';g.lineWidth=.08;g.strokeRect(.8,.9,w-1.6,h-1.8);
  g.beginPath();g.moveTo(.8,h/2);g.lineTo(w-.8,h/2);g.stroke();
  g.beginPath();g.arc(w/2,h/2,1.69,0,2*Math.PI);g.stroke();
  for(const s of [0,1]){
    g.save();g.translate(w/2,s?h-.9:.9);if(s)g.rotate(Math.PI);
    g.fillStyle='#ad5749';g.fillRect(-2.42,0,4.84,5.7);g.strokeRect(-2.42,0,4.84,5.7);
    g.beginPath();g.arc(0,5.7,1.65,0,Math.PI*2);g.stroke();
    g.beginPath();g.arc(0,1.15,6.05,0,Math.PI);g.stroke();
    g.restore();
  }
}
// Keep lane stripes, drainage slots and surface grain readable on the
// low-resolution compact apron. Reuse the patch material and its uniforms.
export function trackFinish(mesh){
  if(!mesh?.material)return;
  const m=mesh.material,prepare=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.onBeforeCompile=s=>{
    prepare(s);
    s.vertexShader='varying vec2 trackPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ntrackPoint=position.xz-vec2(1025.,194.5);');
    s.fragmentShader='varying vec2 trackPoint;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      {
        vec2 t=trackPoint;
        float dist=length(vec2(max(0.,abs(t.x)-${straight/2}),t.y))-${radius.toFixed(6)};
        vec2 u=fract(floor(t*39.)*vec2(.1031,.1573));
        float fleck=fract((u.x+u.y)*dot(u,u+26.21));
        float aa=max(.008,fwidth(dist));
        float fine=1.-smoothstep(.018,.11,max(fwidth(t).x,fwidth(t).y));
        diffuseColor.rgb*=vec3(.83,.84,.86)*(1.+fine*.24*(fleck-.5));
        if(dist>-.58){
          float q=clamp(floor(dist/${lane}+.5),0.,6.)*${lane};
          float stripe=1.-smoothstep(.015,.049+aa,abs(dist-q));
          if(dist>=-.024){
            vec3 rubber=vec3(.148,.052,.042)*(.92+fine*(fleck-.5)*.32);
            diffuseColor.rgb=mix(diffuseColor.rgb,rubber,.69);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.57,.5,.42),stripe*min(.79,.071/aa));
          }else{
            float slot=1.-smoothstep(.18,.31,abs(fract(t.x*6.8+t.y*5.)-.5));
            float drain=1.-smoothstep(.105,.156+aa,abs(dist+.321));
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46-.39*slot*fine),drain*min(1.,.25/aa));
          }
        }
      }`);
  };
  m.customProgramCacheKey=()=>key+'-yuxian-track';
}

export function yuxianSports(env,areas){
  const {patch,box,ground,schoolGoal,cyl,walls}=env;
  const y=ground(cx,cz)+.075;
  trackFinish(patch(955,164,1095,225,12,paintAthletics,.075));
  yuxianForecourt(env,y);
  schoolGoal(1045.6,y,211.87,0,1,3.24,1.61);
  for(const x of [1043.98,1047.22])walls.push([x,211.87,x,213.57]);
  for(const side of [-1,1]){
    const x=cx+side*halfPitch;
    schoolGoal(x,y,cz,side,0,5.5,2.1);
    for(const z of [cz-2.75,cz+2.75])walls.push([x-.1,z,x+.1,z]);
    for(const z of [cz-17.5,cz+17.5]){
      cyl('white',x,y,z,.026,1.45,'#fcf7ee',5);
      box('plain',x+side*.18,y+1.18,z,.36,.27,.03,'#ed952f');
    }
  }
  for(const [,p] of areas){
    const xx=p.filter((_,i)=>!(i%2)).map(x=>x/10),zz=p.filter((_,i)=>i%2).map(z=>z/10);
    const a=Math.min(...xx),b=Math.max(...xx),c=Math.min(...zz),d=Math.max(...zz);
    patch(a,c,b,d,16,court,.082);
    for(const dir of [-1,1]){
      const x=(a+b)*.5,z=dir===1?c+.32:d-.32;
      box('metal',x,y,z,.19,3.26,.19,'#235e50');
      box('metal',x,y+3.2,z+dir*.65,.16,.12,1.35,'#235e50');
      box('white',x,y+2.88,z+dir*1.3,1.75,1.05,.071,'#e0e8dc');
      for(const [x1,h,w,h1] of [[0,3.54,.65,.05],[0,3.1,.65,.05],[.3,3.1,.05,.47],[-.3,3.1,.05,.47]])
        box('plain',x+x1,y+h,z+dir*1.343,w,h1,.03,'#bd4b33');
      for(let i=0;i<12;i++){
        const t=i*Math.PI/6,X=x+Math.sin(t)*.24,Z=z+dir*1.62+Math.cos(t)*.24;
        box('metal',X,y+3.04,Z,.136,.034,.031,'#d24924',t);
        if(i%2===0)cyl('white',X,y+2.7,Z,.01,.34,'#f6f3de',4);
      }
      walls.push([x-.13,z,x+.13,z]);
    }
  }
}
