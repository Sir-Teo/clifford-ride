// What people on the pavement do about the player. They look round at
// someone running past or a car creeping up, and a walker in the way
// takes one step aside. Plain numbers only, nothing allocated per frame.
const clamp=(x,a,b)=>x<a?a:x>b?b:x;
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
export const lookLimit=1.15;

export function passerBy(){
  let px,pz,vx=0,vz=0,speed=0;
  const self={
    // Set by the game: true while the player is at the wheel.
    car:false,
    // Distance at which a walker on a fixed round starts to move over.
    room:2,
    get speed(){return speed},
    track(x,z,dt){
      if(dt>0&&px!=null){
        const a=(x-px)/dt,b=(z-pz)/dt;
        // A jump across the map is not a sprint.
        if(Math.hypot(a,b)>32)vx=vz=0;
        else{const k=1-Math.exp(-dt*9);vx+=(a-vx)*k;vz+=(b-vz)*k}
      }else if(!dt)vx=vz=0;
      px=x;pz=z;speed=Math.hypot(vx,vz);
      self.room=2+clamp(speed-2.4,0,4)*.38;
    },
    // Head turn in o.look. They look once, then get on with their day.
    react(o,dt){
      const dx=px-o.x,dz=pz-o.z,d2=dx*dx+dz*dz,near=self.car?10:7;
      let aim=0;
      o.seen=Math.max(0,(o.seen||0)-dt);
      if(d2<near*near&&d2>.04){
        const d=Math.sqrt(d2),closing=-(dx*vx+dz*vz)/d;
        const notable=self.car?speed>.3&&speed<9&&closing>.2:speed>3&&(closing>1||d<3)||d<1.3;
        // seen runs 7 s. The first 1.7 s are spent looking.
        if(notable&&!o.seen)o.seen=7+(o.i||0)%3*.4;
        if(o.seen>5.3){
          let a=Math.atan2(dx,dz)-o.h;
          a-=2*Math.PI*Math.round(a/(2*Math.PI));
          if(Math.abs(a)<2.3)aim=clamp(a,-lookLimit,lookLimit);
        }
      }
      o.look=(o.look||0)+(aim-(o.look||0))*(1-Math.exp(-dt*(aim?8:4)));
      if(Math.abs(o.look)<.002)o.look=0;
    },
    // How far aside, 0..1 m, along (stepX,stepZ). The side is chosen once.
    step(o,dt,free,open){
      const dx=o.x-px,dz=o.z-pz,reach=self.car?12:9;
      let want=0;
      if(free&&speed>(self.car?.4:2.6)&&speed<(self.car?8:20)&&dx*dx+dz*dz<reach*reach){
        const fx=vx/speed,fz=vz/speed,ahead=dx*fx+dz*fz,side=fx*dz-fz*dx;
        const wide=self.car?1.75:.95;
        if(ahead>-.3&&ahead<speed*1.5+1.4&&Math.abs(side)<wide+.25){
          if(!o.stepped){
            // (-fz,fx) is to the right of travel. Keep to the side they
            // are on and try the other only on foot.
            const s=side<0?-1:1,far=clamp(wide-Math.abs(side)+.35,.35,1.2);
            let pick=0;
            if(open(o.x-fz*s*far,o.z+fx*s*far))pick=s;
            else if(!self.car&&open(o.x+fz*s*far,o.z-fx*s*far))pick=-s;
            o.stepped=pick?1:-1;
            o.stepX=-fz*pick*far;o.stepZ=fx*pick*far;
          }
          want=o.stepped>0?1:0;
          o.wait=.7;
        }
      }
      if(!want&&o.stepped){
        // Stay aside until they are past, then drift back.
        o.wait-=dt;
        if(o.wait>0)want=o.stepped>0?1:0;
      }
      o.aside=clamp((o.aside||0)+(want?dt*2.6:-dt*.9),0,1);
      if(!o.aside&&!want)o.stepped=0;
      return ease(o.aside);
    }
  };
  return self;
}
