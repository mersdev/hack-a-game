export const moves=[
  ['Blue','#408bff','Fist','Pull nearby spirits together.',2.6,'<circle cx="36" cy="36" r="13"/><g stroke="currentColor" stroke-width="5" fill="none"><circle cx="36" cy="36" r="23" stroke-dasharray="24 12"/><path d="M7 7 22 22M50 50 65 65M7 65 22 50M65 7 50 22"/></g>'],
  ['Red','#ff3255','Point','Blast spirits away in a shockwave.',3.4,'<circle cx="36" cy="36" r="12"/><g stroke="currentColor" stroke-width="4" fill="none"><circle cx="36" cy="36" r="20"/><path d="M36 11V1M36 61V71M11 36H1M61 36H71M16 16 9 9M56 56 63 63M16 56 9 63M56 16 63 9"/></g>'],
  ['Hollow Purple','#c58bff','OK sign','Fuse Red and Blue into a piercing blast.',4.5,'<circle fill="#438aff" cx="20" cy="36" r="14"/><circle fill="#ff3658" cx="52" cy="36" r="14"/><path d="M36 3 44 27 64 36 44 45 36 69 28 45 8 36 28 27Z"/><circle cx="36" cy="36" r="8" fill="white"/>'],
  ['无量空处','#c370ff','Two V signs','Unlimited Void · Stun every spirit.',9,'<g fill="none" stroke="currentColor"><circle cx="36" cy="36" r="21" stroke-width="4"/><ellipse cx="36" cy="36" rx="36" ry="8" transform="rotate(-30 36 36)" stroke-width="4"/></g><path d="M10 7 13 14 19 16 13 19 10 25 7 19 1 16 7 14ZM55 51 58 58 65 60 58 63 55 70 52 63 45 60 52 58Z"/>'],
  ['伏魔御厨子','#ff465e','Two horns','Malevolent Shrine · Slash the entire street.',12,'<path d="M3 30Q26 31 36 9Q46 31 69 30L59 37H13ZM10 39H62V44H10ZM15 44H22V65H15ZM50 44H57V65H50ZM28 45H44L36 61Z"/><path d="M12 17Q36 25 60 17L52 24H20Z"/>'],
  ['盖棺铁围山','#ffab46','Two threes','Coffin of the Iron Mountain · Erupt under enemies.',10,'<path d="M3 64 25 28 34 32 24 47 39 42 34 62 48 36 41 38 45 27 69 64ZM35 29 23 13 31 16 36 3 40 16 55 9 44 24Z"/>']
]
export const domainSigns=['index + middle','index + pinky','index + middle + ring']
const distance=(a,b,aspect)=>Math.hypot((a.x-b.x)*aspect,a.y-b.y)
const palm=(hand,aspect)=>distance(hand[0],hand[9],aspect)
export function classify(hand,aspect=4/3){
  const d=(a,b)=>distance(hand[a],hand[b],aspect)
  const size=palm(hand,aspect)
  if(size<.055)return -1
  let mask=0
  for(let i=0;i<4;i++){
    const tip=8+i*4
    if(d(tip,0)>d(tip-2,0)*1.16)mask|=1<<i
  }
  if((mask&14)===14&&d(4,8)<size*.26)return 2
  return [0,1,-1,3,9,7].indexOf(mask)
}

// A monocular camera can measure projected contact, not depth between hands.
// Normalize by the smaller palm so bringing a hand closer cannot widen the seal.
export function sealTracker(){
  let pose=-1,since=0,apart=false,touching=false,latched=false,previous=-1
  function reset(){pose=-1;apart=touching=latched=false;previous=-1}
  function sample(hands,now,aspect=4/3){
    if(previous>=0&&now-previous>240)reset()
    previous=now
    const ids=hands.map(h=>classify(h,aspect))
    const two=hands.length===2
    const id=two&&ids[0]===ids[1]&&ids[0]>=3?ids[0]:
      hands.length===1&&ids[0]<3?ids[0]:-1
    if(id!==pose){pose=id;since=now;apart=touching=false}
    if(latched){
      if(id<0)latched=false
      else return {text:'Lower your hands to reset'}
    }
    if(id<0)return {text:two?'Match both hand shapes':ids[0]>=3?'Show the same sign on both hands':'Show a sign'}
    const name=moves[id][0]
    if(two){
      const [a,b]=hands
      const scale=Math.min(palm(a,aspect),palm(b,aspect))
      const gap=distance(a[8],b[8],aspect)/scale
      if(distance(a[0],b[0],aspect)<scale*.95||Math.max(palm(a,aspect),palm(b,aspect))>1.55*scale){
        apart=touching=false
        return {text:'Keep wrists apart at the same depth'}
      }
      if(gap>.55)apart=true
      if(!apart)return {text:'Start with index tips apart'}
      if(gap>.215){
        touching=false
        return {text:name+' · Touch index tips',join:true}
      }
      if(!touching){touching=true;since=now}
    }
    const progress=Math.min(1,(now-since)/(two?800:480))
    return {id,progress,join:two,text:name+' · '+(progress===1?'Ready':'Hold '+Math.floor(progress*100)+'%')}
  }
  return {sample,reset,lock(){latched=true}}
}
