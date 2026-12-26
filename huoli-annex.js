// Unnamed L on the way from the covered yard to 活力花园. See docs/huoli-annex.md.
// Match the geometry, including the re-entrant corner, independently of the
// number of records inserted earlier by other reconstructions.
const ring=[1860,-8250,1860,-8070,1980,-8070,1980,-7810,2140,-7810,2140,-8250];
export const isHuoliAnnex=b=>b?.[0]===5&&b[1]===5&&b[2]===1&&b[3]===''&&b[5]===0&&
  b[4]?.length===ring.length&&ring.every((n,i)=>b[4][i]===n);

export function blocksHuoliAnnex({x,z,k}){
  if(k>2)return false;
  const pad=k===2 ? .65 : 1.45;
  return x>214-pad&&x<220.2+pad&&z> -791-pad&&z< -782+pad;
}

const plaster='#e6e0d1',coping='#f3eedf',cement='#b8b4a9',slate='#646964',
      shade='#394443',frame='#929c94',dark='#202e30';
const glass=['#9faeb7','#72889a','#d9dace','#859b93','#b8bbad'];

// Local x follows the wall, local depth increases outwards.
function face({ground,box,buf,lin},[x,z],[u,v]){
  const L=Math.hypot(u-x,v-z),dx=(u-x)/L,dz=(v-z)/L,angle=Math.atan2(-dz,dx);
  const pt=(s,y,r)=>[x+s*dx-r*dz,y,z+s*dz+r*dx];
  const grade=s=>ground(x+s*dx,z+s*dz);
  const block=(s,y,r,w,h,d,c,m='plain')=>box(m,...pt(s,y,r),w,h,d,c,angle);
  const plane=(s,y,r,w,h,c,m='plain',across=w/3,up=h/3)=>{
    const a=s-w/2,b=s+w/2,[X,,Z]=pt(s,y,r);
    buf(m,X,Z).quad(pt(a,y,r),pt(b,y,r),pt(b,y+h,r),pt(a,y+h,r),
      [-dz,0,dx],[[0,0],[across,0],[across,up],[0,up]],lin(c));
  };
  function opening(s,y,w,h,panes,tint){
    plane(s,y,.05,w+.14,h+.14,dark);
    plane(s,y+.07,.088,w,h,tint,'foyer',panes,1);
    block(s,y-.075,.115,w+.35,.105,.29,cement);
    // Roller shades sit inside the transom and leave a dark reveal at the jamb.
    const key=Math.abs(Math.round(s*97+y*53+x*41+z*29));
    if(w>1.6&&key%11<4){
      const drop=.47+(key%7)*.145;
      const cloth=['#8f9b93','#6e807c','#a9aba1'][key%3];
      plane(s,y+h+.005-drop,.107,w-.13,drop,cloth);
      block(s,y+h-.022-drop,.118,w-.09,.036,.035,frame,'metal');
      for(let i=1;i<panes;i++)
        block(s+w*(i/panes-.5),y+h+.005-drop,.129,.041,drop,.04,dark,'metal');
    }
    block(s,y+h-.34,.139,w+.08,.048,.068,frame,'metal');
  }
  function door(s,h=2.92,covered=false){
    const y=grade(s)+.13;
    block(s,y-.47,.24,3.72,.47,.56,'#90877b');
    block(s,y,.045,3.46,h,.13,shade);
    plane(s,y+.06,.13,3.24,h-.14,'#b9c2b8','foyer',4,1);
    for(const a of [-.83,0,.83])block(s+a,y,.16,.065,2.34,.09,frame,'metal');
    for(const a of [-.11,.11]){
      block(s+a,y+.76,.24,.04,.62,.045,'#c6beaa','metal');
      for(const h of [.8,1.31])block(s+a,y+h,.18,.04,.04,.11,frame,'metal');
    }
    block(s,y+2.28,.16,3.31,.085,.09,frame,'metal');
    if(!covered)block(s,y+h+.02,.25,3.89,.12,.54,cement);
  }
  function vent(s,y,w,h,r=0){
    block(s,y,r+.041,w,h,.093,dark);
    const count=Math.ceil(h/.14);
    for(let i=0;i<count;i++)
      block(s,y+(i+.5)*h/count,r+.11,w-.07,.047,.108,frame,'metal');
  }
  return {L,grade,plane,block,opening,door,vent};
}

// The east front reads as deep, continuous shelves, interrupted by a
// vertical service bay at the change in width of the roof.
function street({block,plane,opening,door,vent},lo,pitch){
  for(const [a,n,w] of [[1.04,6,3.85],[27.75,4,3.77]]){
    const len=n*w,mid=a+len/2;
    for(let f=0;f<5;f++){
      const y=lo+f*pitch,cut=f===0&&a<10?3:0;
      const width=len-cut*w;
      plane(mid+cut*w/2,y+.07,.028,width,pitch-.07,shade);
      for(let j=cut;j<n;j++){
        const s=a+(j+.5)*w;
        if(!f&&a>10&&j===1){door(s);continue}
        opening(s,y+.6,w-.45,1.89,3,glass[(j*3+f*2+Math.floor(j/3))%5]);
      }
      block(mid,y+pitch-.29,.34,len+.41,.29,.76,cement);
      block(mid,y+pitch-.18,.74,len+.47,.234,.166,coping);
      block(mid,y+pitch-.24,.72,len+.39,.055,.092,slate);
    }
    for(let j=0;j<=n;j++){
      const start=a<10&&j<3?lo+pitch:lo;
      block(a+j*w,start,.16,j===0||j===n ? .36 : .18,lo+pitch*5-start,.35,plaster);
    }
  }
  for(let f=0;f<5;f++)vent(25.96,lo+.93+f*pitch,1.38,1.24);
}

