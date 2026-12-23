import * as T from 'three'
import {group,mesh,glow,basic,box} from './city.js'
const lit=color=>new T.MeshStandardMaterial({color,roughness:.75})
const skin=lit(0xf3ab83),nail=lit(0xffc8aa),ink=lit(0x232039),band=lit(0x413750),gold=lit(0xf09f40),red=lit(0xa52a34)
const ball=new T.SphereGeometry(1,16,12)
function oval(g,m,x,y,z,w,h,d){
  const o=mesh(g,ball,m,x,y,z);o.scale.set(w,h,d);return o
}
function tube(g,m,y,a,b,h,d=1){
  const o=mesh(g,new T.CylinderGeometry(a,b,h,16),m,0,y,0)
  o.scale.z=d;return o
}
function hand(parent,side){
  const arm=group(parent)
  arm.scale.x=side
  const palm=group(arm)
  tube(arm,ink,-.34,.103,.149,.69,.87)
  for(let i=0;i<11;i++){
    const r=.111+i*.004
    tube(arm,i===2||i===4?gold:i===3?red:i%2?band:ink,-.02-i*.049,r,r+.005,.054,.88).rotation.z=i>5?.15:0
  }
  tube(arm,ink,-.56,.18,.24,.38)
  tube(arm,gold,-.375,.18,.18,.016)
  oval(palm,ink,0,.112,0,.15,.173,.073)
  tube(palm,ink,.14,.147,.112,.195,.52)
  oval(palm,band,0,.133,.029,.123,.119,.052)
  const sigil=group(palm,0,.125,.084)
  const light=basic(0xffce6a)
  for(let j=0;j<2;j++){
    mesh(sigil,new T.TorusGeometry(.061-j*.019,.004,6,j?32:4),j?light:gold)
    for(let s of [-1,1])box(palm,gold,s*.087,.125+s*(j?-.046:.046),.058,.011,.099,.007).rotation.z=j?-.76:.76
  }
  mesh(sigil,new T.OctahedronGeometry(.025),light).scale.y=1.5
  glow(sigil,0,0,.02,.22,0xff7816,.6)
  const fingers=[]
  let indexTip
  for(let i=0;i<5;i++){
    let thumb=i===4,r=[.035,.036,.034,.029,.044][i]
    let joint=group(palm,[-.105,-.034,.038,.103,-.093][i],[.218,.231,.223,.203,.08][i],thumb?-.02:0)
    const chain=[]
    for(let j=0;j<3;j++){
      chain.push(joint)
      let length=[[.112,.079,.068],[.125,.087,.07],[.115,.08,.066],[.086,.062,.058],[.095,.082,.083]][i][j]
      oval(joint,j?skin:ink,0,0,0,r,r,r)
      tube(joint,j?skin:ink,length*.5,r*.9,r,length)
      if(j===0){
        tube(joint,i===1||thumb?gold:band,length*.78,r*1.04,r*1.05,.021)
        oval(joint,ink,0,length*.98,0,r*.93,.012,r*.92)
      }
      if(j===2){
        oval(joint,skin,0,length,0,r*.9,r*.86,r*.9)
        oval(joint,nail,0,length*.83,r*.815,r*.6,r*.78,r*.11)
      }
      joint=group(joint,0,length,0);r*=.904
      if(i===0&&j===2)indexTip=joint
    }
    fingers.push(chain)
  }
  return {arm,palm,fingers,side,light,indexTip}
}
const poses=[
  [.13,.38,.62,.81,.38], // ready
  [.04,.04,1.39,1.35,.84], // twin fingers
  [1.45,1.46,1.45,1.42,1.2],
  [.03,.06,.07,.08,.03],
  [.02,1.4,1.42,1.4,.66],
  [.12,1.35,1.35,.15,.53],
  [.06,.07,.08,1.4,.72],
  [1.06,.045,.085,.13,.62]
]
export function hands(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.01,6)
  scene.add(new T.HemisphereLight(0xffdefa,0xb477b8,1.65))
  for(const [x,c] of [[-1,0xff597c],[1,0x48caff],[0,0xffcc9a]]){
    let l=new T.DirectionalLight(c,x?3.7:1.65);l.position.set(x,x?1:2,x?-.68:2);scene.add(l)
  }
  const pair=[hand(scene,-1),hand(scene,1)]
  const contact=glow(scene,0,0,0,.34,0xffffff)
  const tip=new T.Vector3()
  return (renderer,time,aspect,cast)=>{
    camera.aspect=aspect;camera.updateProjectionMatrix()
    contact.visible=false
    const i=cast?.i??-1,t=cast?.age??0,domain=i>=3
    const clamp=n=>Math.max(0,Math.min(1,n))
    const charge=clamp(t*5)*(domain?1:clamp(((i===2?1.32:1.03)-t)*3.5))
    const push=Math.sin(Math.PI*clamp((t-(i===2?.68:.43))*2.34))
    const mix=(a,b)=>a+(b-a)*charge
    for(const {arm,palm,fingers,side:s,light,indexTip} of pair){
      const scale=Math.min(1,aspect*.9)
      let x=.62,y=-.5,z=.56,twist=.23,pose=0
      if(i===0){pose=2;x=.47-.22*push;y=-.38;z=.93;twist=.46}
      if(i===1&&s>0){pose=4;x=.29;y=-.43;z=.37;twist=.2}
      if(i===2){pose=s>0?7:3;x=.62-.3*clamp(t*1.6);y=-.46;z=.86;twist=-.21}
      if(domain){
        pose=[1,5,6][i-3]
        x=.5;y=-.35;z=[.58,.68,.52][i-3];twist=.12
      }
      arm.scale.set(s*scale,scale,scale)
      arm.position.set(s*mix(aspect*.55,x*scale),mix(-.65+.013*Math.sin(2*time+s),y*scale)-.42*(1-scale),-1.75-(domain?0:push*.28))
      arm.rotation.set(mix(-.21,domain?-.06:-.15-push*.4),s*mix(.38,twist),s*mix(.72,z))
      palm.rotation.z=domain?0:s*-.07
      light.color.set(i===2&&t<.55?(s>0?0xff1833:0x248aff):cast?.color||0xffce6a)
      fingers.forEach((chain,f)=>{
        const curl=mix(poses[0][f]+.05*Math.sin(time*2+f+s),poses[pose][f])
        chain[0].rotation.z=f===4?mix(1.04,pose===2?.42:.85):(.27-f*.18)*mix(1,pose===2?.26:1.14)
        chain[0].rotation.y=f===4?-.97:0
        if(pose===7&&f===4)chain[0].rotation.z=mix(1.04,.15)
        chain.forEach((joint,j)=>joint.rotation.x=-(j===0?.59:j===1?1:.66)*curl)
      })
      if(domain){
        indexTip.getWorldPosition(tip)
        const close=clamp((t-.19)*5.5)
        arm.position.x+=(s*.026*scale-tip.x)*close
        if(close===1){
          contact.visible=true
          contact.position.set(0,tip.y,tip.z+.06)
          contact.material.color.set(cast.color)
          contact.scale.setScalar(.35+.13*Math.sin(16*t))
        }
      }
    }
    renderer.clearDepth();renderer.render(scene,camera)
  }
}
