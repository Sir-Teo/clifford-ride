// 绿怡十七街, first gate. The silver cab points along local +Z.
import {BoxGeometry,CylinderGeometry,PlaneGeometry} from './lib/three.module.min.js';
export const coveredAxles={front:1.231,rear:-1.26,half:.726};
export function coveredPickup(add){
  const body=(u,v,h,w,d,t,key)=>add(new BoxGeometry(w,t,d).translate(u,h+t/2,v),key);
  const alloy='paint',glass='glass',rubber='rubber',trim='brake';
  const red='red',ivory='white',olive='canvas';
  body(0,0,.335,1.358,3.66,.229,rubber);
  body(0,-.706,.562,1.642,2.456,.437,alloy);
  body(0,1.22,.555,1.59,1.416,.545,alloy);
  body(0,1.126,1.093,1.573,1.22,.636,glass);
  body(0,1.124,1.722,1.61,1.25,.094,alloy);
  body(0,-.71,2.05,1.685,2.45,.091,olive);
  body(0,.472,1.002,1.64,.081,1.1,olive);
  body(0,-1.964,.488,1.69,.095,.132,trim);
  body(0,-1.896,1.014,1.616,.034,.742,'rubber');
  for(let j=-4;j<=4;j++){
    body(j*.174,-1.929,1,.021,.036,1.058,trim);
    // The reflective tape and plate only show their rear face.
    add(new PlaneGeometry(.175,.064).rotateY(Math.PI).translate(j*.177,.832,-1.952),j%2?'stripe':ivory);
  }
  for(const u of [-.625,.625]){
    body(u,-1.95,.605,.263,.031,.111,red);
    body(u,1.93,.907,.25,.023,.121,'lamp');
  }
  add(new PlaneGeometry(.284,.094).rotateY(Math.PI).translate(0,.553,-2.024),'plate');
  body(0,1.933,.77,.82,.024,.116,glass);
  for(const side of [-1,1]){
    const u=side*.788;
    for(const v of [.56,1.695])body(u,v,1.069,.063,.071,.702,alloy);
    body(side*.85,1.58,1.178,.156,.076,.217,trim);
    body(side*.82,-.71,.994,.065,2.46,1.079,olive);
    body(side*.83,-.71,.72,.033,2.46,.044,trim);
    // Diagonal lacing turns around low hooks under the cover.
    for(let j=0;j<8;j++){
      const a=j%2?.376:-.376;
      add(new PlaneGeometry(Math.hypot(.302,a),.019).rotateZ(Math.atan2(a,.302))
        .rotateY(-Math.PI/2).translate(side*.858,1.114,-1.769+j*.302),rubber);
    }
    add.wheels(true);
    for(const v of [coveredAxles.rear,coveredAxles.front]){
      const wheel=(key,r,w,d,n)=>add(new CylinderGeometry(r,r,w,n)
        .rotateZ(Math.PI/2).translate(side*d,.288,v),key);
      wheel(rubber,.288,.228,coveredAxles.half,12);
      wheel(alloy,.157,.028,.848,8);
      wheel(trim,.046,.035,.858,6);
    }
    add.wheels(false);
  }
}
