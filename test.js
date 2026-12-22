import assert from 'node:assert/strict'
import {classify,moves,signForHands} from './moves.js'
const signs=['1000','0000','1111','1100','1001','1110']
assert.equal(moves.length,signs.length)
for(const [index,sign] of [...signs,'0101'].entries()){
  for(const side of [-1,1]){
    const points=Array.from({length:21},()=>({x:.5,y:.8}))
    for(let i=0;i<4;i++){
      const x=.5+(.08*i-.12)*side
      points[6+4*i]={x,y:.48}
      points[8+4*i]={x,y:sign[i]==='1'?.23:.61}
    }
    assert.equal(classify(points),index===6?-1:index)
  }
}
assert.equal(signForHands([1,1]),5)
assert.equal(signForHands([3,3]),4)
assert.equal(signForHands([2,0]),0)
assert.equal(signForHands([0,2]),0)
assert.equal(signForHands([]),-1)
console.log('Six gesture mappings and unknown pose passed on both hands')
