import * as T from 'three'
import {city,districts,group,mesh,glow,basic,box} from './city.js'
const $=id=>document.getElementById(id)
const renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true})
renderer.autoClear=false
const shot=new T.PerspectiveCamera(56,1,.05,200)
const camera=new T.PerspectiveCamera(62,1,.05,260)
camera.position.y=2.3;camera.rotation.x=-.115
const scene=new T.Scene()
let district=0
const labels=['Pull inward','Push away','Pierce','Two V signs','Two horns','Two threes']
const touch=matchMedia("(any-pointer: coarse)")
const skyline=city(renderer,camera)
let enemies=[]
function resize(){
  renderer.setPixelRatio(Math.min(touch.matches?1.25:1.6,devicePixelRatio))
  renderer.setSize(innerWidth,innerHeight,false)
  const oldScale=Math.min(1,camera.aspect*.91)
  for(const e of enemies)e.x*=Math.min(1,innerWidth/innerHeight*.91)/oldScale
  camera.fov=innerWidth<innerHeight?78:62
  shot.aspect=camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  renderer.autoClear=true;scene.background=skyline(district);renderer.autoClear=false
  renderer.render(scene,camera)
}
resize()
window.addEventListener('resize',resize)
import {hands} from './hands.js'
const drawHands=hands()
import {moves,domainSigns} from './moves.js'
import {gestures} from './gestures.js'
import {spirit,removeSpirit,animate} from './spirits.js'
import {collapse,dispose,effect} from './effects.js'
scene.add(new T.HemisphereLight(0xf0cdff,0x8c6cff,1.55))
for(const s of [-1,1]){
  const light=new T.DirectionalLight(s<0?0xff4576:0x42ceff,4.2)
  light.position.set(s,1,-.5);scene.add(light)
}
const V=T.Vector3
let audio,muted=false,time=0,wave=1,hp=100,started=false,casting=null,lastAttack=0
let effects=[],cool=moves.map(()=>0),delay=0,flash=0,usingCamera=false
let aim=new T.Vector2(),notice
const modal=document.querySelector('dialog')
function message(text){
  clearTimeout(notice);$('message').textContent=text
  notice=setTimeout(()=>$('message').textContent='',2300)
}
function hint(cam=usingCamera){
  usingCamera=cam
  document.body.classList.toggle('tracking',cam)
  $('hint').textContent=cam?'Domains · Match both hands, then touch index tips':touch.matches?'Tap a move to cast · Tap a spirit to aim':'1–3 Cast   ·   4–6 Learn a two-hand seal'
  buttons.forEach((b,i)=>b.querySelector('small').textContent=cam?moves[i][2]:touch.matches&&i>=3?["Void","Shrine","Mountain"][i-3]:labels[i])
}
function tone(freq,end,seconds,type='sine',vol=.09){
  if(muted||!audio)return
  let o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime
  o.type=type;o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(end,now+seconds)
  g.gain.setValueAtTime(vol,now);g.gain.exponentialRampToValueAtTime(.0001,now+seconds)
  o.connect(g).connect(audio.destination);o.start();o.stop(now+seconds)
}
function unlock(){
  if(!muted&&window.AudioContext){audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}
}
document.addEventListener('pointerdown',unlock)
function toggleSound(){
  muted=!muted
  $('waves').setAttribute('d',muted?'M16 9L22 15M22 9L16 15':'M16 8Q20 12 16 16M19 5Q26 12 19 19')
  tone(660,920,.18)
}
$('sound').onclick=toggleSound
let ruins=[]
function clearCity(){
  for(const r of ruins)dispose(r.root)
  ruins=[];skyline.reset()
}
function changeDistrict(n){
  clearCity()
  district=n
  $('location').querySelector('span').textContent=districts[n]
  resize()
}
function show(title,body,actions){
  modal.querySelector('h1').textContent=title
  modal.querySelector('article').innerHTML=body
  $('actions').replaceChildren()
  actions.forEach(([label,fn],i)=>{
    const b=document.createElement('button');b.textContent=label
    if(i===0)b.id='primary'
    b.onclick=()=>{modal.close();fn?.()};$('actions').append(b)
  })
  if(!modal.open)modal.showModal()
}
$('location').onclick=()=>show('Choose district','<p>Change the skyline without losing your progress.</p>',districts.map((d,i)=>[d,()=>changeDistrict(i)]))
function guide(){
  show('How to play','<p>Stop six waves. Press 1–3 or tap an attack to auto-aim. Click a spirit or building to aim it yourself.</p>'+
  moves.map(([name,c,sign,desc],i)=>(i===3?'<h3>领域展开 · Touch or camera</h3><p>Tap a domain on a touchscreen. For gestures, start apart. Show the same sign on both hands, touch index tips and hold for 0.8 seconds.</p>':'')+
  '<div class="row"><b style="color:'+c+'">'+(i+1)+' '+name+'</b><span>'+(i<3?sign:domainSigns[i-3])+'</span><span>'+desc+'</span></div>').join('')+
  '<p>For Hollow Purple, touch thumb to index with the other three fingers straight. Lower hands to reset.</p>',[['Got it']])
}
function learnSeal(i){
  const [name,color,sign,desc]=moves[i]
  const actions=usingCamera?[['Try it']]:[['Enable gestures',()=>$('camera').click()],['Back']]
  const image=['void','shrine','mountain'][i-3]
  show(name,'<p>'+desc+'</p><img class="seal-preview" alt="'+sign+' with index fingertips meeting" src="assets/seal-'+image+'.jpg"><h3 style="color:'+color+'">'+sign+'</h3><p>Raise <b>'+domainSigns[i-3]+'</b> on each hand. Fold the remaining fingers. Start with your hands apart.</p><p>Touch your index fingertips together and hold for <b>0.8 seconds</b>. Keep wrists apart and both hands visible.</p>',actions)
}
$('guide').onclick=guide
function pause(){show('Paused','Wave '+wave+' / 6 · '+districts[district],[['Resume'],['Move guide',guide],['Restart',reset]])}
$('pause').onclick=pause
function vitality(){
  $('hp').textContent=hp;$('fill').style.width=hp+'%'
  $('count').textContent=enemies.length+(enemies.length===1?' spirit':' spirits')
}
function spawn(){
  $('number').textContent=String(wave).padStart(2,'0')
  for(let j=0;j<wave+4;j++){
    let [x,z,r]=[[-4.05,-7.5,.92],[4.45,-8.5,1],[0,-12,1.32],[-4.5,-16,.95],[4.7,-17,.98]][j]||[(j%2?1:-1)*(j-4),-13-2*j,1.1]
    if(j===2&&wave%3===0)r=1.86
    x*=Math.min(1,camera.aspect*.91)
    enemies.push(spirit(scene,x,z,r,(j===2?4:2)+Math.floor(wave/2)+(r>1.6?4:0),j*4.27))
  }
  delay=0;vitality();hint()
}
function reset(){
  realm?.draw(5);realm=null;cinema(false)
  clearCity();resize()
  enemies.forEach(removeSpirit);enemies=[]
  effects.forEach(f=>f.draw(10));effects=[];casting=null
  wave=1;hp=100;lastAttack=0;started=false;cool.fill(0);flash=0;message('');spawn()
}
function center(e){return e.root.position.clone().add(new V(0,e.face.position.y*e.size,0))}
function fire(i,auto=false,verified=false){
  if(i>=3&&!verified){if(!realm&&!modal.open)learnSeal(i);return false}
  if(modal.open||!enemies.length||hp<=0||casting?.age<(casting?.i===2?1.17:.78)||cool[i]>0)return false
  if(realm)return false
  started=true;hint()
  const [name,color,,,cd]=moves[i]
  if(i>=3){
    realm={i,age:0,color,draw:expand(scene,i-3,color,shot,enemies),target:new V(0,1,-12),victims:[...enemies]}
    casting=realm;cool[i]=cd
    document.body.classList.add('casting-domain')
    $('cinema').style.setProperty('--tint',color)
    $('cinema').innerHTML='<div><small>领域展开 &nbsp; / &nbsp; DOMAIN EXPANSION</small><b>'+name+'</b><span>'+moves[i][3].split(' · ')[0]+'</span></div>'
    message('')
    tone(63,[580,142,86][i-3],1.85,'triangle',.25)
    tone([920,188,82][i-3],[68,39,24][i-3],3.28,i===3?'sine':'sawtooth',.075)
    return true
  }
  lastAttack=i
  const score=e=>{
    const p=center(e).project(camera)
    return auto?-e.root.position.z:Math.hypot((p.x-aim.x)*camera.aspect,p.y-aim.y)
  }
  const ordered=[...enemies].sort((a,b)=>score(a)-score(b)) 
  const building=!auto&&score(ordered[0])>.23?skyline.aim(aim):null
  const target=building?.p||center(ordered[0])
  const dist=e=>center(e).distanceTo(target)
  let victims=ordered.filter(e=>{
    const p=center(e)
    if(i===2)return Math.abs(p.x-target.x*p.z/target.z)<1.94
    return dist(e)<[9,8][i]
  }).sort((a,b)=>dist(a)-dist(b))
  if(i===0)victims=victims.slice(0,4)
  const draw=effect(scene,i,color,target)
  casting={i,color,age:0,draw,victims,target,direct:building?.b}
  effects.push(casting)
  cool[i]=cd
  if(i===0)tone(710,63,.85,'sine',.17)
  else if(i===1)tone(88,530,.63,'triangle',.15)
  else for(const hz of [180,270,360])tone(hz,540,1.06,'sine',.081)
  message(name+' · '+labels[i])
  clearTimeout(notice);notice=setTimeout(()=>$('message').textContent='',1000)
  return true
}
function impact(f){
  const {victims,i}=f
  const damage=[2,3,5,2,6,5][i]
  tone([240,110,310,640,80,140][i],32,.61,'triangle',.28)
  tone(74,19,.52,'sine',.26)
  const broken=skyline.destroy(f.target,f.direct,i)
  if(broken.length){
    ruins.push(collapse(scene,broken,i))
    resize();tone(84,21,1.32,'sawtooth',.14)
  }
  flash=.15
  for(const e of victims){
    if(!enemies.includes(e))continue
    e.hp-=damage;e.hit=.17
    if(i===3)e.freeze=6
    if(i===1)e.root.position.z=Math.max(-26,e.root.position.z-7)
    if(e.hp<=0){
      removeSpirit(e);enemies.splice(enemies.indexOf(e),1)
      tone(880,1480,.21,'sine',.035)
    }
  }
  vitality()
}
const positions=new Float32Array(180*3)
for(let i=0;i<positions.length;i+=3){
  positions[i]=Math.random()*16-8;positions[i+1]=Math.random()*6;positions[i+2]=-Math.random()*19-3
}
const geometry=new T.BufferGeometry()
geometry.setAttribute('position',new T.BufferAttribute(positions,3))
const dust=new T.Points(geometry,new T.PointsMaterial({size:.042,color:0xffcf79,transparent:true,opacity:.83}))
scene.add(dust)
const buttons=moves.map(([name,c,sign,desc,cd,icon],i)=>{
  const b=document.createElement('button')
  b.className='move';b.title=i<3?desc:'Learn seal · '+desc;b.style.setProperty('--c',c)
  b.innerHTML='<kbd>'+(i+1)+'</kbd><svg viewBox="0 0 72 72" fill="currentColor">'+icon+'</svg>'+name+'<small></small><em></em>'
  b.onclick=e=>fire(i,true,e.pointerType==="touch"||touch.matches);$('moves').append(b);return b
})
function aimAt(e){
  aim.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
  $('reticle').style.left=e.clientX+'px';$('reticle').style.top=e.clientY+'px'
}
$('world').onpointermove=aimAt
$('world').onpointerdown=e=>{if(!e.button){aimAt(e);fire(lastAttack)}}
window.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
  unlock()
  if(modal.open){if(e.key==='g'&&modal.querySelector('.row'))modal.close();return}
  if(e.key==='Escape')pause()
  if(e.code==='KeyG')guide()
  if(e.code==='KeyM')toggleSound()
  if(/^[1-6]$/.test(e.key))fire(+e.key-1,true)
  if(e.code==='Space'){e.preventDefault();fire(lastAttack,true)}
})
import {expand,cutAt,strikeAt} from './domains.js'
let realm=null
function cinema(on){
  if(!realm)document.body.classList.remove('casting-domain')
  document.body.classList.toggle('showing-domain',on)
  for(const ruin of ruins)ruin.root.visible=!on
}
const track=gestures(fire,message,hint,()=>modal.open||!!realm)
function end(win){
  show(win?'City protected':'Overrun',win?'All six waves cleared. Shinjuku is safe.':'You reached wave '+wave+' in '+districts[district]+'.',[['Play again',reset]])
}
modal.oncancel=e=>{if(hp<=0||(!enemies.length&&wave===6))e.preventDefault()}
window.addEventListener('blur',()=>{if(started&&!modal.open)pause()})
function update(dt){
  for(let i=1;i<positions.length;i+=3)positions[i]=(positions[i]+dt*.4)%6
  geometry.attributes.position.needsUpdate=true;dust.position.x=.41*Math.sin(time*.6)
  time+=dt;flash=Math.max(0,flash-dt)
  for(const ruin of ruins)ruin.update(dt)
  effects=effects.filter(f=>{
    f.age+=dt
    if(f.age>=(f.i===2?1.04:.7)&&!f.hit){f.hit=true;impact(f)}
    if(f.i===0&&f.age>.38&&f.age<1.68){
      for(const e of f.victims)if(enemies.includes(e)){
        e.root.position.x+=(f.target.x-e.root.position.x)*dt*4
        e.root.position.z+=(f.target.z-e.root.position.z)*dt*4
        e.x=e.root.position.x
      }
    }
    return f.draw(f.age)
  })
  if(realm){
    realm.age+=dt
    if(realm.age>=cutAt&&realm.age-dt<cutAt){
      tone(102,28,2.44,'sine',.25)
      if(realm.i===3)for(const freq of [330,495,660])tone(freq,freq*1.02,3.5,'sine',.045)
    }
    if(realm.age>=strikeAt&&!realm.hit){realm.hit=true;impact(realm)}
    if(!realm.draw(realm.age))realm=null
    cinema(!!realm&&realm.age>=cutAt)
  }
  if(casting?.age>(casting?.i===2?1.32:1.03))casting=null
  for(let e of [...enemies]){
    const p=e.root.position
    animate(e,time,dt)
    if(started&&!realm&&!e.freeze)p.z+=dt*(.72+wave*.155)
    const lane=e.x*Math.min(1,-p.z/8)
    p.x+=(lane+Math.sin(time+e.phase)*.28-p.x)*dt*2
    if(p.z>=-2.35){
      hp=Math.max(0,hp-20);flash=.48
      enemies.splice(enemies.indexOf(e),1);removeSpirit(e);vitality()
      tone(122,28,.45,'sawtooth',.13)
      if(!hp){end(false);break}
    }
  }
  if(!enemies.length&&hp>0&&!realm){
    if(!delay)message('Wave '+wave+' cleared')
    delay+=dt
    if(delay>2){
      if(wave===6)end(true)
      else{
        wave++;changeDistrict((district+1)%3);cool.fill(0);spawn()
        message(districts[district]+' · Wave '+wave)
      }
    }
  }
  $('flash').style.opacity=flash
  buttons.forEach((b,i)=>{
    cool[i]=Math.max(0,cool[i]-dt)
    const text=cool[i]?cool[i].toFixed(1):''
    if(b.lastChild.textContent!==text)b.lastChild.textContent=text
    b.classList.toggle('active',i===lastAttack)
    b.classList.toggle('locked',!!realm&&i>=3)
  })
}
spawn()
let previous=performance.now()
function frame(now){
  const dt=Math.min(.08,(now-previous)/1000);previous=now
  track(now)
  if(!modal.open)update(dt)
  const wide=realm&&realm.age>=cutAt
  renderer.shadowMap.enabled=!!wide
  renderer.clear();renderer.render(scene,wide?shot:camera)
  if(!wide)drawHands(renderer,time,camera.aspect,casting)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
