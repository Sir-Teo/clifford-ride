// Run after the offline game and the estate index are built.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const errors=[];
  try{
    const page=await browser.newPage({offline:true,viewport:{width:1180,height:805},reducedMotion:'reduce'});
    page.on('pageerror',e=>errors.push(e.message));
    const url=pathToFileURL(resolve('dist/estate/index.html')).href;
    await page.goto(url);
    assert.deepEqual(errors,[]);
    const check=await page.evaluate(()=>{
      const valid=pose=>pose?.length===6&&pose.every(Number.isFinite);
      return [site.r.length,site.s.length,site.b.length,
        site.r.every(t=>valid(t.pose)&&t.hits<=t.count),
        site.s.every(t=>valid(t.above)&&(t.matches.length||t.replacement)),
        site.b.every(t=>valid(t.above)&&(!t.pose||valid(t.pose))),
        site.r.every(t=>t.near.every(([j])=>site.cameras[j]))];
    });
    assert.deepEqual(check,[1115,5785,5409,true,true,true,true]);
    assert.equal(await page.inputValue('#scope'),'inside');
    assert.match(await page.textContent('#stat'),/^4,662 scene roofs$/);
    assert(await page.evaluate(()=>current.inside&&eligible.includes(index)));
    const inside=await page.evaluate(()=>['r','s','b'].map(k=>site[k].map(t=>t.inside)));
    assert.deepEqual(inside.map(list=>list.filter(Boolean).length),[278,5090,4662]);
    const gate=await page.evaluate(()=>{
      const g=site.b.find(t=>t.p[0][0]===-445.4&&t.p[0][1]===818.35);
      return [g.inside,g.matches.length,g.road,...g.pose];
    });
    assert.deepEqual(gate.slice(0,3),[true,0,498]);
    assert.ok(Math.abs(gate[3]+452)<.4&&gate[4]>818&&gate[4]<831&&Math.abs(gate[5]-90)<5);
    assert.equal(inside[0][622],true);
    assert.equal(inside[0][1064],false);
    // Both court wings are inside the estate, although their best
    // geometric sightlines come from a road crossing the boundary.
    assert.equal(inside[0][688],false);
    assert.deepEqual(await page.evaluate(()=>[5393,5394].map(i=>{
      const roof=site.b[i];
      return [roof.p[0],roof.inside,roof.road,roof.f,roof.matches.length];
    })),[[[674,256],true,688,2,0],[[751,255],true,688,2,0]]);
    // The low roof overlaps a former apartment outline. Both layers
    // retain their own floor count and point to one another.
    assert.deepEqual(await page.evaluate(()=>{
      const source=site.s[5480],roof=site.b[5395];
      return [source.matches,source.f,roof.matches,roof.f,roof.inside,roof.road];
    }),[[5395],7,[5480],1,true,1112]);
    // One existing louvred block spans the last two old units beside 学院路.
    assert.deepEqual(await page.evaluate(()=>{
      const roof=site.b[5396];
      return [roof.inside,roof.road,roof.f,roof.matches.slice().sort((a,b)=>a-b),
        site.s[5092].matches,site.s[5093].matches];
    }),[true,192,2,[5083,5084,5092,5093],[5396],[5396]]);
    // The shop north of the bend replaces portions of four generated
    // apartments. The adjacent two west of its entrance stay unmatched.
    assert.deepEqual(await page.evaluate(()=>{
      const roof=site.b[5397],ids=roof.matches.slice().sort((a,b)=>a-b);
      return [roof.inside,roof.road,roof.f,ids,ids.map(i=>site.s[i].matches),
        site.s[2031].matches,site.s[2032].matches];
    }),[true,652,1,[2074,2075,2117,2118],[[5397],[5397],[5397],[5397]],[],[]]);
    // The lake cabin crosses the boundary, although its centre is inside.
    // All eleven buildings have a street sightline and no source overlap.
    assert.deepEqual(await page.evaluate(()=>site.b.slice(5398).map(t=>
      [t.inside,t.road,t.f,t.matches.length,!!t.pose])),[
      [true,609,1,0,true],
      ...Array(4).fill([true,713,1,0,true]),
      [false,620,1,0,true],
      [true,620,1,0,true],[true,620,1,0,true],
      [true,14,1,0,true],
      [true,6,1,0,true],[true,20,1,0,true]
    ]);
    // 祈福天湖路 leaves the estate between two in-bound vertices.
    assert.equal(inside[0][687],false);
    for(const [i,name] of ['roads','footprints','roofs'].entries()){
      const [header,...rows]=readFileSync(resolve('dist/estate',name+'.csv'),'utf8').trimEnd().split(/\r?\n/);
      assert.ok(header.endsWith(',inside_qifu'));
      assert.deepEqual(rows.map(row=>row.split(',').at(-1)),inside[i].map(v=>v?'True':'False'));
    }
    const [pathEye,warehouse]=await page.evaluate(()=>[site.r[713].pose,site.b[135].above]);
    assert(Math.abs(pathEye[0]-464)<.01&&Math.abs(pathEye[1]-822.7)<.1);
    assert(warehouse[5]<70&&warehouse[4]>=80);
    if(process.env.RIDE_PROOF)await page.screenshot({path:resolve(process.env.RIDE_PROOF,'desktop.png')});
    await page.selectOption('#group','s');
    assert.match(await page.textContent('#stat'),/^5,090 source footprints$/);
    assert(await page.evaluate(()=>current.inside&&eligible[0]===index));
    await page.selectOption('#focus','different');
    assert.match(await page.textContent('#stat'),/^60 /);
    await page.selectOption('#scope','all');
    assert.match(await page.textContent('#stat'),/^62 /);
    await page.click('#next');
    await page.selectOption('#scope','inside');
    await page.selectOption('#group','r');
    assert.equal(await page.inputValue('#scope'),'inside');
    assert.match(await page.textContent('#stat'),/^278 roads$/);
    assert.equal(await page.locator('#different').isDisabled(),true);
    await page.click('#prev');
    assert(await page.evaluate(()=>current.inside&&eligible.at(-1)===index));
    await page.click('#next');
    assert(await page.evaluate(()=>index===eligible[0]));
    if(await page.evaluate(()=>site.cameras.length)){
      for(const filter of ['near','far']){
        await page.selectOption('#focus',filter);
        assert(await page.evaluate(q=>eligible.length>0&&eligible.includes(index)&&
          eligible.every(i=>site.r[i].inside&&Boolean(site.r[i].near.length)===(q==='near')),filter));
      }
      await page.selectOption('#focus','all');
    }
    await page.fill('#search','1064');
    assert.equal(await page.locator('#results button').count(),0);
    await page.fill('#search','15');
    await page.press('#search','Enter');
    assert.match(await page.textContent('#data'),/First 49 m inbound only, then both ways/);
    await page.fill('#search','622');
    await page.press('#search','Enter');
    assert.match(await page.textContent('#name'),/湖景路/);
    await page.selectOption('#scope','all');
    assert.match(await page.textContent('#stat'),/^1,115 roads$/);
    await page.fill('#search','1064');
    await page.press('#search','Enter');
    assert(await page.evaluate(()=>index===1064&&!current.inside));
    // A saved exterior link stays usable. Returning to the estate must
    // select a valid in-scope record even if the old ID was excluded.
    await page.reload();
    assert.equal(await page.inputValue('#scope'),'all');
    assert(await page.evaluate(()=>index===1064&&eligible.includes(index)));
    await page.selectOption('#scope','inside');
    assert(await page.evaluate(()=>current.inside&&eligible.includes(index)));
    await page.fill('#search','580');
    await page.press('#search','Enter');
    assert.match(await page.textContent('#name'),/绿怡东路/);
    const profiles=await page.evaluate(()=>site.previews);
    if(profiles.length){
      const checkImage=async (q,key)=>{
        const src=await page.locator('#image').evaluate(async img=>{
          await img.decode();return [img.getAttribute('src'),img.naturalWidth,img.naturalHeight];
        });
        assert.deepEqual(src,['frames/'+q+'/'+key+'.jpg',400,240]);
      };
      await checkImage(profiles[0],'r580');
      await page.click('#turn');
      await checkImage(profiles[0],'v580');
      if(profiles.length===2){
        await page.click('#quality');
        await checkImage(profiles[1],'v580');
        await page.click('#quality');
      }
      await page.click('#turn');
    }
    await page.setViewportSize({width:395,height:804});
    assert.equal(await page.evaluate(()=>document.body.scrollWidth),395);
    await page.click('#reset');await page.click('#centre');
    if(process.env.RIDE_PROOF)await page.screenshot({path:resolve(process.env.RIDE_PROOF,'mobile.png')});
    const base=await page.locator('#launch a').first().getAttribute('href');
    const link=new URL(base,page.url());
    link.searchParams.set('quality','compact');
    const pose=link.hash.slice(8).split('/').map(Number);
    await page.goto(link.href);
    await page.waitForFunction(()=>window.ride&&!document.querySelector('#load'),null,{timeout:90000});
    const camera=await page.evaluate(()=>[...ride.cam.position.toArray(),ride.cam.fov,
      ride.R.getContext().getError()]);
    assert.ok(Math.hypot(camera[0]-pose[0],camera[2]-pose[1])<.01,JSON.stringify({pose,camera}));
    assert.equal(camera[4],0);
    assert.deepEqual(errors,[]);
    console.log('Estate index and game launch passed',check.slice(0,3));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
