// The narrow lintel, letters on pins and quadrant window are taken from
// the school's own gate photograph. Sizes are relative to the opening.
import {angle,gatePoint,lakesideLift} from './lakeside-site.js';
import {DataTexture,RedFormat,DoubleSide,LinearFilter,LinearMipmapLinearFilter,
  MeshStandardMaterial,RepeatWrapping} from './lib/three.module.min.js';

const brick='#a34a3e',stone='#efede8',blue='#183f79',bars='#1d292e';
export function porcelain(rng,bond,even=false){
  // The landmark boxes map one repeat to 3 metres on each face.
  const size=384,w=bond?32:12,h=bond?12:12,r=rng(bond?406:604);
  const pixels=new Uint8Array(size*size);
  const shades=Array.from({length:size*size/(w*h)},()=>even?.93+.06*r():.73+.25*r());
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const row=Math.floor(y/h),u=(x+(bond&&row%2?w/2:0))%size;
    const grout=y%h===0||u%w===0,fade=shades[row*size/w+Math.floor(u/w)];
    const c=grout?(even?.7:bond?.51:.61):fade+(r()-.5)*.046;
    pixels[y*size+x]=255*c;
  }
  const map=new DataTexture(pixels,size,size,RedFormat);
  map.wrapS=map.wrapT=RepeatWrapping;map.magFilter=LinearFilter;
  map.minFilter=LinearMipmapLinearFilter;map.generateMipmaps=true;
  map.anisotropy=4;map.needsUpdate=true;
  const tile=new MeshStandardMaterial({map,vertexColors:true,side:DoubleSide,roughness:.76});
  // The tile and grout differ only in brightness. Vertex colours supply the tint.
  tile.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor.rgb*=texture2D(map,vMapUv).r;');
  };
  tile.customProgramCacheKey=()=>'lakeside-porcelain';
  return tile;
}
export function schoolMaterials({rng,mats,night}){
  const glass=mats.schoolLamp=new MeshStandardMaterial({vertexColors:true,emissive:0xffe7ad,emissiveIntensity:0});
  night.push([glass,1.6]);
  mats.schoolBrick??=porcelain(rng,true);
  mats.schoolTile??=porcelain(rng,false);
}

