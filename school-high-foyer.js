// CA film, 01:23. Fit the asymmetric corridor to the gaps between the
// shared doors. All the trim and props reuse the room's existing batches.
export function highFoyer(W){
  const {box,panel}=W,steel='#a7b2ae',tile='#bca48c';
  for(const z of [-1.15,-5.04,-8.9]){
    // Dark glazing on the classroom side. Retain the existing mullion and
    // transom, with an extra horizontal bar running through the tall lights.
    panel('hallPanes',-2.224,1.243,z,1.396,1.624,Math.PI/2,'#54727c');
    panel('hallPanes',-2.22,1.245,z,1.39,.562,Math.PI/2,'#3d555e');
    box('plain',-2.211,1.802,z,.079,.043,1.419,'#e5e4db');
    for(const s of [-1,1]){
      box('plain',-2.207,1.244,z+s*.693,.079,1.622,.041,'#dbdacf');
      box('plain',2.275*s,.004,z,.044,.135,1.964,tile);
    }
    // Opposite railing returns into the pier in the centre bay.
    const end=z===-5.04?-.529:-.887;
    box('metal',2.018,.988,z+(.887+end)/2,.052,.05,.887-end,steel);
    for(const p of [end+.123,.764]){
      box('metal',2.018,.814,z+p,.032,.181,.032,steel);
      box('metal',2.162,.814,z+p,.293,.032,.032,steel);
    }
  }
  box('plain',2.114,.002,-5.727,.444,3.268,.316,'#f5f0e3');
  box('plain',2.109,.004,-5.727,.482,.131,.342,tile);
  // A small round wall fitting silhouetted on the near face.
  box('plain',2.018,1.826,-5.542,.105,.241,.058,'#35383b');
  for(let i=0;i<4;i++)box('metal',2.018,1.797,-5.487,.083,.202,.073-i*.004,'#433a38',0,0,i*Math.PI/4);
  box('metal',2.018,1.883,-5.444,.032,.032,.019,steel,0,0,.785);
  satchel(W,1.866,-4.562,'#344767','#ab5e3f');
  satchel(W,1.889,-1.565,'#562f41','#c49869');
  broadleaf(W);
}

function satchel({box,plane},x,z,cloth,trim){
  const web='#242838';
  plane('plain',x,.009,z,.343,.422,'#998e80');
  box('plain',x,.015,z,.232,.409,.354,cloth);
  box('plain',x,.393,z,.191,.069,.302,cloth);
  box('plain',x-.122,.055,z,.093,.209,.301,web);
  box('plain',x-.168,.225,z,.017,.018,.296,trim);
  box('plain',x-.172,.132,z,.01,.042,.083,'#e6dabe');
  for(const s of [-1,1]){
    box('plain',x,.452,z+s*.057,.027,.062,.024,web);
    box('plain',x+.122,.056,z+s*.108,.051,.332,.043,web,0,0,-.135);
  }
  box('plain',x,.497,z,.027,.023,.123,web);
}

// Fold each two-sided blade over its midrib. The stems and pot are the
// only boxes and cylinders. Keep the CA door's approach clear.
export function broadleaf({box,cyl,buf,lin},x=1.746,z=-5.159){
  cyl('plain',x,.009,z,.222,.003,'#998e80',10);
  cyl('plain',x,.012,z,.166,.357,'#ac6145',10,.225);
  cyl('plain',x,.345,z,.238,.058,'#d19169',10);
  cyl('plain',x,.4,z,.205,.01,'#4e4437',10);
  const leaves=buf('plain'),colors=['#446b39','#6c8c3f','#74994d','#51864d'].map(lin);
  for(let i=0;i<4;i++){
    const X=x+.084*Math.sin(4*i),Y=.944+i*.196,Z=z+.068*Math.cos(4*i);
    box('plain',X,.405,Z,.029,Y-.405,.025,'#637039');
    for(let j=0;j<7;j++){
      const a=i*1.218+j*.8976,s=Math.sin(a),c=Math.cos(a);
      const length=.366+.089*Math.cos(17*a),h=.105+.115*Math.sin(a*3);
      const v=(u,y,w,ny,col)=>leaves.v(X+length*u*c-w*s,Y+y,Z+length*u*s+w*c,0,ny,0,0,0,...col);
      for(const ny of [-1,1]){
        const col=colors[(i+j)%4],tip=v(1,h-.11-.098*Math.cos(a*19),0,ny,col);
        const root=v(0,0,0,ny,col),mid=v(.51,h,0,ny,col);
        const l=v(.47,h-.049,-.081,ny,colors[(i+j+1)%4]),r=v(.47,h-.049,.081,ny,col);
        leaves.tri(root,mid,l,mid,tip,l,root,r,mid,mid,r,tip);
      }
    }
  }
}

