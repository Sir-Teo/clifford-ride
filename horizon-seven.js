// Tianhu 5–7, their projecting corners and screened window walls.
// u follows the ring starting from the street, d is out into the garden.
const shape=[[1362.3,425.9],[1383.1,433.4],[1386.9,422.8],[1394.5,425.4],[1396.7,419.3]];
export function sevenFace(p,i){
  if(p.length!==16||i<7||i>9||!shape.every(([x,z],j)=>p[j+6][0]===x&&p[j+6][1]===z))return;
  return ['arcade','screen','slit'][i-7];
}
const up=[0,1,0],down=[0,-1,0],uv=[[0,0],[1,0],[1,1],[0,1]];
const tile='#f5f5f2',belt='#e1e1dc',iron='#445451',soffit='#babbb5',glass='#a1bdb6';
const bay=[[3.061,0],[3.518,.612],[5.148,.612],[5.606,0]];
const slot=3.063,pier=7.677;
const westOpenings=[[1.317,.456],[4.097,1.274],[6.976,1.228]];
const openings=[[1.144,1.508],[3.015,.352],[4.372,1.046],[6.881,1.289]];
// On the garage side of 7座 one pale sill runs under the screen
// and the casement on each side of it, ending just outside both frames.
const sillLeft=openings[2][0]-openings[2][1]/2-.06;
const sillRight=openings[3][0]+openings[3][1]/2+.06;
// The front arcade and angled bays stand 6.2 m above the shared base.
export const sevenDatum=19.05;
export function wingElevation({buf,lin},p,i,base,flip){
  const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],L=Math.hypot(X-x,Z-z),a=(X-x)/L,b=(Z-z)/L;
  // Reverse the station on the opposite wing. Keep outward normals
  // and texture coordinates in ring order on either face.
  const u0=u=>flip?L-u:u;
  const pt=(u,y,d=0)=>[x+a*u0(u)-b*d,base+y,z+b*u0(u)+a*d];
  const orient=(a,b,c,d)=>flip?[b,a,d,c]:[a,b,c,d];
  const n=[-b,0,a],normal=(A,B)=>{
    const h=(flip?-1:1)*Math.hypot(B[0]-A[0],B[2]-A[2]);
    return [(A[2]-B[2])/h,0,(B[0]-A[0])/h];
  };
  const plain=buf('plain',x,z),window=buf('foyer',x,z);
  function panel(l,r,h,H,d,c,m=plain,D=d,repeats=1){
    const A=pt(l,h,d),B=pt(r,h,D);
    m.quad(...orient(A,B,pt(r,H,D),pt(l,H,d)),normal(A,B),
      repeats===1?uv:[[0,0],[repeats,0],[repeats,1],[0,1]],lin(c));
  }
  const flat=(l,r,h,d,D,c)=>plain.quad(...orient(pt(l,h,d),pt(l,h,D),pt(r,h,D),pt(r,h,d)),
    D>d?up:down,uv,lin(c));
  return {x,z,a,b,L,pt,n,normal,plain,window,panel,flat,orient};
}

