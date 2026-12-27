// South entrance of the podium on 迎福路. Three Baidu stations straddle
// the doorway and the zebra. Distances are measured along the front, east
// positive. The rooms beyond the vestibules are deliberately shallow.
import {MeshStandardMaterial} from './lib/three.module.min.js';
import {podium} from './office-site.js';

const granite='#222329',bronze='#493d32',aluminium='#acaaa0',gold='#f5c765';
const z=podium[1][1];
export const entrances=[{x:671.95,r:5.16,main:true},{x:661.38,r:4.66}];

let southView;
export function setOfficeReflection(image){southView=image}

// A single street capture is shared by sliding doors and the blue curtain.
// Reproject the ray onto the opposite facade, or the road for steep angles.
// This keeps the crossing at the right end of the reflection as we ride.
function reflectStreet(W){
  if(!southView)return;
  const map=W.tx(southView);
  for(const mat of [W.mats.conventionGlass,W.mats.officePane]){
    mat.onBeforeCompile=shader=>{
      shader.uniforms.streetReflection={value:map};
      shader.uniforms.isEntrance={value:mat===W.mats.conventionGlass?1:0};
      shader.fragmentShader='uniform sampler2D streetReflection;uniform float isEntrance;\n'+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 pos=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
        vec3 norm=inverseTransformDirection(normal,viewMatrix);
        if(norm.z>.92&&pos.z> -919.&&pos.y<54.){
          vec3 d=reflect(normalize(pos-cameraPosition),norm);
          float dist=( -886.-pos.z)/max(.05,d.z);
          if(d.y<-.02)dist=min(dist,max(.6,(29.05-pos.y)/d.y));
          vec3 ray=normalize(pos+dist*d-vec3(663.64,32.9,-914.76));
          vec2 st=vec2(atan(ray.z,ray.x)*.15915494+.5,asin(clamp(ray.y,-1.,1.))*.31830989+.5);
          vec4 opposite=textureLod(streetReflection,st,clamp(log2(1.+.021*length(vViewPosition)),0.,5.));
          float light=0.;
          #if NUM_DIR_LIGHTS > 0
            light=smoothstep(.18,3.7,directionalLights[0].color.g);
          #endif
          float weight=opposite.a*light*(1.-smoothstep(42.,54.,pos.y));
          vec3 streetTint=opposite.rgb*vec3(.89,.97,1.)+vec3(.022,.025,.027);
          outgoingLight=mix(outgoingLight,streetTint,weight*mix(.41,.135,isEntrance));
        }
        #include <opaque_fragment>`);
    };
  }
}

