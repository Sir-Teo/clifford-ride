// West side of 福怡路 beside 祈福新邨学校. See docs/fuyi-school.md.
const steel='#c1c5bf',mint='#77b6a3',pole=-498.04;
const stops=[[69.38,'5,6'],[61.54,'8']];

// Keep the planted island, clearing only the gap between the two zebras.
// Coordinates here are the same decimetres as the source items.
export function trackPlant(x,z,k,s){
  if(k===0&&x===-4841&&z===762)return [-4854,811,k,s];
  if(k===2&&x>=-4852&&x<=-4846&&z>=747&&z<=787)return [x,z<767?z-35:z+21,k,s];
}

// The clipped top turns the corner above the track. Small flower sprays
// trail across its lower edge, especially behind the 5,6 stop (Photo 3).
function trackVine(buf,y){
  const green=[.059,.128,.028],bloom=[.68,.092,.028],amber=[.91,.235,.043];
  for(const side of [0,1]){
    const B=buf('plain',side?-502:-499.75,66);
    const uv=[[0,0],[1,0],[1,1],[0,1]];
    const normal=side?[0,0,1]:[1,0,0];
    const point=(u,h,d)=>side?[-500-u,y+h,68.55+d]:[-499.775+d,y+h,68-u];
    const drop=(u,h,w,H,d,c)=>{
      B.quad(point(u-.34*w,h-H,d+.028),point(u+w,h-H*.24,d+.014),
        point(u+.13*w,h+H,d-.009),point(u-w,h+.34*H,d+.014),normal,uv,c);
    };
    const runs=side?[.5,1.1,1.8,2.71,3.27,4.25,5.6,6.1,7.4]:
      [.44,1.21,1.86,2.59,3.27,4.84,5.51,7.68,9.9];
    for(const u of runs){
      const i=side?Math.floor(u/2.26):Math.floor(u/2);
      const base=side?1.43-.043*i:1.53+.07*Math.sin(4*i);
      const len=3+Math.floor(3.9*Math.abs(Math.cos(u*4)));
      for(let j=0;j<len;j++){
        const f=Math.sin(u*14+j*7),a=u+j*.029+.079*f,h=base+.29-j*.088;
        drop(a,h,.103+.032*f,.123,.007,green);
        if(j%3===2)continue;
        drop(a+.054*f,h-.027,.041,.034,.049,bloom);
        drop(a-.045*f,h+.041*f,.034,.032,.055,f>0?amber:bloom);
      }
    }
  }
}

export function trackStop({ground,box,solid,sign,buf}){
  const y=ground(-498.7,66)+.26;
  const metal=(x,h,z,w,H,d,c=steel)=>box('metal',x,y+h,z,w,H,d,c);
  // The signs hang on the south side of the mint posts, facing the road.
  for(const [z,number] of stops){
    metal(pole,-.03,z,.081,3.28,.081,mint);
    metal(pole,3.084,z+.404,.073,.065,.94,mint);
    metal(pole,2.91,z+.737,.029,.19,.029,mint);
    metal(pole,2.431,z+.426,.048,.516,.742,'#286b60');
    solid(pole,z,.105,.105);
    sign('',pole+.03,y+2.69,z+.426,Math.PI/2,.74,.51,{streetPlate:true,glow:.038,draw(g,w,h){
      g.fillStyle='#086263';g.fillRect(0,0,w,h);
      g.fillStyle='#eff9f4';g.textAlign='center';g.textBaseline='middle';
      g.font='bold '+h*.56+'px sans-serif';g.fillText(number,w*.37,h*.411,w*.59);
      // Photo 3 shows smaller pale print beside and beneath the numbers.
      // Indicate its spacing without guessing the wording.
      g.fillStyle='#afd6cc';
      for(let i=0;i<2;i++){
        const x=(.677+i*.123)*w;
        g.fillRect(x,.304*h,.095*w,.076*h);
        g.fillRect(x,.411*h,.076*w,.136*h);
      }
      for(let i=0;i<8;i++)g.fillRect((.07+i*.11)*w,.77*h,.083*w,(i%3?.083:.112)*h);
    }});
  }
  // The shallow cap has a raised lip on both sides. Support it at the
  // fence, keeping the walk underneath clear all the way to the zebra.
  const centre=66.58;
  metal(-498.75,2.316,centre,1.68,.084,2.82,'#425c55');
  metal(-497.916,2.242,centre,.081,.088,2.87);
  for(const s of [-1,1]){
    const z=centre+s*1.317;
    metal(-499.476,-.044,z,.104,2.365,.101);
    metal(-498.75,2.224,z,1.54,.104,.077);
    metal(-498.75,2.335,centre+s*1.398,1.75,.18,.043);
    solid(-499.476,z,.12,.12);
  }

  // A pair of bright seams divide the three shallow roof panels.
  for(const dz of [-.46,.46])metal(-498.75,2.4,centre+dz,1.68,.059,.034);
  // The clipped band turns along the track fence. Keep the lower part
  // open where the running surface shows through the bars.
  for(let i=0;i<6;i++){
    const z=67-i*2;
    box('hedge',-500.11,y+1.53+.07*Math.sin(i*4),z,.67,.64,2.03,'#8d9b68');
    if(i!==0)box('hedge',-500.21,y+.13,z,.81,.37,2.06,'#869a5e');
  }
  for(let i=0;i<4;i++){
    const x=-501.14-i*2.26;
    box('hedge',x,y+1.43-i*.043,68.14,2.28,.69,.82,'#939565');
    box('hedge',x,y-.1,68.24,2.28,.57,.97,'#899a61');
  }
  trackVine(buf,y);
  // The three-tube queue rails break at both boarding positions.
  const line=-497.84;
  // Red bands on the leading upright beside the zebra. The exposed
  // stretches between them are the same pale metal as the rest of the rail.
  for(const h of [.212,.49,.775])metal(line,h,71.76,.065,.158,.065,'#ae2532');
  // Three grey plates are set behind the upper rails on the stop side.
  for(const z of [70.99,65.94,60.91]){
    metal(line-.032,.709,z,.033,.35,.44,'#89999b');
    metal(line-.045,1.06,z,.042,.025,.46);
  }
  for(const [a,b] of [[59.96,61.18],[62.88,66.18],[67.69,69.02],[70.56,71.76]]){
    const n=Math.ceil((b-a)/1.38);
    for(let i=0;i<=n;i++){
      const z=a+(b-a)*i/n;
      metal(line,-.047,z,.043,1.15,.043,'#8b908c');
      // The ten mounting feet follow the pavement grade below the level bars.
      metal(line,ground(line,z)+.25-y,z,.112,.046,.103,'#616761');
    }
    // The two lower bars are closer together in Photo 3.
    for(const h of [.423,.71,1.057])metal(line,h,(a+b)/2,.036,.037,b-a,'#bec5c5');
    solid(line,(a+b)/2,.06,b-a);
  }
}
