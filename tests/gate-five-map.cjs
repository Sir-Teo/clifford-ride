// Exercise real Path2D clipping and hit tests without booting the 3D world.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
(async()=>{
  const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const page=await browser.newPage();
    const source=readFileSync(require.resolve('../gate-five-map.js'),'base64');
    const results=await page.evaluate(async source=>{
      const {drawGateFive,drawCrossing}=await import('data:text/javascript;base64,'+source);
      const g=document.createElement('canvas').getContext('2d');
      const paths=[],bars=[];
      g.fill=p=>paths.push(p);
      g.fillRect=(x,z,w,d)=>{if(x>=234&&x<245)bars.push([x,z,w,d])};
      const result=[];
      for(const scale of [.95,6,6,.95]){
        paths.length=bars.length=0;
        drawGateFive(g,scale);drawCrossing(g,scale);
        const [paving,beds,stone]=paths;
        const route=[[233.68,-395.35],[233.51,-298.8],[247.1,-298.8],[247.1,-303.23],
          [258.125,-303.23],[258.125,-307.75],[304.5,-307.75],[304.5,-327]];
        for(let i=1;i<route.length;i++){
          const [a,b]=route[i-1],[c,d]=route[i];
          for(let j=0;j<=400;j++){
            const x=a+(c-a)*j/400,z=b+(d-b)*j/400;
            if(x>=234.3&&x<=245.3&&z===-298.8)continue;
            if(!g.isPointInPath(paving,x,z)||g.isPointInPath(beds,x,z)||g.isPointInPath(stone,x,z))
              throw Error('Blocked or missing pavement at '+[x,z]);
          }
        }
        result.push([paths.length,bars.length]);
      }
      return result;
    },source);
    assert.deepEqual(results,[[3,1],[5,11],[5,11],[3,1]]);
  }finally{await browser.close()}
})();
