// Renovation variants for the eleven neighbouring homes along 18th Street.
// The assignment is illustrative. Dimensions are local to each villa, +v out.
//                wing   covering     outer drip   trim       entrance arch
const porches=[
  ['left',  'stone',    8.32, '#66796c',true],
  ['right', 'glass',    8.25, '#4b524f'],
  ['left',  'pergola',  8.43, '#625042'],
  ['entry', 'glass',    7.31, '#536760'],
  ['right', 'stone',    8.42, '#8b887d'],
  ['left',  'glass',    8.08, '#dadad0'],
  ['right', 'pergola',  8.15, '#434946',true],
  ['left',  'stone',    7.83, '#b49e81'],
  ['entry', 'pergola',  7.46, '#5c4639'],
  ['left',  'glass',    8.43, '#354d4b'],
  ['right', 'stone',    8.12, '#52605a']
];

export function gardenPorch({style,block,point,buf,x,z,lin,foundation,fh,f,b,a,k,entry,core}){
  if(!porches[style])return;
  const [wing,roof,edge,trim,arched]=porches[style];
  const wall=lin('#edeae2'),cap=lin('#faf9f1'),shadow=lin('#c3bfb3'),frame=lin(trim);
  const top=Math.min(3.033,fh-.127),pier=f+1.637;
  const p=-1.13,q=entry-.138,c=(p+q)/2;
  const end=Math.min(4.63,a-.05);
  const [L,R,start]=wing==='left'?[Math.max(-4.63,-core+.05),p+.136,pier+.114]:
    wing==='right'?[k+.036,end,b-.015]:[p-.14,q+.14,pier+.139];
  const w=R-L,u=(R+L)/2,d=edge-start,v=(start+edge)/2;
  const uv=[[0,0],[1,0],[1,1],[0,1]];

  // Mouldings wrap the piers just below their existing square capitals.
  for(const s of [-core+.215,p,q]){
    block(s,2.746,pier,.3,.062,.3,cap,'white');
    block(s,2.713,pier,.279,.034,.279,arched?shadow:frame,'metal');
    block(s,.218,pier,.287,.057,.287,cap,'white');
  }
  if(arched){
    // A shallow elliptical soffit, solid spandrels and a raised archivolt.
    const [X,,Z]=point(0,0,1),nx=X-x,nz=Z-z;
    const [U,,V]=point(1,0,0);
    const front=[nx,0,nz],back=[-nx,0,-nz],T=buf('white',x,z);
    const radius=(q-p)/2-.121,near=pier+.146,far=pier-.126;
    let prev;
    for(let i=0;i<=14;i++){
      const theta=Math.PI*(i/14-.5),s=c+radius*Math.sin(theta);
      const h=2.169+.524*Math.cos(theta);
      if(prev){
        const [r,g]=prev,ds=s-r,dh=h-g,len=Math.hypot(ds,dh);
        const side=(v,H)=>[point(r,g,v),point(s,h,v),point(s,H,v),point(r,H,v)];
        T.quad(...side(near,2.964),front,uv,wall);
        T.quad(...side(far,2.964),back,uv,wall);
        T.quad(point(r,g,near),point(s,h,near),point(s,h,far),point(r,g,far),
          [(U-x)*dh/len,-ds/len,(V-z)*dh/len],uv,shadow);
        T.quad(point(r,g,near+.008),point(s,h,near+.008),
          point(s,h+.086,near+.008),point(r,g+.086,near+.008),front,uv,cap);
      }
      prev=[s,h];
    }
    block(c,2.646,near,.146,.208,.094,cap,'white');
    for(const s of [p,q])block(s,2.113,pier,.335,.083,.333,wall,'white');
  }else{
    block(c,2.799,pier+.138,q-p+.31,.165,.119,wall,'white');
    block(c,2.785,pier+.186,q-p+.297,.036,.053,shadow,'white');
  }
  if(wing!=='right'){
    // Projecting sunshade with a thin metal drip edge.
    const lip=style%2?.293:.19;
    block((k+end)/2,2.543,b+lip/2-.011,end-k,.092,lip,cap,'white');
    block((k+end)/2,2.619,b+lip-.021,end-k,.034,.047,frame,'metal');
  }
  if(d<.35||w<.6)return;
  const stone=roof==='stone',slats=roof==='pergola';
  const foot=edge-.224,offset=stone?.182:.139;
  const underside=top-(stone?.279:.202);
  for(const s of [L+offset,R-offset]){
    const post=stone?.261:slats?.104:.078;
    block(s,foundation,foot,post,underside-foundation,post,
      stone?wall:frame,stone?'white':'metal');
    block(s,foundation,foot,post+.072,.186-foundation,post+.072,shadow,'white');
    block(s,underside-.121,foot,post+.069,.126,post+.069,stone?cap:frame,stone?'white':'metal');
  }
  if(stone){
    block(u,underside,v-.029,w-.108,.184,d-.058,wall,'white');
    block(u,top-.095,v-.017,w-.062,.043,d-.034,frame,'metal');
    block(u,top-.052,v,w,.052,d,cap,'white');
    block(u,underside-.057,foot,w-.19,.058,.241,shadow,'white');
    for(const s of [L+.271,R-.271]){
      block(s,underside+.052,edge-.052,.066,.076,.04,shadow,'metal');
    }
    return;
  }

  // Two transverse beams seat the longitudinal rafters. Open bays admit
  // afternoon sun on the trellises, others have reflective smoke glass.
  for(const t of [start+.036,foot])block(u,underside,t,w,.113,.105,frame,'metal');
  const bays=slats?Math.ceil(w/.38):Math.ceil(w/.79),step=(w-.078)/bays;
  const glass=slats?null:buf('foyer',x,z);
  for(let i=0;i<=bays;i++){
    const s=L+.039+step*i;
    block(s,top-.098,v,.062,.098,d,frame,'metal');
    if(glass&&i){
      const h=top-.024;
      glass.quad(point(s-step,h,start),point(s,h,start),point(s,h,edge-.025),
        point(s-step,h,edge-.025),[0,1,0],uv,style===3?[.45,.61,.53]:[.51,.62,.63]);
    }
  }
  if(glass){
    for(const t of [start+.025,v,edge-.025])block(u,top-.079,t,w,.071,.05,frame,'metal');
    block(u,top-.151,edge-.048,w,.077,.096,frame,'metal');
  }
}
