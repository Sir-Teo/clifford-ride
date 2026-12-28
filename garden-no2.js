import {wallSeed} from './architecture.js';
import {no2Finish} from './garden-no2-finish.js';
import {landingFinish} from './garden-landing.js';

// 18街2号 from the courtyard. +u is right (west), +v points to the gate.
// Keep the surveyed footprint and the two L-shaped roof planes. The new
// photographs show a stepped fascia hiding the clay eave on the west room.
export function gardenNo2(env){
  const {x,z,box,block,P,N,a,b,k,f,fh,foundation,buf,lin,seed,glassUV,pane,condenser}=env;
  const {tile,paper}=no2Finish(env);
  const white=lin('#fcfcf8'),cream=lin('#ebe7de'),stone=lin('#b6afa5');
  const iron=lin('#282829'),frame=lin('#978f80'),grey=lin('#aba9a1');
  const metal=(u,h,v,w,H,d,col=iron)=>block(u,h,v,w,H,d,col,'metal');
  const left=-2.24,edge=6.02,mid=(left+k)/2,width=k-left;
  // The high room steps left of the lower sliding window. Its pale
  // corner is above the end of the upper iron screen in the portrait.
  const upper=k-.447;
  let index=70;

  // One inset light with two sliding panels, no transom. The blue film
  // on the high window is opaque enough to suppress most interior detail.
  function windowWall(A,B,y,sill,top,tint,margin=.23,glare=false){
    const [u,v]=A,du=B[0]-u,dv=B[1]-v,L=Math.hypot(du,dv),s=du/L,t=dv/L;
    const pt=(l,h,d)=>P(u+l*s-d*t,h,v+l*t+d*s);
    const put=(l,r,h,H,d,D,c=cream,m='plain')=>block(
      u+(r+l)*s/2-t*(D+d)/2,h,v+(r+l)*t/2+s*(D+d)/2,
      s?r-l:D-d,H-h,s?D-d:r-l,c,m);
    const l=margin,q=L-margin,H=top+y,h=sill+y;
    put(0,l,y,y+fh,-.214,0,y===0&&u===k?lin('#827c73'):cream);
    put(q,L,y,y+fh,-.214,0);
    put(l,q,y,h,-.208,0);
    put(l,q,H,y+fh,-.208,0);
    put(l-.02,q+.02,h-.085,h,-.184,.055,stone,'white');
    put(l,q,h,H,-.15,-.117,frame,'metal');
    const aqua=u===upper&&v===b&&y===2*fh;
    put(.5*L-.023,.5*L+.023,h,H,-.112,-.064,frame,'metal');
    if(aqua){
      // The two opal leaves sit behind a darker head. Their sliding
      // tracks form two fine horizontal lines above the stone sill.
      put(l,q,H-.064,H,-.103,-.044,lin('#514e49'),'metal');
      put(l,q,h,h+.033,-.113,-.037,lin('#574e44'),'metal');
      put(l,q,h+.035,h+.061,-.108,-.041,lin('#b6afa4'),'metal');
      put(.5*L-.058,.5*L-.023,h+.054,H-.061,-.1,-.041,lin('#7f7362'),'metal');
      for(const j of [l,q-.054]){
        put(j,j+.054,h+.03,H,-.105,-.044,frame,'metal');
        put(j+.01,j+.031,h+.03,H,-.047,-.036,stone,'metal');
      }
      put(l-.064,q+.064,h-.117,h-.088,-.067,.079,lin('#90887c'),'white');
    }
    const vertices=d=>[[l+.05,h+.052],[q-.05,h+.052],[q-.05,H-.052],[l+.05,H-.052]]
      .map(([i,j])=>pt(i,j,d));
    // Choose the sofa in the room atlas for the sitting room.
    const living=y===0&&u===k;
    const id=wallSeed(seed,living?98:index);
    if(living)for(const r of [.247,.753]){
      const i=l+r*(q-l);
      put(i-.019,i+.019,h,H,-.109,-.068,frame,'metal');
      put(i-.012,i+.012,h+.662,h+1.018,-.068,-.025,iron,'metal');
    }
    index++;
    pane.quad(...vertices(-.104),N(-t,0,s),glassUV,tint,id,aqua?[.89,.91,.67,.52]:[.87,.98,.89,.7]);
    if(aqua)buf('no2Acrylic',x,z).quad(...vertices(-.087),N(-t,0,s),glassUV,
      [.29,1.19,1.16],undefined,[1.16,1.11,.84,.87]);
    if(glare)buf('no2Canopy',x,z).quad(...vertices(-.093),N(-t,0,s),glassUV,white);
  }
  const moss=[.125,.283,.231],blue=[.227,.976,.772],shade=[.05,.112,.106];
  for(let j=0;j<3;j++){
    const y=j*fh,head=j===2?2.57:2.78,sill=[.153,.235,.68][j],glass=[shade,moss,blue][j];
    const start=j===2?upper:k;
    windowWall([start,b],[a,b],y,sill,head,glass,j===2?.357:.365,j===1);
    windowWall([a,b],[a,f],y,sill,head,j===2?moss:shade);
    if(j===2){
      windowWall([upper,.4],[upper,b],y,.162,2.66,[.4,.576,.298],.77);
      metal(upper-.035,8.114,b-.395,.065,.23,.114,stone);
      block(upper-.086,8.137,b-.395,.062,.184,.117,white,'white');
    }else{
      block(k+.11,y,(b+f)/2,.22,fh,b-f,j?cream:lin('#857c73'));
    }
    for(const u of [start+.14,a-.14]){
      const shadow=j===0&&u<a-.14;
      const base=shadow?foundation:y;
      tile(u,base,b+.026,.273,y+fh-base,.094,11,shadow?lin('#938982'):white);
    }
    if(!j){
      // A continuous dark stone skirting below the side window. Wrap
      // it around the entrance return as far as the bottom door rail.
      block(k-.009,foundation,(b+f)/2,.028,.051-foundation,b-f,lin('#75685c'),'white');
      block((a+k)/2,foundation,b+.013,a-k,.051-foundation,.028,lin('#706559'),'white');
    }
    if(j)tile((start+a)/2,y-.174,b+.046,a-start+.068,.154,.123,8);
    if(j===2)tile((upper+k)/2,2*fh-.184,(f+b)/2,k-upper,.194,b-f,18,cream);
  }

  // Conceal the exposed hip under the parapet. The thin dark drip is
  // below the top coping, leaving an unbroken pale line against the sky.
  for(const [y,h,out,row,c] of [
      [9.012,.124,.325,16,cream],[9.136,.232,.426,10,white],[9.368,.043,.455,18,stone],
      [9.411,.187,.506,1,white],[9.598,.059,.55,2,grey],[9.657,.146,.59,5,white]]){
    const depth=1.214+out,rear=.4,run=b+out-rear-depth;
    tile((upper+a)/2,y,b+out-depth/2,a-upper+2*out,h,depth,row,c);
    for(const u of [upper-out/2,a+out/2]){
      tile(u,y,rear+run/2,out,h,run,row+9,c);
    }
  }
  // A continuous thin reveal below the damp upper courses.
  metal((upper+a)/2,9.384,b+.465,a-upper+.89,.021,.018,lin('#6b655c'));
  // Slab edges of the open terraces. The upper terrace reaches right
  // back to the recessed doors under the original east wing.
  const high=2*fh;
  // From the court one can see the sloping clay coping all the way to
  // the corner behind the backboard. Only the centre balcony projects.
  const terraceLeft=-a+.06,terraceFront=6.085,upperLeft=left-.24;
  const side=left+1.108,vergeFront=f+.244;
  for(const [l,r,end] of [[terraceLeft,upperLeft,vergeFront],[upperLeft,k,terraceFront]]){
    const corners=[[l,.4],[l,end],[r,end],[r,.4]];
    buf('pave',x,z).quad(...corners.map(([u,v])=>P(u,high+.022,v)),N(0,1,0),
      corners.map(([u,v])=>[u/2.63,v/2.63]),lin('#c8a680'));
    block((l+r)/2,high-.194,(.4+end)/2,r-l,.214,end-.4,cream);
  }
  windowWall([-a,.4],[side,.4],high,.72,2.64,shade);
  windowWall([side,.4],[upper,.4],high,.104,2.64,moss);
  windowWall([-a,f],[left,f],fh,.634,2.708,shade);
  // A pale solid screen with a returned lip behind the board. Carry
  // the fine mosaic around the return, leaving the service light inside.
  const blind=(left-a)/2;
  block(blind,fh,vergeFront-.096,a+left,high-fh+.069,.211,lin('#e5d6bf'),'white');
  tile(blind,4.68,vergeFront+.005,a+left+.05,.091,.216,14,stone);
  tile(blind,4.771,vergeFront+.036,a+left+.065,.064,.24,18,cream);
  for(const u of [left-.392,-a+.114]){
    metal(u,4.774,vergeFront+.042,.055,1.947,.091,stone);
    for(const h of [4.838,6.428])metal(u,h,vergeFront+.051,.091,.047,.099,grey);
  }
  const slider=f+.719;
  windowWall([left,slider],[k,slider],fh,.167,2.83,moss,.172,true);
  block(left+.105,fh,(f+slider)/2,.21,fh,slider-f);
  tile(left+.126,fh,slider+.025,.25,fh-.427,.161,15);
  // A narrow return and short pipe below the edge of the upper slab.
  block(left-.065,fh+.189,slider-.062,.068,2.571,.069,grey,'metal');
  for(const h of [3.722,5.723])metal(left-.058,h,slider-.062,.088,.048,.092,grey);
  metal(k-.056,5.738,slider+.143,.098,.164,.218,grey);
  block(k-.066,5.782,slider+.253,.081,.076,.051,white,'white');
  // Small white hood and dark lens tucked under the landing.
  block(k-.066,5.765,slider+.317,.099,.086,.128,cream,'white',.32);
  metal(k-.066,5.776,slider+.382,.061,.039,.013);
  tile(mid,fh-.194,(edge+f)/2,width,.211,edge-f,17);
  for(const y of [fh,high]){
    const top=y===high,L=top?upperLeft:left,post=L+(top?.159:.158);
    const start=top?.596:.255;
    tile((L+k)/2,y-start,edge-.042,k-L+.052,start+.083,.267,top?15:11);
    tile((L+k)/2,y+.064,edge-.032,k-L+.108,.061,.316,top?13:20,cream);
    tile(L+.1,y-start,(edge+f)/2,.216,start+.095,edge-f,9);
    tile(post,y+.113,edge-.073,top?.339:.353,top?1.078:1.173,.315,top?12:5);
    tile(post,y+(top?1.191:1.286),edge-.073,top?.443:.428,.127,.399,top?10:4);
    if(top){
      // Small outlet in the middle of the rain-stained fascia.
      metal(-1.186,y-.485,edge+.13,.042,.042,.116,lin('#534a40'));
      metal(-1.186,y-.487,edge+.194,.047,.043,.017,iron);
    }
    railing(post+.12,top?upper:k,edge-.074,y,3,false);
    railing(top?vergeFront:slider,edge-.193,post,y,top?2:1,true);
  }

  // Thin horizontal strip on the upper arms, with a small square at
  // every crossing. Return the exact section along the open side.
  function railing(L,R,V,y,count,side,topWidth=.049){
    const span=(R-L)/count,foot=.178,head=.993,half=(head+foot)/2;
    const bar=(u,h,w,H,d,theta=0)=>side
      ?block(V,y+h,u,d,H,w,iron,'metal',-theta)
      :block(u,y+h,V,w,H,d,iron,'metal',0,theta);
    for(const [h,w] of [[foot,.029],[head,.026],[1.157,topWidth]])
      bar((R+L)/2,h,R-L,w,w);
    const end=side?L+.014:R-.014;
    bar(end,.126,.042,1.075,.047);
    for(let j=0;j<count;j++){
      const u=L+(j+.5)*span;
      if(j)bar(u-span/2,.133,.025,1.042,.026);
      for(const s of [-1,1])
        bar(u,half-.009,Math.hypot(span,head-foot),.019,.02,s*Math.atan2(head-foot,span));
      bar(u,half-.044,.088,.088,.036);
      bar(u,half+.15,span*.38,.018,.02);
    }
  }

  // White rendered side wall with red clay coping visible behind the
  // top rail. The outdoor unit now sits in the service recess behind it.
  block(terraceLeft+.063,high,(.4+vergeFront)/2,.136,.395,vergeFront-.4);
  // A cant on the head of the blade wall runs towards the house, then
  // across the top of the east wing. The clay covers overlap at the bend.
  const gable=buf('white',x,z);
  function verge(A,B,h,H){
    const [u,v]=A,[U,V]=B;
    const length=Math.hypot(U-u,V-v),rise=H-h;
    const angle=Math.atan2(rise,length),slant=Math.hypot(rise,length);
    const X=U!==u;
    const slab=(t,y,w,height,d,colour,rot=0)=>block(u+(U-u)*t,y,v+(V-v)*t,
      X?w:d,height,X?d:w,colour,'white',X?0:rot,X?rot:0);
    slab(.5,high,length,h-high,.154,cream);
    for(const s of [-1,1]){
      const offset=s*.077;
      const i=gable.nv;
      for(const [x,y,z] of [[u,h,v],[U,h,V],[U,H,V]])
        gable.v(...P(x+(X?0:offset),y,z+(X?offset:0)),...N(X?0:s,0,X?s:0),0,0,...cream);
      gable.tri(i,i+1,i+2);
    }
    for(const t of [.25,.75])slab(t,h+rise*t-.073,slant/2+.014,.142,.216,cream,angle);
    const n=Math.round(slant/.239);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n;
      slab(t,h+t*rise+.053,slant/n+.006,.073,.251,i%3?'#aa5344':'#884534',angle+.074);
    }
  }
  verge([terraceLeft,vergeFront],[side,vergeFront],6.618,8.45);
  verge([side,vergeFront],[side,.4],8.45,9.361);
  const divider=upperLeft+.009,run=edge-vergeFront;
  block(divider,high,vergeFront+run/2,.171,.419,run,cream);
  tile(divider,high+.419,vergeFront+run/2,.214,.064,run,12);
  const rear=(u,y,v,...rest)=>block(u,y,-v,...rest);
  condenser({block:rear,metal:(u,y,v,w,H,d,c=iron)=>rear(u,y+high,v,w,H,d,c,'metal'),
    paint:white,stone,dark:iron,lin,u:-3.79,d:.415-vergeFront,y:high,edge:.12-vergeFront});

  // A second sightline runs through the west landing. The no-entry
  // disc and blue street name are almost over the gold finial here.
  // Keep the inner edge open above the wall and cap both mosaic posts.
  const center=(a+k)/2,span=a-k+.12,outer=b+1.17;
  tile(center,fh-.17,b+.56,span,.2,1.25,12);
  const sidePost=(a-k)/2-.202;
  for(const s of [-1,1]){
    const u=center+s*sidePost;
    tile(u,fh+.018,outer-.064,.244,1.146,.22,4,lin('#c3cac9'),true);
    tile(u,fh+1.164,outer-.064,.307,.053,.256,1,lin('#c6ccca'),true);
    railing(b,outer-.161,u,fh,1,true,.037);
  }
  // The mosaic piers frame the photographed opening. The gate and
  // no-entry sign constrain the eye. Their line of sight and the small
  // fall of the handrail in the photograph suggest a shallow splay here.
  // Keep the slab and its drip edge square to the house.
  const jamb=[1.49,7.232],end=[2.92,7.524],enamel=lin('#3d4549');
  for(const [u,v] of [jamb,end]){
    tile(u,fh+.018,v,.212,1.19,.221,3,lin('#c3cac9'),true);
    tile(u,fh+1.208,v,.229,.011,.234,4,lin('#84847e'),true);
    tile(u,fh+1.219,v,.259,.053,.249,1,lin('#c6ccca'),true);
  }
  // Each X in the landing photograph sits in its own narrow frame.
  // There is clear space both at the tiled posts and between the frames.
  function screen([u,v],[U,V],leftInset,rightInset,panels){
    const run=U-u,slope=(V-v)/run;
    const scale=Math.hypot(1,slope),[dx,,dz]=N(1,0,slope);
    const angle=Math.atan2(-dz,dx);
    function bar(s,h,w,H,d,tilt=0,colour=enamel){
      box('metal',...P(s,fh+h-H/2,v+slope*(s-u)),w,H,d,colour,angle,0,tilt);
    }
    const inner=(s,h,step,depth)=>P(s+(step+slope*depth)/scale,fh+h,
      v+slope*(s-u)+(slope*step-depth)/scale);
    const highlight=buf('white',x,z),uv=[[0,0],[1,0],[1,1],[0,1]];
    const a=u+leftInset,b=U-rightInset,mid=(a+b)/2,width=(b-a)*scale;
    for(const [height,H,d] of [[.199,.021,.024],[.713,.015,.021],
        [1.087,.011,.015],[1.184,.016,.033]])
      bar(mid,height,width,H,d);
    // A flattened top edge catches the sky. Leave a dark return and
    // a shallow collar where the handrail enters each tiled post.
    bar(mid,1.192,width,.002,.029,0,lin('#566062'));
    // A fine, rubbed arris links the two collars, catching a strip of
    // sky above the darker front face at the balcony camera height.
    const runEnd=width/2-.022;
    highlight.quad(inner(mid,1.1913,-runEnd,.0175),inner(mid,1.1913,runEnd,.0175),
      inner(mid,1.193,runEnd,.0146),inner(mid,1.193,-runEnd,.0146),
      N(.506*slope/scale,.863,-.506/scale),uv,lin('#666f70'),undefined,[.73,.88,.98,.96]);
    for(const sign of [-1,1]){
      const t=mid+sign*((b-a)/2-.014);
      bar(t,1.184,.017,.024,.037,0,lin('#303737'));
      bar(t,1.087,.016,.018,.021,0,lin('#323938'));
    }
    // Flecks of worn enamel only along the exposed inner arris and
    // the raised bosses. Keep them on the iron as the viewer turns.
    function chip(s,h,depth,w,H,oxide){
      const q=(step,y)=>inner(s,h+y,step,depth);
      const colour=lin(oxide?'#725b42':'#87918d');
      highlight.quad(q(-w,0),q(.4*w,H),q(w,.15*H),q(0,-H),
        N(slope/scale,0,-1/scale),uv,colour);
    }
    for(const [l,r] of panels){
      const s=(l+r)/2,w=(r-l)*scale;
      for(const post of [l,r])bar(post,.606,.012,1.158,.012);
      for(let i=0;i<7;i++){
        const t=.5+.44*Math.sin(s*91.1+3.6*i);
        chip(l+(r-l)*t,1.190+.001*Math.sin(i*4),.0169,
          .0011+.002*t,.0007+.0003*t,i===2);
      }
      for(const [y,Y] of [[.199,.713],[.713,1.087]]){
        const h=(y+Y)/2;
        for(const sign of [-1,1])
          bar(s,h,Math.hypot(w,Y-y),.009,.011,sign*Math.atan2(Y-y,w));
        // Fine vertical pickets tie the short crosspiece to both arms.
        const a=.54,offset=(Y-y)*a/2;
        for(const sign of [-1,1]){
          bar(s,h+sign*offset,w*a,.005,.008);
          bar(s+sign*a*(r-l)/2,h,.0035,offset*2,.005);
        }
        // Forged square boss with a recessed dark centre at the crossing.
        bar(s,h,.041,.041,.017,0,lin('#646663'));
        bar(s,h,.031,.031,.021,0,lin('#393e3c'));
        // Four sloping shoulders on the boss. Oxide breaks the paint
        // on the upper lip, most visible on the right-hand X.
        for(const [i,j] of [[0,1],[1,0],[0,-1],[-1,0]]){
          const edge=(r,d,t)=>inner(s,h+r*(j-i*t),r*(i+j*t),d);
          const rust=j===1&&s<2;
          highlight.quad(edge(.0204,.0086,-1),edge(.0204,.0086,1),
            edge(.0154,.0107,1),edge(.0154,.0107,-1),
            N((.39*i+.92*slope)/scale,.39*j,(.39*i*slope-.92)/scale),
            uv,lin(rust?'#997351':'#696e6c'),undefined,[.81,1,.87,.67]);
        }
        for(let i=0;i<4;i++)chip(s+.012*Math.cos(s*22+i*1.6),
          h+.014+.002*Math.cos(i*4),.0109,.003,.0018,i%3);
      }
    }
  }
  screen([center-sidePost,outer-.064],jamb,.11,.095,[[center-sidePost+.125,jamb[0]-.11]]);
  screen(jamb,end,.095,.095,[[1.64,1.921],[2.016,2.316],[2.412,2.733]]);
  const split=(end[0]+center+sidePost)/2;
  screen(end,[center+sidePost,outer-.064],.095,.11,
    [[end[0]+.12,split-.026],[split+.026,center+sidePost-.131]]);
  metal(center,fh+.025,outer,span,.034,.056,stone);
  entrance({block,P,N,x,z,buf,metal,lin,tile,paper,a,k,edge,f,left,mid,width,fh,foundation,
    white,cream,stone,iron});
}