function northAwning({buf,lin},y){
  // The thin end is on the west. The outer fascia follows the diagonal.
  const X=194,U=205,a=-825,b=-825.43,c=-828.24;
  const strip=buf('plain',200,a),h=.21,dx=U-X,dz=c-b,L=Math.hypot(dx,dz);
  const quad=(p,q,r,s,n,col)=>strip.quad(p,q,r,s,n,[[0,0],[3,0],[3,1],[0,1]],lin(col));
  const A=[X,y,a],B=[U,y,a],C=[U,y,c],D=[X,y,b];
  const [E,F,G,H]=[A,B,C,D].map(([x,Y,z])=>[x,Y+h,z]);
  quad(E,F,G,H,[0,1,0],cement);quad(A,D,C,B,[0,-1,0],slate);
  quad(C,D,H,G,[dz/L,0,-dx/L],coping);
  quad(B,C,G,F,[1,0,0],coping);quad(D,A,E,H,[-1,0,0],coping);
}

function lowWing(site,lo){
  // Keep the outer drip inside x=220.2, clear of both parked cars.
  const {ground,box,solid}=site,Y=lo+3.32;
  const x=216.82,z=-786.5;
  box('plain',x,lo-1,z,5.64,Y-lo+.83,8.54,'#d2caba');
  solid(x,z,5.64,8.54);
  box('plain',217,Y-.17,z,6,.17,8.95,shade);
  box('plain',217.06,Y,z,6.12,.19,9.01,coping);
  box('plain',217,Y+.19,z,5.54,.04,8.44,'#77736a');
  box('metal',218.81,Y+.23,-783.24,1.34,.16,1.53,shade);
  for(let j=0;j<6;j++)box('metal',218.81,Y+.39,-783.84+j*.24,1.24,.052,.075,slate);
  const east=face(site,[219.64,-782.23],[219.64,-790.77]);
  const y=ground(219.64,z);
  east.door(5.76,2.54);
  east.vent(2.01,y+1.49,2.11,1.15);
  const south=face(site,[214,-782.23],[219.64,-782.23]);
  south.opening(2.74,y+.89,3.36,1.58,3,glass[1]);
  const north=face(site,[219.64,-790.77],[214,-790.77]);
  north.vent(2.82,y+1.5,3.66,.91);
}

export function buildHuoliAnnex(site,{p,lo,top,floors}){
  const {box,cyl,ground}=site;
  const pitch=(top-lo-1)/floors;
  p.forEach((v,i)=>{
    const side=face(site,v,p[(i+1)%p.length]);
    const {L,grade,plane,block,opening,door,vent}=side,mid=L/2;
    const base=Math.min(grade(0),grade(L))-.65;
    plane(mid,base,0,L,lo-base,'#888580');
    plane(mid,lo,0,L,top-lo-.59,plaster);
    block(mid,lo-.2,.048,L,.2,.118,slate);
    block(mid,top-.94,.065,L,.19,.185,cement);
    block(mid,top-.59,-.13,L,.49,.26,plaster);
    block(mid,top-.1,-.08,L,.1,.4,coping);
    if(i===4)street(side,lo,pitch);
    else if(i===1||i===3){
      // Two south faces with broad masonry returns and triple vertical lights.
      for(const s of [mid-2.18,mid,mid+2.18]){
        plane(s,lo,.028,1.75,pitch*5,slate);
        for(let f=0;f<floors;f++)opening(s,lo+.47+pitch*f,1.39,2.13,2,glass[(i+f)%5]);
      }
      for(const s of [mid-3.41,mid+3.41])block(s,lo,.1,.24,pitch*5,.27,cement);
    }else{
      const bays=i===0?4:6,w=(L-2.4)/bays;
      for(let j=0;j<bays;j++){
        const s=1.2+(j+.5)*w;
        for(let f=0;f<floors;f++){
          if(i===5&&f===0&&j===2){door(s,2.45,true);continue}
          opening(s,lo+.73+f*pitch,w*.65,1.76,2,glass[(j+3*f)%5]);
        }
        if(grade(s)<lo-2.1)vent(s,lo-1.43,1.49,.6);
      }
    }
  });
  // Recessed, differently aged membranes meet at the inside corner.
  box('plain',200,top-.74,-816,27.96,.15,17.96,'#857e71');
  box('plain',206,top-.74,-794.02,15.96,.15,26,'#65635d');
  box('plain',206,top-.59,-807,15.5,.21,.32,cement);
  box('plain',194.45,top-.59,-810.95,4.56,2.43,6.93,'#d0cbbb');
  box('plain',194.45,top+1.84,-810.95,4.82,.18,7.19,'#b2ad9f');
  const head=face(site,[196.73,-807.485],[196.73,-814.415]);
  head.vent(3.47,top+.13,3.6,.88);
  for(const [x,z] of [[214.19,-805.84],[214.19,-781.49],[197.81,-801.86],[185.81,-824.4]]){
    const y=ground(x,z)-.28;
    cyl('metal',x,y,z,.087,top-.38-y,frame,8);
    box('metal',x+(x>214?-.11:.11),top-.47,z,.42,.18,.19,frame);
    for(let f=0;f<floors;f++)cyl('metal',x,lo+f*pitch,z,.112,.082,slate,8);
  }
  // The grade falls toward the north. The head clears the door below
  // and the neighbouring sills above it at this shared elevation.
  northAwning(site,lo+.39);
  lowWing(site,lo);
  return [];
}
