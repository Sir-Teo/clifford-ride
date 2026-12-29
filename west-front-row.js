// January 2021 view from the northwestern bend. See docs/estate-west.md.
const west=-1087,east=-940,face=-73.5,back=-84;
const outline=[[west,back],[west,face],[east,face],[east,back]];
export const frontRow=[5,2,1,'',outline.flat().map(n=>n*10),2];
// Both renderers draw this exact shell in makeWest. The compact roof
// table still includes it for navigation and clipping.
export function westRowShell(t,D){
  return !!D?.west&&t.st===5&&t.floors===2&&t.p?.length===4&&
    outline.every(([x,z],i)=>t.p[i][0]===x&&t.p[i][1]===z);
}
export const rowApron=(x,z)=>x>=west-1&&x<=east+1&&z>=face&&z<=-61.55;
export function rowClear(x,z){
  if(x<west-1||x>east+1||z<back||z> -61)return false;
  return z< -62.5||Math.abs(x+1078.6)<5.2||Math.abs(x+1059)<3.45||Math.abs(x+952)<8.7;
}
const uv=[[0,0],[1,0],[1,1],[0,1]],glass=[[0,0],[.25,0],[.25,.25],[0,.25]];
const white='#f4f2e6',plaster='#f3e6d3',stone='#e1d9c3';
export function makeFrontRow(W){
  const {box,ground,buf,lin,sign}=W;
  if(!W.D.west?.plan.includes(frontRow))return;
  const mid=(west+east)/2,top=18.64;
  W.tops.push({west:true,st:5,p:outline,lo:8.69,top,floors:2,name:''});
  outline.forEach((p,i)=>W.walls.push([...p,...outline[(i+1)%4]]));
  box('plain',mid,7.26,(face+back)/2,east-west,top-7.52,face-back,plaster);
  box('white',mid,top-.26,(face+back)/2,east-west+.38,.26,face-back+.61,white);
  // Breaks in the pale metal roof align with the recessed stair bays.
  for(const x of [-1057,-1007.5,-963,-945])
    box('metal',x,top-.02,(face+back)/2,3.44,.075,face-back,'#8193ac');
  function panel(x,y,w,h,c,d=.07,seed){
    const z=face+d,a=x-w/2,b=x+w/2;
    buf(seed==null?'white':'dquPane',x,z).quad([a,y,z],[b,y,z],[b,y+h,z],[a,y+h,z],
      [0,0,1],seed==null?uv:glass,lin(c),seed);
  }
  function windows(x,y,w,h,n,door=false){
    panel(x,y,w,h,white,.09);
    panel(x,y+.073,w-.18,h-.146,door?'#b5b5a2':'#9aacae',.102,Math.abs(x)*.947%1);
    for(let j=1;j<n;j++)panel(x-w/2+j*w/n,y,.064,h,white,.126);
    panel(x,y+h*(door?.64:.76),w,.063,white,.133);
    box('white',x,y-.077,face+.14,w+.14,.085,.25,stone);
  }
  // Long rows of peach spandrels, level upper sills and vertical blades.
  for(const [l,r,n] of [[-1059,-1010,8],[-1005,-961,7],[-945,-940,1]]){
    for(let j=0;j<n;j++){
      const w=(r-l)/n,x=l+w*(j+.5),y=ground(x,face);
      box('plain',x-w*.45,y-.28,face+.08,.42,top-y+.13,.45,white);
      panel(x,y+.31,w*.73,5.16,'#d9997c',.04);
      windows(x,14.29,w*.74,2.51,7);
      if(x> -1010)windows(x,y+.64,w*.74,2.47,7);
    }
  }
  // West stairwell rises in front of the clerestory. The centre bay has
  // tall vertical panes, with narrow lights on either side.
  for(const x of [-1009.1,-1005.94,-960.34,-957.9])
    for(const y of [10,14.35])windows(x,y,.68,2.08,1);
  windows(-1007.5,10.26,2.18,6.67,4);
  for(let j=0;j<5;j++){
    const x=-1084+j*5.4;
    windows(x,14.29,5.24,2.72,7);
    windows(x,ground(x,face)+.13,5.14,3.14,4,true);
  }
  // The two documented names belong on different sections of the row.
  const training=-1078.6,edu=-951.64;
  for(const [x,w] of [[-1073.25,27.37],[edu,10.87]]){
    const y=ground(x,face)+.131;
    box('plain',x,12.81,face+.122,w,1.39,.4,white);
    box('white',x,17.47,face+.21,w,.89,.58,white);
    for(let k=0;k<9;k++)box('metal',x,14.42+k*.346,face+.49,w,.073,.126,'#dddeda');
    if(x===edu){
      windows(x,14.27,w-.45,2.91,13);
      windows(x,y,w-.38,3.39,8,true);
      for(const s of [-1,1])box('plain',x+s*5.21,y-.34,face+.3,.47,9.23,.96,white);
      box('white',x,12.36,face+.68,11.08,.48,1.74,white);
      sign?.(['祈 福 教 育','CLIFFORD EDUCATION'],x,13.68,face+.353,0,6.32,1.079,
        {fg:'#23535d',fill:.94,glow:.12});
    }
  }
  box('metal',training,12.68,face+.457,5.72,1.34,.31,'#173062');
  sign?.(['汇智职业培训','Wisdom Vocational Training'],training,13.36,face+.629,0,5.38,1.16,
    {fg:'#faf8eb',fill:.91,glow:.2});
  for(const s of [-1,1]){
    const x=training+s*2.49;
    box('metal',x,10.62,face+.244,.18,.85,.26,'#544a37');
    box('white',x,10.69,face+.396,.14,.71,.06,'#f5e1a6');
  }
  for(const x of [training,edu]){
    const y=ground(x,face)+.13;
    for(const side of [-1,1]){
      const X=x+side*.614;
      panel(X,y,1.19,2.39,'#38494b',.142);
      box('metal',X,y+.28,face+.18,1.17,.071,.092,white);
      box('metal',X-side*.41,y+.84,face+.232,.046,.71,.083,stone);
    }
    box('metal',x,y+2.34,face+.17,2.51,.127,.13,white);
  }
  paving(W);
}

function paving({ground,buf,lin,box,solid}){
  function tile(m,l,r,a,b,h,c){
    const p=(x,z)=>[x,ground(x,z)+h,z];
    buf(m,l,a).quad(p(l,b),p(r,b),p(r,a),p(l,a),[0,1,0],[[0,0],[(r-l)/3,0],[(r-l)/3,(b-a)/3],[0,(b-a)/3]],lin(c));
  }
  for(let x=west-1;x<east+1;x+=3)for(let z=face;z< -61.55;z+=3)
    tile('pave',x,Math.min(east+1,x+3),z,Math.min(z+3,-61.55),.115,'#dbd5c7');
  for(const [l,r] of [[-1074,-1063],[-1055,-1012],[-1005,-968],[-959,-954.8],[-948.5,-941]]){
    const z=-65.37;
    solid((l+r)/2,z,r-l,.78);
    for(let a=l;a<r;a+=4){
      const w=Math.min(4,r-a),x=a+w/2,y=ground(x,z);
      box('plain',x,y-.1,z,w,.495,.89,stone);
      box('hedge',x,y+.37,z,w,.428,.82,'#99a955');
    }
  }
  // Looking east from the training centre, the zebra precedes the yard.
  for(let i=0;i<8;i++){
    const a=-59.22+i*.92;
    tile('white',-1060.6,-1057.4,a,a+.48,.171,'#eee9d9');
  }
}
