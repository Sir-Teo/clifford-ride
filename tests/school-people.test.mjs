import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {campusWalkers,positionOnPath} from '../campus-life.js';
import {academyLift} from '../academy-site.js';
import {createDeck} from '../campus-deck.js';

W.setData(data);
W.prepRoads();

test('plaza visitors and sports groups keep both passing sides on their own floor',()=>{
  const deck=createDeck(W);
  const groups=campusWalkers(W.ground,x=>x).filter(o=>o.path.day);
  assert.equal(groups.filter(o=>o.chat).length,4);
  assert.equal(groups.filter(o=>o.path.speed).length,3);
  for(const {path:p,deck:y} of groups){
    for(let t=0;t<(p.speed?2*p.half/p.speed:1);t+=.08){
      const {x,z,h}=p.speed?positionOnPath(p,t,{}):p;
      for(const d of p.speed?[-p.dodge,0,p.dodge]:[0]){
        const X=x+d*Math.cos(h),Z=z-d*Math.sin(h);
        if(p.deck){
          assert.ok(deck.safe(X,Z));
          assert.equal(deck.height(X,Z),y);
        }else assert.equal(academyLift(X,Z,W.ground),.045);
      }
    }
  }
});
