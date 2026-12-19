import test from 'node:test';
import assert from 'node:assert/strict';
import {startGame} from '../src/game.js';
import {render} from '../src/render.js';
test('canvas renderer exercises pristine, worn, spinning and terminal modes without throwing',()=>{
  let calls=0;
  const ctx=new Proxy({}, {get(target,key){if(key in target)return target[key];if(key==='createLinearGradient')return ()=>({addColorStop(){}});return ()=>{calls++};}});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  try{
    const g=startGame();render(ctx,g);g.damage=80;g.spin=1;g.spinAngle=Math.PI;g.impact=.3;g.skids=[{x:330,y:510,angle:.2,life:.5,time:0}];render(ctx,g);g.mode='crashed';g.crash={x:g.x,y:g.y};g.crashAge=.2;render(ctx,g);
    assert.ok(calls>100);
  }finally{delete globalThis.document;}
});
