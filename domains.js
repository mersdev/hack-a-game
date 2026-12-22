import * as T from 'three'
import {group,mesh,box,basic,glow} from './city.js'
import {dispose} from './effects.js'

const pi=Math.PI,tau=pi*2,sin=Math.sin,cos=Math.cos
const clamp=v=>Math.min(1,Math.max(0,v))
export function expand(scene,id,color){
  const root=group(scene),stage=group(root,0,0,-20),motions=[]
  const ink=basic(0x100814),white=basic(0xfff8db),bright=basic(color)
  const stone=new T.MeshStandardMaterial({color,flatShading:true})
  const pearl=new T.SphereGeometry(1,20,16),crystal=new T.OctahedronGeometry()
  const sky=new T.ShaderMaterial({
    side:T.BackSide,
    uniforms:{c:{value:new T.Color(color)},clock:{value:0}},
    vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform vec3 c;uniform float clock;varying vec3 p;
      void main(){
        vec3 d=normalize(p);
        float r=length(d.xy-vec2(0.,.15));
        float a=atan(d.y-.15,d.x);
        float v=.025+.12*exp(-5.*r)+.28*exp(-22.*abs(d.y+.05));
        v+=.12*pow(abs(sin(48.*a+sin(a*33.)+r*5.-clock*2.)),28.)*smoothstep(.12,.7,r);
        gl_FragColor=vec4(c*v+vec3(.002,.002,.009),1.);
        #include <colorspace_fragment>
      }`
  })
  const dome=mesh(root,new T.SphereGeometry(74,48,24),sky,0,2,0)
  dome.renderOrder=-100
  // The backdrop is drawn first so it never obscures an enemy or the player's hands.

  const floor=mesh(root,new T.PlaneGeometry(110,100),ink,0,-.08,-15)
  floor.rotation.x=-pi/2
  const orb=(g,m,x,y,z,r)=>{const o=mesh(g,pearl,m,x,y,z);o.scale.setScalar(r);return o}
  function ring(g,x,y,z,r,w=.04,m=bright){
    return mesh(g,new T.TorusGeometry(r,w,6,72),m,x,y,z)
  }
  function repeat(n,fn){
    for(let j=0;j<n;j++){
      const a=tau*j/n,x=sin(37*j)*16,z=cos(54*j)*9
      const motion=fn(j,a,x,z)
      if(motion)motions.push(motion)
    }
  }
  function streaks(n,slash){
    repeat(n,(j,a,x,z)=>{
      const b=box(stage,j%4?bright:white,x,1+sin(j)*8,z,.033,.033,slash?.1:9)
      if(slash)b.rotation.z=sin(j*23)*1.9
      return t=>{
        const u=(t*1.65+j/n)%1
        if(slash)b.scale.set(34*sin(pi*u)**8,.02+.055*u,.02)
        else b.position.z=-21+39*u
      }
    })
  }
  const sun=glow(stage,0,5,-7,38,color,.87)
  switch(id){
    case 0:{
      orb(stage,ink,0,5,0,3.5)
      repeat(17,(j,a)=>{
        const o=ring(stage,0,5,0,3.6+j*.103,j%3?.025:.085,j%4?bright:white)
        return t=>o.rotation.set(.56*sin(a+t),.36*cos(a+t),a+t)
      })
      streaks(150,false)
      repeat(140,(j,a,x,z)=>{
        const star=mesh(stage,crystal,j%3?white:bright,x,cos(j*1.4)*12+4,z)
        star.scale.setScalar(.015+(j%6)*.009)
        return t=>star.position.z=-16+(j+t*8)%32
      });break
    }
    case 1:{
      const temple=group(stage,0,0,1)
      for(const s of [-1,1]){
        box(temple,bright,4*s,3,0,.61,6,.8)
        box(temple,ink,4*s,3,0,.36,6,1)
        for(let j=0;j<5;j++){
          const tooth=mesh(temple,new T.ConeGeometry(.42,2.3,6),white,s*(.68+j*.7),4.4,.18)
          tooth.rotation.z=pi+s*.13
        }
      }
      for(let j=0;j<3;j++){
        mesh(temple,new T.CylinderGeometry(2-j*.41,8-j*1.7,1.8,4),ink,0,6+j*1.3,0)
        box(temple,bright,0,5.16+j*1.3,0,15-j*3.2,.1,.23)
      }
      streaks(32,true);break
    }
    case 2:{
      repeat(90,(j,a,x,z)=>{
        const o=mesh(stage,crystal,j%3?bright:white,x,0,z+4)
        o.scale.set(.07,.21,.07)
        return t=>{o.position.y=(t*5+a*3)%10;o.position.x=x+sin(t*3+a)}
      })
      repeat(46,(j,a,x,z)=>{
        const o=mesh(stage,new T.ConeGeometry(2,9,6),j%3?stone:bright,x,0,z-3)
        o.rotation.z=sin(j)*.53
        return t=>o.position.y=Math.max(0,4*sin(3*t+a))
      })
      repeat(26,(j,a,x,z)=>{
        const lava=box(stage,j%3?bright:white,x,0,z,.13,.06,17)
        lava.rotation.y=a
      });break
    }
  }
  return t=>{
    if(t>=4){dispose(root);return false}
    const progress=clamp((t-.33)*2.4)*clamp((4-t)*2.2)
    root.visible=progress>0
    dome.scale.setScalar(.72+.28*progress)
    floor.scale.setScalar(progress)
    stage.scale.setScalar(progress)
    sun.material.opacity=progress*(.75+.21*sin(t*6))
    sky.uniforms.clock.value=t
    for(const fn of motions)fn(t)
    return true
  }
}
