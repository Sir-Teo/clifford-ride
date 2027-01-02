import {openRailing,terraceShade,gardenService,porchArch} from './garden-terraces.js';
import {gardenCollector} from './garden-block.js';
import {gardenRowRoof} from './garden-row-roof.js';
import {gardenVeranda} from './garden-verandas.js';
import {gardenPorch} from './garden-porch.js';
import {gardenCasement,bayCurtains} from './garden-casements.js';
import {gardenNo2} from './garden-no2.js';
import {junctionWindow,westSunroom} from './garden-junction-glass.js';
import {junctionTerraces} from './garden-junction-villas.js';
import {wallSeed} from './architecture.js';
import {dquPlants} from './dqu-plants.js';

// Both sides of 十八街 have the projecting room at the WEST end.
// Looking out of the south row reverses the apparent hand. The lighter
// patches on the east terraces differ even on adjacent houses. See
// docs/garden-roofs.md for the successive aerials and interpretation.
// Jamb, rise, render, lights, upper cover, rail, outdoor unit, tile batch.
const profiles=[
  [.72,1.85,'#e7e1d6',3,'clay',  'low',     true,  2],
  [.46,1.92,'#f4f2eb',4,'room',  'closed',  false, 1],
  [.89,1.68,'#e2e0d6',3,'glass', 'diamond', true,  3],
  [.51,1.87,'#eae9e4',4,'open',  'low',     false, 0],
  [.97,1.79,'#f5f1e8',3,'room',  'closed',  false, 2],
  [.61,1.94,'#f8f6ee',3,'frame', 'cross',   false, 1],
  [.49,1.88,'#e8e6df',4,'clay',  'low',     false, 3],
  [.86,1.91,'#dedacf',3,'open',  'diamond', true,  0],
  [.54,1.75,'#f3f0ea',5,'room',  'closed',  false, 4],
  [.78,1.99,'#ebe8dd',3,'glass', 'diamond', true,  1],
  [.49,1.82,'#f6f2ec',4,'room',  'closed',  false, 2],
  [.66,2.15,'#f0efeb',4,'open',  'low',     true,  0]
];
// Colour multipliers are linear. Keep weathered caps distinct from the
// lighter, more recently covered west wing in the third southern lot.
const batches=[[.424,.481,1.08],[.493,.57,1.2],[.457,.52,1.05],[.362,.43,.97],[.575,.723,1.47]];
export function villaPlan(style){
  const [jamb,rise,finish,lights,cover,rail,unit,batch]=profiles[style];
  return {mirror:style<6?-1:1,jamb,rise,finish,lights,cover,rail,unit,
    variant:style,red:batches[batch]};
}

