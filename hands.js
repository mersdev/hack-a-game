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
    }
    fingers.push(chain)
  }
  return {arm,palm,fingers,side,light}
}
const poses=[
  [.13,.38,.62,.81,.38], // ready
  [.04,.04,1.39,1.35,.84], // twin fingers
  [1.45,1.46,1.45,1.42,1.2],
  [.03,.06,.07,.08,.03],
  [.02,1.4,1.42,1.4,.66],
  [.12,1.35,1.35,.15,.53],
  [.06,.07,.08,1.4,.72]
]
export function hands(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.01,6)
  scene.add(new T.HemisphereLight(0xffdefa,0xb477b8,1.65))
  for(const [x,c] of [[-1,0xff597c],[1,0x48caff],[0,0xffcc9a]]){
    let l=new T.DirectionalLight(c,x?3.7:1.65);l.position.set(x,x?1:2,x?-.68:2);scene.add(l)
  }
  const pair=[hand(scene,-1),hand(scene,1)]
  return (renderer,time,aspect,cast)=>{
    camera.aspect=aspect;camera.updateProjectionMatrix()
    for(const {arm,palm,fingers,side:s,light} of pair){
      const k=cast?[1,2,4,3,5,6][cast.i]:0, t=cast?.age||0
      const clamp=n=>Math.max(0,Math.min(1,n))
      const charge=clamp(t*5)*clamp((1.03-t)*3.3),push=Math.sin(Math.PI*clamp((t-.43)*2.34))
      const mix=(a,b)=>a+(b-a)*charge
      let x=.24,y=-.5,z=.37,twist=0
      if(k===1){x=s>0?.52-.28*push:.41;y=s>0?-.44:-.68;z=.91;twist=-.81}
      if(k===2){x=t<.3?.17:.38;y=-.47;z=t<.3?.25:1.2;twist=.9}
      if(k===3){x=s>0?.24:.83;y=s>0?-.47:-.65;z=.36;twist=.3}
      if(k===4){x=s===1?.52:.35;y=s===1?-.45:-.19-push*.42;z=s===1?.94:1.16;twist=-.46}
      if(k===5){x=.18;y=-.48;z=.24;twist=.79}
      if(k===6){x=.23;y=-.29;z=1.41;twist=1.2}
      const scale=Math.min(1,aspect*.9)
      arm.scale.set(s*scale,scale,scale)
      arm.position.set(s*mix(aspect*.55,x*scale),mix(-.65+.013*Math.sin(2*time+s),y*scale)-.42*(1-scale),-1.75-push*.28)
      arm.rotation.set(mix(-.21,-.15-push*.4),s*mix(.38,twist),s*mix(.72,z))
      palm.rotation.z=k===4?mix(0,s>0?.26:-.58):s===1?-.07:.07
      light.color.set(cast?.color||0xffce6a)
      fingers.forEach((chain,i)=>{
        let curl=mix(poses[0][i]+.05*Math.sin(time*2+i+s),poses[k][i])
        if(k===1)curl=mix(poses[0][i],.42-.33*push)
        if(k===2)curl=mix(poses[0][i],poses[t<.3?1:2][i])
        if(k===3||k===5)curl=mix(poses[0][i],poses[1][i])
        if(k===6)curl=mix(poses[0][i],1.32)
        if(k===4)curl=mix(poses[0][i],.37)
        chain[0].rotation.z=i===4?mix(1.04,k===2?.42:.84):(.27-i*.18)*mix(1,k===3||k===5?1.35:.3)
        if(k===3&&i<2)chain[0].rotation.z=mix(.27-i*.18,i?.27:-.23)
        chain[0].rotation.y=i===4?-.97:0
        chain.forEach((joint,j)=>joint.rotation.x=-(j===0?.59:j===1?1:.66)*curl)
      })
    }
    renderer.clearDepth();renderer.render(scene,camera)
  }
}