function vestibule(W,top,{x,r,main}){
  const y=W.ground(x,z+.96)+.135,h=top-y;
  const box=(u,v,d,w,H,D,c,m='metal')=>W.box(m,x+u,y+v,z+d,w,H,D,c);
  const sign=(text,u,v,d,w,H,o)=>W.sign(text,x+u,y+v,z+d,0,w,H,o);
  const R=r-.74,door=main?2.18:2.43;
  // Cut the black surround back around the splayed cream jambs. The
  // dark inner screen and stone desk sit behind the reflective panes.
  box(0,.032,.371,2*R,h-.37,.098,'#382e29','conventionHall');
  box(0,.028,.864,2*R,.05,1.09,'#beb296','conventionHall');
  box(0,3.06,.864,2*R,.094,1.09,'#d0bd94','conventionHall');
  for(let i=0;i<14;i++)
    box((i-6.5)*R/7,.08,.431,.024,2.98,.051,'#635243');
  for(const side of [-1,1]){
    const p=side*(r-.37);
    box(p,-.59,.843,.74,h+.62,1.047,granite);
    box(side*(R-.06),.04,.914,.112,3.04,.955,'#dcc5a2','conventionHall');
    box(p,1.67,1.426,.24,1.31,.11,'#0c1015');
    box(p,1.74,1.499,.204,1.16,.085,'#f4eee4','conventionLamp');
    box(side*(door+.035),.03,1.23,.091,3.11,.53,bronze);
    // Narrow top rail and pull-back stile around each sliding half.
    const half=(R-door)/2;
    for(let i=0;i<2;i++){
      const a=side*(door+(i+.5)*half);
      box(a,.058,1.317,half-.03,2.996,.018,'#a3b3b8','conventionGlass');
      box(a+side*half/2,.05,1.33,.029,3.06,.056,aluminium);
      box(a,1.08,1.335,half-.02,.031,.018,aluminium);
    }
    for(let j=0;j<2;j++){
      const u=side*door*(j+.5)/2,d=1.116+j*.079;
      box(u,.056,d,door/2-.039,2.96,.019,'#7d9299','conventionGlass');
      box(u-side*door/4,.047,d,.065,3.012,.089,bronze);
      for(const v of [.04,2.958])box(u,v,d,door/2,.083,.083,bronze);
      box(u,1.073,d+.013,door/2,.095,.006,'#999c93','conventionGlass');
    }
    W.solid(x+p,z+.843,.74,1.047);
  }
  // Narrow strip lighting over the desk, with a second set of doors
  // behind the outer track. Leave the upper transom in shadow.
  box(0,.064,.478,3.71,2.84,.069,'#151415');
  box(0,.37,.522,3.45,2.42,.031,'#967f68','conventionHall');
  for(const q of [-1,0,1])box(q*1.1,.103,.554,.068,2.75,.029,bronze);
  for(const v of [.345,1.1,2.761])box(0,v,.558,3.58,.047,.024,bronze);
  for(const q of [-1,1])box(q*3.19,2.934,.887,1.32,.032,.108,'#ffdd98','conventionLamp');
  box(-R+.73,.06,.758,1.2,.81,.606,'#b8ac93','conventionHall');
  box(-R+.73,.87,.759,1.26,.049,.625,'#62513f');
  box(0,3.04,1.23,door*2+.16,.147,.53,bronze);
  box(0,3.156,1.26,R*2,h-3.156,.171,granite);
  for(let j=-3;j<=3;j++)box(R*j/4,3.16,1.353,.025,h-3.16,.022,'#414247');
  W.solid(x,z+1.19,2*R,.31);
  // Stone lip slopes back to the actual paving. Short vertical returns
  // absorb the surveyed crossfall without leaving a floating threshold.
  const lip=W.buf('plain',x,z);
  const p=(a,d)=>[x+a,d===1.419?y+.069:W.ground(x+a,z+d)+.096,z+d];
  for(let j=0;j<14;j++){
    const a=R*(j/7-1),b=a+R/7;
    lip.quad(p(a,1.419),p(a,2.37),p(b,2.37),p(b,1.419),[0,1,0],
      [[0,0],[0,1],[1,1],[1,0]],W.lin(j%3?'#b6aea0':'#aba598'));
  }
  if(main){
    const goldType={fg:gold,fill:.91,day:.36,glow:1.18};
    sign('祈 福 会 展 中 心',0,3.745,1.403,3.8,.469,goldType);
    sign('CLIFFORD CONVENTION CENTER',0,3.376,1.405,3.99,.253,goldType);
    sign('A',2.99,3.671,1.403,.47,.57,goldType);
  }
  sign(main?'8':'7',-R-.199,2.14,1.38,.305,.184,{fg:'#f7fbff',bg:'#1f509f',fill:.79,glow:.5});
}

// Recreate the indigo tower illustration on the backlit poster. The
// artwork, train and windows are drawn in the sign texture at load time.
function towerPoster(g,w,h){
  const sky=g.createLinearGradient(0,0,0,h);
  for(const [p,c] of [[0,'#170f3f'],[.32,'#193375'],[.66,'#74c5ed'],[.8,'#d5b3a7'],[1,'#141f3c']])
    sky.addColorStop(p,c);
  g.fillStyle=sky;g.fillRect(0,0,w,h);
  for(let i=0;i<12;i++){
    const y=.31+i*.012;
    g.fillStyle=i<4?'#193353':'#326691';
    g.fillRect(w*(.1+.029*i),h*y,.03*w,h*(.78-y));
    g.fillStyle='#85a4ba';g.fillRect(w*(.1+.029*i),h*y,.004*w,h*(.78-y));
  }
  g.fillStyle='#fff6d5';g.font='bold '+(.109*w)+'px sans-serif';
  g.fillText('5A 甲级写字楼',w*.601,h*.18);
  g.font=.058*w+'px sans-serif';g.fillText('OFFICE BUILDING',w*.66,h*.277);
  g.fillStyle='#fffced';
  g.beginPath();g.moveTo(.29*w,.95*h);g.lineTo(.68*w,.736*h);
  g.lineTo(w,.69*h);g.lineTo(w,.78*h);g.fill();
}

