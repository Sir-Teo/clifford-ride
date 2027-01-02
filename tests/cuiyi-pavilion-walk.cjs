// Leave the garden walk, approach the seat and return in both languages.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/-107.7/-338.4/1.5707963267948966',[async(p,quality)=>{
  const rows=await p.evaluate(()=>{
    const {player:b,key,tick,render,R}=ride;
    const labels=[];
    function read(){
      // Wait for the location display to refresh at rest.
      for(let i=0;i<6;i++)tick(.05);
      return ['street','zone'].map(id=>document.getElementById(id).textContent);
    }
    for(const [x,z] of [[-107.7,-338.4],[-104.3,-338.7],[-101.2,-339.3],[-98.1,-339.9],
      [-98.9,-338.8],[-98.9,-337.8],[-98.9,-335.6],[-98.9,-338.6],[-98.1,-339.9]]){
      key.w=key.shift=1;
      for(let i=0;i<100;i++){
        const d=Math.hypot(x-b.x,z-b.z);
        if(d<.02)break;
        b.h=Math.atan2(x-b.x,b.z-z);
        tick(Math.min(.05,d/7.1));
      }
      key.w=key.shift=0;
      if(Math.hypot(x-b.x,z-b.z)>.02)throw Error('Blocked at '+[x,z]);
      const en=read();
      document.getElementById('bLang').click();
      const zh=read();
      document.getElementById('bLang').click();
      labels.push([...en,...zh]);
      render();
      if(R.getContext().getError())throw Error('Render failure');
    }
    return labels;
  });
  for(const [i,row] of rows.entries()){
    const inside=i>=4&&i<8;
    assert.deepEqual(row,['Cuiyi',inside?'12th St pavilion':'12th St north walk',
      '翠怡居',inside?'十二街凉亭':'十二街北园径'],quality+' point '+i);
  }
  console.log(quality,rows.length,'bilingual locations passed');
}]);
