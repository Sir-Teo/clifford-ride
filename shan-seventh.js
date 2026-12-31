// 七街. Textures here are small repeating fields drawn specifically for
// the garden floor. The stepped runnel remains opaque and depth-writing.
import * as T from './lib/three.module.min.js';
import {waterTime} from './club-water.js';

export function seventhMaterials({cv,tx,mats,waterMat},bridgeX){
  if(!cv||!tx||mats.shanPebbles)return;
  let seed=5446;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function tile(n,draw,finish){
    const [c,g]=cv(n,n);
    draw(g);
    const map=tx(c);
    map.wrapS=map.wrapT=T.RepeatWrapping;
    return new T.MeshStandardMaterial({map,vertexColors:true,...finish});
  }
  // A pair of narrow pavers alternates with a perpendicular pair. Light
  // on the upper arris and a recessed mortar joint survive downsampling.
  mats.shanWeave=tile(512,g=>{
    g.fillStyle='#6b625b';g.fillRect(0,0,512,512);
    for(let j=0;j<8;j++)for(let i=0;i<8;i++)for(let k=0;k<2;k++){
      const turn=(i+j)%2,w=turn?32:64,h=turn?64:32;
      const x=i*64+(turn?32*k:0),y=j*64+(turn?0:32*k);
      const v=132+Math.floor(36*rand()),q=rand()<.35?4:15;
      g.fillStyle='#c4b9a9';g.fillRect(x+1,y+1,w-2,h-2);
      g.fillStyle='rgb('+(v+q)+','+v+','+(v-q)+')';g.fillRect(x+2,y+3,w-3,h-4);
    }
    for(let i=0;i<7000;i++){
      g.fillStyle=i%2?'#ece9cb35':'#463c3336';
      g.fillRect(rand()*512,rand()*512,1+rand()*3,1+rand());
    }
  },{roughness:.85});
  // The photograph shows visible ochre pebbles below a little water.
  // Keep the dip and sparkle of the shared ripples but reduce their glare.
  mats.shanPebbles=tile(768,g=>{
    g.fillStyle='#6b5839';g.fillRect(0,0,768,768);
    for(let i=0;i<5200;i++){
      const x=rand()*768,y=rand()*768,a=3+rand()*6,b=a*(.54+rand()*.44),angle=rand()*Math.PI;
      const c=['#a88451','#72644a','#887257','#c5a56f','#89775c','#b29a76','#b7995e'][Math.floor(7*rand())];
      for(const dx of [0,x<10?768:x>758?-768:null])for(const dy of [0,y<10?768:y>758?-768:null]){
        if(dx==null||dy==null)continue;
        const oval=(r,d,colour)=>{
          g.beginPath();g.ellipse(x+dx,y+dy+d,a*r,b*r,angle,0,Math.PI*2);g.fillStyle=colour;g.fill();
        };
        oval(1.06,1,'#3b3029');oval(1,0,c);oval(.59,-.24*b,'#efddbc43');
      }
    }
  },{roughness:.245,normalMap:waterMat?.normalMap??null,normalScale:new T.Vector2(.13,.13)});
  // Project the reflected sightline onto the nearer rail plane. The
  // parabolic bridge profile is the same as the deck in shan-court.
  mats.shanPebbles.onBeforeCompile=shader=>{
    shader.uniforms.brookTime=waterTime;
    shader.uniforms.bridgeCentre={value:bridgeX};
    shader.vertexShader='varying vec3 poolPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\npoolPoint=position;');
    shader.fragmentShader='varying vec3 poolPoint; uniform float brookTime,bridgeCentre;\n'+
      shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 eye=normalize(cameraPosition-poolPoint);
      vec2 p=poolPoint.xz-vec2(bridgeCentre,151.5);
      float ripple=.012*sin(p.y*14.2+p.x*5.+brookTime*1.2)+.007*sin(p.x*25.-brookTime*1.8);
      float reach=(abs(p.x)-1.37)/max(.001,sign(p.x)*eye.x);
      float axis=p.y-reach*(eye.z+ripple);
      float h=reach*(eye.y+ripple)-.68*axis*(9.-axis)/20.25;
      float bars=min(abs(h-.32),min(abs(h-.58),abs(h-.84)));
      float rail=max(1.-smoothstep(.022,.062,bars),1.-smoothstep(.032,.065,abs(mod(axis+.5625,1.125)-.5625)));
      float deck=1.-smoothstep(.12,.16,abs(h+.056));
      float span=step(0.,reach)*step(reach,24.)*step(0.,axis)*step(axis,9.)*step(-.2,h)*step(h,.92);
      float reflection=max(rail,deck)*span;
      float gloss=1.-smoothstep(.06,.61,eye.y+ripple);
      float edge=smoothstep(0.,1.,abs(p.y-4.5)-2.);
      vec3 sky=mix(vec3(.155,.183,.19),vec3(.041,.057,.038),edge);
      diffuseColor.rgb=mix(diffuseColor.rgb*.72,sky,.57*gloss);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.35,.35,.31),reflection*(.16+.43*gloss));
    `);
  };
  mats.shanPebbles.customProgramCacheKey=()=>'shan-seventh-pebbles';
}

export function seventhShade(plants){
  // Leave the three door approaches on each side free, but let the
  // crowns of the older trees shade the blocks of brick between them.
  for(const [x,z,s] of [
    [-1313.8,147,1.02],[-1313.5,155,.71],[-1313.4,162,.71],[-1313,169,.77],
    [-1302,147,1.05],[-1293,150,.8],[-1293.25,174,1.08],[-1311.85,174,1.05],
    [-1303,155,1.13],[-1295,157.7,1.1],[-1288,157,.94],[-1270,151,.96],[-1263,149,1.05],
    [-1254,151,.86],[-1239,150,.94],[-1229,151,1.03],[-1223,148,.98],
    [-1202,157,1.01],[-1194,156,1.12],[-1186,158,1.07],
    [-1293,166.96,.96],[-1289,167,1.06],[-1284,172,.9],
    [-1269,167,.91],[-1262,169,1.15],[-1254,167,1.05],[-1237,167,.88],
    [-1227,168,1.16],[-1219,167,1],[-1202,169,1.12],[-1195,167,.99],[-1185,168,1.05]
  ])plants.push({x,z,s,k:0});
  for(let i=0;i<18;i++)plants.push({x:-1314.5+.34*Math.sin(i*2.13),z:151+i*1.16,
    k:2,s:1.13+.17*Math.cos(i*1.91),c:[.92,1.12,.75]});
  for(const [a,b,z] of [[-1302,-1294,158.6],[-1290,-1284,159],[-1273,-1260,150.8],
    [-1256,-1251,150.7],[-1242,-1237,150.9],[-1232,-1224,150],[-1196,-1184,159]]){
    for(let x=a;x<=b;x+=.93)plants.push({x,z:z+.33*Math.sin(x*2),k:2,s:.86+.13*Math.cos(x*4),
      c:x>=-1256&&x<=-1237?[1.64,.59,.72]:[1.02,1.23,.88]});
  }
}

// Hanging two-sided oval supported by a pair of thin, painted uprights.
export function seventhMarker({cv,tx,box,bar,mats,buf,lin,ground,walls}){
  const x=-1298,z=159.88,y=ground(x,z)+.16,white='#eceee9';
  for(const [a,n] of [[-1298,5],[-1290,6]]){
    for(let i=0;i<n;i++){
      const X=a+i+.5,Z=z-.21-.11*Math.sin(i*1.25);
      box('hedge',X,ground(X,Z)-.05,Z,1.044,.68+.02*Math.cos(i*3),1.28-.06*Math.cos(i),i%2?'#9dc2bb':'#a4c4b2');
    }
    walls.push([a,z,a+n,z]);
  }
  for(const u of [-.72,-.6])box('metal',x,y-.28,z+u,.048,3.22,.048,white);
  const arch=t=>[x,y+2.76+.105*Math.sin(Math.PI*t),z-.89+t*1.53];
  for(let i=0;i<14;i++)bar(arch(i/14),arch((i+1)/14),.067,.068,white,'metal');
  for(const d of [-1,1])box('metal',x,y+2.54,z+.235*d,.018,.29,.018,'#545a52');
  walls.push([x,z-.77,x,z-.54]);
  for(const side of [-1,1]){
    const Z=163+side*2.07,Y=ground(x,Z)+.159;
    for(let j=0;j<5;j++)box('white',x,Y+j*.098,Z,.205,.099,.205,j%2?'#2c302e':'#edb737');
    walls.push([x,Z-.1,x,Z+.1]);
  }
  if(!cv||!tx)return;
  const [c,g]=cv(512,256);
  for(const [r,colour] of [[1,'#458368'],[.934,'#ecf2ea']]){
    g.fillStyle=colour;g.beginPath();g.ellipse(256,128,255*r,117*r,0,0,Math.PI*2);g.fill();
  }
  g.fillStyle='#126249';g.textAlign='center';g.textBaseline='middle';
  g.font='bold 111px "Noto Serif CJK SC","Songti SC",serif';g.fillText('七   街',256,99);
  g.fillStyle='#314741';g.font='bold 41px Georgia,serif';g.fillText('7TH STREET',256,184);
  mats.shanSeventh=new T.MeshStandardMaterial({map:tx(c),alphaTest:.45,roughness:.62});
  for(const d of [-1,1]){
    const at=(u,v)=>[x-.013*d,y+2.32+v,z+u*d];
    buf('shanSeventh',x,z).quad(at(-.55,-.275),at(.55,-.275),at(.55,.275),at(-.55,.275),
      [-d,0,0],[[0,0],[1,0],[1,1],[0,1]],lin('#ffffff'));
  }
}

// A cast shell back with radiating ribs and a scalloped stone rim.
export function shellBack({mesh,bar,box,walls},x,y,z){
  const ivory='#dad0bb',cream='#e4d9c4';
  const ridge=i=>[x+1.12*Math.sin(i),y+.69+.53*Math.cos(i),z-.25];
  const bead=new T.IcosahedronGeometry(.103,0);
  box('plain',x,y+.49,z-.25,2.27,.24,.17,ivory);
  for(let i=-8;i<=8;i++){
    const a=i*Math.PI/16,p=ridge(a);
    bar([x+.51*Math.sin(a),y+.57,z-.25],p,.14,.21,ivory);
    bar([x+.51*Math.sin(a),y+.57,z-.17],[p[0],p[1],z-.17],.065,.049,cream);
    if(i<8)bar(p,ridge(a+Math.PI/16),.18,.16,cream);
    mesh(bead,...p,cream);
  }
  walls.push([x-1.19,z,x+1.19,z]);
}