// The arcade continues around the corner. A single vertical row of
// narrow openings breaks the flat white wall facing the garden at 8.
export function sevenWall(W,p,i,base,top,compact,part=i,flip=false){
  const {x,z,L,pt,normal,window,panel,flat,orient}=wingElevation(W,p,i,base,flip);
  const linked=sevenFace(p,i)==='screen';
  const high=top-base,crown=high-7.6,first=5*3.1;
  const sill=Math.min(W.ground(x,z),W.ground(...p[i+1]))-base-.44;
  if(part===7){
    panel(0,L,5.49,high,0,tile);
    panel(pier,L,sill,5.49,0,tile);
  }else panel(0,L,sill,high,0,tile);
  panel(0,L,crown,high-1.4,.025,'#ffffff',W.buf('solarium',x,z),.025,Math.round(L/3.24));
  if(compact){
    // Select the plain portion of the existing white room sheet. The
    // narrow crop leaves just one light in the middle of the end wall.
    const room=(l,r,lo=.245,hi=.755,d=.039,D=d,cell=13)=>{
      const A=pt(l,first,d),B=pt(r,first,D);
      W.buf('compactTower',x,z).quad(...orient(A,B,pt(r,crown,D),pt(l,crown,d)),normal(A,B),
        [[lo,5],[hi,5],[hi,15],[lo,15]],[1.787,1.871,1.937],i*240+cell);
    };
    if(part===7){
      for(let j=1;j<4;j++)room(bay[j-1][0],bay[j][0],.24,.76,bay[j-1][1]+.032,bay[j][1]+.032,11);
      room(6.15,11.21,0,2);
    }else if(part===8){
      room(.204,5.08,0,3);
      room(6.064,7.721);
      panel(5.08,6.061,first,crown,.081,'#cccac0');
    }else room(slot-.224,slot+.224);
    return;
  }
  for(const [h,d] of [[crown,.336],[high-.65,.686]]){
    panel(-.07,L+.07,h,h+.227,d,belt);
    flat(-.07,L+.07,h,d,0,soffit);
  }
  for(let j=5;j<15;j++){
    const h=first+(j-5)*(crown-first)/10;
    function sash(u,w){
      const a=u-w*.5,b=u+w*.5;
      panel(a,b,h+.794,h+2.362,.044,glass,window);
      if(!linked||u<sillLeft)panel(a-.069,b+.069,h+.702,h+.794,.112,belt);
    }
    if(part===9)sash(slot,.341);
    if(part===8){
      for(const q of openings)sash(...q);
      if(linked)panel(sillLeft,sillRight,h+.702,h+.794,.112,belt);
      panel(5.13,6.091,h+.754,h+2.381,.076,'#a1a19a');
    }
    if(part===7){
      for(let j=1;j<4;j++){
        const [l,d]=bay[j-1],[r,D]=bay[j];
        panel(l,r,h,h+.653,d,tile,undefined,D);
        panel(l,r,h+.653,h+2.998,d,glass,window,D);
        panel(l,r,h+2.998,h+3.1,d,belt,undefined,D);
      }
      sash(6.859,1.058);
      panel(7.951,11.104,h,h+2.812,.041,'#829793',window,.041,2);
      panel(7.983,11.111,h+.024,h+1.09,.384,belt);
      panel(8.127,9.154,h+1.019,h+1.079,.403,iron);
    }
  }
}

// Geometry seen at the foot of the building is identical on both
// devices. Draw the framing, louvres and stepped ledge in the same
// batches as the stone portico. The condensers use the fitting mesh.
export function sevenDetail(W,p){
  for(const i of [7,8,9])wingDetail(W,p,i,sevenDatum,i,false,{opening:i===8});
}

