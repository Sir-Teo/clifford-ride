// Street-facing ends of apartment blocks in 山泉居. Shared white
// garden walls, rainwater pipes and service cabinets. The full model
// already has a recessed utility stack and individual condensers.
import {hupanEnv} from './hupan-kit.js';
import {fitYue,yuePoint} from './yue-site.js';

const brick='#f2f2ed',cream='#ddd8ce',slate='#706f65',dark='#495656',steel='#aaa99f';
const pitch=2.96;

// Recessed rooms on each side of the service slot, with steel grilles
// on the lower windows. The outer tile cheeks have no regular windows.
function service({block,quad,windowBay},s){
  const a=s.width/2,b=s.depth/2,c=a-s.cut,h=s.well;
  const end=(l,r,lo,hi,c)=>quad('plain',[[a+.023,lo,r],[a+.023,lo,l],
    [a+.023,hi,l],[a+.023,hi,r]],c);
  for(const side of [-1,1]){
    const l=side>0?h:-b,r=side>0?b:-h;
    end(l,r,.12,21.48,brick);
    block(a+.097,s.foundation,side*(h+(b-h)*.36),.17,21.54-s.foundation,.19,'#e5d9cc');
    for(let j=1;j<=6;j++)block(a+.031,j*pitch,(l+r)/2,.026,.025,r-l,'#d4d3c7');
    block(a-.042,21.33,(l+r)/2,.28,.175,r-l+.064,cream);
  }
  for(let i=0;i<6;i++){
    const y=i*pitch;
    windowBay(c+.061,y+.83,0,h*1.28,1.58,3,cream,2);
    if(i<2)for(let k=0;k<6;k++)block(c+.158,y+.93+.249*k,0,.044,.024,h*1.3,slate,'metal');
    for(const d of [-1,1]){
      const u=a-s.cut*.64,v=d*(h-.046);
      windowBay(u,y+1,v,1.22,1.32,2,cream,-d);
      // A little variation in the two banks of condenser units.
      if((s.index+i+2*d)%6===0)continue;
      const z=d*(h-.344);
      block(a-.55,y+1.81,z,.96,.607,.494,'#dedbd0','metal');
      block(a-.566,y+1.88,z-d*.252,.726,.465,.03,dark,'metal');
      for(let j=0;j<6;j++)block(a-.566,y+1.91+.073*j,z-d*.282,.727,.021,.029,steel,'metal');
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

// Diagonal openwork below the light canopy at the north corner of 九街.
function veranda({block,box,point},s,u,b,end,y){
  const v=end-.38,length=v-b;
  for(let i=0;i<3;i++){
    const d=b+.17+(length-.32)*i/2;
    block(u-.17,y,d,.111,1.69,.108,brick);
    block(u-3.03,y,d,.111,1.69,.108,brick);
  }
  for(const x of [u-.17,u-3.03])block(x,y+1.64,(v+b)/2,.16,.134,length+.08,cream);
  for(let i=0;i<10;i++)block(u-1.6,y+1.77,b+i*length/9,3.32,.082,.175,brick);
  for(const h of [0,.84])block(u-.08,y+h,(b+v)/2,.097,.071,length,cream);
  // Clip both diagonal runs to the rails. Pitch is measured along V.
  const n=Math.ceil(length/.23),step=length/n;
  for(let i=0;i<n+3;i++){
    const l=Math.max(0,i-3)*step,r=Math.min(i+1,n)*step,h=.84*(r-l)/(4*step);
    const middle=.84*((r+l)/(2*step)-i+3)/4;
    for(const d of [-1,1]){
      const cy=y+.42+d*(middle-.42);
      box('metal',...point(u-.064,cy-.023,b+(r+l)/2),.047,.046,Math.hypot(h,r-l),brick,
        Math.atan2(s.fx,s.fz),-d*Math.atan2(h,r-l));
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
  if(s.index===39)veranda(local,s,a,b,end,y+.17);
}

export function endHome(env,site,compact,east=false){
  const fit=fitYue(site,env.ground);
  // Turn both local axes together so the opposite end faces the road
  // and the entry-side garden stays on the same side of the building.
  const s=east?{...fit,fx:-fit.fx,fz:-fit.fz,entry:-fit.entry}:fit;
  const local=hupanEnv(env,s);
  if(compact)service(local,s);
  // Cream tiles run down to the ground beside the parked cars.
  const a=s.width/2+.029,b=s.depth/2;
  for(const side of [-1,1]){
    const l=side>0?s.well:-b,r=side>0?b:-s.well;
    local.quad('plain',[[a,s.foundation,r],[a,s.foundation,l],[a,.123,l],[a,.123,r]],'#e1ded3');
  }
  meter(local,s);
  garden(local,s);
  // The cross paths pass the private returns opposite the main entrances.
  if(s.index===23||s.index===24||east&&(s.index===4||s.index===9))garden(local,{...s,entry:-s.entry});
}
