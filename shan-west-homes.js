// Street-facing ends of apartment blocks in 山泉居. Shared white
// garden walls, rainwater pipes and service cabinets. The full model
// already has a recessed utility stack and individual condensers.
import {hasShanFront} from './shan-terrace.js';
import {dquPlants} from './dqu-plants.js';
import {hupanEnv} from './hupan-kit.js';
import {fitYue,yuePoint} from './yue-site.js';

const brick='#f2f2ed',cream='#ddd8ce',slate='#706f65',dark='#495656',steel='#aaa99f';
const pitch=2.96;

// Recessed rooms on each side of the service slot, with steel grilles
// on the lower windows. The outer tile cheeks have no regular windows.
function service({block,quad,windowBay},s,straight){
  const a=s.width/2,b=s.depth/2,c=a-s.cut,h=s.well;
  // For the stepped roofs match the full six-storey side parapet.
  const stepped=hasShanFront(s),cap=stepped?pitch*s.levels+.32:21.33;
  const end=(l,r,lo,hi,c)=>quad('plain',[[a+.023,lo,r],[a+.023,lo,l],
    [a+.023,hi,l],[a+.023,hi,r]],c);
  for(const side of [-1,1]){
    const l=side>0?h:-b,r=side>0?b:-h;
    end(l,r,.12,stepped?cap+.015:21.48,brick);
    block(a+.097,s.foundation,side*(h+(b-h)*.36),.17,cap+(stepped?.50:.21)-s.foundation,.19,'#e5d9cc');
    // Thin horizontal tile joints. Flat faces avoid the broken shadow
    // cast by a row of protruding strips on the blank wall.
    for(let j=1;j<=6;j++){
      if(!straight){block(a+.031,j*pitch,(l+r)/2,.026,.025,r-l,'#d4d3c7');continue}
      const hi=j*pitch+.019,lo=hi-.034,d=a+.039;
      quad('white',[[d,lo,r],[d,lo,l],[d,hi,l],[d,hi,r]],'#c6c5ba');
    }
    block(a-.042,cap,(l+r)/2,.28,stepped?.08:.175,r-l+.064,cream);
  }
  for(let i=0;i<6;i++){
    const y=i*pitch;
    // The 五街 end has a staggered pair with its own bars and sills.
    if(s.source!==5442){
      windowBay(c+.061,y+.83,0,h*1.28,1.58,3,cream,2);
      if(i<2)for(let k=0;k<6;k++)block(c+.158,y+.93+.249*k,0,.044,.024,h*1.3,slate,'metal');
    }
    for(const d of [-1,1]){
      const u=a-s.cut*.64,v=d*(h-.046);
      windowBay(u,y+1,v,1.22,1.32,2,cream,-d);
      // A little variation in the two banks of condenser units.
      if((s.index+i+2*d)%6===0)continue;
      const z=d*(h-.344);
      block(a-.55,y+1.81,z,.96,.607,.494,'#dedbd0','metal');
      block(a-.566,y+1.88,z-d*.252,.726,.465,.03,dark,'metal');
      // The narrow grille on each condenser needs only its front face.
      for(let j=0;j<6;j++){
        const y0=y+1.91+.073*j;
        if(!stepped){block(a-.566,y0,z-d*.282,.727,.021,.029,steel,'metal');continue}
        const at=(q,h)=>[a-.566-d*q,y0+h,z-d*.285];
        quad('metal',[at(-.363,0),at(.363,0),at(.363,.021),at(-.363,.021)],steel);
      }
      for(const k of [-1,1])block(a-.55+k*.33,y+1.74,z,.048,.07,.62,slate,'metal');
    }
  }
}

function meter({block,ground,walls},s){
  const a=s.width/2,b=s.depth/2,t=s.entry;
  const x=a+.085,z=t*(s.well+(b-s.well)*.206);
  const y=ground(...yuePoint(s,x,z))-s.base;
  // The small metal cabinet sits between the utility court and the
  // projecting blade. Its paired doors have three rows of dark vents.
  const w=Math.min(1.16,(b-s.well)*.29);
  block(x,y-.24,z,.18,2.04,w+.064,'#d4d3cb');
  block(x+.097,y+.39,z,.073,1.293,w,'#b9b8af','metal');
  for(const k of [-1,1]){
    const p=z+k*w*.25;
    block(x+.142,y+.42,p,.056,1.24,w*.47,brick,'metal');
    for(let i=0;i<3;i++)block(x+.18,y+1.035+i*.192,p,.029,.132,w*.36,slate,'metal');
    block(x+.181,y+.823,z+k*.079,.038,.126,.028,dark,'metal');
  }
  block(x+.058,y+1.745,z,.41,.089,w+.185,steel);
  const line=t*(s.well+.021);
  block(a+.092,y-.09,line,.069,18.23-y,.07,'#9b816d','metal');
  for(let j=0;j<6;j++)block(a+.092,pitch*j+.45,line,.115,.061,.118,dark,'metal');
  walls.push([...yuePoint(s,a+.17,z-w/2),...yuePoint(s,a+.17,z+w/2)]);
}

