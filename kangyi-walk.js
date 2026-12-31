// An example of the interior garden walk in the Kfang gallery. The
// setback, planting gaps and access to 湖景一街 constrain its position.
// Local X heads east to a quarter-circle turning south to the pavement.
const L=-292,E=-258,C=842.3,h=.079;
const bend=x=>.71*Math.sin((x-L)*Math.PI/17)**3;
export function gardenWalkLift(x,z){
  if(z<833||z>844.2||x<L||x> -251.7)return 0;
  if(x<=E)return z>=C-8.2&&z<=C-2.57?h:0;
  if(z>C)return x>=-254.4&&x<=-251.8?h:0;
  const a=Math.atan2(x-E,C-z),r=Math.hypot(x-E,C-z);
  const t=Math.min(1,a/.89);
  return r>=2.57+1.03*t&&r<=8.2-2*t?h:0;
}

export function gardenWalkItems(ground){
  const items=[];
  const colours=[[.11,.12,.17],[.28,.21,.14],[.46,.04,.02],[.56,.58,.6],[.06,.12,.16]];
  for(const [i,x] of [-289.3,-288.2,-282.4,-281.2,-280.2,-277.8,-272.9,-270.6,-269.4,-262.8,-261.4].entries()){
    const z=835.08+.115*Math.sin(i);
    items.push({x,z,k:5,s:-.21+.28*Math.sin(i*2.47),c:colours[i%5],y:ground(x,z)+h});
  }
  for(let i=0;i<38;i++){
    const x=L+.45+i*.89;
    items.push({x,z:833.41+.09*Math.sin(i*1.7),k:2,s:.74+.18*Math.cos(i*4),c:[.75,.94,.59]});
  }
  for(const x of [-287.2,-279.4,-269.9,-261.6])
    items.push({x,z:840.23,k:0,s:1.18,crown:1,azimuth:x,stretch:1.21,c:[.73,.87,.64]});
  return items;
}

function porous(mats){
  if(!mats?.pave||mats.kyPavers)return;
  const mat=mats.kyPavers=mats.pave.clone(),base=mats.pave.onBeforeCompile;
  mat.onBeforeCompile=function(s){
    base.call(this,s);
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 blocks=vP.xz*vec2(4.,5.);
      blocks.x+=.5*mod(floor(blocks.y),2.);
      vec2 halfBlock=abs(fract(blocks)-.5);
      float edge=max(halfBlock.x,halfBlock.y);
      float cut=length(halfBlock*vec2(1.05,1.35));
      float aa=clamp(length(fwidth(vP.xz))*2.,.013,.32);
      vec3 aged=vec3(.34,.39,.15)*(.34+wh(floor(blocks))*.83);
      diffuseColor.rgb*=mix(aged,vec3(1.),smoothstep(.19-aa,.19+aa,cut));
      diffuseColor.rgb*=1.-.42*smoothstep(.454-aa*.6,.462+aa*.6,edge);
    `);
  };
  const baseKey=Object.hasOwn(mats.pave,'customProgramCacheKey')?mats.pave.customProgramCacheKey():'pave';
  mat.customProgramCacheKey=()=>baseKey+'-ky-pavers';
}

export function gardenWalk({ground,buf,lin,mats,walls,box}){
  porous(mats);
  const point=(x,z,d=0)=>[x,ground(x,z)+h+d,z];
  const paint=['#a58a69','#be947c','#c2d0bf','#be947c','#a78b68','#ddd3bb'].map(lin);
  const sections=[];
  // Grass blocks, inset red soldier courses, grey-green centre and drain.
  const add=(p,r,R,w)=>{
    sections.push([R,5.77+w,5.69+w,4.31+w,4.23+w,r+.25,r].map(p));
  };
  for(let j=0;j<=68;j++){
    const x=L+j*.5;
    add(r=>point(x,C-r),2.57,8.2,bend(x));
  }
  for(let j=1;j<=24;j++){
    const a=j*Math.PI/48,t=Math.min(1,a/.89);
    add(r=>point(E+r*Math.sin(a),C-r*Math.cos(a)),2.57+1.03*t,8.2-2*t,0);
  }
  for(let j=1;j<=4;j++)add(r=>point(E+r,C+.475*j),3.6,6.2,0);
  const mesh=m=>buf(m,E,C);
  for(let j=1;j<sections.length;j++){
    const a=sections[j-1],b=sections[j];
    for(let k=0;k<6;k++){
      const q=[a[k],a[k+1],b[k+1],b[k]],m=k===0||k===4?'kyPavers':'pave';
      mesh(m).quad(...q,[0,1,0],q.map(([x,,z])=>[x*.89,z*.89]),paint[k]);
    }
    const pt=(u,v)=>a[5].map((n,i)=>(1-u)*((1-v)*n+v*a[6][i])+u*((1-v)*b[5][i]+v*b[6][i])+(i===1?.006:0));
    const count=Math.round(Math.hypot(b[5][0]-a[5][0],b[5][2]-a[5][2])/.09);
    for(let i=0;i<count;i++){
      const u=(i+.32)/count,v=(i+.76)/count;
      mesh('metal').quad(pt(u,.19),pt(u,.81),pt(v,.81),pt(v,.19),[0,1,0],
        [[0,0],[1,0],[1,1],[0,1]],[.043,.036,.032]);
    }
  }
  const info=(u,x,z)=>box('plain',x,ground(x,z)-.1,z,.36,u+.1,.36,'#dbd4c4');
  for(let i=0;i<15;i++){
    const x=-300+i*4,z=832.61-(x+300)*.008;
    info(1.77,x,z);
    box('plain',x,ground(x,z)+1.77,z,.49,.11,.49,'#e4e0d4');
    if(i===14)break;
    const X=x+4,Z=z-.032;
    walls?.push([x,z,X,Z]);
    const a=ground(x,z),b=ground(X,Z);
    box('plain',x+2,(a+b)/2-.16,z-.016,4,.85,.2,'#d4c7ac',.008,0,Math.atan2(b-a,4));
    mesh('walkupIron').quad([x,a+.66,z],[X,b+.66,Z],[X,b+1.71,Z],[x,a+1.71,z],
      [0,0,1],[[0,0],[3,0],[3,1],[0,1]],[.045,.039,.037]);
  }
}

// Compact dquPane is plain tinted glass. Keep the stair windows separate
// and light a stable subset of rooms behind the gallery railings.
export function apartmentGlass({mats,night},id){
  if(!mats?.glass||mats.dquPane!==mats.glass||!night||id%3!==1)return 'dquPane';
  if(!mats.kyLight){
    const pane=mats.kyLight=mats.dquPane.clone();
    pane.emissive.set('#ffe0ba');
    pane.emissiveIntensity=0;
    night.push([pane,.72]);
  }
  return 'kyLight';
}
