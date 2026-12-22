import {moves,classify,signForHands} from './moves.js'
const panel=document.querySelector('aside'),video=panel.querySelector('video'),ctx=panel.querySelector('canvas').getContext('2d')
const button=document.querySelector('#camera'),status=document.querySelector('#status')
let tracker,stream,loading=false,pose=-1,since=0,latched=false,previous=0
function stop(){
  stream?.getTracks().forEach(t=>t.stop())
  video.srcObject=null;stream=null;panel.hidden=true;button.classList.remove('on')
  latched=false;pose=-1
}
window.addEventListener('pagehide',stop)
export function gestures(fire,message,hint,paused){
  button.onclick=async()=>{
    if(loading)return
    if(stream){stop();hint(false);return}
    loading=true;button.disabled=true
    message('Preparing hand tracking…')
    try{
      if(!tracker){
        const base='./node_modules/@mediapipe/tasks-vision/'
        const {FilesetResolver,HandLandmarker}=await import(base+'vision_bundle.mjs')
        const wasm=await FilesetResolver.forVisionTasks(base+'wasm')
        tracker=await HandLandmarker.createFromOptions(wasm,{baseOptions:{modelAssetPath:'assets/hand.task'},runningMode:'VIDEO',numHands:2})
      }
      message('Allow camera access to cast with your hands')
      stream=await navigator.mediaDevices.getUserMedia({video:{width:640,height:480,facingMode:'user'},audio:false})
      video.srcObject=stream;await video.play()
      panel.hidden=false;button.classList.add('on');hint(true);message('')
      stream.getVideoTracks()[0].onended=()=>{stop();hint(false)}
    }catch(e){
      stop();message(tracker?'Camera unavailable · Use keys 1–6':'Hand model unavailable · Use keys 1–6')
      console.warn(e)
    }finally{button.disabled=false;loading=false}
  }
  return now=>{
    if(!stream||video.readyState<2||now-previous<70||paused())return
    previous=now
    const hands=tracker.detectForVideo(video,now).landmarks
    ctx.clearRect(0,0,320,240)
    for(const hand of hands){
      ctx.strokeStyle='#77ffe3';ctx.lineWidth=2
      for(let finger of [1,5,9,13,17]){
        ctx.beginPath();ctx.moveTo(hand[0].x*320,hand[0].y*240)
        for(let p of hand.slice(finger,finger+4))ctx.lineTo(p.x*320,p.y*240)
        ctx.stroke()
      }
      ctx.fillStyle='#fff6b7'
      for(let p of hand){ctx.beginPath();ctx.arc(p.x*320,p.y*240,3,0,Math.PI*2);ctx.fill()}
    }
    const ids=hands.map(classify)
    const next=signForHands(ids)
    const boost=ids.length===2&&ids.includes(2)&&ids.every(id=>id>=0)
    if(next!==pose){pose=next;since=now;latched=false}
    if(pose<0){status.textContent='Show a sign · G for guide';return}
    const progress=Math.min(1,(now-since)/410)
    status.textContent=moves[pose][0]+(boost?' +':'')+' · '+(latched?'Release':Math.round(progress*100)+'%')
    if(!latched&&progress===1)latched=fire(pose,true,boost)
  }
}
