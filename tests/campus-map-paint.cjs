// Render each campus overlay in isolation. Check the opaque interior of
// the paint, excluding the pavement across Academy Road and the east fence.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const {D:{sport,areas}}=require('../data/map.json');
(async()=>{
  const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const page=await browser.newPage();
    await page.route('http://map.test/**',r=>{
      const path=new URL(r.request().url()).pathname;
      if(path==='/')return r.fulfill({contentType:'text/html',body:'<canvas></canvas>'});
      if(!/^\/[a-z-]+\.js$/.test(path))return r.abort();
      return r.fulfill({path:require.resolve('..'+path),contentType:'text/javascript'});
    });
    await page.goto('http://map.test/');
    const results=await page.evaluate(async data=>{
      const {campusMapStart}=await import('./campus-map-start.js');
      const {sportsMap}=await import('./school-sports-map.js');
      const {drawEntrance}=await import('./academy-entrance-map.js');
      const {drawGateFive}=await import('./gate-five-map.js');
      const {drawWestYards}=await import('./academy-west-map.js');
      const {drawDormWalk}=await import('./dorm-map.js');
      const {drawAtrium}=await import('./international-atrium.js');
      const {drawPool}=await import('./school-pool-map.js');
      const c=document.querySelector('canvas'),g=c.getContext('2d',{willReadFrequently:true});
      const results=[];
      for(const [draw,x,z,w,h] of [[drawEntrance,245,-192,100,75],[drawGateFive,245,-330,100,85],
        [drawWestYards,250,-305,32,260],[drawDormWalk,255,-60,120,140],
        [drawAtrium,287,-351,35,21],[drawPool,335,-275,60,100],[sportsMap(data).draw,245,-585,159,275]]){
        c.width=w*10;c.height=h*10;
        g.setTransform(10,0,0,10,-10*x,-10*z);
        g.lineJoin=g.lineCap='round';
        draw(g,6);
        const pixels=g.getImageData(0,0,c.width,c.height).data;
        let painted=0,missed=0,first;
        for(let i=0;i<pixels.length/4;i++){
          if(pixels[4*i+3]!==255)continue;
          painted++;
          const a=x+(i%c.width+.5)/10,b=z+(Math.floor(i/c.width)+.5)/10;
          if(!campusMapStart(a,b)){missed++;first??=[a,b]}
        }
        results.push({name:draw.name,painted,missed,first});
      }
      return results;
    },{sport,areas});
    console.table(results);
    for(const r of results)assert.ok(r.painted>0&&!r.missed,r.name);
  }finally{await browser.close()}
})();