export function wingDetail(W,p,i,base,part,flip,{opening,pipes=[2.254,2.459],projecting}={}){
  const {lin,box,fits}=W,linked=sevenFace(p,i)==='screen';
  const {L,a,b,pt,panel,plain,window,flat,n,orient}=wingElevation(W,p,i,base,flip);
  const angle=Math.atan2(-b,a),beam=(u,y,d,w,h,l,c,m='plain')=>box(m,...pt(u,y,d),w,h,l,c,angle);
  const ac=(u,h,d)=>{
    beam(u,h-.428,d+.257,1.145,.122,.553,belt);
    fits.push([3,...pt(u,h,d+.036),angle,1,1,[.861,.872,.82]]);
  };
  panel(part===7?pier:0,L,4.406,5.732,.057,'#ebeae7');
  panel(part===7?pier:0,L,4.383,4.446,.083,'#aaa89e');
  beam(L/2,5.772,.114,L+.207,.161,.264,belt);
  const sash=(u,w,h,slit=false)=>{
    const y=h+(slit?.824:.71),l=u-w/2,r=u+w/2,H=h+2.327;
    panel(l-.047,r+.047,y-.063,H+.047,.04,iron);
    panel(l,r,y,H,.067,glass,window);
    if(!slit)panel(u-.02,u+.02,y,H,.107,iron);
    panel(l,r,H-(slit?.72:.284),H-(slit?.679:.238),.111,iron);
    if(!linked||u<sillLeft)beam(u,y-.092,.085,w+.117,.081,.207,belt);
  };
  if(part===7){
    // Turn the stone arcade behind the front pier. Keep the recessed
    // glass and soffit inside the original shell and collision ring.
    panel(2.48,pier,.17,5.49,-2.438,'#8d8d82');
    panel(pier,pier,.17,5.49,-2.439,'#aeaba2',plain,0);
    flat(2.48,pier,5.49,0,-2.438,soffit);
    flat(2.48,pier,.262,-2.438,0,'#c6bfb3');
    panel(2.48,pier,-1.94,.266,.014,'#bfad93');
    for(const u of [3.937,6.973]){
      beam(u,-1.332,-.386,.922,6.825,.838,'#eee5d5','shoreStone');
      beam(u,5.268,-.369,1.017,.221,.913,'#d6c5a7');
    }
    for(const [u,h] of [[1.487,7.167],[1.487,10.258],[1.487,13.371],
      [9.974,5.577],[9.974,8.299],[9.974,14.533]])ac(u,h,u<2?.02:.348);
    for(let j=1;j<4;j++){
      const [l,d]=bay[j-1],[r,D]=bay[j];
      panel(l,r,5.824,6.199,d,tile,plain,D);
    }
    flat(3.506,5.157,5.823,.605,0,soffit);
    for(let j=2;j<5;j++){
      const h=j*3.1;
      for(let a=1;a<4;a++){
        const [l,d]=bay[a-1],[r,D]=bay[a];
        panel(l,r,h-.002,h+.671,d,tile,plain,D);
        panel(l,r,h+.671,h+2.977,d,glass,window,D);
        panel(l,r,h+2.977,h+3.1,d,belt,plain,D);
        panel(l,r,h+2.607,h+2.649,d+.024,iron,plain,D+.024);
      }
      sash(6.87,1.104,h);
      panel(7.912,L-.139,h+.103,h+2.835,.023,'#617574',window,.023,2);
      beam(9.718,h+.014,.231,2.656,1.117,.451,tile);
      panel(8.127,9.142,h+1.015,h+1.12,.482,iron);
    }
    panel(pier+.261,L-.2,1.441,4.436,.089,'#506363',window,.089,2);
    for(const u of [8.142,8.917,9.716,10.509])panel(u-.029,u+.029,1.441,4.436,.134,iron);
    panel(pier+.266,L-.2,3.938,4.017,.138,iron);
  }else if(part===8){
    if(opening)panel(5.235,7.105,-.896,.147,.04,'#363b39');
    for(const u of pipes){
      beam(u,-1.884,.123,.09,17.452,.093,belt);
      for(const y of [1.021,4.106,7.217,10.302,13.441])beam(u,y,.123,.122,.045,.117,'#b2b0a7');
    }
    for(let j=1;j<5;j++){
      const h=j===1?2.097:j*3.1;
      for(const [u,w] of projecting?westOpenings:openings)sash(u,w,h,w<.46);
      if(linked)beam((sillLeft+sillRight)/2,h+.618,.125,sillRight-sillLeft,.081,.25,belt);
      const l=projecting?4.923:5.11,r=projecting?6.252:6.061,y=h+.721;
      if(projecting){
        for(const u of [l-.037,r+.037])beam(u,y-.082,.195,.077,1.787,.361,belt);
        for(const h of [y-.082,y+1.623])beam((r+l)/2,h,.195,r-l+.153,.082,.361,belt);
      }
      panel(l,r,y,y+1.623,.109,iron);
      for(let k=0;k<14;k++){
        const Y=y+.021+.113*k;
        plain.quad(...orient(pt(l,Y,.232),pt(r,Y,.232),pt(r,Y+.083,.177),pt(l,Y+.083,.177)),
          [n[0]*.833,.552,n[2]*.833],uv,lin('#d0cdc1'));
      }
    }
  }else for(const h of [2.097,6.2,9.3,12.4])sash(slot,.341,h,true);
}
