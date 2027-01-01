import test from 'node:test';
import assert from 'node:assert/strict';
import {hintBook,hintText,readFor} from '../hints.js';

const shelf=(data={})=>({data,getItem:k=>data[k]??null,setItem(k,v){data[k]=v}});
const on={car:false,walked:0,driven:0,ran:false,mapped:false,inside:false,door:false};
const wait=(book,s,seconds,quiet)=>{let id;for(let i=0;i<seconds*10;i++)id=book.update(.1,{...on,...s},quiet);return id};

test('hints come one at a time, leave once followed and never return',()=>{
  const store=shelf(),book=hintBook(store);
  assert.equal(wait(book,{},2),'walk');
  assert.equal(wait(book,{walked:6},.1),null,'followed');
  assert.equal(wait(book,{walked:20},4),'run');
  assert.equal(wait(book,{walked:20,ran:true},4),null);
  assert.equal(wait(book,{car:true,walked:20,ran:true},4),'drive');
  assert.equal(wait(book,{car:true,walked:20,driven:160,ran:true},4),'map');
  assert.equal(wait(book,{walked:20,driven:160,ran:true,mapped:true},4),null);
  assert.equal(wait(book,{walked:20,ran:true,mapped:true,door:true},4),'door');
  wait(book,{walked:20,inside:true},1);
  assert.ok(book.done);
  const again=hintBook(shelf(store.data));
  assert.ok(again.done);assert.equal(wait(again,{},9),null);
});
test('an unread hint waits for the action prompt and then goes by itself',()=>{
  const book=hintBook(shelf());
  assert.equal(wait(book,{},30,true),null);
  assert.equal(wait(book,{},readFor-1),'walk');
  assert.equal(wait(book,{},2),null);
});
test('a damaged or blocked store does no harm, and every hint has four texts',()=>{
  for(const bad of ['{','null','7'])assert.equal(hintBook(shelf({'qf-hints':bad})).done,false);
  const shut={getItem(){throw Error()},setItem(){throw Error()}};
  assert.equal(wait(hintBook(shut),{},2),'walk');
  for(const id of ['walk','run','door','drive','map'])assert.equal(new Set([0,1,2,3].map(i=>hintText(id,i>1,i%2))).size>1,true);
  assert.equal(hintText(null,true,true),'');
});
