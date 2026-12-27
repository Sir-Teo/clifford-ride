// Run from a local server with Playwright and Noto CJK Sans / Serif installed.
// CHROMIUM_PATH=/usr/bin/chromium node tools/garden-lettering.cjs http://localhost:8000/
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {writeFileSync}=require('node:fs');

async function bake(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const page=await browser.newPage();
    await page.route('**/lettering.html',r=>r.fulfill({contentType:'text/html',body:'<canvas width="1024" height="1024"></canvas>'}));
    await page.goto(new URL('lettering.html',process.argv[2]||'http://localhost:8000/').href);
    const sheet=await page.evaluate(async()=>{
      const {paintPlates,paintPapers}=await import('./garden-no2-finish.js');
      const canvas=document.querySelector('canvas'),g=canvas.getContext('2d');
      // Compare two square ideographs with different strokes. Fallback
      // boxes are identical and would spoil every copy of the sheet.
      for(const family of ['Noto Sans CJK SC','Noto Serif CJK SC']){
        const sample=c=>{
          g.clearRect(0,0,128,128);
          g.font='700 96px "'+family+'"';
          g.fillText(c,0,100);
          return canvas.toDataURL();
        };
        if(sample('街')===sample('福'))throw Error('Missing '+family);
      }
      g.clearRect(0,0,1024,1024);
      paintPlates(g);
      paintPapers(g);
      return canvas.toDataURL().split(',')[1];
    });
    writeFileSync(resolve(__dirname,'../tex/garden-lettering.png'),Buffer.from(sheet,'base64'));
  }finally{await browser.close()}
}
bake().catch(e=>{console.error(e);process.exitCode=1});
