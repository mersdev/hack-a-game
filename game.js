import * as T from 'three'
import {city,districts,group,mesh,glow,basic,box} from './city.js'
const $=id=>document.getElementById(id)
const renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true})
renderer.autoClear=false
const camera=new T.PerspectiveCamera(62,1,.05,260)
camera.position.y=2.3;camera.rotation.x=-.115
const scene=new T.Scene()
let district=0
const skyline=await city(renderer,camera)
function resize(){
  renderer.setPixelRatio(Math.min(1.6,devicePixelRatio))
  renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  renderer.autoClear=true;scene.background=skyline(district);renderer.autoClear=false
  renderer.render(scene,camera)
}
resize()
window.addEventListener('resize',resize)
import {hands} from './hands.js'
const drawHands=hands()
import {moves} from './moves.js'
import {gestures} from './gestures.js'
import {spirit,removeSpirit,animate} from './spirits.js'
import {collapse,dispose,effect} from './effects.js'
scene.add(new T.HemisphereLight(0xf0cdff,0x8c6cff,1.55))
for(const s of [-1,1]){
  const light=new T.DirectionalLight(s<0?0xff4576:0x42ceff,4.2)
  light.position.set(s,1,-.5);scene.add(light)
}
const V=T.Vector3
let audio,muted=false,time=0,wave=1,hp=100,started=false,casting=null,selected=0
let enemies=[],effects=[],cool=moves.map(()=>0),delay=0,flash=0,usingCamera=false
let aim=new T.Vector2(),notice
const modal=document.querySelector('dialog')
function message(text){
  clearTimeout(notice);$('message').textContent=text
  notice=setTimeout(()=>$('message').textContent='',2300)
}
function hint(cam=usingCamera){
  usingCamera=cam
  $('hint').textContent=cam?'Hold a sign to cast  ·  G for signs':started?'':matchMedia('(pointer:coarse)').matches?'Tap a move to cast':'Click a spirit or building   ·   1–6 Cast   ·   G Guide'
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
  show('Move guide','<p>Defend Kuala Lumpur for six waves. Aim at a spirit or building and click to cast. Scroll to select. Keys 1–6 and move tiles fire immediately.</p>'+
  moves.map(([name,c,sign,desc],i)=>'<div class="row"><b style="color:'+c+'">'+(i+1)+' '+name+'</b><span>'+sign+'</span><span>'+desc+'</span></div>').join('')+
  '<p>Enable Gestures for local camera tracking and auto-aim. Face your palm toward the camera. Hold a sign, then lower your hand or change signs. Horns uses index and pinky. Three uses index, middle and ring. Add a second open palm for extra power. Two V signs cast Shrine. Two fists cast Iron Mountain.</p>',[['Got it']])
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
  realm?.draw(5);realm=null
  clearCity();resize()
  enemies.forEach(removeSpirit);enemies=[]
  effects.forEach(f=>f.draw(10));effects=[];casting=null
  wave=1;hp=100;selected=0;started=false;cool.fill(0);flash=0;message('');spawn()
}
function center(e){return e.root.position.clone().add(new V(0,e.face.position.y*e.size,0))}
function fire(i,auto=false,boost=false){
  if(modal.open||!enemies.length||hp<=0||casting?.age<.78||cool[i]>0)return false
  if(realm&&i>=3)return false
  started=true;hint();selected=i
  const [name,color,,,cd]=moves[i]
  if(i>=3){
    realm={i,age:0,color,draw:expand(scene,i-3,color),boost,target:new V(0,1,-12),victims:[...enemies]}
    casting=realm;cool[i]=cd
    message('领域展开 · '+name+' · '+moves[i][3].split(' · ')[0])
    tone(63,244,1.4,'triangle',.26)
    return true
  }
  const score=e=>{
    const p=center(e).project(camera)
    return auto?-e.root.position.z:Math.hypot((p.x-aim.x)*camera.aspect,p.y-aim.y)
  }
  const ordered=[...enemies].sort((a,b)=>score(a)-score(b)) 
  const building=i<3&&!auto&&score(ordered[0])>.23?skyline.aim(aim):null
  const target=building?.p||center(ordered[0])
  const dist=e=>center(e).distanceTo(target)
  let victims=ordered.filter(e=>{
    const p=center(e)
    if(i===2)return Math.abs(p.x-target.x*p.z/target.z)<1.94
    return dist(e)<[10,6][i]*(boost?1.35:1)
  }).sort((a,b)=>dist(a)-dist(b))
  if(i===0)victims=victims.slice(0,boost?5:3)
  const draw=effect(scene,i,color,target,victims.map(center),boost)
  casting={i,color,age:0,draw,victims,target,boost,direct:building?.b}
  effects.push(casting)
  cool[i]=cd
  tone([420,145,350][i],900+i*110,.47,'triangle',.14)
  if(boost)message(name+' · Empowered')
  return true
}
function impact(f){
  const {victims,i,boost}=f
  const damage=[2,4,3,1,5,4][i]+(boost?2:0)
  tone([240,110,310,640,80,140][i],32,.61,'triangle',.28)
  tone(74,19,.52,'sine',.26)
  const broken=skyline.destroy(f.target,f.direct,i,boost)
  if(broken.length){
    ruins.push(collapse(scene,broken,i))
    resize();tone(84,21,1.32,'sawtooth',.14)
  }
  flash=.15
  for(const e of victims){
    if(!enemies.includes(e))continue
    e.hp-=damage;e.hit=.17
    if(i===3)e.freeze=6
    if(i===2)e.root.position.z=Math.max(-26,e.root.position.z-6)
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
  b.className='move';b.title=sign+' · '+desc;b.style.setProperty('--c',c)
  b.innerHTML='<kbd>'+(i+1)+'</kbd><svg viewBox="0 0 72 72" fill="currentColor">'+icon+'</svg>'+name+'<em></em>'
  b.onclick=()=>fire(i,true);$('moves').append(b);return b
})
function aimAt(e){
  aim.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
  $('reticle').style.left=e.clientX+'px';$('reticle').style.top=e.clientY+'px'
}
$('world').onpointermove=aimAt
$('world').onpointerdown=e=>{if(!e.button){aimAt(e);fire(selected)}}
$('world').onwheel=e=>{selected=(selected+(e.deltaY>0?1:5))%6}
window.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
  unlock()
  if(modal.open){if(e.key==='g'&&modal.querySelector('.row'))modal.close();return}
  if(e.key==='Escape')pause()
  if(e.code==='KeyG')guide()
  if(e.code==='KeyM')toggleSound()
  if(/^[1-6]$/.test(e.key))fire(+e.key-1)
  if(e.code==='Space'){e.preventDefault();fire(selected,true)}
})
import {expand} from './domains.js'
let realm=null
const track=gestures(fire,message,hint,()=>modal.open)
function end(win){
  show(win?'City protected':'Overrun',win?'All six waves cleared. Kuala Lumpur is safe.':'You reached wave '+wave+' in '+districts[district]+'.',[['Play again',reset]])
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
    if(f.age>=.7&&!f.hit){f.hit=true;impact(f)}
    return f.draw(f.age)
  })
  if(realm){
    realm.age+=dt
    if(realm.age>=1.94&&!realm.hit){realm.hit=true;impact(realm)}
    if(!realm.draw(realm.age))realm=null
  }
  if(casting?.age>1.03)casting=null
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
    b.classList.toggle('active',i===selected)
    b.classList.toggle('locked',!!realm&&i>=3)
  })
}
spawn()
let previous=performance.now()
function frame(now){
  const dt=Math.min(.08,(now-previous)/1000);previous=now
  track(now)
  if(!modal.open)update(dt)
  renderer.clear();renderer.render(scene,camera)
  drawHands(renderer,time,camera.aspect,casting)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