// A second set of doors opens onto a full depth upper terrace. The
// front wall of the room below carries a pale band and a small drip.
// On the enclosed terraces the pale cap spans a glazed addition.
function upperTerrace({plan,left,right,edge,y,fh,dx,wall,block,P,N,lin,x,z,buf,rng,seed,junction,style}){
  const back=.4,run=edge-back,mid=(left+right)/2,w=right-left;
  const stone=lin('#d9d5c7'),paint=lin('#f3f1e9'),dark=lin('#354445');
  const metal=(u,h,v,width,height,depth,col=dark)=>
    block(u,y+h,v,width,height,depth,col,'metal');
  // Slip-resistant tiled finish running continuously under the rails.
  const surface=buf('pave',x,z);
  const corners=[[left,back],[left,edge],[right,edge],[right,back]];
  surface.quad(...corners.map(([u,v])=>P(u,y+.022,v)),N(0,1,0),
    corners.map(([u,v])=>[u/2.63,v/2.63]),lin(plan.rear===2?'#c5b09b':plan.variant%3?'#dabfa0':'#b99679'));
  block(mid,y-.147,edge+.037,w+.072,.119,.114,paint,'white');
  block(left-.036,y-.147,(edge+back)/2,.114,.119,run,paint,'white');
  if(junction)return;
  if(style===10){
    westSunroom({left,right,edge,y,fh,block,P,N,lin,x,z,buf,seed});
    return;
  }
  if(plan.rail==='closed'){
    // Recess the side panes behind the band, with a lightweight cap
    // tucked underneath the tile eaves, flashing and a gutter at the lip.
    const top=y+fh-.386,sill=y+.736;
    wall([left,edge],[right,edge],y+.018,top,sill,top-.144,[.15,w-.188],plan.lights+1);
    wall([left,back],[left,edge],y+.018,top,sill,top-.144,[.233,run-.15],5);
    const lip=plan.variant===5?.31:.165;
    block(mid,top,(back+edge+lip)/2,w+.13,.109,run+lip,paint,'white');
    for(let i=0;i<=7;i++)block(left+i*w/7,top+.107,(back+edge+lip)/2,
      .039,.031,run+lip,stone,'metal');
    block(mid,top-.036,edge+lip,w+.182,.083,.079,dark,'metal');
    // Gutter outlet, turn into the slab and two clips to the corner pier.
    const pipe=left+.085;
    metal(pipe,-.085,edge+lip-.015,.067,top-y+.085,.067,stone);
    metal(pipe,-.087,edge+lip/2,.077,.078,lip+.038,stone);
    for(const h of [.49,2.17])metal(pipe,h,edge+lip/2,.079,.032,lip+.031);
  }else{
    if(plan.rail==='diamond'){
      openRailing({block,P,N,buf,lin,x,z,left,right,y,f:back,edge,upper:true,piers:plan.piers});
    }else{
      // Low rendered parapet, narrow iron uprights and a broad cap
      // carried round the open eastern return.
      for(const side of [false,true]){
        const length=side?run-.162:w,bays=Math.ceil(length/1.24);
        function strip(s,h,l,H,D,c,m){
          block(side?left+.081:left+s,y+h,side?back+s:edge-.081,
            side?D:l,H,side?l:D,c,m);
        }
        strip(length/2,.013,length,.584,.162,paint,'plain');
        strip(length/2,.597,length,.077,.204,stone,'white');
        strip(length/2,1.07,length,.053,.057,dark,'metal');
        strip(length/2,.724,length,.03,.032,dark,'metal');
        for(let j=0;j<=bays;j++){
          const s=.036+j*(length-.072)/bays;
          strip(s,.669,.047,.418,.045,dark,'metal');
          if(j<bays)for(const m of [.25,.5,.75])
            strip(s+m*(length-.072)/bays,.739,.025,.333,.028,dark,'metal');
        }
      }
    }
    terraceShade({rowPlan:plan,y,fh,left,right,block,buf,x,z,P,N,lin});
    if(rng&&plan.plants!==false){
      // A pair of pots in the exposed corner. Keep the drop between the
      // doors and the pots open when a sunshade has supports on the deck.
      const inner=plan.rail==='diamond';
      const side=plan.mirror;
      const c=left+.96,d=edge-.47;
      // Planters in the corner visible under the shade. Vary their
      // plinth so some sprays reach over the coping and others sit low.
      const shelf=plan.piers ? .686 : inner ? .26 : .022;
      if(shelf>.03){
        block(c,y+.017,d,1.34,shelf-.08,.46,paint,'white');
        block(c,y+shelf-.063,d,1.4,.063,.49,stone,'white');
      }
      dquPlants({s:0,y:y+shelf,d,w:1.25,
        point:(u,h,v)=>P(c+side*u,h,v),buf,x,z,
        dx,dz:0,rng,seed:wallSeed(seed,591)});
      if(shelf>.4&&plan.variant%2===0){
        const c2=c+1.274;
        block(c2,y+.017,d,1.18,.513,.468,stone,'white');
        block(c2,y+.53,d,1.168,.044,.441,paint,'white');
        dquPlants({s:0,y:y+.574,d,w:1.168,point:(u,h,v)=>P(c2+side*u,h,v),
          buf,x,z,dx,dz:0,rng,seed:wallSeed(seed,592)});
      }
    }
  }
  if(!plan.unit)return;
  condenser({metal,block,paint,stone,dark,lin,u:right-.76,d:edge+.295,y,edge});
}

