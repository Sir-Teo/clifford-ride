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
    put(0,l,y,y+fh,-.214,0);
    put(q,L,y,y+fh,-.214,0);
    put(l,q,y,h,-.208,0);
    put(l,q,H,y+fh,-.208,0);
    put(l-.02,q+.02,h-.085,h,-.184,.055,stone,'white');
    put(l,q,h,H,-.15,-.117,frame,'metal');
    put(.5*L-.023,.5*L+.023,h,H,-.112,-.064,frame,'metal');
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
    pane.quad(...vertices(-.104),N(-t,0,s),glassUV,tint,id,[.87,.98,.89,.7]);
    if(glare)buf('no2Canopy',x,z).quad(...vertices(-.093),N(-t,0,s),glassUV,white);
  }
  const moss=[.125,.283,.231],blue=[.33,.99,1.02],shade=[.05,.112,.106];
  for(let j=0;j<3;j++){
    const y=j*fh,head=j===2?2.67:2.78,sill=[.153,.235,.82][j],glass=[shade,moss,blue][j];
    windowWall([k,b],[a,b],y,sill,head,glass,.365,j===1);
    windowWall([a,b],[a,f],y,sill,head,j===2?moss:shade);
    if(j===2){
      windowWall([k,.4],[k,b],y,.162,2.66,[.4,.576,.298],.77);
      metal(k-.035,8.114,b-.395,.065,.23,.114,stone);
      block(k-.086,8.137,b-.395,.062,.184,.117,white,'white');
    }else{
      block(k+.11,y,(b+f)/2,.22,fh,b-f);
    }
    for(const u of [k+.14,a-.14])tile(u,y,b+.026,.273,fh,.094,11);
    if(j)tile((k+a)/2,y-.174,b+.046,a-k+.068,.154,.123,8);
  }

  // Conceal the exposed hip under the parapet. The thin dark drip is
  // below the top coping, leaving an unbroken pale line against the sky.
  for(const [y,h,out,row,c] of [
      [9.012,.14,.104,10,white],[9.152,.094,.239,5,cream],[9.246,.416,.511,0,white],
      [9.662,.047,.56,3,grey],[9.709,.094,.593,8,white]]){
    const depth=1.214+out,rear=.4,run=b+out-rear-depth;
    tile((k+a)/2,y,b+out-depth/2,a-k+2*out,h,depth,row,c);
    for(const u of [k-out/2,a+out/2]){
      tile(u,y,rear+run/2,out,h,run,row,c);
    }
  }
  // Slab edges of the open terraces. The upper terrace reaches right
  // back to the recessed doors under the original east wing.
  const high=2*fh;
  const terraceLeft=-a+.06,terraceFront=6.085;
  const corners=[[terraceLeft,.4],[terraceLeft,terraceFront],[k,terraceFront],[k,.4]];
  buf('pave',x,z).quad(...corners.map(([u,v])=>P(u,high+.022,v)),N(0,1,0),
    corners.map(([u,v])=>[u/2.63,v/2.63]),lin('#c8a680'));
  block((k+terraceLeft)/2,high-.194,(.4+terraceFront)/2,
    k-terraceLeft,.214,terraceFront-.4,cream);
  const side=left+1.108,vergeFront=4.688;
  windowWall([-a,.4],[side,.4],high,.72,2.64,shade);
  windowWall([side,.4],[k,.4],high,.104,2.64,moss);
  windowWall([-a,f],[left,f],fh,.634,2.708,shade);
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
    const top=y===high;
    tile(mid,y-(top?.417:.227),edge-.042,width+.052,top?.5:.288,.267,top?11:13);
    tile(mid,y+.064,edge-.032,width+.108,.061,.316,top?13:20,cream);
    tile(left+.1,y-(top?.413:.207),(edge+f)/2,.216,top?.509:.318,edge-f,9);
    const post=left+.112;
    tile(post,y+.113,edge-.073,.257,1.148,.266,top?12:5);
    tile(post,y+1.261,edge-.073,.352,.088,.353,top?10:4);
    railing(post+.12,k,edge-.074,y,3,false);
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
  block((terraceLeft+left)/2,high-.19,edge-.024,left-terraceLeft,.514,.19);
  tile((terraceLeft+left)/2,high+.324,edge-.024,left-terraceLeft+.058,.076,.25,9);
  block(terraceLeft+.063,high,(.4+edge)/2,.136,.395,edge-.4);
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
    slab(.5,(h+H)/2-.073,slant+.028,.142,.216,cream,angle);
    const n=Math.round(slant/.239);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n;
      slab(t,h+t*rise+.053,slant/n+.006,.073,.251,i%3?'#aa5344':'#884534',angle+.074);
    }
  }
  verge([terraceLeft,vergeFront],[side,vergeFront],7.536,8.874);
  verge([side,vergeFront],[side,.4],8.874,9.361);
  const divider=left+.009,run=edge-vergeFront;
  block(divider,high,vergeFront+run/2,.171,.419,run,cream);
  tile(divider,high+.419,vergeFront+run/2,.214,.064,run,12);
  const rear=(u,y,v,...rest)=>block(u,y,-v,...rest);
  condenser({block:rear,metal:(u,y,v,w,H,d,c=iron)=>rear(u,y+high,v,w,H,d,c,'metal'),
    paint:white,stone,dark:iron,lin,u:-3.79,d:-5.632,y:high,edge:-5.927});

  // A second sightline runs through the west landing. The no-entry
  // disc and blue street name are almost over the gold finial here.
  // Keep the inner edge open above the wall and cap both mosaic posts.
  const center=(a+k)/2,span=a-k+.12,outer=b+1.17;
  tile(center,fh-.17,b+.56,span,.2,1.25,12);
  const sidePost=(a-k)/2-.202;
  for(const s of [-1,1]){
    const u=center+s*sidePost;
    tile(u,fh+.018,outer-.064,.244,1.146,.22,8);
    tile(u,fh+1.164,outer-.064,.307,.053,.256,6);
    railing(b,outer-.161,u,fh,1,true,.037);
  }
  // The mosaic piers frame the photographed opening. The gate and
  // no-entry sign constrain the eye. Their line of sight and the small
  // fall of the handrail in the photograph suggest a shallow splay here.
  // Keep the slab and its drip edge square to the house.
  const jamb=[1.455,7.202],end=[2.876,7.516],enamel=lin('#434a49');
  for(const [u,v] of [jamb,end]){
    tile(u,fh+.018,v,.212,1.19,.221,3,cream,true);
    tile(u,fh+1.208,v,.229,.029,.234,4,stone,true);
    tile(u,fh+1.237,v,.259,.053,.26,1,white,true);
  }
  // Recess each rail slightly into both square posts. The short return
  // on the east side and the two wider west bays meet the side rails.
  function screen([u,v],[U,V],leftInset,rightInset,divisions){
    const run=U-u,slope=(V-v)/run;
    const scale=Math.hypot(1,slope),[dx,,dz]=N(1,0,slope);
    const angle=Math.atan2(-dz,dx);
    function bar(s,h,w,H,d,tilt=0){
      box('metal',...P(s,fh+h-H/2,v+slope*(s-u)),w,H,d,enamel,angle,0,tilt);
    }
    const a=u+leftInset,b=U-rightInset,mid=(a+b)/2,width=(b-a)*scale;
    for(const [height,H,d] of [[.196,.024,.026],[.71,.018,.023],
        [1.084,.012,.017],[1.184,.023,.033]])
      bar(mid,height,width,H,d);
    for(const s of divisions)bar(s,.606,.017,1.158,.022);
    const stops=[a,...divisions,b];
    for(let i=1;i<stops.length;i++){
      const s=(stops[i-1]+stops[i])/2,w=(stops[i]-stops[i-1])*scale;
      for(const [y,Y] of [[.196,.71],[.71,1.084]]){
        const h=(y+Y)/2;
        for(const sign of [-1,1])
          bar(s,h,Math.hypot(w,Y-y),.010,.012,sign*Math.atan2(Y-y,w));
        bar(s,h,.042,.042,.024);
      }
      bar(s,.986,w*.47,.008,.011);
    }
  }
  screen([center-sidePost,outer-.064],jamb,.11,.095,[]);
  screen(jamb,end,.095,.095,[2.019,2.316]);
  screen(end,[center+sidePost,outer-.064],.095,.11,[(end[0]+center+sidePost)/2]);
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
  block((k-a)/2,foundation,(edge+f)/2,a+k,floor-foundation,edge-f,stone);
  block((k-a)/2,floor,(edge+f)/2,a+k,.028,edge-f,shaded);
  block((k-a)/2,floor,f-.114,a+k,fh-floor,.228,lin('#786f65'));
  const face=edge-.017;
  for(const [i,u] of [left+.173,k-.173].entries()){
    tile(u,foundation,face-.18,.346,2.441-foundation,.36,21,jamb);
    paper(u,1.245,face+.006,.264,1.982,i*78,520,68,504);
  }
  tile(mid,2.441,face-.219,width,.528,.449,19,lin('#85736a'));
  tile(mid,2.905,face-.055,width+.03,.132,.244,13,stone);
  paper(mid,2.679,face+.016,.836,.222,160,520,286,88);
  const door=f+.105;
  landingFinish({P,N,buf,x,z,lin,metal,a,k,left,mid,f,edge,floor,door,face});
  block(mid,-.113,door-.053,1.674,2.58,.105,iron,'metal');
  for(const s of [-1,1]){
    block(mid+s*.392,-.088,door,.771,2.486,.035,lin('#817267'),'white');
    metal(mid+s*.797,-.111,door+.006,.046,2.542,.078,shaded);
  }
  paper(mid-.393,1.713,door+.032,.461,.461,472,536,208,208,Math.PI/4);
  metal(mid-.09,.702,door+.048,.055,.392,.06);
  metal(mid-.09,.788,door+.087,.027,.24,.055);
  metal(mid-.09,.726,door+.089,.021,.042,.01,stone);
  metal(mid-.09,.638,door+.103,.023,.087,.01,stone);
  // Threshold nosing, kick plate and a shallow dish on the right.
  block(mid,-.175,edge+.018,width-.7,.044,.044,lip,'white');
  for(const s of [-1,1])metal(mid+s*.392,-.089,door+.029,.774,.027,.016,shaded);
  const stand=mid+1.034;
  block(stand,-.123,f+.207,.231,.022,.229,lip,'white');
  block(stand,-.101,f+.076,.114,.346,.056,lin('#694635'),'white');
  block(stand,-.101,f+.231,.115,.061,.116,lin('#443530'),'white');
  metal(stand,-.041,f+.231,.166,.024,.154,lin('#774e38'));
  metal(stand,-.018,f+.231,.122,.005,.108,iron);
  metal(mid+1.012,1.214,f+.055,.096,.174,.097);
  block(mid+1.012,1.505,f+.02,.112,.277,.042,lin('#96382b'),'white');
  block(mid,-.123,f+.748,.814,.017,.453,lin('#582632'),'white');
  for(const s of [-1,1]){
    const u=mid-.573+s*.052;
    block(u,-.123,f+.675,.093,.042,.215,lin('#b7aa98'),'white');
    block(u,-.082,f+.662,.084,.043,.156,iron,'white');
    block(u,-.082,f+.764,.082,.02,.044,cream,'white');
    block(u,-.043,f+.629,.079,.03,.086,iron,'white');
    for(let j=0;j<3;j++)block(u,-.039,f+.683+j*.018,.062,.012,.008,cream,'white');
  }
  // Recessed cabinets under the practice board, topped by a stone lip.
  const c=(left-a)/2,w=a+left;
  block(c,2.438,(f+edge)/2,w,.554,edge-f,jamb);
  block(-a+.077,floor,(f+edge)/2,.154,2.606,edge-f,cream);
  tile(-a+.114,floor,edge-.086,.204,2.626,.153,19,white);
  tile(c,2.896,edge-.056,w,.182,.184,12,cream);
  block(c,-.123,f+.225,w-.132,.827,.429,stone);
  // A shallow rocker switch on the wall above the worktop.
  block(left-.594,.957,f+.013,.112,.107,.025,white,'white');
  block(left-.594,.983,f+.029,.075,.059,.011,stone,'white');
  for(let j=0;j<5;j++)
    block(c+(j-2)*.453,-.073,f+.46,.439,.762,.044,enamel,'white');
  block(c,.697,f+.245,w-.106,.038,.51,cream,'white');
  const unit=left-.269;
  block(unit,.73,f+.26,.456,1.136,.485,shaded,'white');
  for(let j=0;j<4;j++){
    block(unit,.741+.28*j,f+.507,.42,.248,.034,enamel,'white');
    metal(unit,.948+.28*j,f+.53,.18,.016,.015,lip);
  }
  practiceHoop({u:left-.93,v:edge+.08,P,N,box:metal,block,buf,x,z,lin});
}

