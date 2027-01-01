// The south front of the International Building and the teaching block
// beside the pool share a language of teal glazing, deep jambs and fins.
import {studyWindows} from './school-windows.js';
import {courtSill,courtDoor} from './school-court-stair.js';
import {classroomGlass} from './academy-lawn.js';
import {courtWindows} from './school-court-wing.js';
import {clippedGlobe} from './xueyuan-planting.js';
import {eastElevation} from './school-east-elevation.js';
import {finishInternational,plazaPaving} from './international-plaza.js';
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

export function makeTeachingWing(W,t){
  classroomGlass(W);
  const evening=studyWindows(W,.86);
  courtWindows(evening,t);
  elevation(evening,t,[
    ['south',367.5,-279.5,58,0],['west',338.5,-307.75,56.5,-Math.PI/2],
    ['east',396.5,-307.75,56.5,Math.PI/2]
  ]);
  // Looking down the walk from Gate 5, a second shallow gable fills
  // the east end of the plaza. Its name is unreadable at 02:05.17.
  const z=-307.75,x=338.5,base=W.ground(x-2.63,z)+.046;
  const lintel=(u,y,d,w,h,b,c)=>W.box('plain',x-d,base+y,z+u,b,h,w,c);
  // The plaza paving follows the grade under the entire porch.
  lintel(0,3.44,1.55,16.45,1.31,3.1,white);
  lintel(0,4.75,1.54,16.75,.123,3.27,shade);
  lintel(0,3.4,3.12,9.47,1.6,.23,white);
  lintel(0,4.76,3.24,7.42,.114,.196,stone);
  lintel(0,-.94,.446,14.56,4.366,.09,'#344b4f');
  for(const side of [-1,1]){
    for(const u of [3.04,5.87,7.8]){
      const foot=W.ground(x-2.686,z+side*u)+.045-base;
      lintel(side*u,foot-.07,2.686,.61,3.55-foot,.738,white);
      lintel(side*u,foot-.045,2.686,.698,.26,.808,stone);
      W.solid(x-2.686,z+u*side,.808,.698);
    }
    for(let j=0;j<3;j++){
      lintel((.069+j*1.32)*side,.04,.527,.068,3.38,.086,silver);
      lintel(1.27*side,.086+j*1.312,.568,2.52,.059,.086,silver);
    }
    lintel(side*.232,1,.62,.041,.564,.067,'#d5c9a0');
    const A=[x-3.18,base+4.95,z],B=[x-3.18,base+4.95,z+side*4.738],
      C=[x-3.18,base+6.23,z],D=[x-3,base+6.23,z];
    const triangle=W.buf('plain',x,z);
    const start=triangle.nv;
    for(const point of (side===1?[A,B,C]:[B,A,C]))triangle.v(...point,-1,0,0,0,0,...W.lin(white));
    triangle.tri(start,start+1,start+2);
    const cap=[C,B,[x-3,B[1],B[2]],D];
    triangle.quad(...(side===1?cap:cap.reverse()),[0,.966,side*.26],uv,W.lin(stone));
  }
  W.sign('',x-3.241,base+5.246,z,-Math.PI/2,1.035,1.035,{draw:crest,glow:.18});
  W.solid(x-.494,z,.196,14.7);
  eastElevation(W,t);
  // Stair headhouses surround the open court north of the pool.
  for(const x of [344.25,390.75])for(const z of [-330.25,-285.25]){
    W.box('plain',x,t.top-.98,z,11.49,2.92,11.49,shade);
    W.box('plain',x,t.top+1.92,z,11.67,.18,11.67,'#bdc2be');
    W.box('plain',x,t.top+2.10,z,13.56,.27,13.56,white);
  }
}

export function makeInternationalWing(W,t){
  const evening=studyWindows(W,.74);
  elevation(evening,t,[['entrance',304.5,-327,60.2,0]]);
  // Continue the wall behind the east stair to the north elevation.
  // Its south end stops at the gallery jamb. It screens the west side
  // of the estate even when the interior furnishings have unloaded.
  const y=courtSill(W.ground)-.23,p=(z,h)=>[332.36,h,z];
  W.buf('plain',332.36,courtDoor.z).quad(p(-331.51,y),p(-350.38,y),
    p(-350.38,t.top-.08),p(-331.51,t.top-.08),[1,0,0],uv,W.lin('#443e38'));
  finishInternational(W,t);
  plazaPaving(W);
}

