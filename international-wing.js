// Six-storey court building north of the pool. See docs/international-wing.md.
// The original shell, courtyard cut and ground datum remain.
import {walkingJoints} from './academy-paving.js';
const white='#f1f2ee',shade='#d4dada',teal='#428990',silver='#b8c4c6',stone='#bdc0b9';
const uv=[[0,0],[1,0],[1,1],[0,1]];
export const crest=(g,w,h)=>{
  g.translate(w/2,h/2);
  for(const [r,c] of [[.46,'#365891'],[.404,'#efefdf'],[.34,'#5075a3']]){
    g.fillStyle=c;g.beginPath();g.arc(0,0,w*r,0,Math.PI*2);g.fill();
  }
  g.fillStyle='#f5f4e7';g.font='bold '+w*.32+'px Georgia';g.fillText('CS',0,0);
  g.fillStyle='#c8a452';g.fillRect(-.45*w,.29*h,.9*w,.08*h);
};

export function makeInternationalWing(W,t){
  const roof=t.top-t.lo,fh=(roof-1)/6;
  // The aerial from the north and the view over the older basketball
  // courts show broad dark banks beneath the eaves on both long faces.
  for(const [face,x,z,width,yaw] of [
    ['south',367.5,-279.5,58,0],['west',338.5,-307.75,56.5,-Math.PI/2],
    ['north',367.5,-336,58,Math.PI],['east',396.5,-307.75,56.5,Math.PI/2]
  ]){
    const s=Math.sin(yaw),c=Math.cos(yaw),n=[s,0,c],half=width/2;
    const P=(u,y,d)=>[x+c*u+s*d,t.lo+y,z-s*u+c*d];
    const block=(u,y,d,w,h,b,col,m='plain')=>W.box(m,...P(u,y,d),w,h,b,col,yaw);
    const panel=(u,y,d,w,h,col,m='plain')=>{
      const a=u-w/2,b=u+w/2;
      W.buf(m,x,z).quad(P(a,y,d),P(b,y,d),P(b,y+h,d),P(a,y+h,d),n,uv,
        Array.isArray(col)?col:W.lin(col));
    };
    // Deep jambs in solid geometry, fine glazing bars on the recessed plane.
    const light=(u,y,w,h,bars,d=.115)=>{
      panel(u,y,d,w,h,[.64,.83,1.02],'foyer');
      for(let i=0;i<=bars;i++)panel(u+w*(i/bars-.5),y,d+.018,.057,h,silver);
      for(const a of [0,.68,1])panel(u,y+a*h-.032,d+.023,w+.06,.064,silver);
      block(u,y-.085,d+.032,w+.18,.087,.18,shade);
    };
    const entry=face==='west',end=face==='east';
    const count=end?3:4,spacing=end?8.8:9.2,w=spacing-3.68;
    const floor=6*fh;
    // Basement visible on the downhill side. Leave a narrow collision
    // allowance for the sill and projecting window returns.
    block(0,-3.32,.032,width,3.38,.11,stone);
    if(entry)for(const k of [-1,1])block(k*(half+1.04)/2,.04,.054,half-1.04,.23,.17,shade);
    else block(0,.04,.054,width,.23,.17,shade);
    W.solid(x+s*.22,z+c*.22,width,.46,yaw);
    if(face==='north'){
      // The mapped corner by the court is nearly three metres below the
      // upper apron. Continue the white uprights down to the pavement.
      // Details of the shaded plinth are inferred from the adjoining bays.
      block(0,-2.922,.078,width,.194,.149,'#918f88');
      block(0,-.166,.164,width,.136,.298,'#dadbd4');
      for(const u of [-13.8,-4.6,4.6,13.8]){
        for(const side of [-1,1]){
          block(u+side*3.196,-2.986,.192,.79,3.189,.383,white);
          const l=u+side*1.218;
          panel(l,-1.991,.105,2.197,1.248,'#405758');
          for(let i=0;i<9;i++)panel(l,-1.959+i*.143,.128,2.196,.042,'#839393','metal');
          block(l,-2.073,.197,2.34,.088,.22,shade);
        }
      }
    }
    for(let i=0;i<count;i++){
      const u=(i-(count-1)/2)*spacing;
      for(const side of [-1,1]){
        block(u+side*(w/2+.42),.21,.26,.84,fh*5.14,.5,white);
        block(u+side*(w/2+.062),.36,.298,.105,fh*5-.36,.3,shade);
      }
      block(u,5*fh-.47,.26,w,.96,.5,white);
      for(let j=0;j<6;j++){
        if(entry&&j===0&&Math.abs(u)<spacing)continue;
        const y=j*fh+.94;
        light(u,y,w,j===5?1.77:1.99,6);
        if(j<4)block(u,y+2,.177,w-.06,fh-2.09,.14,teal);
      }
    }
    // Tall screened ventilation slots alternate with the structural bays.
    for(let i=0;i<=count;i++){
      const u=(i-count/2)*spacing,mid=entry&&u===0;
      const bottom=mid?5.25:.93;
      panel(u,bottom,.112,1.51,14.37-bottom,'#516268');
      for(let y=bottom;y<14.35;y+=.234)panel(u,y,.148,1.53,.081,silver,'metal');
      block(u,bottom,.159,.065,14.4-bottom,.119,shade);
      if(mid){
        block(0,14.35,.259,2.02,5*fh+.49-14.35,.5,white);
        W.sign('',...P(0,16.55,.54),yaw,1.68,1.68,{draw:crest,glow:.23});
      }else{
        block(u,16.79,.29,.27,floor-16.79,.55,white);
        block(u,16.08,.26,1.24,.88,.52,white);
      }
    }
    for(const side of [-1,1]){
      const u=side*(half-3.72);
      block(u,.24,.115,6.81,floor-.1,.28,shade);
      block(u,1,.269,4.68,floor-1,.08,'#d6dfe1');
      for(let j=0;j<5;j++){
        light(u,j*fh+.94,3.69,1.94,4,.34);
        if(j<4)block(u,j*fh+2.9,.38,3.72,fh-2.04,.11,teal);
      }
      for(const a of [-1,1])block(u+a*2.26,.24,.346,.51,floor-.14,.51,white);
      if(end)for(const dx of [8.45,11.41])for(let j=0;j<6;j++)
        light(side*(half-dx),j*fh+1.37,1.18,1.14,2);
      else for(let j=0;j<6;j++)light(side*(half-8.14),j*fh+1.37,1.12,1.14,2);
    }
    // A projecting lip casts a continuous shadow below the white fascia.
    block(0,floor-.21,.28,width+.44,.24,.87,'#c6c7bc');
    block(0,floor+.025,.48,width+1.91,.33,1.22,white);
    block(0,floor+.36,.076,width,.65,.22,shade);

    if(!entry)continue;
    // Low, pedimented entrance toward the west apron. A shallow flight
    // takes up the local grade without extending to the trees opposite.
    const rise=.09,foot=3.24;
    block(0,-1.86,.5,9.65,1.86+rise,1,stone);
    for(let i=0;i<7;i++){
      const d=1.16+.32*i,h=rise-.159*i;
      block(0,-1.86,d,9.65,h+1.86,.32,stone);
      block(0,h-.048,d+.02,9.72,.051,.34,white);
    }
    W.solid(x-foot/2,z,foot,9.72);
    for(const side of [-1,1]){
      const u=side*4.6;
      block(u,-1.8,.56,.62,5.86,1.25,white);
      light(u*.695,.65,1.77,2.13,2);
      block(side*8.2,-2,.79,.88,6.24,1.68,white);
      W.solid(x-.79,z+side*8.2,1.68,.88);
      // Clipped potted crowns beneath the long white canopy, CIS 00:03.
      for(const [j,u] of [5.72,7.06,9.48,10.92,12.37].entries()){
        const v=side*u;
        const [X,,Z]=P(v,0,1.53),y=W.ground(X,Z)+.035;
        W.cyl('plain',X,y,Z,.294,.57,'#9d5944',9,.396);
        W.cyl('plain',X,y+.50,Z,.42,.1,'#ae7158',9);
        W.cyl('plain',X,y+.585,Z,.338,.031,'#423b29',9);
        W.cyl('plain',X,y+.62,Z,.062,.42,'#644d39',7);
        W.ball('hedge',X,y+1.29,Z,.586+j%2*.043,[.53,.94,.58],1.02);
        W.solid(X,Z,.8,.8);
      }
    }
    // Open leaves with metal rails. The centre sightline remains clear
    // from both sides, even through the foundation and the weather strip.
    light(0,2.393,4.26,.526,4,.29);
    for(const k of [-1,1]){
      const u=1.59*k;
      light(u,.18,1.02,2.14,2,.29);
      for(const h of [.642,1.208,1.762])block(u,h,.342,1,.061,.072,white,'metal');
      block(1.054*k,.09,.207,.089,2.3,.372,silver,'metal');
      block(1.032*k,.113,.83,.057,2.17,.982,'#536c72');
      for(const d of [.36,1.31])block(1.03*k,.107,d,.078,2.2,.062,silver,'metal');
      for(const h of [.104,.874,2.21])block(1.03*k,h,.84,.078,.087,.952,silver,'metal');
      for(const h of [.821,1.297])block(.974*k,h,1.19,.103,.038,.049,white,'metal');
      block(.931*k,.81,1.19,.037,.53,.035,white,'metal');
    }
    block(0,2.32,.228,4.291,.084,.39,white,'metal');
    block(0,.088,.11,2.08,.009,.24,silver,'metal');
    block(0,3.03,1.06,37.32,.24,2.21,shade);
    for(const a of [-1,1]){
      block(1.4*a,2.984,1.6,.308,.054,.308,'#686765','metal');
      block(1.4*a,2.967,1.6,.239,.023,.239,'#fff5d7','white');
      const [X,Y,Z]=P(1.4*a,2.964,1.6);
      W.canopyLamps?.push({x:X,z:Z,h:Y-W.ground(X,Z)});
    }
    block(0,3.25,1.07,37.32,1.36,2.23,white);
    block(0,4.59,1.08,37.49,.15,2.36,shade);
    block(0,3.12,1.14,12.08,1.61,2.33,white);
    // Two sloping halves of the gable and separate cap flashing.
    for(const side of [-1,1]){
      const a=side<0?-6.04:0,b=a+6.04;
      const line=u=>6.33-.259*Math.abs(u);
      const points=(y,Y,d)=>[P(a,y(a),d),P(b,y(b),d),P(b,Y(b),d),P(a,Y(a),d)];
      const face=W.buf('plain',x,z);
      face.quad(...points(()=>4.7,line,2.30),n,uv,W.lin(white));
      face.quad(...points(()=>4.7,line,1.97).reverse(),[-s,0,-c],uv,W.lin(shade));
      face.quad(...points(line,u=>line(u)+.13,2.36),n,uv,W.lin(stone));
      face.quad(P(a,line(a)+.13,2.36),P(b,line(b)+.13,2.36),
        P(b,line(b)+.13,1.94),P(a,line(a)+.13,1.94),[side*.25*c,.97,-side*.25*s],uv,W.lin(shade));
      // Square raised diamonds to either side of the bilingual pediment.
      const u=side*7.2;
      for(let i=0;i<4;i++){
        const corners=[[-.54,-.54],[.54,-.54],[.54,.54],[-.54,.54]];
        const k=face.nv;
        for(const [v,h,d] of [[...corners[i],2.19],[...corners[(i+1)%4],2.19],[0,0,2.57]])
          face.v(...P(u+v,3.94+h,d),...n,v,h,...W.lin([stone,shade,white,'#e4e4db'][i]));
        face.tri(k,k+1,k+2);
      }
    }
    W.sign(['国 际 楼','INTERNATIONAL'],...P(0,4.24,2.35),yaw,6.55,1.29,
      {fg:'#242b30',serif:true,glow:.3});
    W.sign('',...P(0,5.53,2.35),yaw,1.03,1.03,{draw:crest,glow:.26});
    if(W.patch){
      const apron=W.patch(331,-326,338.5,-289.5,11,(g,w,d)=>{
        // Open Day graduation view. Square stone grid with intersecting
        // two-tile rose bands aligned to the returns of the front stairs.
        g.fillStyle='#c9c1b2';g.fillRect(0,0,w,d);
        g.fillStyle='#b18176';
        for(let j=0;j<7;j++)g.fillRect(0,1.62+j*5.4,w,.36);
        for(let i=0;i<2;i++)g.fillRect(.72+i*4.32,0,.36,d);
        for(const i of [0,1]){
          g.fillStyle='#59453339';g.fillRect(5.35,i?23.92:0,2.15,12.58);
        }
        for(let i=0;i<6;i++){
          g.fillStyle='#392c2313';
          g.fillRect(4.41-i*.145,13.19,3.12+i*.145,10.13);
        }
      },.045);
      walkingJoints(apron,7.5,36.5,.18,.18);
    }
  }
  // Stair headhouses on the four corner pads of the deck.
  for(const x of [344.25,390.75])for(const z of [-330.25,-285.25]){
    W.box('plain',x,t.top-.98,z,11.49,2.92,11.49,shade);
    W.box('plain',x,t.top+1.92,z,11.67,.18,11.67,'#bdc2be');
    W.box('plain',x,t.top+2.10,z,13.56,.27,13.56,white);
  }
}
