import test from 'node:test';
import assert from 'node:assert/strict';
import rideURL from '../tools/ride-url.cjs';

test('review tools start at the documented local server with independent bookmarks',()=>{
  const first=rideURL([],{}),second=rideURL([],{});
  first.hash='garden';
  first.searchParams.set('quality','compact');
  assert.equal(second.href,'http://127.0.0.1:8791/');
});

test('garden switches work without a positional URL, and an explicit URL takes precedence',()=>{
  const env={RIDE_URL:'http://127.0.0.1:9123/site/'};
  for(const flag of ['--office','--window','--junction']){
    assert.equal(rideURL([flag],env).href,env.RIDE_URL);
    const explicit='http://localhost:8000/';
    assert.equal(rideURL([flag,explicit],env).href,explicit);
    assert.equal(rideURL([explicit,flag],env).href,explicit);
  }
});
