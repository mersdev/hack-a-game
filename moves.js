export const moves=[
  ['Chidori','#a19bff','Point','Lightning thrust arcs to nearby spirits.',2.2,'<path d="M52 4 14 42 34 39 23 69 61 26 40 31Z"/><path d="M23 17 5 35 18 30M54 54 70 36 56 43"/>'],
  ['Fireball','#ff8651','Fist','Fire Style · Exhale a spreading fireball.',3.4,'<path d="M33 3Q58 19 49 36 58 32 58 22C74 45 57 68 37 67 11 67 6 44 17 29Q19 44 25 39C36 31 21 26 33 3Z"/><path fill="#fff9ad" d="M36 65Q21 59 30 46L34 52Q42 46 38 33 60 55 36 65Z"/>'],
  ['Rasengan','#41f3ff','Open palm','Drive rotating chakra through a lane.',1.8,'<circle cx="36" cy="36" r="9"/><path id="sw" d="M35 23Q51 16 63 39Q66 12 31 4Q42 13 35 23Z"/><use href="#sw" transform="rotate(90 36 36)"/><use href="#sw" transform="rotate(180 36 36)"/><use href="#sw" transform="rotate(270 36 36)"/>'],
  ['无量空处','#c370ff','V sign','Unlimited Void · Stun every spirit.',9,'<g fill="none" stroke="currentColor"><circle cx="36" cy="36" r="21" stroke-width="4"/><ellipse cx="36" cy="36" rx="36" ry="8" transform="rotate(-30 36 36)" stroke-width="4"/></g><path d="M10 7 13 14 19 16 13 19 10 25 7 19 1 16 7 14ZM55 51 58 58 65 60 58 63 55 70 52 63 45 60 52 58Z"/>'],
  ['伏魔御厨子','#ff465e','Index + pinky','Malevolent Shrine · Slash the entire street.',12,'<path d="M3 30Q26 31 36 9Q46 31 69 30L59 37H13ZM10 39H62V44H10ZM15 44H22V65H15ZM50 44H57V65H50ZM28 45H44L36 61Z"/><path d="M12 17Q36 25 60 17L52 24H20Z"/>'],
  ['盖棺铁围山','#ffab46','First 3 fingers','Coffin of the Iron Mountain · Erupt under enemies.',10,'<path d="M3 64 25 28 34 32 24 47 39 42 34 62 48 36 41 38 45 27 69 64ZM35 29 23 13 31 16 36 3 40 16 55 9 44 24Z"/>']
]
// Four finger bits, index through pinky. Ignore thumb for mirrored hands.
export function classify(hand){
  const distance=(a,b)=>Math.hypot(hand[a].x-hand[b].x,hand[a].y-hand[b].y)
  let mask=0
  for(let i=0;i<4;i++){
    const tip=8+i*4
    if(distance(tip,0)>distance(tip-2,0)*1.16)mask|=1<<i
  }
  return [1,0,15,3,9,7].indexOf(mask)
}

export function signForHands(ids){
  if(ids.length===2){
    if(ids.every(id=>id===1))return 5
    if(ids.every(id=>id===3))return 4
  }
  return ids.find(id=>id>=0&&id!==2)??(ids.includes(2)?2:-1)
}