// Pale twin doors, corner shoe cupboard and the side practice hoop.
function entrance({block,P,N,x,z,buf,metal,lin,tile,paper,a,k,edge,f,left,mid,width,fh,foundation,
  white,cream,stone,iron}){
  // Both levels of projecting slabs shelter this recess. Keep the
  // cupboards and door in open shade even with shadows disabled.
  const floor=-.158,shaded=lin('#96918e'),enamel=lin('#a7a5a1');
  const jamb=lin('#a69d95'),lip=lin('#83786c');
  const step=edge-.44;
  block((k-a)/2,foundation,(step+f)/2,a+k,floor-foundation,step-f,stone);
  block((k-a)/2,floor,(step+f)/2,a+k,.028,step-f,shaded);
  block((k-a)/2,floor,f-.114,a+k,fh-floor,.228,lin('#786f65'));
  const face=edge-.04;
  for(const [i,u] of [left+.173,k-.173].entries()){
    tile(u,foundation,face-.18,.392,2.441-foundation,.36,21,jamb);
    paper(u+(i?0:.027),1.428,face+.006,.263,1.836,i*78,520,68,504);
  }
  tile(mid,2.441,face-.219,width,.528,.449,19,lin('#aa9782'));
  tile(mid,2.905,face-.055,width+.03,.132,.244,13,stone);
  paper(mid+.074,2.679,face+.016,.836,.222,160,520,286,88);
  // Thin shadows and folded joints across the tiled cantilever.
  for(const [u,w] of [[mid,width],[.5*(left-a),a+left]]){
    const d=u===mid?face+.011:edge+.012;
    metal(u,2.454,d,w,.016,.017,lip);
    metal(u,2.887,d,w,.017,.032,lin('#675f54'));
    block(u,2.902,d,w,.036,.032,shaded,'white');
    for(let j=1;j<4;j++){
      const dx=w*(j/4-.5);
      block(u+dx,2.473,d,.008,.401,.018,lin('#675c54'),'white');
    }
  }
  // The narrow right leaf closes against the wider active leaf.
  const door=f+.105,offset=.117,split=mid+offset;
  landingFinish({P,N,buf,x,z,lin,metal,a,k,left,mid,f,edge:step,floor,door,face,offset});
  block(mid,-.113,door-.053,1.674,2.58,.105,iron,'metal');
  for(const s of [-1,1]){
    block(mid+s*.392+offset/2,-.088,door,.771-s*offset,2.486,.035,lin('#817267'),'white');
    metal(mid+s*.797,-.111,door+.006,.046,2.542,.078,shaded);
  }
  paper(mid-.36,1.913,door+.032,.461,.461,472,536,208,208,Math.PI/4);
  metal(split-.09,.702,door+.048,.055,.392,.06);
  metal(split-.09,.788,door+.087,.027,.24,.055);
  metal(split-.09,.726,door+.089,.021,.042,.01,stone);
  metal(split-.09,.638,door+.103,.023,.087,.01,stone);
  // The long black handle sits above the small brass cylinder and its
  // hanging key loop. Both legs return into the dark backing plate.
  for(const h of [.792,1.009])metal(split-.09,h,door+.073,.041,.026,.092);
  metal(split-.09,.626,door+.108,.032,.058,.024,lin('#b1a081'));
  metal(split-.09,.637,door+.126,.007,.022,.009);
  for(const s of [-1,1]){
    block(split-.093+s*.013,.542,door+.136,.008,.086,.008,iron,'metal',0,.217*s);
    block(split-.093+s*.015,.53,door+.136,.036,.008,.008,iron,'metal',0,-s*.28);
  }
  metal(split-.097,.495,door+.136,.059,.033,.015,lin('#a19a8a'));
  metal(split-.097,.485,door+.133,.043,.011,.019);
  for(const h of [.31,2.02])metal(mid+.767,h,door+.043,.028,.114,.032,shaded);
  // The small sand-coloured object beside the left pier rests on the step.
  block(left+.423,-.123,step-.113,.169,.034,.067,lin('#ac956e'),'white');
  // Threshold nosing, kick plate and a shallow dish on the right.
  for(const [u,w] of [[mid,width-.7],[(left-a)/2,a+left-.16]])
    block(u,-.175,step+.018,w,.044,.044,lip,'white');
  for(const s of [-1,1])metal(mid+s*.392+offset/2,-.089,door+.029,.774-s*offset,.027,.016,shaded);
  const stand=mid+1.034;
  block(stand,-.123,f+.207,.231,.022,.229,lip,'white');
  block(stand,-.101,f+.076,.114,.346,.056,lin('#694635'),'white');
  block(stand,-.101,f+.231,.115,.061,.116,lin('#443530'),'white');
  metal(stand,-.041,f+.231,.166,.024,.154,lin('#774e38'));
  metal(stand,-.018,f+.231,.122,.005,.108,iron);
  metal(mid+1.012,1.214,f+.055,.096,.174,.097);
  metal(mid+1.012,1.332,f+.108,.049,.024,.015,lip);
  metal(mid+1.012,1.259,f+.108,.063,.045,.012,shaded);
  metal(mid+1.012,1.262,f+.116,.036,.034,.009);
  block(mid+1.012,1.505,f+.02,.112,.277,.042,lin('#96382b'),'white');
  block(mid,-.123,f+.748,.814,.017,.453,lin('#582632'),'white');
  for(const s of [-1,1]){
    const u=mid-.573+s*.052;
    block(u,-.123,f+.675,.093,.022,.215,lin('#b7aa98'),'white');
    // A dark upper with a rounded white toe, raised heel and three pairs
    // of crossing laces. The soles are level on the sheltered landing.
    const mesh=buf('white',x,z);
    let last;
    for(const [d,rise,half] of [[-.106,.041,.024],[-.09,.095,.038],[-.042,.099,.041],
      [.007,.069,.042],[.064,.045,.045],[.082,.043,.041],[.103,.026,.026],[.107,.012,.002]]){
      const row=mesh.nv;
      for(let j=0;j<=6;j++){
        const a=Math.PI*j/6,c=Math.cos(a),t=Math.sin(a);
        const colour=(d>.08||j===0||j===6)?cream:iron;
        const index=mesh.v(...P(u+half*c,-.101+t*rise,f+.675+d),...N(c,t,0),0,0,...colour);
        if(last!==undefined&&j){
          mesh.tri(last+j-1,last+j,index,index,row+j-1,last+j-1);
        }
      }
      last=row;
    }
    for(let j=0;j<3;j++)for(const tilt of [-1,1])
      block(u,-.018-j*.009,f+.664+j*.018,.057,.006,.006,cream,'white',0,.22*tilt);
  }
  // Recessed cabinets under the practice board, topped by a stone lip.
  const c=(left-a)/2,w=a+left;
  block(c,2.438,(f+edge)/2,w,.554,edge-f,jamb);
  // The cabinet lintel has two narrower plaster bands below the shelf
  // carrying the practice board. Their returns sit above the drawer unit.
  block(c,2.199,edge-.249,w,.212,.436,shaded,'white');
  block(c,2.411,edge-.244,w,.027,.437,lip,'white');
  block(c,2.172,edge-.241,w,.027,.454,lip,'white');
  for(const h of [2.616,2.724]){
    block(c,h,edge+.004,w,.022,.03,lip,'white');
    block(c,h+.022,edge+.006,w,.014,.034,jamb,'white');
  }
  block(-a+.077,floor,(f+edge)/2,.154,2.606,edge-f,cream);
  tile(-a+.114,floor,edge-.086,.204,2.626,.153,19,white);
  tile(c,2.896,edge-.056,w,.182,.184,12,cream);
  block(c,-.123,f+.225,w-.132,.827,.429,stone);
  for(let j=0;j<5;j++)
    block(c+(j-2)*.453,-.073,f+.46,.439,.762,.044,enamel,'white');
  block(c,.697,f+.245,w-.106,.038,.51,cream,'white');
  // A tall cupboard, the four shallow trays above it and a dark loop
  // hanging down the left return. These stand forward of the worktop.
  const unit=left-.264;
  block(unit,-.123,f+.545,.397,1.297,.103,shaded,'white');
  block(unit,-.093,f+.606,.368,1.207,.023,enamel,'white');
  block(unit,.735,f+.279,.395,.454,.559,enamel,'white');
  block(unit,1.189,f+.31,.32,.742,.438,shaded,'white');
  for(let j=0;j<4;j++){
    block(unit,1.194+.183*j,f+.54,.303,.176,.026,enamel,'white');
    metal(unit,1.203+.183*j,f+.558,.225,.011,.011,lip);
  }
  metal(unit-.21,.419,f+.494,.012,.608,.014);
  // The dark loop hangs slack from the cupboard edge.
  for(let j=0;j<14;j++){
    const t=Math.PI*j/14,T=Math.PI*(j+1)/14;
    const a=unit-.218-.108*Math.sin(t),A=unit-.218-.108*Math.sin(T);
    const b=.867+.148*Math.cos(t),B=.867+.148*Math.cos(T);
    block((a+A)/2,(b+B)/2-.006,f+.51,Math.hypot(A-a,B-b)+.004,.012,.019,
      iron,'metal',0,Math.atan2(B-b,A-a));
  }

  // Low black shoe rack at the far side of the cupboard, visible only
  // at the edge of the portrait. Its bars cast a shadow onto the stone.
  const rack=-a+.376;
  for(const s of [-1,1])for(const t of [-1,1])
    metal(rack+s*.189,-.123,f+.741+t*.127,.018,.83,.018);
  for(let j=0;j<4;j++){
    const h=-.106+.246*j;
    for(const t of [-1,1])metal(rack,h,f+.741+t*.127,.385,.019,.019);
    for(let i=-3;i<=3;i++)metal(rack+.054*i,h,f+.741,.009,.009,.244);
  }
  for(const s of [-1,1]){
    const u=rack+.339+.059*s;
    block(u,-.123,f+.78,.099,.033,.241,iron,'white');
    block(u,-.09,f+.755,.101,.041,.122,lin('#363134'),'white');
  }
  practiceHoop({u:left-1.014,v:edge+.08,P,N,box:metal,block,buf,x,z,lin});
}

