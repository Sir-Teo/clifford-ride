// 湖畔豪庭, western row. A continuous ground floor ties the narrow houses
// together. Above it the roof over the side court is much lower than the
// three-storey stack beside it. Renovations and finishes are illustrative.
export const hupanWestDoor=site=>site.width*.255;

const render=['#e8e7df','#e6e6e2','#dcdedb','#f0efec','#e4e0d7'];
const frames=['#465358','#31524c','#505250','#486562','#3d4343'];
const decks=['#79726b','#b9b5a7','#716963','#b6aaa3','#817977','#dbd9d1'];
const white='#f6f5ee',edge='#c7c6bc',stone='#b7b6ae',charcoal='#323d40';
const green='#829f98',bronze='#a88853',wood=['#644a35','#49392d','#54403a'];

export function hupanWest(env,site){
  const {block,windowBay,quad,rng}=env;
  const {width,depth,seed,index,foundation,levels}=site;
  const random=rng(seed+143),pick=a=>a[Math.floor(random()*a.length)];
  const wall=pick(render),sash=pick(frames),timber=pick(wood);
  const a=width/2,b=depth/2,fh=3.2,deck=levels*fh,high=deck+2.94;
  const door=hupanWestDoor(site),garage=-width*.19,opening=width*.46;
  const left=-a+.226,right=.084*width,span=right-left,mid=(left+right)/2;
  const side=(a+right)/2,court=a-right,face=b-.16;
  const flat=(u,y,v,w,h,d,c=white)=>block(u,y,v,w,h,d,c,'white');
  const metal=(u,y,v,w,h,d,c=sash)=>block(u,y,v,w,h,d,c,'metal');

  // A short pitch of curved red tiles above each garden, sometimes
  // replaced by a pale glass sheet. Slope down away from the wall.
  function hood(u,y,v,w,dir,run,drop,glazed){
    const l=u-w/2,r=u+w/2,V=v+dir*run;
    const corners=[[l,y,v],[l,y-drop,V],[r,y-drop,V],[r,y,v]];
    const tex=[[0,0],[0,run/1.45],[w/1.91,run/1.45],[w/1.91,0]];
    if(dir<0){corners.reverse();tex.reverse()}
    quad(glazed?'foyer':'tile',corners,glazed?'#a5b6b3':'#f9c5a4',tex);
    metal(u,y-drop-.073,V,w,.079,.074,glazed?edge:'#a45333');
    if(glazed){
      for(let i=0;i<=6;i++){
        const X=l+.043+(w-.086)*i/6;
        quad('metal',[[X,y-.062,v],[X,y-drop-.062,V],[X,y-drop+.031,V],[X,y+.031,v]],edge);
      }
    }
  }
  function lantern(u,y,v){
    // The street photo shows a pointed hood and a narrow wall arm
    // above the blue plate. Match the opposite jamb by analogy.
    const body=env.buf('metal',site.x,site.z),glass=env.buf('white',site.x,site.z);
    const dark=env.lin(charcoal),light=env.lin('#ffefd2');
    const p=(s,h,t)=>env.point(u+s,y+h,v+.062+t);
    metal(u,y-.056,v-.005,.048,.042,.199,charcoal);
    for(const [x,z] of [[1,0],[0,1],[-1,0],[0,-1]]){
      const corner=(r,h,s)=>p((z+s*x)*r,h,(x-s*z)*r);
      const l=corner(.066,0,-1),r=corner(.066,0,1);
      const L=corner(.102,.202,-1),R=corner(.102,.202,1);
      glass.quad(l,L,R,r,[.985*x,-.176,.985*z],[[0,0],[0,1],[1,1],[1,0]],light);
      const cap=(a,b,h,ny)=>{
        const n=Math.hypot(1,ny),i=body.nv;
        for(const pt of [a,p(0,h,0),b])body.v(...pt,x/n,ny/n,z/n,0,0,...dark);
        body.tri(i,i+1,i+2);
      };
      cap(r,l,-.08,-.066/.08);
      cap(L,R,.337,.102/.135);
    }
  }

  // Recess the entrance behind two jambs so the flush landing remains
  // clear all the way to the outside steps supplied by the garden.
  const recessed=b-.66;
  const passage=width*.146,split=door-passage;
  block(0,foundation,0,width-.018,-foundation,depth,stone);
  const north=-a+(site.start?.163:.009),south=a-(site.end?.163:.009);
  block((north+south)/2,0,-.254,south-north,fh-.072,depth-.812,wall);
  block((split+north)/2,0,b-.398,split-north,fh-.072,.535,wall);
  block((south+door+passage)/2,0,b-.398,south-door-passage,fh-.072,.535,wall);
  for(const [exposed,u,dir] of [[site.start,north,-2],[site.end,south,2]]){
    if(exposed)for(const v of [-.272*depth,-.097*depth,.21*depth])
      windowBay(u,.941,v,1.61,1.478,2,sash,dir);
  }
  flat(door,2.816,b-.301,2*passage+.08,.335,.724);
  flat(door,2.75,b-.4,2*passage,.067,.529,edge);
  metal(door,0,recessed+.027,1.624,2.561,.077,charcoal);
  metal(door,2.168,recessed+.075,1.456,.296,.042,'#546e6d');
  for(const s of [-1,1]){
    const u=door+s*.368,pier=door+s*(passage-.127);
    metal(u,.04,recessed+.077,.719,2.082,.053,timber);
    for(const h of [.175,.743])metal(u,h,recessed+.124,.557,h<.5?.44:1.2,.043,'#382d24');
    metal(door+s*.087,.891,recessed+.163,.037,.406,.104,bronze);
    metal(door+s*.246,2.161,recessed+.104,.027,.31,.036,edge);
    block(pier,0,b-.164,.264,2.816,.338,wall);
    flat(pier,0,b-.158,.308,.252,.392,stone);
    flat(pier,2.63,b-.158,.319,.104,.391);
    lantern(pier,1.945,b+.074);
  }
  metal(door+passage-.128,1.077,b+.022,.124,.196,.036,charcoal);
  metal(door+passage-.128,1.123,b+.043,.054,.042,.018,bronze);
  if(index%3===1)hood(door,3.015,b,passage*2+.276,1,.493,.243,false);
  else{
    flat(door,2.81,b+.113,passage*2+.24,.154,.411);
    flat(door,2.964,b+.134,passage*2+.33,.061,.432,stone);
  }

  // The drive meets the lower slab on steep plots. The frame bridges the
  // recessed wall and projects past the foundation, up to the same lintel.
  const {garageY=0}=site,garageFace=b+.024,head=2.51;
  metal(garage,garageY,garageFace-.08,opening,head-garageY,.16,charcoal);
  if(index%5===2){
    // The kit places the bottom of the sill 55 mm below the frame.
    windowBay(garage,garageY+.055,garageFace,opening-.112,head-garageY-.11,5,sash,1);
  }
  else{
    const paint=pick(['#d8d6c9','#e1e3de','#687474','#acaba1']);
    const run=head-garageY-.08,count=Math.round(run/.301),pitch=run/count;
    for(let j=0;j<count;j++)
      metal(garage,garageY+.03+j*pitch,garageFace+.019,opening-.126,pitch-.013,.041,paint);
    if(index%3!==1)for(let i=0;i<5;i++)
      metal(garage+(i-2)*opening*.179,head-.15-1.5*pitch,garageFace+.05,opening*.155,.187,.027,sash);
    metal(garage,garageY+.089+2*pitch,garageFace+.063,.263,.041,.057,charcoal);
  }
  for(const s of [-1,1])flat(garage+s*(opening+.165)/2,garageY,b-.013,.165,2.694-garageY,.266);
  flat(garage,2.51,b-.007,opening+.428,.154,.316);
  flat(garage,2.663,b+.028,opening+.512,.064,.381,edge);
  // Full-height garden doors run below the condenser ledge.
  const rear=-b+.152;
  windowBay(mid,.064,rear,span-.419,2.433,5,sash,-1);
  windowBay(side,.066,rear,court-.485,2.43,3,sash,-1);
  flat(0,fh-.172,0,width-.012,.182,depth+.032);
  hood(0,3.047,rear,width-.044,-1,.83,.328,index%7===3);

  // Upper rooms and a lateral gallery facing the roofed side court.
  // The deep square casing shadows the thin dark window surrounds.
  block(mid,fh,0,span,2*fh,2*face,wall);
  for(let floor=1;floor<levels;floor++){
    const y=floor*fh;
    for(const dir of [-1,1]){
      const v=dir*face,n=dir>0?5:4;
      const w=span-.928,sill=y+.774;
      windowBay(mid,sill,v,w,1.876,n,sash,dir);
      for(const s of [-1,1])
        flat(mid+s*(span-.429)/2,y,dir*(face+.079),.428,fh,.174,wall);
      flat(mid,sill-.142,dir*(face+.116),span-.577,.146,.266);
      flat(mid,y+2.65,dir*(face+.081),span-.51,.111,.202);
      if((floor+index+dir)%3===0){
        metal(mid,sill+.238,dir*(face+.236),w,.038,.048);
        for(const s of [-1,1])metal(mid+s*(w-.106)/2,sill,dir*(face+.236),.033,.254,.043);
      }
    }
    // Slim side lights and service windows, visible through the gap
    // between successive upper storeys even on the interior plots.
    for(const sideSign of [-1,1]){
      const u=sideSign<0?left:right;
      for(const v of [-depth*.191,depth*.213]){
        const broad=sideSign>0&&floor===1&&v>0;
        windowBay(u,y+(broad?.089:1.007),v,broad?2.23:1.16,broad?2.354:1.369,2,sash,2*sideSign);
      }
    }
    flat(mid,y+fh-.092,0,span+.144,.103,2*face+.364);
  }
  // Rainwater and refrigerant risers turn down at the blind corner.
  for(const u of [left-.054,right+.054]){
    flat(u,fh,-face+.655,.083,high-fh,.082,edge);
    for(const y of [4.12,7.06,10.21])metal(u,y,-face+.655,.099,.042,.101,stone);
  }

  // The low return between adjacent houses is a sheltered roof garden.
  // Its outer boundary is below the neighbouring side windows.
  const low=fh+.011,run=depth-2.53;
  block(side-.05,low,0,court-.11,.036,depth-.39,'#a89d8b','pave');
  block(a-.115,low,0,.166,.842,depth-.049,wall);
  flat(a-.117,low+.842,0,.219,.072,depth-.055);
  block(side,low,-b+.833,court-.056,.656,.147,wall);
  flat(side,low+.656,-b+.833,court-.012,.079,.189);
  block(side,low,b-.177,court-.044,.756,.157,wall);
  flat(side,low+.756,b-.177,court-.019,.065,.213);
  const cover=pick(['#81908f','#acb6b1','#848a84','#769d9a']);
  const enclosed=index%6===2||index%7===1;
  const roof=2*fh-.48;
  const awningStart=-b+1.141,awningEnd=awningStart+run;
  const l=right+.018,r=a-.109;
  const center=(l+r)/2,L=r-l;
  // A grid of rails supports smoke-coloured panels. Stagger which courts
  // have closed ends so the long gap keeps the breezeways in the reference.
  quad('foyer',[[l,roof,awningStart],[l,roof,awningEnd],[r,roof,awningEnd],
    [r,roof,awningStart]],cover,[[0,0],[0,5],[2,5],[2,0]]);
  for(const u of [l,center,r])metal(u,roof-.076,(awningEnd+awningStart)/2,.063,.101,run,edge);
  for(let i=0;i<=8;i++){
    const v=awningStart+run*i/8;
    metal(center,roof-.042,v,L,.076,.059,edge);
    if(i%4===0)metal(r-.016,low+.834,v,.084,roof-low-.826,.084,sash);
  }
  for(const [v,dir] of [[awningStart,-1],[awningEnd,1]]){
    metal(center,roof-.158,v,L,.131,.097,sash);
    if(enclosed){
      metal(center,low+.08,v,L,.694,.114,stone);
      windowBay(center,low+.747,v+.055*dir,L-.062,roof-low-.891,4,sash,dir);
    }
  }

  // Air-conditioning units sit on the shelf behind the clay drip edge.
  // A recessed fan, three blades and a grille share the trim batches.
  function compressor(u){
    const h=low+.103,v=-b+.446,m=h+.292;
    flat(u,h,v,.848,.582,.346,'#d4d4c8');
    flat(u,h+.573,v,.876,.051,.374,white);
    for(const s of [-1,1])metal(u+s*.281,low-.012,v,.079,.123,.392,stone);
    const fan=(r,t,d)=>[u-.103+r*Math.cos(t),m+r*Math.sin(t),v-d];
    const step=Math.PI/8;
    for(let i=0;i<16;i+=2){
      const arc=j=>fan(.237,-step*(i+j),.179);
      quad('metal',[fan(0,0,.179),arc(0),arc(1),arc(2)],charcoal);
    }
    for(let i=0;i<3;i++){
      const t=i*Math.PI*2/3;
      quad('metal',[fan(.038,t,.183),fan(.208,t-.56,.183),fan(.202,t-1.23,.183),
        fan(.038,t-.95,.183)],'#626a6b');
    }
    for(let i=-3;i<=3;i++){
      const x=i*.058,w=Math.sqrt(.224**2-x*x);
      quad('white',[[u-.103-w,m+x,v-.189],[u-.103-w,m+x+.012,v-.189],
        [u-.103+w,m+x+.012,v-.189],[u-.103+w,m+x,v-.189]],edge);
    }
    metal(u+.264,m+.094,v-.176,.168,.055,.017,'#597376');
  }
  const units=index%3===1?3:2;
  for(let i=0;i<units;i++)compressor(side+(i-(units-1)/2)*.967);

  // Fourth floor. The stair and upper suite stop short of both parapets.
  // The two balconies have masonry cheeks, glazed rails and a hood over
  // the opening. Some owners have closed the front or rear with glazing.
  const upperFront=face-1.138,upperRear=-face+1.287;
  block(mid,deck,(upperFront+upperRear)/2,span,high-deck,upperFront-upperRear,wall);
  for(const dir of [-1,1]){
    const closed=(index+(dir===1?0:2))%5<2;
    const back=dir===1?upperFront:upperRear,v=dir*(face-.069);
    const gap=Math.abs(v-back);
    for(const s of [-1,1])
      block(mid+s*(span-.209)/2,deck,(back+v)/2,.209,high-deck,gap,wall);
    windowBay(mid,deck+.092,back,span-.818,2.296,4,sash,dir);
    const rise=closed?.698:.391;
    flat(mid,deck,v,span,.242,.211);
    if(closed){
      flat(mid,deck+.235,v,span,rise-.235,.175,wall);
      windowBay(mid,deck+rise,v+dir*.106,span-.327,1.783,6,sash,dir);
      flat(mid,deck+rise+1.783,v,span,.318,.237);
    }else{
      const paneV=v+dir*.026;
      for(let i=0;i<4;i++){
        const u=left+.147+i*(span-.294)/4,U=u+(span-.294)/4-.029;
        const panel=[[u,deck+.247,paneV],[U,deck+.247,paneV],[U,deck+.971,paneV],[u,deck+.971,paneV]];
        quad('foyer',dir>0?panel:panel.reverse(),green);
      }
      metal(mid,deck+.963,v,span,.058,.077,edge);
      for(const s of [-1,0,1])metal(mid+s*(span/2-.21),deck+.231,v,.048,.757,.066);
    }
    flat(mid,high-.358,dir*(face+.087),span-.191,.105,.604,edge);
    flat(mid,high-.255,dir*(face+.098),span-.149,.081,.673);
    flat(mid,high-.184,dir*(face-.055),span,.195,.374,wall);
  }
  for(const [u,s] of [[left,-2],[right,2]]){
    windowBay(u,deck+.914,-1.56,1.031,1.476,2,sash,s);
    windowBay(u,deck+1.297,2.072,.932,1.037,2,sash,s);
  }

  // White return copings enclose the weathered flat deck. A low roof
  // hatch and occasional full-width translucent covers vary the skyline.
  const R=face+.116,W=span+.176;
  flat(mid,high-.192,0,W,.213,R*2);
  block(mid,high+.021,0,W-.222,.047,R*2-.226,pick(decks),'pave');
  const coping=high+.451;
  for(const s of [-1,1]){
    const u=mid+s*(W/2-.086),v=s*(R-.086);
    block(u,high,0,.172,.451,2*R,wall);
    block(mid,high,v,W-.339,.451,.172,wall);
    flat(u,coping,0,.219,.067,2*R+.046);
    flat(mid,coping,v,W-.387,.067,.219);
  }
  if(index%11===5){
    const H=coping+.082;
    quad('foyer',[[left,H,-face],[left,H,face],[right,H,face],[right,H,-face]],
      '#a8bcbc',[[0,0],[0,5],[3,5],[3,0]]);
    for(let i=0;i<=4;i++)metal(left+i*span/4,H-.028,0,.061,.084,2*face,edge);
    for(let i=0;i<=9;i++)metal(mid,H-.029,face*(i/4.5-1),span,.076,.053,edge);
  }else{
    const v=depth*(random()-.5)*.226;
    flat(mid,high+.058,v,1.36,.213,1.55,stone);
    flat(mid,high+.266,v,1.434,.097,1.623,white);
    metal(mid,high+.361,v,1.259,.051,1.428,random()>.66?'#896044':'#566a68');
    metal(mid,high+.407,v,.058,.022,1.486,edge);
  }
}
