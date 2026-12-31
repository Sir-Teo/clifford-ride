// Check the cached geometry in both real canvas implementations.
const {chromium,webkit}=require('playwright');
const {readFileSync}=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const b=process.env.WEBKIT?await webkit.launch():await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const page=await b.newPage();
    const plan='data:text/javascript;base64,'+readFileSync(require.resolve('../academy-entrance-plan.js'),'base64');
    const src=readFileSync(require.resolve('../academy-entrance-map.js'),'utf8').replace('./academy-entrance-plan.js',plan);
    const result=await page.evaluate(async ([src,plan])=>{
      const {galleryPair}=await import(plan);
      const {drawEntrance}=await import(src);
      const g=document.createElement('canvas').getContext('2d');
      const fills=[];
      g.fill=path=>{if(path)fills.push(path)};
      drawEntrance(g,.95);
      const [stone,turf,posts]=fills;
      const inside=(path,x,z)=>g.isPointInPath(path,x,z);
      for(const z of [-162.45,-142.45])for(const x of [297.65,317.65]){
        if(!inside(turf,x,z))throw Error('Missing quadrant');
      }
      for(let x=246.81;x<341;x+=.13){
        const z=x<278?-154.45+(x-251.5)*1.95/24.88:-152.45;
        if(!inside(stone,x,z)||inside(posts,x,z))throw Error('Gap in approach at '+x);
        if(Math.abs(x-307.65)>3.06&&inside(turf,x,z))throw Error('Blocked walk at '+x);
      }
      for(const z of [-187,-122])if(!inside(posts,252.5,z))throw Error('Missing gatehouse');
      for(const z of [-180.1,-129.1])if(inside(posts,252.5,z))throw Error('Blocked drive');
      for(let z=-306;z<-174;z++)if(!inside(stone,275.3,z))throw Error('Gap on the bus walk');
      const simple=fills.length;
      drawEntrance(g,5);
      const [walk,piers]=fills.slice(simple+3);
      for(const side of [-1,1])for(const south of [false,true]){
        for(let i=0;i<7;i++){
          const [a,b]=galleryPair(side,i,south);
          for(const p of [a,b])assertPoint(p);
          function assertPoint(p){
            if(!inside(piers,...p)||!inside(walk,...p))throw Error('Missing gallery column '+p);
          }
          const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
          if(!inside(walk,x,z)||inside(piers,x,z))throw Error('Blocked gallery '+x+','+z);
        }
      }
      return [simple,fills.length-simple,stone===fills[simple]];
    },['data:text/javascript;base64,'+Buffer.from(src).toString('base64'),plan]);
    assert.deepEqual(result,[3,7,true]);
  }finally{await b.close()}
})();
