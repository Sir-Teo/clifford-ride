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
function broadleaf({box,cyl,buf,lin}){
  const x=1.746,z=-5.159;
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