// A blue double ring and an open book suggest the small circular badge.
// It is visible at both the pavement entrance and the portico.
export function badge(g,w,h){
  g.save();g.translate(w/2,h/2);g.scale(w/100,h/100);
  g.beginPath();g.arc(0,0,46,0,2*Math.PI);g.fillStyle='#d7dddf';g.fill();
  g.strokeStyle=blue;g.lineWidth=5;g.stroke();g.beginPath();
  g.arc(0,0,37,0,2*Math.PI);g.lineWidth=1.8;g.stroke();
  g.fillStyle=blue;
  for(const dir of [-1,1]){
    g.save();g.scale(dir,1);g.beginPath();g.moveTo(2,21);g.lineTo(2,-9);
    g.quadraticCurveTo(10,-18,27,-11);g.lineTo(27,15);
    g.quadraticCurveTo(12,12,2,21);g.fill();g.restore();
  }
  g.beginPath();g.arc(0,-21,5,0,2*Math.PI);g.fill();g.restore();
}
export function schoolGate(W){
  const base=W.ground(...gatePoint(0,0))+.102;
  const box=(u,y,v,w,h,d,c,m='plain',turn=0)=>{
    const [x,z]=gatePoint(u,v);W.box(m,x,base+y,z,w,h,d,c,angle+turn);
  };
  const solid=(u,v,w,d)=>W.solid(...gatePoint(u,v),w,d,angle);
  const label=(txt,u,y,v,w,h,opt={})=>{
    const [x,z]=gatePoint(u,v);
    W.sign(txt,x,base+y,z,angle,w,h,{fg:blue,weight:800,glow:.27,...opt});
  };
  // A squared rear wall and a curved glass corner with a continuous
  // red spandrel above and below each pane.
  box(-5.57,-.48,-1.04,3.72,3.79,1.97,brick,'schoolBrick');
  solid(-5.57,-.46,3.72,3.25);
  function bay(u,v,w,turn){
    const b=(y,h,d,c,m)=>box(u,y,v,w,h,d,c,m,turn);
    b(-.52,1.69,.23,brick,'schoolBrick');
    b(1.17,1.47,.088,'#55656a','foyer');
    b(2.64,.84,.27,brick,'schoolBrick');
    for(const y of [1.08,2.56,3.4])b(y,.12,.32,stone);
    box(u-w/2*Math.cos(turn),1.16,v+w/2*Math.sin(turn),.074,1.44,.163,stone,'metal',turn);
  }
  bay(-6.9,1,1.06,0);bay(-5.68,1,1.38,0);
  for(let i=0;i<6;i++){
    const a=(i+.5)*Math.PI/12;
    bay(-5+1.17*Math.sin(a),-.17+1.17*Math.cos(a),.312,a);
  }
  bay(-3.83,-1.03,1.74,Math.PI/2);
  box(-5.86,3.43,-.43,3.23,.16,2.89,stone);
  box(-7.37,-.33,-.37,.24,3.84,2.82,brick,'schoolBrick');
  for(const u of [-6.59,-3.72]){
    box(u,-.52,.32,.24,4.56,.42,stone);
    solid(u,.32,.24,.42);
  }
  // The closed gate in the facilities photo and on 倚湖路 has a long
  // clear slot above each kick rail. Park both leaves behind the jambs.
  for(const side of [-1,1]){
    const u=side*2.13;
    for(let i=0;i<=22;i++){
      const t=u+side*i*.169,edge=i%11===0,slot=!edge&&i>4&&i<18;
      const bottom=slot?1.04:.32;
      box(t,bottom,-.13,edge?.071:.033,3-bottom,edge?.1:.035,bars,'metal');
      if(slot)box(t,.32,-.13,.033,.55,.035,bars,'metal');
    }
    for(const y of [.32,.84,1.04,1.58,2.29,2.94])
      box(u+side*1.86,y,-.13,3.76,.044,.06,bars,'metal');
    // Short guides below the leading stile reach the sloping apron.
    const q=gatePoint(u,-.13),foot=W.ground(...q)+lakesideLift(...q)-base;
    box(u,foot,-.13,.072,.34-foot,.1,bars,'metal');
    box(u,1.07,-.052,.112,.39,.055,'#49545c','metal');
    solid(u+side*1.89,-.13,3.84,.135);
    for(let i=0;i<9;i++){
      const t=side*(7.16+i*.29),y=W.ground(...gatePoint(t,-1.17))-base;
      box(t,y-.1,-1.17,.054,2.07,.052,bars,'metal');
    }
    // One sloping rail between the end posts replaces nine short spans.
    const [x,z]=gatePoint(side*8.32,-1.17);
    const low=W.ground(...gatePoint(side*7.16,-1.17)),high=W.ground(...gatePoint(side*9.48,-1.17));
    for(const h of [.32,1.66])W.box('metal',x,(low+high)/2+h,z,2.63,.057,.06,
      bars,angle,0,side*Math.atan2(high-low,2.32));
    W.walls.push([...gatePoint(side*6.96,-1.17),...gatePoint(side*9.43,-1.17)]);
  }
  // Right-hand brick screen with three deep vertical slots.
  box(5.29,-.78,-.28,3.18,2.04,1.28,brick,'schoolBrick');
  box(5.29,4.43,-.28,3.18,.43,1.28,brick,'schoolBrick');
  for(let i=0;i<4;i++){
    const u=4.04+i*.82;
    box(u,1.23,-.28,i===0||i===3?.71:.31,3.28,1.28,brick,'schoolBrick');
    if(i<3)box(u+.45,1.18,.36,.445,.16,.24,stone);
  }
  solid(5.29,-.28,3.18,1.28);
  box(4.04,1.18,.408,.246,.34,.072,bars,'metal');
  for(let i=0;i<4;i++)box(4,1.22+i*.04,.448,.12,.012,.01,stone,'metal');
  for(const d of [-1.72,.27])box(-.33,3.63,d,12.74,.59,.39,stone);
  for(let i=0;i<=9;i++)box(-4.33+i*.89,3.64,-.72,.236,.414,1.88,stone);
  for(let i=-3;i<=4;i++)box(i*.813-.46,4.19,.326,.042,.65,.044,'#8594a3','metal');
  label('',-4.04,4.23,.526,1.22,1.22,{draw:badge});
  label('祈福倚湖湾幼儿园',-.055,4.717,.488,6.71,.903,{fill:.86});
  label('CLIFFORD INTERNATIONAL KINDERGARTEN',-.06,3.898,.484,6.89,.5,{serif:true,fill:.89});
}
