// Enter without a guided tour. Step between the desks, turn behind the
// near bank and return through the narrow opening into the same gallery.
require('./drive-fixture.cjs')('showcase/105',[async(page,quality)=>{
  const maps=await page.evaluate(capture=>{
    const {player:b,tick,key,render,R}=ride;
    const mini=document.getElementById('mini'),maps=[];
    function to(x,z){
      key.w=1;
      for(let i=0;i<200;i++){
        const d=Math.hypot(x-b.x,z-b.z);
        if(d<.002)break;
        b.h=Math.atan2(x-b.x,b.z-z);
        tick(Math.min(.035,d/2.2));
      }
      key.w=0;
      for(let i=0;i<6;i++)tick(.05);
      if(Math.hypot(x-b.x,z-b.z)>.02)throw Error('Blocked '+[b.x,b.z,x,z]);
    }
    function view(h){
      b.h=h;
      for(let i=0;i<8;i++)tick(.05);
      render();
      if(R.getContext().getError()||!document.getElementById('trail').hidden)throw Error('Classroom HUD');
      const data=mini.getContext('2d').getImageData(0,0,264,264).data;
      let desks=0,line=0;
      for(let i=0;i<data.length;i+=4){
        if(data[i]===84&&data[i+1]===137&&data[i+2]===125)desks++;
        if(data[i]===255&&data[i+1]===207&&data[i+2]===56)line++;
      }
      if(maps.length<4?desks<400||line<80:desks||line)throw Error('Exit paint '+[maps.length,desks,line]);
      maps.push(capture?mini.toDataURL():line);
    }
    view(0);
    to(294.05,-336.45);to(294.05,-332.4);
    view(0);view(-Math.PI/2);
    to(291.36,-332.37);to(291.36,-333.06);
    to(291.3,-333.06);to(291.3,-333.12);to(290.45,-333.12);
    view(Math.PI);
    to(290.45,-329.26);view(Math.PI/2);
    return maps;
  },!!process.env.EXIT_VIEWS);
  console.log(quality,maps.length);
  if(process.env.EXIT_VIEWS)maps.forEach((s,i)=>require('node:fs').writeFileSync(
    process.env.EXIT_VIEWS+'/'+quality+i+'.png',Buffer.from(s.split(',')[1],'base64')));
}]);
