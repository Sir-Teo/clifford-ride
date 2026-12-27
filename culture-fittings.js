// Sideline details visible in the Amap photographs. The notice text
// cannot be resolved, so use colour and layout without adding wording.
export function courtEdges({box,cyl,solid,ground}){
  const floor=(x,z)=>ground(x,z)+.104;
  const red='#bf372d',green='#2c5949',steel='#919897';
  for(const [x,z] of [[709,-392.07],[709.68,-392.09],[711,-392.03],
    [742.34,-392.11],[743.26,-392.03],[745.13,-392.14],[750.97,-402.7],[751,-404.3]]){
    const y=floor(x,z);
    box('plain',x,y+.318,z,.348,.089,.346,red);
    for(const a of [-1,1])for(const b of [-1,1]){
      box('plain',x+a*.133,y,z+b*.133,.056,.333,.06,red,0,-b*.076,a*.076);
    }
    solid(x,z,.34,.34);
  }
  // Tied shades stand beside the removable divider. The weighted feet
  // sit on the red strip between courts, outside the painted sidelines.
  for(const [x,z] of [[735.04,-401.8],[735.01,-410.65],[704.09,-405.33]]){
    const y=floor(x,z);
    box('metal',x,y,z,.61,.143,.61,'#444445');
    cyl('cultureTrim',x,y,z,.038,2.96,steel,8);
    cyl('cultureTrim',x,y+1.01,z,.19,.62,green,10,.087);
    cyl('cultureTrim',x,y+1.63,z,.087,.43,'#365a47',10,.182);
    cyl('cultureTrim',x,y+2.06,z,.182,.81,green,10,.039);
    cyl('cultureTrim',x,y+1.58,z,.108,.109,'#bbbfa2',10);
    solid(x,z,.61,.61);
  }

  for(const [x,w,c] of [[675.4,1.53,'#32638a'],[694.87,1.31,'#286385'],
    [705.6,.72,'#d7af39'],[727.2,1.36,'#2d6799'],[741.3,1.56,'#c16641']]){
    const y=floor(x,-391.4)+1.12;
    box('metal',x,y,-391.27,w,.759,.074,'#dad7c4');
    box('plain',x,y+.518,-391.223,w-.062,.206,.041,c);
    for(let j=0;j<5;j++)for(const side of [-1,1]){
      box('plain',x+side*w*.235,y+.069+j*.089,-391.221,w*(j===0?.26:.35),.022,.036,'#757970');
    }
    for(const side of [-1,1]){
      box('metal',x+side*w*.485,y-.023,-391.27,.032,.818,.102,steel);
      box('metal',x,y+.369+side*.375,-391.27,w,.037,.107,steel);
    }
  }
  for(const [x,w] of [[693.4,7.7],[725.5,5.9]]){
    const y=ground(x,-391.4)+3.125;
    for(const s of [-1,1]){
      box('metal',x+s*(w/2-.19),y-3.11,-391.294,.16,3.69,.155,green);
      box('metal',x,y+s*.453-.041,-391.266,w+.087,.083,.184,'#a2ae99');
    }
  }
  // Raised hinges and open leaves fold along the existing south fence.
  for(const [x,s] of [[697.4,-1],[701.6,1],[729.7,-1],[735.6,1]]){
    const z=-391.234,y=floor(x,z);
    box('metal',x,y,z,.139,2.57,.154,green);
    for(const h of [.31,2.2])cyl('cultureTrim',x,y+h,z+.07,.091,.16,steel,8);
    for(const h of [.284,1.33,2.51])box('metal',x+s*.798,y+h,z+.097,1.58,.069,.064,green);
    for(let i=1;i<=7;i++)box('metal',x+s*i*.225,y+.31,z+.097,.037,2.24,.042,green);
  }
}

// The long edge of the shelter follows the east fence of the training
// area. A bowed centre, shallow valances and folded corners catch light.
export function coveredRow({ground,box,solid,buf,lin}){
  const x=733.55,z=-422.64,y=ground(x,z)+.104;
  const green='#3c6c5c',pale='#bac1b9',b=buf('cultureTrim',x,z);
  const at=(u,v)=>[x+u,y+2.79-.18*u*u-.012*Math.cos(4*v),z+v];
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  for(let i=0;i<8;i++){
    const a=(i-4)*.31,c=a+.31,dx=(a+c)*.18,k=1/Math.hypot(1,dx);
    b.quad(at(a,-3.17),at(a,3.17),at(c,3.17),at(c,-3.17),[dx*k,k,0],uv,lin(green));
    b.quad(at(c,-3.17),at(c,3.17),at(a,3.17),at(a,-3.17),[-dx*k,-k,0],uv,lin('#375545'));
  }
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const X=x+s*1.13,Z=z+t*3;
      box('metal',X,y-.09,Z,.073,2.64,.073,pale);
      box('metal',X,y+.026,Z,.183,.092,.182,'#6b7472');
      solid(X,Z,.18,.18);
    }
    box('metal',x+s*1.13,y+2.426,z,.081,.079,6.12,pale);
    for(let i=0;i<45;i++){
      const v=z+(i-22)*.14,X=x+s*(1.227+.019*Math.cos(i*2.09));
      box('metal',X,y+2.24+.016*Math.sin(i*1.81),v,.053,.306,.149,i%3?green:'#477663',.08*Math.sin(i*7));
    }
    box('metal',x,y+2.427,z+s*3.1,2.47,.108,.065,green);
  }
  for(let i=-3;i<=3;i++){
    const Z=z+i*.738;
    box('plain',x,y+.436,Z,.55,.096,.636,'#bd4736');
    box('plain',x+.246,y+.52,Z,.079,.498,.622,'#b54135',0,0,-.11);
    box('metal',x,y,Z,.13,.444,.124,'#46504c');
  }
  solid(x,z,.65,5.13);
}

// Light folding chairs along the tennis baseline in the night photograph.
// Keep them within the outer metre, west of the open gate.
export function baselineSeats({ground,box,solid}){
  for(const [x,z,c] of [[688.46,-392.06,'#cccabc'],[691.22,-392.05,'#9b9d8a'],
    [692.05,-392.06,'#bfbeb3'],[693.06,-392.22,'#a8aea1']]){
    const y=ground(x,z)+.104;
    box('plain',x,y+.412,z,.457,.048,.435,c);
    box('plain',x,y+.674,z+.228,.47,.169,.042,c,.013,-.14);
    for(const u of [-.21,.21]){
      box('metal',x+u,y+.295,z+.207,.021,.501,.023,'#8b9691',0,.128);
      for(const v of [-1,1])box('metal',x+u,y-.077,z,.023,.588,.023,'#89958e',0,v*.76);
    }
    solid(x,z,.48,.526);
  }
  const x=689.75,z=-392.07,y=ground(x,z)+.104;
  box('plain',x,y+.672,z,1.15,.062,.576,'#e3ddd0');
  for(const a of [-1,1])for(const b of [-1,1])
    box('metal',x+a*.503,y,z+b*.219,.038,.68,.034,'#8b9993');
  solid(x,z,1.12,.56);
}
