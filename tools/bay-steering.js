// Steering schedules for a LOCAL diagnostic. Units are 50 ms ticks.
// Pull out in the direction the nose or tail already points. The turn
// radius is 1/.225 m at low speeds. With a rear axle pivot a van needs
// a different distance before a turn depending on which end comes out.
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const step=.05,speed=3.8,advance=speed*step,lock=.225;
const ticks=d=>Math.max(0,Math.round(d/advance));
export function* bayTurns(t,lane,reverseAllowed,rear){
  const h=Math.PI-t.s,theta=Math.atan2(lane.tx,-lane.tz);
  const out=Math.sign((lane.x-t.x)*Math.sin(t.s)+(lane.z-t.z)*Math.cos(t.s))||1;
  const angles=[wrap(theta-h)];
  if(reverseAllowed)angles.push(wrap(theta+Math.PI-h));
  angles.sort((a,b)=>Math.abs(a)-Math.abs(b));
  const gas=out>0?.2:-speed/6.4;
  for(const cut of [1,.6,.42])for(const offset of [0,1.3,-1.2,2.5,-2.5])for(const angle of angles){
    if(cut!==1&&out>0)continue;
    const a=Math.abs(angle),steer=Math.sign(angle)*out;
    const shift=(1-Math.cos(a))/lock-out*rear*Math.sin(a);
    // A two-stage reverse breaks off the arc while the front still
    // points across the lane. Drive forward to finish straightening.
    const shiftBack=cut<1?2*(1-Math.cos(a*(1-cut)))/lock:0;
    const straight=(lane.d-shift+shiftBack)/Math.max(.4,Math.sin(a))+offset;
    const start=ticks(straight-.54),turn=ticks(cut*a/lock);
    const lead=start?[[start+8,gas,0]]:[[7,0,steer]];
    const hold=Math.max(1,turn+(start?1:6));
    if(cut===1){
      const roll=ticks(Math.max(3.2,10-Math.abs(straight)-a/lock));
      yield [...lead,[hold,gas,steer],[roll,gas,0],[10,0,0]];
    }else{
      yield [...lead,[hold,gas,steer],[14,0,-steer],
        [ticks((1-cut)*a/lock)+6,.2,-steer],[23,.2,0],[10,0,0]];
    }
  }
}

// A short reverse can put the rear wheels into a narrow street before
// there is room to swing the nose. Stop there and use forward lock.
// Also try rolling farther when the stall is close to the lane centre.
export function* bayShuffles(t,lane,reverseAllowed){
  const h=Math.PI-t.s,theta=Math.atan2(lane.tx,-lane.tz);
  const out=(lane.x-t.x)*Math.sin(t.s)+(lane.z-t.z)*Math.cos(t.s);
  const angles=[wrap(theta-h)];
  if(reverseAllowed)angles.push(wrap(theta+Math.PI-h));
  for(const angle of angles){
    const steer=Math.sign(angle)||1;
    for(const back of [22,26,30,18,34,14])for(const n of [12,20,28,36,4,0]){
      if(out>=0&&back!==14)continue;
      const lead=out<0?[[back,-.6,0],[n,-.6,-steer],[12,0,-steer]]:[];
      const left=Math.abs(angle)-(out<0&&n?n*advance*lock:0);
      if(left<-.26)continue;
      yield [...lead,[12,0,steer],[Math.max(0,ticks(left/lock)+6),.2,steer],[48,.2,0],[11,0,0]];
    }
  }
}
