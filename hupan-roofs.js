// East row, north to south (zero-based plot indices, not addresses).
// Kfang's view across the four broad roofs shows the white planted deck,
// charcoal roof with light canopy and cultivated roof in sequence. The
// position of each pot, step and collector support is inferred.
const deck=9.656; // hupanEast slab top; the crossing strips rise another 17 mm
const vaults=[7,8,9,11,30,31];
const steps=[2,5,6,7,8,9,10,11,15,17,23,25,30,31];

export function hupanHeight({index:i}){
  if(i===7)return deck+2.12;
  if(i===8||i===9||i===11)return deck+1.357;
  if(vaults.includes(i))return deck+1.034;
  return 10.3;
}

const pale='#e5e3d8',zinc='#919a97',steel='#596364';
export function hupanRoof({quad,block,rng},site){
  if(site.front!==-1)return;
  const {index:i,seed,width:w,depth:d}=site;
  const sx=-w*.189,sz=d*.256,rand=rng(seed+194);
  const put=(u,h,v,W,H,D,c,m='white')=>block(u,deck+h,v,W,H,D,c,m);
  const metal=(u,h,v,W,H,D,c=zinc)=>put(u,h,v,W,H,D,c,'metal');
  const P=(u,h,v)=>[u,deck+h,v];
  const sheet=(points,c)=>quad('metal',points,c);

  // Three treads against the raised hatch on the roofs where the
  // overhead footage suggests a short flight (clearest around 01:20).
  if(steps.includes(i)){
    for(let j=0;j<3;j++){
      const y=.141*(3-j),v=sz-1.43-.322*j;
      put(sx,0,v,1.29,y,.322,'#cbc6b6');
      put(sx,y-.031,v-.151,1.33,.047,.063,pale);
    }
  }
  // A shallow barrel rooflight sits on the existing raised frame. The
  // spring line clears all three flat glazing bars beneath the crown.
  if(vaults.includes(i)){
    const arc=(u,j,h=0)=>P(sx+u,.645+.383*(1-((j-4)/4)**2)+h,sz+(j-4)*.279);
    const end=(s,j)=>arc(s*1.404,j,-.038);
    for(let j=0;j<8;j++){
      const strip=(a,b,c,m='metal')=>quad(m,[a(j),a(j+1),b(j+1),b(j)],c);
      strip(k=>arc(-1.367,k),k=>arc(1.367,k),'#a4c9c7','foyer');
      strip(k=>arc(-.031,k,.006),k=>arc(.031,k,.006),pale);
      // The outer strips fold down onto the tinted end panels.
      strip(k=>end(-1,k),k=>arc(-1.367,k),pale);
      strip(k=>arc(1.367,k),k=>end(1,k),pale);
    }
    for(const side of [-1,1]){
      const bottom=k=>P(sx+side*1.404,.558,sz+(k-4)*.279);
      for(let j=0;j<8;j++){
        const face=[bottom(j),end(side,j),end(side,j+1),bottom(j+1)];
        sheet(side>0?face:face.reverse(),'#abc4c4');
      }
      // Fold the sill directly into the glazing, open against the curb.
      const lip=u=>P(sx+u,.558,sz+side*1.116),j=4+side*4;
      const sill=[lip(-1.367),lip(1.367),arc(1.367,j),arc(-1.367,j)];
      sheet(side>0?sill:sill.reverse(),pale);
      for(const s of [-1,1]){
        const corner=[lip(s*1.367),lip(s*1.404),end(s,j),arc(s*1.367,j)];
        sheet(s===side?corner:corner.reverse(),pale);
      }
    }
  }

  // Horizontal hot-water storage cylinder with folded end plates, feet
  // and a bank of dark tubes tilted towards the south (negative U).
  // The paired tank and the curved light are visible in Kfang's low view.
  function heater(u,v){
    const top=1.146,r=.204,length=1.89;
    const ring=(j,t,R=r)=>P(u+R*Math.cos(j*Math.PI/6),top+R*Math.sin(j*Math.PI/6),v+t);
    for(let j=0;j<12;j++){
      const t=length/2;
      sheet([ring(j,-t),ring(j+1,-t),ring(j+1,t),ring(j,t)],'#c9c3ae');
      for(const side of [-1,1]){
        const a=side*(t-.064),b=side*(t+.003);
        const band=[ring(j,a,r+.007),ring(j+1,a,r+.007),ring(j+1,b,r+.007),ring(j,b,r+.007)];
        sheet(side>0?band:band.reverse(),steel);
      }
    }
    for(const side of [-1,1]){
      const t=side*(length/2+.003);
      for(let j=0;j<12;j+=2){
        const face=[P(u,top,v+t),ring(j,t,r+.007),ring(j+1,t,r+.007),ring(j+2,t,r+.007)];
        sheet(side>0?face:face.reverse(),steel);
      }
      metal(u,top-.041,v+t,.088,.082,.09,pale);
      const z=v+side*.71;
      put(u-.774,0,z,1.967,.089,.18,'#b8b7b2');
      metal(u,.084,z,.064,.913,.064,steel);
      metal(u-1.563,.084,z,.058,.142,.058,steel);
      const brace=(x,y)=>P(u+x,y,z);
      sheet([brace(-1.59,.093),brace(-1.515,.093),brace(.017,.924),brace(-.025,.96)],steel);
    }
    const collector=(s,t,h=0)=>P(u-1.641+s*1.583,.19+.835*s+h,v+t);
    sheet([collector(0,-.824),collector(0,.824),collector(1,.824),collector(1,-.824)],'#233e4d');
    for(let j=-8;j<=8;j++){
      const a=j*.101,b=j%8?.009:.027;
      sheet([collector(0,a-b,.016),collector(0,a+b,.016),collector(1,a+b,.016),
        collector(1,a-b,.016)],j%8?'#48697b':zinc);
    }
    metal(u-1.641,.158,v,.079,.073,1.706);
  }

  // Keep the service fixtures confined to the broad central run. The
  // oblique aerial shows another pair on the dark deck beyond the beds.
  if(i===8){heater(2.47,5.08);heater(2.47,7.12)}
  if(i===9)heater(3.48,6.53);
  if(i===11){heater(-1.33,-3.45);heater(-1.33,-1.37)}

  const greens=['#60823d','#476433','#8f9d47','#668c36'];
  function foliage(u,v,y,size,count){
    for(let j=0;j<count;j++){
      const a=j*2.4,cu=Math.cos(a),cv=Math.sin(a);
      const r=size*(.22+rand()*.38),h=size*(.22+rand()*.76);
      const leaf=(t,l,off)=>P(u+r*t*cu-off*cv,y+h*l,v+r*t*cv+off*cu);
      quad('white',[leaf(0,0,0),leaf(.51,.75,size*.121),leaf(1,1,0),leaf(.51,.75,-size*.121)],greens[j%4]);
    }
  }
  if(i===9){
    // Follow the four existing troughs on the green roof.
    for(let row=0;row<4;row++){
      const v=-d*.378+row*1.39;
      put(-.12*w,0,v,.42*w-.09,.032,.84,steel);
      for(let j=0;j<25;j++)foliage(w*(-.307+.374*j/24),v+rand()*.38-.19,.475,.24+rand()*.25,7);
    }
  }
  if(i!==7)return;

  // The white roof has a planted perimeter behind a slim guard, denser
  // planting towards the street, and a small shaded frame set in from it.
  const a=w/2-.68,b=d/2-.68;
  for(const s of [-1,1]){
    metal(a*s,.992,0,.065,.053,b*2,pale);
    metal(0,.992,b*s,a*2,.053,.065,pale);
    for(let k=-7;k<=7;k++)metal(a*s,0,b*k/7,.045,1,.045,steel);
    for(let k=-4;k<=4;k++)metal(a*k/5,0,b*s,.045,1,.045,steel);
    for(let k=0;k<7;k++){
      const u=s*(a-.53),v=-10.32+3.32*k;
      put(u,0,v,.55,.33,1.15,k%3?'#d6d4c9':'#6c988c');
      put(u,.33,v,.49,.021,1.072,'#554334');
      for(const t of [-.29,.29])foliage(u,v+t,.34,.55+rand()*.32,16);
    }
  }
  for(const s of [-1,1]){
    const u=3.75+s*1.71;
    for(const v of [2,5.62])metal(u,0,v,.09,2.008,.09,steel);
    metal(u,1.929,3.81,.092,.092,3.88,steel);
  }
  for(let j=0;j<11;j++)metal(3.75,2.005,1.95+j*.37,3.78,.115,.127,'#5a6968');
  for(let j=0;j<4;j++){
    const v=1.91+j*1.21;
    put(4.98,0,v,.444,.49,.914,'#647965');
    put(4.98,.49,v,.402,.025,.844,'#504032');
    for(const u of [4.86,5.10]){
      metal(u,.49,v,.036,1.062,.036,'#74734b');
      foliage(u,v,1.032,.772,25);
      foliage(u,v,.55,.763,17);
    }
  }
}
