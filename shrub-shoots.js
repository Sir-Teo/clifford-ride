// A small-leaf evergreen used for the clipped beds and taller garden pots.
// Angles alternate about a shared shoot, with a pair of paler terminal
// leaves. The taper, cast shade and midrib are baked once per load.
// A tree spray (crown) has shoots of unequal length, dark at the heart and
// light at the tips, so its depth survives at the middle distance.
export function shrubShoots(g,rng,{seed=18241,hue:baseHue=95,density=35,width=1,crown=false}={}){
  const random=rng(seed),tau=Math.PI*2;
  const shift=()=>random()-.5;
  const fork=(x,y,angle,length)=>[x+Math.cos(angle)*length,y+Math.sin(angle)*length];
  const twig=(a,b,w,colour)=>{
    g.strokeStyle=colour;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();
  };
  function blade(x,y,angle,len,light,newTip){
    const w=len*width*(.14+random()*.105),tip=w*shift()*.93,r=shift();
    const hue=(newTip?75:baseHue)+r*23,colour=l=>'hsl('+hue+','+(crown?newTip?30:19+random()*10:newTip?47:31+random()*12)+'%,'+l+'%)';
    // A folded, slightly asymmetrical blade, brighter on the outward side.
    g.save();g.translate(x,y);g.rotate(angle);
    g.beginPath();g.moveTo(0,0);
    g.bezierCurveTo(.23*len,-1.15*w,.68*len,-1.46*w,len,tip);
    g.bezierCurveTo(.76*len,.79*w+tip,.34*len,1.55*w,0,0);
    const fill=g.createLinearGradient(0,-w,-tip*w/len,w);
    fill.addColorStop(0,colour(light*.87));fill.addColorStop(.47,colour(light*1.1));
    fill.addColorStop(.52,colour(light*.76));fill.addColorStop(1,colour(light*.95));
    g.fillStyle=fill;g.fill();
    twig([0,0],[len*.9,tip*.85],.36,'rgba(214,220,161,.49)');
    g.restore();
  }
  g.lineCap='round';
  // Build up the shaded inner shoots first. Keep small notches between
  // tips at the perimeter so that the cards never read as circular discs.
  for(let i=0;i<density;i++){
    const a=2.40*i+random()*.31,radial=crown?.56+.46*random():.71+.25*random();
    // Whole tufts differ in tone. Single leaves blur away a street's width off.
    const tuft=crown?shift()*13:0;
    let base=[128+shift()*19,128+shift()*19];
    const turn=shift()*.52;
    for(let j=0;j<3;j++){
      const b=a+turn*j+shift()*.35;
      const joint=fork(...base,b,(26+12*random())*radial);
      twig(base,joint,1.72-j*.36,j===0?'#4a4a2b':'#5e6133');
      for(const sign of [-1,1]){
        const angle=b+sign*(.78+shift()*.76);
        const t=.55+.26*sign;
        const branch=base.map((u,k)=>u+(joint[k]-u)*t);
        const end=fork(...branch,angle,11+10*random());
        twig(branch,end,.86,'#6b6936');
        const tone=crown?7+i*(7/density)+j*5.5+tuft+4*shift():13+i*(11.9/density)+j*2.5+4*shift();
        for(let k=0;k<4;k++){
          const f=k/3,dir=k===3?angle+shift()*.51:angle+(k%2?1:-1)*(.99-.45*f+shift()*.53);
          const p=branch.map((u,n)=>u+(end[n]-u)*f);
          if(Math.hypot(p[0]-128,p[1]-128)>103)continue;
          const young=k===3&&j>0&&random()<.18;
          blade(...p,dir,11+random()*10,tone+5*f+9*shift()+(young?10:0),young);
        }
      }
      base=joint;
    }
  }
  for(let i=0;i<13;i++){
    const a=i*tau/13+shift()*.29,start=fork(128,128,a,crown?40+30*random():64),bud=fork(...start,a+shift()*.4,40+11*random());
    twig(start,bud,.96,'#757346');
    for(let j=0;j<7;j++){
      const p=start.map((v,k)=>v+(bud[k]-v)*j/6);
      blade(...p,a+(j===6?shift()*.2:(j%2?1:-1)*(.7+random()*.5)),12+random()*6,25+2*j+5*shift(),j>4);
    }
  }
}
