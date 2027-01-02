// Follow the fifth-floor lift landing into the library, turn back to the
// classroom gallery, then return through the same passage to the other car.
require('./drive-fixture.cjs')('bike/290.300/-342.210/-1.57080',[async(page,quality)=>{
  const views=await page.evaluate(capture=>{
    const {player:b,key,tick,render,R}=ride,mini=document.getElementById('mini');
    const views=[];
    for(let i=0;i<15;i++)tick(.05);
    const base=b.y;
    function walk(x,z,id,level,car=false){
      key.w=key.shift=1;
      for(let i=0;i<240;i++){
        const d=Math.hypot(x-b.x,z-b.z);
        if(d<.002)break;
        const y=b.y;
        b.h=Math.atan2(x-b.x,b.z-z);
        tick(Math.min(.035,d/7.1));
        if(car&&Math.abs(b.y-y)>13)break;
      }
      key.w=key.shift=0;
      for(let i=0;i<6;i++)tick(.05);
      if(Math.abs(b.y-base-level*3.6)>.02||ride.interior!==id||
          Math.hypot((car?290.3:x)-b.x,z-b.z)>.02)throw Error('Landing '+[x,z,b.x,b.y,b.z,ride.interior]);
    }
    function check(h,name){
      b.h=h;
      for(let i=0;i<4;i++)tick(.05);
      render();
      const title=document.getElementById('street').textContent;
      if(!title.includes(name)||R.getContext().getError())throw Error('View '+[title,b.x,b.z]);
      // The return arrow is below the player on arrival. In the passage
      // the gold line should extend south, even if the camera looks north.
      const colour=(x,y)=>mini.getContext('2d').getImageData(x,y,1,1).data;
      if(!views.length){
        const [r,g,blue]=colour(132,235);
        if(r<235||g<195||blue>185)throw Error('Lift arrow missed the car');
      }
      if(name==='Library passage'){
        const [r,g,blue]=colour(Math.round(132+22*Math.sin(h)),Math.round(150+22*Math.cos(h)));
        if(r<235||g<175||blue>110)throw Error('Passage line missed the hall '+h);
      }
      views.push(capture?mini.toDataURL():title);
    }
    walk(289.27,-342.21,'well',4,true);
    check(Math.PI/2,'atrium');
    walk(291.28,-342.46,'well',4);
    walk(291.28,-339,undefined,4);
    check(Math.PI,'Library passage');
    walk(291.28,-334.25,undefined,4);
    check(-Math.PI/2,'Library passage');
    walk(284.3,-334.25,'shelves',4);
    check(0,'International library');
    walk(291.28,-334.25,undefined,4);
    check(Math.PI,'Library passage');
    walk(291.28,-329.26,undefined,4);
    check(Math.PI/2,'5F');
    walk(294.23,-329.26,undefined,4);
    walk(291.28,-329.26,undefined,4);
    walk(291.28,-338,undefined,4);
    check(0,'Library passage');
    walk(291.28,-342.46,'well',4);
    walk(290.3,-343.79,'well',4);
    walk(289.27,-343.79,'well',0,true);
    check(Math.PI/2,'atrium');
    return views;
  },!!process.env.PASSAGE_VIEWS);
  console.log(quality,views.length,'landing and passage views');
  if(process.env.PASSAGE_VIEWS)views.forEach((v,i)=>require('node:fs').writeFileSync(
    process.env.PASSAGE_VIEWS+'/'+quality+i+'.png',Buffer.from(v.split(',')[1],'base64')));
}]);