export function conventionFront(W,base){
  const top=base+5.02;
  const {mats,night,box}=W;
  mats.conventionGlass=new MeshStandardMaterial({vertexColors:true,roughness:.11,
    metalness:.28,envMapIntensity:.83,transparent:true,depthWrite:false,opacity:.36});
  mats.conventionHall=new MeshStandardMaterial({vertexColors:true,roughness:.6,
    emissive:0xffce93,emissiveIntensity:0});
  mats.conventionLamp=new MeshStandardMaterial({vertexColors:true,emissive:0xffe6bf,emissiveIntensity:0});
  reflectStreet(W);
  night.push([mats.conventionHall,.179,.036],[mats.conventionLamp,1.49]);
  for(const e of entrances)vestibule(W,top,e);
  // The long laminated sunshade continues above both entrances. Slim
  // brackets return to the dark fascia below the uninterrupted upper floor.
  const x=665.72,width=22.03;
  box('metal',x,top-.194,z+.87,width,.493,1.12,granite);
  for(let i=0;i<19;i++){
    const u=x+width*(i/18-.5);
    box('metal',u,top-.405,z+1.826,.079,.21,2.84,bronze);
    box('metal',u,top-.27,z+1.846,.033,.071,2.81,aluminium);
    if(i<18){
      box('conventionGlass',u+width/36,top-.177,z+2.327,width/18-.041,.051,1.727,'#728b92');
      box('conventionLamp',u+width/36,top-.246,z+3.045,width/18-.19,.025,.071,'#d1cebe');
    }
  }
  box('metal',x,top-.324,z+3.19,width,.137,.079,'#666567');
  const Y=W.ground(653,z+.7)+.11;
  box('metal',653,Y-.6,z+.285,7.36,top-Y+.6,.491,granite);
  box('metal',652.44,Y+.73,z+.576,3.06,3.21,.135,'#0f1016');
  W.sign(['祈福酒店','CLIFFORD HOTEL','→','祈福国际公寓','CLIFFORD SUITES','←'],
    654.94,Y+2.42,z+.561,0,1.73,1.74,{fg:gold,glow:.98,day:.3});
  W.sign('',652.44,Y+2.343,z+.659,0,2.84,2.94,{bg:'#0f1016',draw:towerPoster,glow:.91});
}

// Keep the lens in sync with street-lighting.js. The other lamps here
// come from the packed map. This one sits inside the short palm island.
export const conventionPost={x:667.31,z:-914.32,s:-Math.PI/2};
export function conventionKerb(W){
  const {ground,box,solid,cyl}=W;
  const {x,z}=conventionPost,y=ground(x,z);
  const post='#2a2a2b';
  box('metal',x,y+.12,z,.284,1.18,.284,post);
  box('metal',x,y+1.28,z,.186,5.48,.198,post);
  box('metal',x,y+6.558,z+.941,.187,.202,2.079,post);
  box('metal',x,y+6.468,z+1.5,.33,.11,.966,post);
  for(const dir of [-1,1])
    box('conventionLamp',x+dir*.075,y+6.448,z+1.5,.121,.025,.872,'#f8eddc');
  solid(x,z,.284,.284);

  // Follow the actual edge of the westbound lane. Leave a gap at the
  // pedestrian crossing and a wider vehicle opening in front of door A.
  const road=W.roads[333],[[a,b],[c,d]]=road.p.slice(1,3),lean=(d-b)/(c-a);
  const inset=(road.w/2-.278)*Math.hypot(1,lean);
  for(const u of [646.8,649.9,653,660.43,663.63,666.83,674.65]){
    const v=b+(u-a)*lean-inset,Y=ground(u,v)+W.roadY(road.c);
    box('metal',u,Y-.024,v,.344,.069,.344,'#25252a',-.018);
    for(let j=0;j<5;j++){
      cyl('metal',u,Y+.045+.103*j,v,.144-.022*j,.103,
        j%2?'#292629':'#d6db38',9,.122-.022*j);
    }
    cyl('metal',u,Y+.56,v,.041,.038,'#16181a',9,.032);
  }
}
