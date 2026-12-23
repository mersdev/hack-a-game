import {sealTracker} from './moves.js'
const panel=document.querySelector('aside'),video=panel.querySelector('video'),ctx=panel.querySelector('canvas').getContext('2d')
const button=document.querySelector('#camera'),status=document.querySelector('#status')
const signs=sealTracker()
let tracker,stream,pending,previous=0,frameTime=-1
export function gestures(fire,message,hint,paused){
  function disable(){
    pending=null;button.disabled=false
    stream?.getTracks().forEach(t=>t.stop())
    video.srcObject=null;stream=null;panel.hidden=true
    button.setAttribute('aria-pressed','false')
    signs.reset();frameTime=-1;hint(false)
  }
  window.addEventListener('pagehide',disable)
  async function enable(){
    if(pending||stream)return
    const request=Symbol()
    pending=request;button.disabled=true
    try{
      const camera=await navigator.mediaDevices.getUserMedia({video:{width:640,height:480,facingMode:'user'},audio:false})
      if(pending!==request){
        camera.getTracks().forEach(t=>t.stop())
        return
      }
      stream=camera
      stream.getVideoTracks()[0].onended=disable
      message('Preparing hand tracking…')
      if(!tracker){
        const base='./node_modules/@mediapipe/tasks-vision/'
        const {FilesetResolver,HandLandmarker}=await import(base+'vision_bundle.mjs')
        const wasm=await FilesetResolver.forVisionTasks(base+'wasm')
        if(pending!==request)return
        const model=await HandLandmarker.createFromOptions(wasm,{baseOptions:{modelAssetPath:'assets/hand.task'},runningMode:'VIDEO',numHands:2})
        if(pending!==request){model.close();return}
        tracker=model
      }
      video.srcObject=stream;await video.play()
      if(pending!==request)return
      panel.hidden=false;button.setAttribute('aria-pressed','true');hint(true);message('')
    }catch{
      if(pending!==request)return
      disable()
      return 'Gestures off · Tap a move or press 1–3'
    }finally{
      if(pending===request){button.disabled=false;pending=null}
    }
  }
  button.onclick=async()=>{
    if(stream){disable();return}
    const error=await enable()
    if(error)message(error)
  }
  function track(now){
    if(paused()){signs.reset();return}
    if(pending||!stream||video.readyState<2||!video.videoWidth||!video.videoHeight)return
    if(now-previous<60||frameTime===video.currentTime)return
    frameTime=video.currentTime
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
    const result=signs.sample(hands,now,video.videoWidth/video.videoHeight)
    if(result.join){
      const [a,b]=hands.map(h=>h[8])
      ctx.strokeStyle=result.id==null?'#ffb85c':'#70ff9c'
      ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(a.x*320,a.y*240);ctx.lineTo(b.x*320,b.y*240);ctx.stroke()
      for(const tip of [a,b]){
        ctx.beginPath();ctx.arc(tip.x*320,tip.y*240,10,0,Math.PI*2);ctx.stroke()
      }
    }
    status.textContent=result.text
    if(result.progress===1){
      if(fire(result.id,true,true))signs.lock()
      else status.textContent='Recovering · Keep holding'
    }
  }
  return {track,enable,disable}
}