// Looking west across the red cars on 八街. A little sloping bed
// separates the grass blocks from the low vents in the service court.
function serviceBank({block,quad,walls},s){
  const a=s.width/2,h=s.well-.024,l=a+.34,r=a+1.84;
  const high=-.26,low=-.741;
  const slope=u=>high+(low-high)*(u-l)/(r-l);
  const edge=(u,y)=>[u,y,h];
  const face=(u,y)=>[u,y,-h];
  block(a-.09,-1,0,.9,.74,h*2,'#877d64');
  quad('hedge',[edge(l,high),edge(r,low),face(r,low),face(l,high)],
    [1.92,1.13,1.56],[[0,0],[1,0],[1,2],[0,2]]);
  for(const d of [-1,1]){
    const v=d*h;
    quad('white',[[l,-1.2,v],[r,-1.2,v],[r,low,v],[l,high,v]],'#998868');
  }
  block(r,-1.11,0,.14,.39,h*2+.17,'#998971');
  for(const d of [-1,1]){
    const u=d<0?r-.232:r-.685,v=d*.235;
    block(u,slope(u)-.22,v,.504,.326,.68,'#b6a792');
    block(u,slope(u)+.092,v,.524,.057,.69,'#c1b6a2');
  }
  // Burgundy groundcover at the top of the bank and a low grey box
  // just inside the recess. No lettering is legible on the blue strip.
  for(let j=0;j<10;j++){
    const v=-h+.18+j*.345,tint=j===4||j===5?[.99,1.2,.7]:[1.83,.54,1.74];
    block(a-.06,high-.014,v,.706,.148+.058*Math.cos(j*2.5),.37,tint,'hedge');
  }
  block(a-.56,-.57,.34,.38,1.09,.652,'#807c70','metal');
  block(a-.366,.008,.34,.027,.135,.468,'#3e7288');
  block(a+.14,.05,2.087,.294,.445,.316,'#a3a296','metal');
  block(a+.15,.492,2.087,.331,.046,.38,slate,'metal');
  for(const v of [-h,h])block(a+.097,-.6,v,.098,2.85,.097,'#8e5645','metal');
  walls.push([...yuePoint(s,r,-h),...yuePoint(s,r,h)]);
  for(const v of [-h,h])walls.push([...yuePoint(s,r,v),...yuePoint(s,a,v)]);
}

// The white garden return nearest the south side of 八街 carries an
// enclosed grille partway along its top, short of the corner post.
function screen({block,quad},u,b,y){
  const near=-b,far=near-2.94,w=near-far;
  block(u-.735,y+1.413,(near+far)/2,1.78,.094,w+.1,'#c7c2b3');
  for(let i=0;i<=4;i++)block(u,y,far+w*i/4,.054,1.44,.06,slate,'metal');
  for(let i=0;i<3;i++)block(u,y+.03+.668*i,(near+far)/2,.074,.05,w,steel,'metal');
  for(const pos of [u,u-.157])
    quad('walkupIron',[[pos,y,near],[pos,y,far],[pos,y+1.41,far],[pos,y+1.41,near]],dark,
      [[0,0],[5,0],[5,1],[0,1]]);
  quad('walkupIron',[[u,y,far],[u-1.5,y,far],[u-1.5,y+1.41,far],[u,y+1.41,far]],dark,
    [[0,0],[2.5,0],[2.5,1],[0,1]]);
}

// Diagonal openwork below the light canopy at the north corner of 九街.
function veranda({block,box,point,ground},s,u,b,end,y){
  const v=end-.38,length=v-b;
  // The private patio runs back to the room beneath the lattice.
  // Both banks of posts land on its sides even on the cross slope.
  const lo=Math.min(...[u-.12,u-3.27].flatMap(x=>[b,v].map(z=>ground(...yuePoint(s,x,z))-s.base)))-.32;
  block(u-1.69,lo,(v+b)/2,3.14,y-lo-.125,length,'#d4cfc1');
  block(u-1.69,y-.125,(v+b)/2,3.19,.125,length+.106,cream);
  for(let i=0;i<3;i++){
    const d=b+.17+(length-.32)*i/2;
    block(u-.17,y,d,.111,2.34,.108,brick);
    block(u-3.03,y,d,.111,2.34,.108,brick);
  }
  for(const x of [u-.17,u-3.03])block(x,y+2.31,(v+b)/2,.16,.134,length+.08,cream);
  for(let i=0;i<10;i++)block(u-1.6,y+2.44,b+i*length/9,3.32,.082,.175,brick);
  const cut=b+length*.55;
  for(const [start,stop,height] of [[b,cut,.84],[cut,v,.59]]){
    for(const h of [0,height])block(u-.08,y+h,(start+stop)/2,.097,.071,stop-start,cream);
    lattice(start,stop-start,height);
  }
  block(u-.076,y,cut,.086,.93,.073,brick);
  function lattice(b,length,height){
    // Clip both diagonal runs to the rails. Pitch is measured along V.
    const n=Math.ceil(length/.23),step=length/n;
    for(let i=0;i<n+3;i++){
      const l=Math.max(0,i-3)*step,r=Math.min(i+1,n)*step,h=height*(r-l)/(4*step);
      const middle=height*((r+l)/(2*step)-i+3)/4;
      for(const d of [-1,1]){
        const cy=y+height/2+d*(middle-height/2);
        box('metal',...point(u-.064,cy-.023,b+(r+l)/2),.047,.046,Math.hypot(h,r-l),brick,
          Math.atan2(s.fx,s.fz),-d*Math.atan2(h,r-l));
      }
    }
  }
}