function practiceHoop({u,v,P,N,box,block,buf,x,z,lin}){
  const red=lin('#b55f45'),black=lin('#545251'),paint=lin('#b2a998');
  const acrylic=buf('no2Acrylic',x,z);
  acrylic.quad(...[[-.823,2.89],[.823,2.89],[.823,3.808],[-.823,3.808]]
    .map(([a,h])=>P(u+a,h,v-.006)),N(0,0,1),[[0,0],[1,0],[1,1],[0,1]],lin('#bbc4bd'));
  box(u,2.89,v,1.69,.046,.079,black);
  box(u,3.772,v,1.69,.042,.079,paint);
  box(u,3.805,v+.032,1.69,.011,.025,lin('#d9d3c2'));
  for(const s of [-1,1]){
    box(u+s*.824,2.93,v,.042,.85,.079,black);
    // The target markings are faded against the pale wall. The two
    // square clamps straddle the lower edge of the acrylic.
    block(u+s*.309,2.93,v+.047,.013,.604,.017,paint,'white');
    box(u+s*.129,2.881,v+.042,.039,.154,.043,black);
    for(const h of [2.968,3.71])box(u+s*.791,h,v+.042,.024,.024,.012,paint);
    box(u+s*.695,2.916,v-.124,.075,.095,.21,black);
  }
  block(u,3.524,v+.045,.64,.014,.022,paint,'white');
  for(const i of [-1,1])block(u+.577*i,2.969,v-.048,.014,.873,.023,lin('#b5b2a1'),'white',0,.606*i);
  box(u,2.937,v+.094,.162,.105,.152,red);
  for(const hand of [-1,1]){
    block(u+hand*.089,2.976,v+.14,.027,.034,.165,red,'metal',-.56);
    box(u+hand*.069,3.003,v+.172,.018,.018,.014,paint);
  }
  // Solid steel ring in a horizontal plane with an open centre.
  const ring=buf('metal',x,z),n=28,m=6;
  const start=ring.nv;
  for(let i=0;i<n;i++){
    const t=2*Math.PI*i/n,a=Math.cos(t),b=Math.sin(t);
    for(let j=0;j<m;j++){
      const q=2*Math.PI*j/m,c=Math.cos(q),d=Math.sin(q),r=.226+.013*c;
      ring.v(...P(u+r*a,3.057+.013*d,v+.381+r*b),...N(a*c,d,b*c),0,0,...red);
      const l=start+i*m,rgt=start+(i+1)%n*m,k=(j+1)%m;
      ring.tri(l+j,rgt+k,rgt+j,l+j,l+k,rgt+k);
    }
  }
}