function practiceHoop({u,v,P,N,box,block,buf,x,z,lin}){
  const red=lin('#af4938'),black=lin('#373635');
  const acrylic=buf('no2Acrylic',x,z);
  acrylic.quad(...[[-.823,2.89],[.823,2.89],[.823,3.808],[-.823,3.808]]
    .map(([a,h])=>P(u+a,h,v-.006)),N(0,0,1),[[0,0],[1,0],[1,1],[0,1]],lin('#bbc4bd'));
  for(const h of [2.89,3.772])box(u,h,v,1.69,.046,.079,black);
  for(const s of [-1,1]){
    box(u+s*.824,2.93,v,.042,.85,.079,black);
    box(u+s*.309,2.93,v+.047,.032,.524,.026,black);
    box(u+s*.695,2.916,v-.124,.075,.095,.21,black);
  }
  box(u,3.44,v+.045,.652,.034,.028,black);
  box(u,2.937,v+.094,.162,.105,.152,red);
  // Solid steel ring in a horizontal plane with an open centre.
  const ring=buf('metal',x,z),n=28,m=6;
  const start=ring.nv;
  for(let i=0;i<n;i++){
    const t=2*Math.PI*i/n,a=Math.cos(t),b=Math.sin(t);
    for(let j=0;j<m;j++){
      const q=2*Math.PI*j/m,c=Math.cos(q),d=Math.sin(q),r=.226+.013*c;
      ring.v(...P(u+r*a,3.057+.013*d,v+.381+r*b),...N(a*c,d,b*c),0,0,...red);
      const l=start+i*m,rgt=start+(i+1)%n*m,k=(j+1)%m;
      ring.tri(l+j,rgt+j,rgt+k,l+j,rgt+k,l+k);
    }
  }
}
