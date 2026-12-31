import test from 'node:test';
import assert from 'node:assert/strict';
import {fuyinRing} from '../fuyin-mart-plan.js';
import {fuyinWindow} from '../fuyin-window.js';

for(const compact of [false,true])test((compact?'compact':'full')+' · 福荫路 light and notices fit between the existing mullions',()=>{
  const signs=[],boxes=[],words=[],rings=[],paper=[],X=fuyinRing[1][0];
  fuyinWindow({compact,ground:()=>-.49,box:(...b)=>boxes.push(b),sign:(...s)=>signs.push(s),
    buf:()=>({quad:(...p)=>paper.push(p)}),lin:c=>c});
  assert.equal(signs.length,2);
  const [,x,y,z,a,w,h,o]=signs[0];
  assert.ok(a===Math.PI/2&&x<X&&z-w/2>51.144&&z+w/2<52.136);
  assert.ok(y+h/2<1.98&&y-h/2>.94&&o.glow>o.day&&o.day>0);
  const width=Math.round(w*o.pixelsPerMetre),height=Math.round(h*o.pixelsPerMetre);
  assert.ok(width*height<=(compact?7000:16000));
  const noop=()=>{};
  o.draw({save:noop,restore:noop,scale:noop,fillRect:noop,beginPath:noop,stroke:noop,
    ellipse:(...p)=>rings.push(p),fillText:t=>words.push(t)},width,height);
  assert.deepEqual(words,['OPEN']);
  assert.equal(rings.length,1);
  const [,,Y,Z,,W,H,menu]=signs[1];
  assert.ok(Y+H/2<1.98&&Z-W/2>48.024&&Z+W/2<49.016);
  assert.ok(menu.glow<o.glow&&Math.round(W*menu.pixelsPerMetre)*Math.round(H*menu.pixelsPerMetre)<=(compact?6000:12500));
  menu.draw({save:noop,restore:noop,scale:noop,fillRect:noop,beginPath:noop,translate:noop,
    ellipse:noop,rotate:noop,fill:noop},90,132);
  for(const [,x,y,z,w,h,d] of boxes){
    assert.ok(x+w/2<X&&z-d/2>47.86&&z+d/2<52.30);
    assert.ok(y>.89&&y+h<2.05);
  }
  const sheets=paper.filter(([a,b,c])=>c[1]-a[1]>.8);
  assert.equal(sheets.length,2);
  for(const [a,b,c] of sheets)
    assert.ok(a[0]<X&&a[1]>.94&&c[1]<1.98&&b[2]>48.024&&a[2]<50.056);
  const panel=paper.filter(([a])=>a[1]>2);
  for(const [a,b,c,d,n] of panel){
    assert.ok(a[0]<X&&a[1]>2.029&&c[1]<2.68);
    assert.ok(b[2]>50.104&&a[2]<51.096&&b[2]<a[2]&&d[1]>a[1]);
    assert.deepEqual(n,[1,0,0]);
  }
  const strokes=panel.filter(q=>q[6]==='#dadfc0');
  assert.equal(new Set(strokes.map(([a])=>a[1])).size,2);
  for(const z of [49.56,48.52])
    assert.equal(paper.filter(([a])=>a[1]>1.8&&a[1]<1.98&&Math.abs(a[2]-z)<.305).length,2);
  assert.ok(boxes.length*12+paper.length*2+4<=88);
});