function condenser({metal,block,paint,stone,dark,lin,u,d,y,edge}){
  // Two steel brackets hang a condenser off the slab. Its compact
  // circular grille has a dark recess, central hub and a service cover.
  const h=.093;
  for(const t of [-.304,.304]){
    metal(u+t,-.124,edge+.076,.045,.231,.048);
    metal(u+t,.053,d-.011,.052,.049,.494);
    metal(u+t,.076,d,.089,.022,.289,stone);
  }
  block(u,y+h,d,.879,.574,.367,paint,'white');
  const face=d+.186,c=u-.102;
  metal(c,h+.046,face,.472,.48,.021,lin('#495451'));
  for(let j=-6;j<=6;j++){
    const k=j*.033;
    metal(c,h+.278+k,face+.016,2*Math.sqrt(.047-k*k),.015,.022,stone);
  }
  metal(c,h+.246,face+.029,.082,.081,.029,paint);
  metal(u+.276,h+.032,face,.018,.502,.021,stone);
  for(let j=0;j<4;j++)metal(u+.349,h+.08+j*.038,face,.082,.019,.013,dark);
  metal(u+.379,h+.018,edge+.137,.042,.049,.286,stone);
}

// Detached courtyard house. Local +u is to the right from the garden and
// +v faces the garden. Heights are measured from the entry landing.
export function gardenVilla({x,z,width,depth,front,base,lo,box,buf,lin,rng,seed,feature,style,plan,rowPlan,road,mats,cv,tx,compact}){
  const street=plan??(feature?villaPlan(11):null);
  const junction=plan&&(style===4||style===5);
  const design=street??rowPlan;
  const dx=front,dz=0,yaw=Math.atan2(-dz,dx);
  const mirror=design?.mirror??1,hand=mirror*dx;
  const P=(u,h,v)=>[x+hand*u-dz*v,base+h,z+dz*u+dx*v];
  const N=(u,h,v)=>[hand*u-dz*v,h,dz*u+dx*v];
  const a=width/2-.12,b=depth/2-.12,f=b-2.2,k=design?.jamb??a-4.02;
  // The wider southern houses add a room on each side of the entry.
  // Keep the landing, canopy and columns aligned to the original bay.
  const core=width>15?4.68:a,entry=width>15?.66:k;
  // In the corner-house photograph the open lower rail continues
  // along the east wall under the upper deck. Recess the room above
  // the solid ground floor to make the return wide enough to use.
  const loggia=rowPlan?.loggia ? .986 : 0;
  const serviceWing=rowPlan?.service||rowPlan?.loggia;
  const r=rng(seed),fh=3.16,high=3*fh,low=design?high:high-.5;
  const cream=lin(design?.finish??['#f0efeb','#eeeae0','#f4f2ec'][r()*3|0]);
  const white=lin('#f7f6ef'),grey=lin('#c8c7be'),aluminium=lin(plan?['#354644','#242e31','#807d70','#554038'][style%4]:rowPlan?.frame??'#393d39');
  const pane=buf('dquPane',x,z),tile=buf('tile',x,z),ceramic=buf('white',x,z);
  const glassUV=[[.0015,.0015],[.2485,.0015],[.2485,.2485],[.0015,.2485]];
  const block=(u,h,v,w,H,d,c=cream,m='plain',rx=0,rz=0)=>{
    box(m,...P(u,h,v),w,H,d,c,yaw,rx,rz*mirror);
  };
  // Each panel has recessed glazing. Stop the wall at the jambs so the
  // overhanging head and the exposed sill cast real shadows in the reveal.
  let opening=0;
  function wall(A,B,y,Y,sill,head,light,split,wide=false,leaf=null){
    const [u,v]=A,U=B[0]-u,V=B[1]-v,L=Math.hypot(U,V),s=U/L,t=V/L;
    const point=(i,h,d)=>P(u+i*s-d*t,h,v+i*t+d*s);
    const put=(i,j,h,H,d,D,c,m='plain')=>box(m,...point((i+j)/2,h,(d+D)/2),
      j-i,H-h,D-d,c,yaw-Math.atan2(t,s*mirror));
    const [l,q]=light;
    put(0,l,y,Y,-.21,0,cream);
    put(q,L,y,Y,-.21,0,cream);
    put(l,q,y,sill,-.21,0,cream);
    put(l,q,head,Y,-.21,0,cream);
    put(l-.033,q+.033,sill-.071,sill,-.17,.051,grey);
    const inset=wide?-.17:-.106;
    put(l,q,sill,head,inset-.033,inset,aluminium,'metal');
    const id=wallSeed(seed,opening++);
    const tint=rowPlan?[[.048,.083,.076],[.065,.085,.092],[.039,.064,.068],
      [.086,.139,.124],[.046,.102,.112]][(id+rowPlan.rear)%5]:plan&&style%3===1?[.024,.082,.089]:[[.028,.052,.051],[.048,.078,.071],[.033,.056,.061]][id%3];
    const glass=(i,h)=>point(i,h,inset+.007);
    pane.quad(glass(l+.044,sill+.045),glass(q-.044,sill+.045),
      glass(q-.044,head-.045),glass(l+.044,head-.045),N(-t,0,s),glassUV,tint,id);
    for(let j=1;j<split;j++){
      const i=l+(q-l)*j/split;
      put(i-.024,i+.024,sill,head,inset,inset+.041,aluminium,'metal');
    }
    if(junction&&v===B[1]&&((style===5&&v===b&&sill>6)||(v===f&&wide&&sill>3&&sill<4))){
      junctionWindow({style,point,inset,lin,buf,x,z,N:N(-t,0,s),l,q,sill,head,split});
    }
    const vent=leaf==='vent',cross=head-(wide?.417:.305);
    if(!vent)put(l,q,cross-.019,cross+.019,inset+.007,inset+.049,aluminium,'metal');
    if(leaf){
      const normal=(i,j,d)=>N(i*s-d*t,j,i*t+d*s);
      const options={point,normal,buf,lin,x,z,l,q,split,sill,head,inset,seed:seed+Math.round(y/fh)*7};
      if(leaf!=='fixed')gardenCasement({...options,vent});
      if(!vent&&compact)bayCurtains({...options,open:leaf==='open'});
    }
    if(wide){
      for(const side of [-1,1]){
        const mid=(q+l)/2+side*.08;
        put(mid-.011,mid+.011,sill+.82,sill+1.15,inset+.015,inset+.086,grey,'metal');
      }
    }
  }

  // Main slab and projecting corner share a datum but have different upper setbacks.
  const foundation=Math.min(-.14,lo-base);
  block(0,foundation,(f-b)/2,2*a,-foundation,b+f,grey);
  block((a+k)/2,foundation,(b+f)/2,a-k,-foundation,b-f,grey);
  for(let j=0;j<3;j++){
    const y=j*fh,Y=y+fh,H=j===2?low:Y;
    const sill=y+.793,head=y+2.456;
    // Rear dining room, service light and staircase, then both side walls.
    if(width>15){
      const wing=a-core;
      wall([a,-b],[core,-b],y,Y,sill,head,[.54,wing-.36],3);
      wall([-core,-b],[-a,-b],y,Y,sill,head,[.36,wing-.54],3);
      wall([-a,f],[-core,f],y,Y,sill,head,[.33,wing-.41],3);
      wall([entry,f],[k,f],y,Y,sill,head,[.45,wing-.44],3);
    }
    if(rowPlan){
      // Looking south from the school exposes the backs of alternating
      // rows. Give the stair, small service window and living room their
      // own proportions. Keep the tall light clear of the floor slab.
      const mode=rowPlan.rear;
      const west=mode===1?.91:1.43,east=mode===2?1.79:.74;
      const stair=mode===3,wide=mode===0||mode===2;
      wall([core,-b],[west,-b],y,Y,y+(j&&wide?.589:.778),head,
        [.463,core-west-(wide?.217:.568)],wide?4:3);
      if(mode===1&&j===2){
        block((west-east)/2,y,-b+.105,west+east,fh,.21);
      }else{
        const half=stair?.562:.384,mid=(west+east)/2;
        wall([west,-b],[-east,-b],y,Y,y+(stair?.388:1.33),y+(stair?2.681:2.192),
          [mid-half,mid+half],stair?2:1);
      }
      const span=core-east;
      wall([-east,-b],[-core,-b],y,Y,y+(mode===2?1.165:.812),head,
        [mode===1?.34:.573,span-(mode===3?.934:.468)],mode===1?4:mode===2?2:3);
      // Returned corners and a projecting wash over the deeper windows.
      if(j){
        block((west+core)/2,y+.225,-b-.068,core-west-.114,.095,.193,white,'white');
        if(mode!==1)block(-(east+core)/2,y-.086,-b-.053,span+.065,.131,.137,grey,'white');
      }
    }else{
      wall([core,-b],[1.24,-b],y,Y,sill,head,[.46,core-1.69],3);
      wall([1.24,-b],[-1.24,-b],y,Y,y+1.08,head,[.71,1.77],2);
      wall([-1.24,-b],[-core,-b],y,Y,sill,head,[.41,core-1.71],3);
    }
    const terrace=design&&j===2;
    for(const side of [-1,1]){
      const stops=side>0?[f,.4,-2.96,-b]:terrace?[-b,-2.96,.4]:[-b,-2.96,.4,f];
      for(let i=0;i<stops.length-1;i++){
        const span=Math.abs(stops[i+1]-stops[i]);
        if(road&&side*hand>0&&!(loggia&&j===1&&i===2)){
          block(side*(a-.105),y,(stops[i]+stops[i+1])/2,.21,H-y,span);
          continue;
        }
        if(serviceWing&&side<0&&i<2){
          if(i===0||j!==1){
            // Blank side wall above the small red-tiled service door.
            block(-a+.105,y,(stops[i]+stops[i+1])/2,.21,H-y,span);
          }else{
            wall([-a,stops[i]],[-a,stops[i+1]],y,H,y+1.433,y+2.051,[1.359,1.998],1,false,'vent');
          }
          continue;
        }
        if(loggia&&side<0&&i===2){
          if(j===1){
            block(-a+loggia/2,y,.295,loggia,fh,.21);
            wall([-a+loggia,.4],[-a+loggia,f],y,Y,y+.091,head,[.682,span-.429],3,true);
          }else{
            wall([-a,.4],[-a,f],y,Y,y+.39,head,[2.033,span-.331],3);
          }
        }else if(rowPlan&&side<0&&i===1&&rowPlan.rear!==1){
          // A short obscured light under the service landing, along
          // the narrow passage where the next house is very close.
          wall([-a,stops[i]],[-a,stops[i+1]],y,Y,y+1.379,y+2.16,[1.151,2.013],1);
        }else{
          wall([side*a,stops[i]],[side*a,stops[i+1]],y,Y,i===1?y+1.26:sill,
            head,i===1?[1.1,span-1.1]:[.65,span-.65],i===1?2:3);
        }
      }
    }
    if(feature)continue;
    // Wrap the broad front window around a narrow corner post.
    const shaded=style===5&&j===2;
    const bayHead=shaded?y+2.399:Math.min(head,H-.29);
    const setBack=shaded?.683:rowPlan?[.26,.455,.17,.365][rowPlan.rear]:design?.variant%3===0?.32:.118;
    const baySill=shaded?y+.593:design?.variant%4===1&&j>0?y+.46:sill;
    // Keep the two filmed bays and their blinds unaltered. Other houses
    // have either one hinged end light above ground or all leaves shut.
    const openFloor=seed%5<2?1:seed%5===2?2:-1;
    const leaf=design&&!junction?(j===openFloor?'open':'fixed'):null;
    wall([k,b],[a,b],y,H,baySill,bayHead,[shaded?setBack:.31,a-k-setBack],design?.lights??4,false,leaf);
    wall([a,b],[a,f],y,H,baySill,bayHead,[setBack,1.885],2);
    if(design&&!shaded){
      // A projecting sill and painted pilasters frame the wraparound window.
      const trim=design.variant%3===0?grey:white;
      block((k+a)/2,baySill-.115,b+.034,a-k,.095,.124,trim,'white');
      block(a+.038,baySill-.115,(b+f)/2,.127,.095,b-f,trim,'white');
      if(design.variant%3!==1){
        for(const u of [k+.12,a-setBack/2])
          block(u,y,b+.047,u>a-.4?setBack*.94:.22,H-y-.084,.107,trim,'white');
      }
      if(j<2&&design.variant%2===1)
        block((a+k)/2,H-.194,b+.047,a-k+.173,.096,.132,trim,'white');
    }
    block(k+.105,y,(b+f)/2,.21,H-y,b-f);
    if(j>0){
      block((k+a)/2,y-.074,b+.026,a-k+.052,.123,.059,white,'white');
      block(a+.026,y-.074,(b+f)/2,.059,.123,b-f,white,'white');
    }
    if(street&&!junction&&j===1&&(street.rail==='closed'||street.cover==='clay')){
      // Continue the outermost porch column through the rendered parapet
      // to carry the heavier additions. Keep clear of the rail and panes.
      const u=-a+.215,v=f+1.637;
      block(u,y+.79,v,.154,fh-.96,.154,white,'white');
      block(u,Y-.287,v,.214,.118,.214,grey,'white');
    }
    if(terrace){
      // The third storey steps back almost six metres. Full-height doors
      // face the outdoor room, with another window in the inside return.
      wall([-a,.4],[k,.4],y,Y,y+.106,head,[.34,a+k-.42],5,true);
      wall([k,.4],[k,f],y,Y,sill,head,[.56,3.12],3);
      const left=-a+.06,right=k,span=right-left,mid=(left+right)/2;
      const edge=b-.295,run=edge-.4;
      block(mid,y-.172,.4+run/2,span,.188,run,grey,'white');
      upperTerrace({plan:design,left,right,edge,y,fh,dx,wall,block,P,N,lin,x,z,buf,rng,seed,junction,style});
      continue;
    }
    // Sliding terrace doors and the narrow sheltered entry or stair light.
    const outer=core-(j?loggia:0);
    wall([-outer,f],[-1.18,f],y,Y,y+(j?.105:.63),head,[.255,outer-1.475],j&&loggia?3:4,!!j);
    if(j)wall([-1.18,f],[entry,f],y,Y,y+.56,head,[.476,entry+.751],2);
    else{
      const center=(entry-1.18)/2;
      block(center,0,f-.194,entry+1.18,fh,.28);
      block(center,0,f-.036,1.405,2.53,.105,aluminium,'metal');
      block(center,.068,f+.029,1.282,2.363,.053,'#564339','metal');
      for(const s of [-1,1]){
        block(center+s*.31,.18,f+.068,.531,1.82,.031,'#3d3129','metal');
        block(center+s*.078,.924,f+.119,.033,.405,.104,'#c49245','metal');
      }
      block(center,2.127,f+.063,1.23,.247,.025,'#426362','metal');
      for(let i=0;i<6;i++)block(center+(i-2.5)*.205,2.117,f+.089,.019,.269,.023,aluminium,'metal');
      if(!rowPlan)for(let i=0;i<3;i++)block(center,foundation,f+.6+i*.153,1.79,
        -foundation*(1-i/3),1.2+i*.306,grey);
    }

    if(j&&!junction){
      // White box balcony with returned parapets, coping, rail and brackets.
      const left=loggia?-core-.244:-core+.06,right=-1.024,mid=(left+right)/2,span=right-left;
      const edge=b-.35;
      if(loggia){
        const end=-a+loggia;
        block((left+end)/2,y-.186,(f+.4)/2,end-left,.215,f-.4);
        block(left+.044,y-.259,(edge+.4)/2,.198,.087,edge-.4,white,'white');
        block(left+.049,y-.134,(edge+.4)/2,.215,.113,edge-.4,grey,'white');
      }
      block(mid,y-.186,(edge+f)/2,span,.215,edge-f);
      if(rowPlan?.lowerIron){
        openRailing({block,P,N,buf,lin,x,z,left,right,y,f,edge,returnAt:loggia ? .4 : f});
        continue;
      }
      block(mid,y+.01,edge-.065,span,.714,.13);
      block(mid,y+.724,edge-.065,span+.066,.075,.182,white,'white');
      const infill=rowPlan?.glazed;
      if(infill){
        const roof=y+fh-.172;
        // A glazed loggia closes both exposed edges of the lower terrace.
        wall([left,edge],[right,edge],y+.789,roof,y+.848,roof-.087,[.085,span-.085],4);
        wall([left,f],[left,edge],y+.789,roof,y+.848,roof-.087,[.085,edge-f-.085],2);
        block(right-.066,y+.789,(edge+f)/2,.132,roof-y-.789,edge-f);
      }else if(plan)gardenVeranda({style,j,block,point:P,buf,x,z,lin,left,right,edge,f,fh,y,rng});
      else block(mid,y+1.005,edge-.065,span,.045,.046,aluminium,'metal');
      for(const u of [left+.065,right-.065]){
        block(u,y+.01,(edge+f)/2,.13,.714,edge-f);
        block(u,y+.724,(edge+f)/2,.182,.075,edge-f,white,'white');
        if(plan||infill)continue;
        block(u,y+1.005,(edge+f)/2,.044,.045,edge-f,aluminium,'metal');
        block(u,y+.795,f+.14,.033,.216,.033,aluminium,'metal');
      }
      if(!plan&&!infill)for(let i=0;i<=4;i++)block(left+.065+i*(span-.13)/4,y+.795,edge-.065,.034,.231,.034,aluminium,'metal');
      if(!plan&&!infill&&r()<.46){
        const s=mid+(r()<.5?.851:-.851);
        block(s,y+.669,edge-.243,1.39,.063,.267,grey,'white');
        dquPlants({s:s*mirror,y:y+.732,d:edge-.242,w:1.32,point:(u,h,v)=>P(mirror*u,h,v),
          buf,x,z,dx,dz,rng,seed:wallSeed(seed,61,j)});
      }
    }
  }
  if(feature){
    gardenNo2({x,z,box,block,P,N,a,b,k,f,fh,foundation,buf,lin,rng,seed,mats,cv,tx,
      glassUV,pane,condenser});
  }else{
    // Portico roof ties into the first balcony. Smooth columns with a base
    // and capital distinguish the entrance from the tiled living-room bay.
    block(-.19,fh-.203,f+.92,1.91,.223,1.84,white,'white');
    for(const u of [-core+.215,-1.13,entry-.138]){
      block(u,foundation,f+1.637,.258,fh-foundation-.17,.258,white,'white');
      for(const h of [foundation,fh-.353])
        block(u,h,f+1.637,.324,h===foundation?.219-foundation:.166,.324,grey,'white');
    }
    // Visitor bell on the sheltered face, paired overhead light fittings.
    block(entry-.109,1.228,f+.033,.108,.196,.081,aluminium,'metal');
    block(entry-.109,1.252,f+.079,.046,.046,.017,grey,'metal');
    for(const u of [-.653,.197]){
      block(u,fh-.258,f+.69,.193,.056,.193,aluminium,'metal');
      block(u,fh-.275,f+.69,.142,.018,.142,'#fff1c2','white');
    }
    if(junction){
      junctionTerraces({style,block,lin,P,N,buf,x,z,fh,a,b,k,f,foundation,glassUV,seed});
    }else if(plan){
      gardenPorch({style,block,point:P,buf,x,z,lin,foundation,fh,f,b,a,k,entry,core});
    }
  }
  if(design&&!feature){
    // Actual depth at the eaves is visible from the street. Narrow shadow
    // bands wrap the projecting room and continue along the return walls.
    for(const [h,d,w,c] of [[high-.34,.14,.082,grey],[high-.24,.22,.14,white],
      [high-.1,.325,.062,white]]){
      // The cap follows the return through the terrace, leaving the sky
      // above the outdoor room completely clear on the open houses.
      // The outer and inside corners meet edge-to-edge. Taking the
      // horizontal strip across the inside return would double its top.
      block((k-a)/2-d,h,.4+d/2,a+k,w,d,c,'white');
      block(k-d/2,h,(.4+b)/2,d,w,b-.4,c,'white');
      for(const side of [-1,1]){
        const v=side===1?b:.4;
        block(side*(a+d/2),h,(v-b)/2,d,w,b+v,c,'white');
      }
      block(0,h,-b-d/2,2*(a+d),w,d,c,'white');
      // The corner villa has its own deeper stepped cap over the blind.
      if(style!==5)
        block((a+k)/2,h,b+d/2,a-k+2*d,w,d,c,'white');
    }
  }
  if(rowPlan){
    // The end of the upper terrace bears on a capped masonry pier or
    // on the wall of an enclosed loggia. Leave a clear span above the
    // entrance where the second-storey balcony ends short.
    if(!rowPlan.glazed){
      const foot=fh+(rowPlan.lowerIron?.17:.789);
      const u=-a+.161,v=b-.451,top=2*fh-.17;
      block(u,foot,v,.194,top-foot,.194,white,'white');
      block(u,top-.133,v,.263,.134,.266,grey,'white');
      if(rowPlan.piers&&!loggia){
        const r=-1.125;
        block(r,foot,v,.187,top-foot,.187,white,'white');
        block(r,top-.133,v,.256,.134,.258,grey,'white');
      }
    }
    if(rowPlan.rear!==3&&rowPlan.variant%3!==1){
      const y=(rowPlan.rear===0?1:2)*fh;
      // Reflect the same mounting hardware onto the service wall.
      const rear=(u,h,d,...args)=>block(u,h,-d,...args);
      const metal=(u,h,d,w,H,D,c=aluminium)=>rear(u,y+h,d,w,H,D,c,'metal');
      condenser({metal,block:rear,paint:white,stone:grey,dark:aluminium,lin,
        u:rowPlan.rear===2?-.23:.29,d:b+.252,y,edge:b-.043});
    }
    if(rowPlan.collector){
      // The ridge runs across the back arm. Each rack tilts towards
      // geographic south, even on the opposite side of the street.
      const rearRun=(b+.476+.77)/2,center=.77-rearRun;
      gardenCollector({box,buf,lin},x,base+high+.097+rowPlan.rise,z+front*center,
        0,1.36,rowPlan.rise/rearRun,a+.476-rearRun);
    }
  }
  // Collect the eaves at the blank rear corners, clear of the windows.
  for(const side of [-1,1]){
    const u=side*(a-.22);
    block(u,foundation,-b-.061,.079,high-foundation,.077,grey,'white');
    for(let j=0;j<6;j++)block(u,.51+j*1.55,-b-.058,.097,.052,.115,aluminium,'metal');
  }

  // Slopes are mapped in metres along each eave. Round terracotta covers
  // follow the four hips in 3D and meet the short horizontal ridge.
  const red=design?.red??[1.05,.745+r()*.111,.65],clay=lin('#995449');
  function ridge(A,B){
    const X=B[0]-A[0],Y=B[1]-A[1],Z=B[2]-A[2],w=Math.hypot(X,Z),len=Math.hypot(w,Y);
    if(w<.001)return;
    const side=[Z/w,0,-X/w],top=[-Y*X/(w*len),w/len,-Y*Z/(w*len)];
    const start=ceramic.nv;
    for(let i=0;i<=8;i++){
      const q=i*Math.PI/4,n=side.map((v,k)=>v*Math.cos(q)+top[k]*Math.sin(q));
      for(const p of [A,B])
        ceramic.v(...P(...p.map((v,k)=>v+n[k]*.093)),...N(...n),0,0,...clay);
      const j=start+2*i;
      if(i)ceramic.tri(j-2,j-1,j,j,j-1,j+1);
    }
  }
  function hip(L,R,D,F,h,rise){
    const w=R-L,d=F-D,half=Math.min(w,d)/2;
    const corners=[[L,F],[R,F],[R,D],[L,D]],H=h+rise;
    const foot=corners.map(([u,v])=>[u,h,v]);
    const peak=corners.map(([u,v])=>[u+(u===L?half:-half),H,v+(v===D?half:-half)]);
    block((L+R)/2,h-.135,(F+D)/2,w,.13,d,white,'white');
    block((L+R)/2,h-.049,(F+D)/2,w+.02,.049,d+.02,'#994634','white');
    for(let i=0;i<4;i++){
      const j=(i+1)%4,A=foot[i],B=foot[j],U=peak[i],V=peak[j];
      const length=i%2?d:w,slant=Math.hypot(half,rise),s=rise/slant/length;
      const n=N((A[2]-B[2])*s,half/slant,(B[0]-A[0])*s);
      const t=tile.nv;
      for(const [p,u,v] of [[A,0,0],[B,length,0],[V,length-half,slant],[U,half,slant]])
        tile.v(...P(...p),...n,u/2.27,v/2.27,...red);
      tile.tri(t,t+1,t+2);
      if(length>2*half+.001)tile.tri(t,t+2,t+3);
      ridge(A,U);
    }
    ridge(peak[0],peak[2]);
  }
  if(design){
    if(rowPlan?.arch)porchArch({entry,f,fh,block,P,N,buf,x,z,lin});
    if(serviceWing)gardenService({a,fh,block,P,N,x,z,lin,buf,foundation});
    gardenRowRoof({a,b,k,high,ceramic,lin,P,N,tile,ridge,red,rowPlan:design,matchPitch:!!street});
    return;
  }
  hip(-a-.476,a+.476,-b-.476,f+.483,high+.097,2.15);
  hip(k-.37,a+.37,f-2.56,b+.412,low+.097,1.12);
}
