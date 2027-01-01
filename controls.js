// One set of controls. The keyboard, the touch pad and a gamepad write
// here. Walking and driving read it once a frame.
export const controls={
  move:{x:0,y:0},gas:0,brake:0,steer:0,
  sprint:false,handbrake:false,horn:false,touch:false,
  asked:false,
  jump(){this.asked=true},
  // True once for each press.
  takeJump(){const a=this.asked;this.asked=false;return a},
  release(){
    this.move.x=this.move.y=this.gas=this.brake=this.steer=0;
    this.sprint=this.handbrake=this.horn=this.asked=this.touch=false;
  }
};
