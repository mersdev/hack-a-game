import {sealTracker} from './moves.js'
const panel=document.querySelector('aside'),video=panel.querySelector('video'),ctx=panel.querySelector('canvas').getContext('2d')
const button=document.querySelector('#camera'),status=document.querySelector('#status')
const signs=sealTracker()
let tracker,stream,loading=false,previous=0,frameTime=-1
function stop(){
  stream?.getTracks().forEach(t=>t.stop())
  video.srcObject=null;stream=null;panel.hidden=true;button.classList.remove('on')
  signs.reset();frameTime=-1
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
      stop();message(tracker?'Camera unavailable · Keys 1–3 still work':'Hand model unavailable · Keys 1–3 still work')
      console.warn(e)
    }finally{button.disabled=false;loading=false}
  }
  return now=>{
    if(paused()){signs.reset();return}
    if(!stream||video.readyState<2||now-previous<60||frameTime===video.currentTime)return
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
}
