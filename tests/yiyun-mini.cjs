// Look north and east from the west end of the timber crossing. Read
// the live HUD canvas after simulation ticks, including the cached redraw.
const assert=require('node:assert/strict');
async function check(page,quality){
  const views=await page.evaluate(()=>{
    const {player,tick}=ride,ctx=document.getElementById('mini').getContext('2d');
    if(Math.hypot(player.x+1136.3,player.z-518.46)>.1)throw Error('Missed west bridge landing');
    return [0,Math.PI/2,0].map(h=>{
      player.h=h;
      for(let i=0;i<4;i++)tick(.05);
      const {data,width}=ctx.getImageData(0,0,264,264);
      function count(x,z,rgb){
        const u=x-player.x,v=z-player.z;
        const X=Math.floor(132+.95*(u*Math.cos(h)+v*Math.sin(h)));
        const Y=Math.floor(150+.95*(v*Math.cos(h)-u*Math.sin(h)));
        let hits=0;
        for(let j=Y-2;j<=Y+2;j++)for(let i=X-2;i<=X+2;i++){
          const k=4*(j*width+i);
          if((data[k]<<16|data[k+1]<<8|data[k+2])===rgb)hits++;
        }
        return hits;
      }
      return {north:count(-1125,491,0x4a8fa6),south:count(-1112,545,0x4a8fa6),
        walk:count(-1129.2,560,0xdfc6a5),bridge:count(-1112,511.22,0xdfc6a5)};
    });
  });
  console.log(quality,views);
  for(const v of views){
    assert.ok(v.north>10&&v.south>10,'both pools rotate with the map');
    assert.ok(v.walk&&v.bridge,'the promenade and bridge remain visible');
  }
}
require('./drive-fixture.cjs')('bike/-1136.3/518.46/0',[check]);