function elevation(W,t,faces){
  const roof=t.top-t.lo,fh=(roof-1)/6;
  for(const [face,x,z,width,yaw] of faces){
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
      panel(u,y,d,w,h,entry?[.52,.71,.81]:[.64,.83,1.02],'foyer');
      // The classroom glass hangs its own curtains.
      if(entry&&bars===6&&!W.study){
        // Gathered curtains in adjoining panes, with the odd open light.
        for(let k=0;k<bars;k++){
          const key=(Math.floor(y)*7+Math.round(u*5)+k+91)%13;
          if(key===0||key===6)continue;
          const span=w/bars*(.49+.038*key),v=u+w*((k+.5)/bars-.5);
          panel(v,y+.025,d+.007,span,h-.05,key%3?'#91a9b3':'#a4b4b8');
          for(const s of [-1,1])panel(v+s*span*.29,y+.025,d+.012,.052,h-.05,'#758b99');
        }
      }
      for(let i=0;i<=bars;i++)panel(u+w*(i/bars-.5),y,d+.018,.057,h,silver);
      for(const a of entry&&bars===6?[0,.333,.667,1]:[0,.68,1])panel(u,y+a*h-.032,d+.023,w+.06,.064,silver);
      block(u,y-.085,d+.032,w+.18,.087,.18,shade);
    };
    const entry=face==='entrance',end=face==='east';
    const count=end?3:4,spacing=end?8.8:9.2,w=spacing-3.68;
    const floor=6*fh;
    // Basement visible on the downhill side. Leave a narrow collision
    // allowance for the sill and projecting window returns.
    block(0,-3.32,.032,width,3.38,.11,stone);
    if(entry)for(const k of [-1,1])block(k*(half+1.04)/2,.04,.054,half-1.04,.23,.17,shade);
    else block(0,.04,.054,width,.23,.17,shade);
    W.solid(x+s*.22,z+c*.22,width,.46,yaw);
    for(let i=0;i<count;i++){
      const u=(i-(count-1)/2)*spacing;
      // The piers framing the upper windows stop at the porch soffit.
      // Running them to ground level hid the two inner sidelights.
      const foot=entry&&Math.abs(u)<spacing?3:0;
      for(const side of [-1,1]){
        block(u+side*(w/2+.42),.21+foot,.26,.84,fh*5.14-foot,.5,white);
        block(u+side*(w/2+.062),.36+foot,.298,.105,fh*5-.36-foot,.3,shade);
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
    // In the graduation film the apron meets the entry with two low
    // stone nosings. The old seven stair risers belonged to a steeper site.
    block(0,-.74,.56,9.65,.83,1.12,stone);
    block(0,.049,.59,9.72,.044,1.18,white);
    block(0,-.64,1.65,9.72,.618,.965,stone);
    block(0,-.054,1.684,9.81,.042,.998,white);
    W.solid(x,z+1.09,9.72,2.18);
    for(const side of [-1,1]){
      const u=side*4.6;
      block(u,-1.8,.56,.62,5.86,1.25,white);
      block(side*3.75,.09,.102,1.28,3,.192,white);
      block(side*8.2,-2,.79,.88,6.24,1.68,white);
      W.solid(x+side*8.2,z+.79,.88,1.68);
      // BV1w4411K7jb 03:35.48. Foliage covers the rims. A pale foot
      // shows under the right pot. Both inner pots sit on the lower tread.
      for(const [j,u] of [4.04,6.85,9.71,12.58,15.46].entries()){
        const [X,,Z]=P(side*u,0,j?2.067:1.82);
        const y=j?W.ground(X,Z)+.045:t.lo-.012;
        const foot=!j&&side>0?.043:0;
        if(foot)W.cyl('plain',X,y,Z,.257,foot,white,10);
        W.cyl('plain',X,y+foot,Z,.225,.493,'#963f37',10,.263);
        clippedGlobe(W,X,y+1.045,Z,.762+j%2*.034);
        W.solid(X,Z,.8,.8);
      }
    }
    // BV1w4411K7jb 01:26 and 09:20. Three pairs under six transom
    // panes. Keep both outer pairs shut as in the frontal view.
    const rails=[.64,1.167,1.694];
    panel(0,2.35,.274,6.16,.51,[.29,.35,.37],'foyer');
    for(let i=-3;i<=3;i++)panel(i*1.02,2.35,.312,.068,.53,silver,'metal');
    block(0,2.86,.293,6.19,.068,.094,silver,'metal');
    for(const k of [-1,1]){
      const u=2.04*k;
      panel(u,.155,.264,2.04,2.165,[.3,.37,.38],'foyer');
      for(const h of [.094,...rails])block(u,h,.302,2.04,.062,.062,silver,'metal');
      for(const a of [-1,1]){
        block(u+a*.04,.1,.298,.073,2.236,.082,silver,'metal');
        block(u+a*.06,.957,.368,.045,.18,.062,shade,'metal');
        block(u+a*.119,1.043,.411,.133,.037,.038,white,'metal');
      }
      block(k*3.064,.09,.263,.085,2.83,.156,silver,'metal');
      block(k*.098,2.627,.349,.164,.146,.075,shade,'metal');
      block(1.054*k,.09,.207,.089,2.3,.372,silver,'metal');
      block(1.032*k,.113,.83,.057,2.17,.982,'#536c72');
      for(const d of [.36,1.31])block(1.03*k,.107,d,.078,2.2,.062,silver,'metal');
      for(const h of [.104,...rails,2.228])block(1.03*k,h,.84,.078,.069,.952,silver,'metal');
      block(.982*k,.963,1.288,.094,.18,.049,shade,'metal');
      block(.929*k,1.047,1.221,.043,.037,.175,white,'metal');
    }
    block(0,2.32,.228,6.19,.084,.39,white,'metal');
    block(0,.088,.11,2.08,.009,.24,silver,'metal');
    block(0,3.03,1.13,37.32,1.67,2.34,white);
    // BV1w4411K7jb 03:35.59. Two rows of three-strip fittings.
    // Each pair shares a single baked light at its midpoint.
    for(const u of [-2.72,2.72]){
      for(const d of [.65,1.73]){
        const strip=(m,y,v,w,b,tint)=>{
          const p=(i,j)=>P(u+i*w,y,d+v+j*b);
          W.buf(m,x,z).quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),[0,-1,0],uv,W.lin(tint));
        };
        strip('metal',3.018,0,.591,.246,'#43464a');
        for(const v of [-.15,0,.15])strip('white',3.01,v,.552,.039,'#ede8dc');
      }
      const [X,Y,Z]=P(u,3,1.19);
      W.canopyLamps?.push({x:X,z:Z,h:Y-W.ground(X,Z)});
    }
    // CIS showcase 00:03.21, graduation 03:36. The two returns stand
    // proud of the sign. Both courses stop against their inner faces.
    for(const y of [3.04,3.49])block(0,y,2.37,8.84,.128,.16,white);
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
      block(side*11.54,3.035,2.43,14.24,1.58,.32,white);
      block(side*11.57,4.615,2.448,14.36,.15,.414,shade);
      const u=side*7.2;
      for(let i=0;i<4;i++){
        const corners=[[-.54,-.54],[.54,-.54],[.54,.54],[-.54,.54]];
        const k=face.nv;
        for(const [v,h,d] of [[...corners[i],2.58],[...corners[(i+1)%4],2.58],[0,0,2.96]])
          face.v(...P(u+v,3.94+h,d),...n,v,h,...W.lin([stone,shade,white,'#e4e4db'][i]));
        face.tri(k,k+1,k+2);
      }
    }
    W.sign(['国          际          楼','INTERNATIONAL'],...P(0,4.36,2.35),yaw,5.83,1.42,
      {fg:'#242b30',serif:true,glow:.3});
    W.sign('',...P(0,5.53,2.35),yaw,1.03,1.03,{draw:crest,glow:.26});
  }
}
