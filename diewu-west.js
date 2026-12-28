import {wideSouth} from './diewu-south.js';

// The four rear elevations between the planted strip and 青怡路.
// See docs/diewu-west.md. Match both endpoints in the original winding.
const ends=[[1106,-412.8,106.1,-427.2,106],[1079,-383.4,107.2,-406.1,107.1],
  [1080,-357,107.2,-379.6,107.1],[1105,-323.1,106.4,-351.2,106.3]];
export function westTenth(a,b){
  return ends.find(([,x,z,X,Z])=>x===a[0]&&z===a[1]&&X===b[0]&&Z===b[1])?.[0];
}

// Return the slab edge to the pier and close the top of the covered
// gallery. Geometry here uses the four middle bays, including both decks.
export function westGallery(id,{p,w,front,slab,quad,n,up,down,trim,stile,shade,teal,porch}){
  const ink=[.052,.056,.049];
  const pale=[.642,.596,.521],green=[.039,.131,.039];
  // Draped over the rail at the top of the second or third deck.
  function linen(u,r,f,palette){
    const y=3.1*f+1.153;
    for(let i=0;i<12;i++){
      const x=j=>u+(r-u)*j/12;
      const edge=(j,h)=>p(x(j),y+h-.034*Math.sin(j*Math.PI/12),1.355-.039*(j%2));
      const fold=j=>p(x(j),y-.421,.806);
      const c=palette[i%palette.length];
      quad(edge(i,0),edge(i+1,0),fold(i+1),fold(i),up,c);
      quad(edge(i,-1.217),edge(i+1,-1.217),edge(i+1,0),edge(i,0),n,c);
    }
  }
  function pots(u,f){
    const y=3.1*f+.061;
    for(let i=0;i<3;i++){
      const x=u+i*.42,height=.465+.155*(i%2);
      slab(x-.152,x+.152,y,y+.303,.57,.899,[.368,.13,.064]);
      slab(x-.167,x+.167,y+.276,y+.336,.532,.922,[.494,.193,.079]);
      for(let j=-2;j<=2;j++){
        const d=.716+.071*j,t=x+j*.139;
        quad(p(x-.045,y+.32,d-.07),p(x+.044,y+.32,d-.07),
          p(t+.067,y+height+.326-.058*Math.abs(j),d),p(t-.061,y+height+.308-.058*Math.abs(j),d),
          n,j%2?green:[.156,.287,.065]);
      }
    }
  }
  if(id===1105||wideSouth(id)){
    // Broad rectangular aprons under the paired windows. Only 1105
    // has direct evidence of an enclosed garden and an open terrace.
    for(let f=0;f<6;f++){
      const y=3.1*f;
      for(const u of [-w,3*w]){
        slab(u+.168,u+2*w-.143,y-.328,y+.492,0,.135,trim);
        front(u+.258,u+2*w-.219,y-.261,y+.413,.141,[.734,.711,.645]);
        slab(u+.142,u+2*w-.112,y+.449,y+.541,.009,.199,stile);
      }
    }
    if(id!==1105)return;
    porch(w-.169,2*w-.056,5,stile,[.294,.194,.106]);
    for(let j=0;j<8;j++)slab(w-.192,2*w-.037,.321+j*.269,.347+j*.269,1.317,1.351,pale);
    pots(2.197*w,2);
    pots(2.221*w,5);
    linen(1.207*w,1.471*w,2,[[.079,.106,.212],[.145,.124,.266],[.937,.812,.837],[.913,.917,.934]]);
    linen(1.472*w,1.815*w,2,[[.521,.014,.094],[.733,.052,.188]]);
    return;
  }
  // A flat elevated head and paired, projecting bays beside the
  // galleries on 1079 and 1080. The outermost stacks sit further back.
  for(const u of [-w,0,3*w,4*w]){
    const inner=u===0||u===3*w;
    const d=inner?.977:.883;
    for(let i=1;i<=6;i++){
      const y=3.1*i;
      slab(u+.186*w,u+.814*w,y-.174,y+.027,.018,d,trim);
      slab(u+.162*w,u+.838*w,y-.238,y-.146,.018,d+.074,stile);
    }
    if(inner){
      slab(u+.018,u+w-.018,18.39,19.93,0,.891,trim);
      slab(u-.059,u+w+.059,19.85,19.971,0,.974,shade);
      slab(u-.068,u+w+.068,19.96,20.067,0,.989,trim);
    }
  }
  for(let i=0;i<2;i++){
    const a=(1+i)*w+.225,b=(2+i)*w-.225;
    slab(a,b,-.358,.091,.025,.719,pale);
    for(let k=0;k<=3;k++){
      const x=a+(b-a)*k/3;
      slab(x-.046,x+.046,.061,2.552,.025,.144,trim);
      if(k<3)front(x,x+(b-a)/3,.081,2.513,.067,k%2?teal:ink);
    }
    slab(a,b,2.512,2.61,.021,.145,stile);
  }
  if(id===1080){
    linen(2.14*w,2.527*w,3,[[.713,.68,.785],[.879,.816,.903]]);
    linen(2.532*w,2.83*w,3,[[.89,.898,.857],[.615,.723,.748],[.818,.854,.814]]);
    pots(1.289*w,3);
  }else if(id===1079){
    pots(1.25*w,1);
    pots(2.155*w,2);
    pots(2.274*w,4);
  }
  for(const u of [1.52*w,2.48*w])for(let i=1;i<=5;i++){
    const y=i*3.1-.267;
    const a=u-.145,b=u+.145;
    quad(p(a,y,.253),p(b,y,.253),p(b,y,.487),p(a,y,.487),down,pale);
  }
}