function garden(local,s){
  const {block,walls,ground}=local;
  const a=s.width/2-.075,b=s.depth/2,t=s.entry;
  const end=b+(s.type==='S'?5.46:6.35);
  const corner=v=>yuePoint(s,a,t*v);
  const level=v=>ground(...corner(v))-s.base;
  const y=Math.max(level(b),level(end))+2.03,lo=Math.min(level(b),level(end))-.45;
  const m=t*(b+end)/2;
  block(a,lo,m,.22,y-lo,end-b,brick);
  block(a,lo,m,.236,Math.max(.3,level(b)+.24-lo),end-b,'#dad4c5');
  block(a,y,m,.31,.108,end-b+.05,steel);
  block(a,y+.108,m,.34,.06,end-b+.1,cream);
  block(a,lo,t*end,.39,y+.43-lo,.39,brick);
  block(a,y+.42,t*end,.49,.103,.49,steel);
  walls.push([...corner(b),...corner(end)]);
  // Narrow rail returning toward the loggia, behind the planting bed.
  const w=a-s.bow-.17;
  const l=a-w,v=t*end;
  block(a-w/2,lo,v,w,y-lo-.97,.154,'#d0cabb');
  block(a-w/2,y-.062,v,w,.062,.074,dark,'metal');
  for(let i=0;i<=4;i++)block(l+w*i/4,y-1.01,v,.061,.99,.066,steel,'metal');
  local.quad('walkupIron',[[l,y-1,v],[a,y-1,v],[a,y-.06,v],[l,y-.06,v]],dark,
    [[0,0],[w,0],[w,1],[0,1]]);
  walls.push([...corner(end),...yuePoint(s,l,v)]);
  if(s.index===35){
    screen(local,a,b,y+.17);
    // A pair of pots on the tiled wall, beyond the grille on 八街.
    for(const [i,v] of [3.48,4.43].entries())
      dquPlants({...local,s:0,y:y+.168,d:0,w:.875,
        point:(u,h,d)=>local.point(a+d,h,-b-v-u),dx:-s.fx,dz:-s.fz,
        x:s.x,z:s.z,seed:s.seed+733*i});
  }
  if(s.index===39)veranda(local,s,a,b,end,y+.17);
}

export function endHome(env,site,compact,east=false){
  const fit=fitYue(site,env.ground);
  // Turn both local axes together so the opposite end faces the road
  // and the entry-side garden stays on the same side of the building.
  const s=east?{...fit,fx:-fit.fx,fz:-fit.fz,entry:-fit.entry}:fit;
  const local=hupanEnv(env,s);
  const straight=s.z<102||s.z>225;
  if(compact)service(local,s,straight);
  // Cream tiles run down to the ground beside the parked cars.
  const a=s.width/2+.029,b=s.depth/2;
  for(const side of [-1,1]){
    const l=side>0?s.well:-b,r=side>0?b:-s.well;
    local.quad('plain',[[a,s.foundation,r],[a,s.foundation,l],[a,.123,l],[a,.123,r]],'#e1ded3');
  }
  if(straight){
    if(s.index===29)serviceBank(local,s);
    // The recessed section stays pale right down to the groundcover.
    const back=a-s.cut,lo=s.foundation,hi=.105,h=s.well-.016;
    local.quad('white',[[back,lo,h],[back,lo,-h],[back,hi,-h],[back,hi,h]],'#d1cec3');
    for(const d of [-1,1]){
      const l=d<0?back:a,r=d<0?a:back,v=d*h;
      local.quad('white',[[l,lo,v],[r,lo,v],[r,hi,v],[l,hi,v]],'#dddacf');
    }
  }
  meter(local,s);
  garden(local,s);
  // The cross paths pass the private returns opposite the main entrances.
  if(s.index===23||s.index===24||east&&(s.index===4||s.index===9))garden(local,{...s,entry:-s.entry});
}