// CA 00:37.95 and 00:53.6. Estimated fit in the empty bay between the
// stairwell and classroom. Reuse the first railing, planter and light map.
export function discussionBay(W){
  const {box,cyl,panel,plane}=W;
  const b=(...args)=>box('plain',...args),chalk='#eeeade',iron='#36393c',silver='#a4a9a4';
  plane('plain',5.27,0,-2.93,5.86,4.94,'#d5cbbb');
  b(5.28,3.27,-2.93,5.94,.12,4.94,chalk);
  b(8.2,0,-2.93,.12,3.27,4.94,chalk);
  for(const z of [-.52,-5.34]){
    b(5.28,0,z,5.93,3.27,.12,chalk);
    b(5.28,.002,z,5.93,.134,.16,'#bca48c');
    for(const x of [4.09,6.95]){
      const v=z< -3?-3.98:-1.68;
      b(x,3.16,v,1.21,.11,.22,silver);
      box('glow',x,3.14,v,1.186,.023,.188,'#fffced');
    }
  }
  // Keep the 1.35 m entry open. The narrow safety bands and pull give
  // clear glass a physical edge without a transparent rendering pass.
  b(2.4,0,-.16,.12,3.33,.74,chalk);
  b(2.4,0,-4.96,.2,3.33,.99,chalk);
  b(2.4,2.59,-2.49,.12,.681,4.07,chalk);
  for(const z of [-4.46,-3.81,-2.46,-1.51,-.56])
    b(2.4,0,z,.062,2.59,.043,silver);
  for(const [z,d] of [[-4.135,.65],[-1.51,1.9]]){
    b(2.4,.006,z,.063,.073,d,silver);
    b(2.4,1.321,z,.015,.049,d,'#ea829e');
  }
  // Door open inwards against the fixed side panel.
  b(2.5,.005,-1.86,.042,.09,1.21,silver);
  b(2.5,1.329,-1.86,.016,.049,1.21,'#ed94ac');
  b(2.5,.09,-1.25,.018,2.5,.017,silver);
  cyl('metal',2.588,.72,-1.356,.019,.473,silver,8);
  for(const y of [.78,1.1])box('metal',2.543,y,-1.356,.097,.022,.022,iron);
  // Frosted cross lights on a dark frame. No guessed room numbers.
  for(const [x,z,a] of [[8.13,-2.9,-Math.PI/2],[5.32,-.59,Math.PI]]){
    const pane=(u,y,w,h,d,col,m='plain')=>panel(m,x+Math.cos(a)*u+Math.sin(a)*d,y,
      z-Math.sin(a)*u+Math.cos(a)*d,w,h,a,col);
    pane(0,.98,3.97,1.824,0,iron);
    for(let i=-2;i<=2;i++){
      pane(i*.78,1.03,.742,1.13,.005,i%2?'#9facae':'#b8c2c6','hallPanes');
      pane(i*.78,2.21,.742,.55,.005,'#d0dadd','hallPanes');
    }
  }
  // Low fan of foliage visible beside the rear glazing. Keep the
  // centre aisle clear and echo the pale wall plan at the entrance.
  const X=7.59,Z=-4.77;
  cyl('plain',X,.003,Z,.158,.369,'#874536',9,.223,2);
  cyl('plain',X,.373,Z,.211,.006,'#4d4234',9,.211,2);
  for(let i=0;i<9;i++){
    const a=i*2.4,t=.26+.093*i;
    W.beam('plain',W.V(X,.37,Z),W.V(X+.413*Math.sin(a),.91-.195*t,Z+.413*Math.cos(a)),
      .115,.027,i%2?'#427044':'#6c8941',true);
  }
  panel('plain',3.59,1.16,-5.276,.594,.82,0,'#faf2d7');
  panel('plain',3.59,1.932,-5.272,.568,.029,0,'#b87d58');
  for(const d of [-1,1])for(let i=0;i<5;i++)
    panel('plain',3.59+d*.144,1.204+i*.142,-5.27,.201,.116,0,i===2?'#e5c286':'#82ae94');
  for(const x of [4.28,6.82]){
    const z=-1.82;
    cyl('plain',x,.705,z,.674,.051,'#e0bc8b',16);
    cyl('plain',x,.648,z,.625,.057,iron,12,.625,1);
    for(const s of [-1,1])for(const t of [-1,1])
      b(x+s*.328,0,z+t*.328,.055,.65,.055,iron,0,Math.PI/2,0,true);
    for(const a of [Math.PI/2,-Math.PI/2,0]){
      const S=Math.sin(a),C=Math.cos(a);
      const part=(u,y,v,w,h,d,c,tilt=0,open=false)=>b(x+u*C+v*S,y,z-u*S+v*C,w,h,d,c,a,tilt,0,open);
      part(0,.418,.854,.432,.047,.43,'#a9a5a0');
      part(0,.443,1.067,.416,.38,.041,'#b9b7ae',.14);
      for(const s of [-1,1])for(const t of [-1,1])
        part(.175*s,.002,.85+.178*t,.027,.42,.027,iron,Math.PI/2-.083*t,true);
    }
    plane('plain',x+.055,.758,z-.35,.31,.235,'#fffdf8');
    for(let i=0;i<5;i++)plane('plain',x+.055,.76,z-.414+i*.028,.242,.006,'#85918c');
  }
}
