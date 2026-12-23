import assert from 'node:assert/strict'
import {classify,sealTracker} from './moves.js'
const shapes=[0,1,14,3,9,7]
function hand(id,side,gap=.01){
  const x=.5+side*.21
  const points=Array.from({length:21},()=>({x,y:.78}))
  for(let j=0;j<4;j++){
    const px=x+side*(j-1)*.05
    points[j*4+5]={x:px,y:.57}
    points[j*4+6]={x:px,y:.46}
    points[j*4+8]={x:j?px:.5+side*gap,y:shapes[id]&(1<<j)?.25:.62}
  }
  if(id===2)points[4]={...points[8]}
  return points
}
for(let i=0;i<6;i++){
  const tracker=sealTracker()
  const pair=gap=>[-1,1].map(s=>hand(i,s,gap))
  for(const h of pair(.01))assert.equal(classify(h),i)
  if(i<3){
    for(let t=0;t<=500;t+=100){
      const result=tracker.sample([hand(i,1)],t)
      assert.equal(result.id,i)
      assert.equal(result.progress===1,t===500)
    }
    continue
  }
  assert.equal(tracker.sample([hand(i,-1)],0).id,undefined)
  assert.equal(tracker.sample([hand(i,-1),hand(i===5?3:5,1)],100).id,undefined)
  assert.equal(tracker.sample(pair(.01),200).id,undefined)
  assert.equal(tracker.sample(pair(.15),300).id,undefined)
  for(let t=400;t<900;t+=100)assert.ok(tracker.sample(pair(.01),t).progress<1)
  assert.equal(tracker.sample(pair(.08),900).id,undefined)
  for(let t=1000;t<=1800;t+=100){
    const result=tracker.sample(pair(.01).reverse(),t)
    assert.equal(result.id,i)
    assert.equal(result.progress===1,t===1800)
  }
  tracker.lock()
  assert.equal(tracker.sample(pair(.01),1900).id,undefined)
  tracker.sample(pair(.15),2400)
  assert.equal(tracker.sample(pair(.01),2900).id,undefined)
}
console.log('Three attacks and three two-hand seals passed')
