// The May 2017 views look north from 福临十街. Match the door pairing
// and garden type on the two closest roof groups, not a specific address.
export function fulinPatio(s){
  if(s.district==='A'||s.road!==259||s.side!==1)return;
  if(s.index===128)return 'glass';
  if(s.index===135)return 'tiles';
  if(s.index===136)return 'canvas';
}

// Tapered pots and arching strap leaves rise from the shelf above
// the short balustrade. Both profiles share its load-bearing edge.
function patioShelf({s,gate,centre,at,post,quad}){
  const a=s.width/2,l=centre+1.12,r=a-.13,v=gate-.147;
  const sill=Math.max(s.base+1.02,at(l,v)+1.21,at(a,v)+1.21)+.069;
  post((l+r)/2,v,r-l,.415,sill-.137,sill,'#915d41','plain');
  const green=['#43692d','#2b5426','#578137','#254a24','#395f27'];
  for(let j=0;j<6;j++){
    const u=l+(j+.5)*(r-l)/6,y=sill+.239+(j%3)*.024;
    const ring=(i,h,r)=>[u+r*Math.cos(i*Math.PI/4),h,v+r*Math.sin(i*Math.PI/4)];
    for(let k=0;k<8;k++){
      quad('plain',[ring(k,sill,.112),ring(k,y,.165),ring(k+1,y,.165),ring(k+1,sill,.112)],
        j===1||j===5?'#49443b':'#a0613e');
      quad('plain',[ring(k,y,.165),ring(k,y+.047,.184),ring(k+1,y+.047,.184),ring(k+1,y,.165)],'#b6734e');
    }
    for(let k=0;k<17;k++){
      const t=j*1.74+k*2.4,c=Math.cos(t),d=Math.sin(t);
      const w=.033+.009*(k%3),H=.34+((j+k)%7)*.052;
      const p=(r,h,b)=>[u+c*r-d*b,y+h,v+d*r+c*b];
      const col=green[(j+k)%green.length],radius=k%3?.34:.23;
      quad('plain',[p(.045,-.064,-.035),p(.045,-.064,.035),p(.16,H,w),p(.16,H,-w)],col);
      quad('plain',[p(.16,H,-w),p(.16,H,w),p(radius,.52*H,.006),p(radius,.52*H,-.006)],col);
    }
  }
}

export function tenthShade(local){
  const {s,gate,centre,at,post,quad,face,collision}=local;
  const style=fulinPatio(s);
  if(!style)return;
  const a=s.width/2,hand=Math.sign(centre),left=hand<0?centre+1.16:.10-a,right=hand<0?a-.1:centre-1.16;
  const y=s.base,lip=gate-.42;
  const metal='#8f999a',edge='#c4c9c5',dark='#596462';
  if(style==='tiles'){
    // Clay squares and a grey inset alongside the approach. A short
    // projecting sheet above the *upper* arch shelters the window.
    const l=left+.13,r=right-.09;
    quad('plain',[[l,y,11.45],[l,y,lip],[r,y,lip],[r,y,11.45]],'#bc947b');
    for(let i=0;i<9;i++)for(let j=0;j<3;j++){
      const x=l+(r-l)*i/9,z=11.45+j*.354,h=y+.011;
      const X=x+(r-l)/9-.009,Z=z+.344;
      const c=j===1&&i>=3&&i<=5?i===4?'#a9583c':'#78837f':(i+j)%2?'#d4a07b':'#dca781';
      quad('plain',[[x,h,z],[x,h,Z],[X,h,Z],[X,h,z]],c);
    }
    const beam=12.20,h=y+6.33;
    quad('plain',[[left,h,11.37],[left,h-.092,beam],[right,h-.092,beam],[right,h,11.37]],'#ede2ca');
    for(let i=0;i<=4;i++){
      const x=left+i*(right-left-.034)/4;
      quad('metal',[[x,h-.052,11.37],[x,h-.144,beam],[x+.034,h-.144,beam],[x+.034,h-.052,11.37]],dark);
    }
    face('metal',metal,left,right,beam,h-.153,h-.082);
    return;
  }
  if(style==='canvas'){
    const w=(right-left)/40,high=y+2.73,low=y+2.31;
    for(let i=0;i<40;i++){
      const x=left+i*w,X=x+w,c=i%2?'#efe4d7':'#a44140';
      quad('plain',[[x,high,11.37],[x,low,lip],[X,low,lip],[X,high,11.37]],c);
      face('plain',c,x,X,lip,low-(i%2?.181:.146),low);
    }
    for(const x of [left+.04,right-.067]){
      quad('metal',[[x,high-.04,11.37],[x,low-.039,lip],[x+.03,low-.039,lip],[x+.03,high-.04,11.37]],dark);
    }
    return;
  }
  // Translucent lean-to on the open garden with two red pendants.
  patioShelf(local);
  const l=.096-a,r=right,b=11.385,v=gate+.232,H=y+3.54,L=y+3.25;
  quad('bquPorch',[[l,H,b],[l,L,v],[r,L,v],[r,H,b]],'#b3d8dc');
  face('metal',edge,l,r,v,L-.124,L+.016);
  face('metal',dark,l,r,v+.002,L-.115,L-.085);
  for(const u of [l,centre+1.01,1.02,r-.064]){
    quad('metal',[[u,H+.018,b],[u,L+.018,v],[u+.064,L+.018,v],[u+.064,H+.018,b]],edge);
    quad('metal',[[u,H,b],[u,L,v],[u,L-.093,v],[u,H-.093,b]],metal);
  }
  for(const u of [l+.05,centre+.96,r-.05]){
    const z=gate-.046;
    post(u,z,.069,.069,at(u,z)+.014,L-.06,edge,'metal');
    collision(u-.035,z,u+.035,z);
  }
  for(const u of [.18,1.59]){
    const z=11.91;
    post(u,z,.015,.015,y+2.831,H-.028,'#6c4537','metal');
    for(let i=0;i<10;i++){
      const p=(j,t,d)=>[u+Math.cos(j*Math.PI/5)*d,y+t,z+Math.sin(j*Math.PI/5)*d];
      const c=i%2?'#c43826':'#ac2119';
      for(const [t,T,d,D] of [[2.59,2.65,.071,.166],[2.65,2.78,.166,.166],[2.78,2.844,.166,.071]])
        quad('plain',[p(i,t,d),p(i+1,t,d),p(i+1,T,D),p(i,T,D)],c);
    }
    post(u,z,.144,.144,y+2.565,y+2.598,'#c69644','metal');
    post(u,z,.022,.022,y+2.447,y+2.563,'#b03021','plain');
  }
}
