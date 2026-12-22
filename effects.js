import * as T from 'three'
import {mesh,group,basic,glow} from './city.js'
const V=T.Vector3,pi=Math.PI,rand=Math.random,up=new V(0,1,0)
const clamp=t=>Math.min(1,Math.max(0,t))
export function dispose(root){
  root.removeFromParent()
  const materials=new Set(),geometries=new Set()
  root.traverse(o=>{
    if(o.geometry&&!o.isSprite)geometries.add(o.geometry)
    if(o.material)materials.add(o.material)
    if(o.isInstancedMesh)o.dispose()
  })
  for(const item of [...materials,...geometries])item.dispose()
}
export function effect(scene,i,color,target,victims,powered){
  const root=group(scene),cast=group(root),impact=group(root)
  const tint=basic(color),hot=basic(0xfffaff)
  const fade=new T.MeshBasicMaterial({color,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})
  const size=powered?1.35:1
  const origin=new V([.29,0,.19][i],[1.95,2.14,2.02][i],-1.55)
  const hit=target.clone()
  impact.position.copy(hit)
  const light=glow(impact,0,0,.23,12,color)
  const core=mesh(cast,new T.SphereGeometry(.86,32,24),i===1?basic(0xffc531):hot)
  glow(cast,0,0,.2,i===4?10:7,color)
  glow(cast,0,0,.87,3.3,color,.83)
  const debris=new T.OctahedronGeometry()
  const sparks=Array.from({length:85},(_,j)=>{
    const v=new V().randomDirection().multiplyScalar(2+rand()*6)
    const o=mesh(impact,debris,j%3?tint:hot)
    o.quaternion.setFromUnitVectors(up,v.clone().normalize())
    return {v,o}
  })
  const wave=mesh(impact,new T.TorusGeometry(1,.015,6,90),fade)
  wave.rotation.x=pi/2
  const shell=mesh(impact,new T.SphereGeometry(1,30,20),fade)
  const update=[]
  if(i===0){
    // Tapered lightning paths anchored to the moving palm or compressed sphere.
    const strand=new T.CylinderGeometry(.024,.044,1,4)
    const count=22
    const arcs=new T.InstancedMesh(strand,hot,count*9)
    arcs.frustumCulled=false;root.add(arcs)
    const obj=new T.Object3D()
    const vectors=Array.from({length:count},()=>new V().randomDirection())
    update.push((t,u,f)=>{
      let index=0
      for(let j=0;j<count;j++){
        const from=cast.position.clone()
        let to=vectors[j].clone().multiplyScalar(cast.scale.x*(3+rand()*3))
        to.z=Math.min(.2,to.z);to.add(from)
        if(t>.5&&victims.length&&j%2===0)to=victims[j%victims.length]
        let a=from
        for(let k=1;k<=9;k++){
          const b=from.clone().lerp(to,k/9).addScaledVector(new V().randomDirection(),.52*cast.scale.x)
          obj.position.lerpVectors(a,b,.5)
          let w=cast.scale.x*(1.14-.08*k)
          obj.scale.set(w,a.distanceTo(b)*1.15,w)
          obj.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())
          obj.updateMatrix();arcs.setMatrixAt(index++,obj.matrix);a=b
        }
      }
      arcs.instanceMatrix.needsUpdate=true
    })
  }
  if(i===1){
    const materials=[basic(0xff5214),basic(0xff8622),basic(0xffda58)]
    for(let j=0;j<50;j++){
      const o=mesh(root,debris,materials[j%3])
      update.push((t,u,f,flight)=>{
        const s=(j/50+t*2)%1
        o.position.lerpVectors(origin,cast.position,1-s*.95)
        const width=cast.scale.x*(1-s)
        o.position.x+=width*Math.sin(21*j+t*4)
        o.position.y+=width*Math.cos(21*j+t*4)+u*1.6
        o.scale.set(.58*width,.63*width,1.4*width)
        o.rotation.z=j+3*t
      })
    }
  }
  if(i===2){
    for(let j=0;j<32;j++){
      const o=mesh(cast,new T.TorusGeometry(.91+j*.015,.012+(j%3)*.008,4,56,pi*(.52+rand())),j%4?tint:hot)
      update.push(t=>o.rotation.set(j*1.74+t*3,j*.129+t*6,17*t+j))
    }
  }
  const duration=[1.22,1.56,1.35][i]
  return t=>{
    if(t>=duration){dispose(root);return false}
    const flight=clamp((t-.44)/.26),u=clamp((t-.7)/(duration-.7)),f=1-u
    const wind=clamp(t*4)
    cast.position.lerpVectors(origin,hit,flight**2)
    if(i===2)cast.position.addScaledVector(hit.clone().sub(origin).normalize(),u*16)
    const radius=([.12,.05,.165][i]+flight**2*[.84,2.44,1.28][i])*wind*f*size
    cast.scale.setScalar(radius)
    for(const fn of update)fn(t,u,f,flight)
    impact.visible=t>=.7
    light.material.opacity=f;fade.opacity=.42*f*f
    wave.scale.setScalar(6*Math.sqrt(u))
    shell.scale.setScalar(4*Math.sqrt(u))
    for(const {o,v} of sparks){
      o.position.copy(v).multiplyScalar(Math.sqrt(u))
      o.scale.set(.05*f,.47*f,.05*f)
    }
    return true
  }
}
export function collapse(scene,bounds,kind){
  const root=group(scene),rock=new T.BoxGeometry()
  const chunks=[]
  for(const bbox of bounds.slice(0,10)){
    const span=bbox.getSize(new V()),mid=bbox.getCenter(new V())
    const n=span.y>8?110:42
    for(let j=0;j<n;j++){
      const position=new V().random().multiply(span).add(bbox.min)
      const velocity=new V().randomDirection().multiplyScalar((kind===2?16:8)*rand()+2)
      velocity.y=Math.abs(velocity.y)
      const scale=new V(.24+rand(),.25+rand(),.24+rand()).multiplyScalar(Math.min(3.6,span.y*.115))
      const color=[0x141328,0x30304a,0x5d6084,0xff9344,0x877c90,0x35345a,0x3895cc][j%7]
      chunks.push({position,velocity,scale,color,mid})
    }
  }
  const debris=new T.InstancedMesh(rock,new T.MeshStandardMaterial({roughness:.8}),chunks.length)
  debris.frustumCulled=false;root.add(debris)
  const obj=new T.Object3D()
  chunks.forEach(({color},j)=>debris.setColorAt(j,new T.Color(color)))
  let age=0
  return {root,update(dt){
    if(age>=3.2)return
    age+=dt
    chunks.forEach(({position,velocity,scale,mid},j)=>{
      const t=Math.max(0,age-.014*Math.abs(position.y-mid.y))
      obj.position.copy(position).addScaledVector(velocity,t)
      obj.position.y-=11*t*t
      const ground=scale.y*.36+Math.abs(Math.sin(j))*1.24
      if(obj.position.y<ground){
        const land=(velocity.y+Math.sqrt(velocity.y**2+44*Math.max(0,position.y-ground)))/22
        obj.position.copy(position).addScaledVector(velocity,land)
        obj.position.y=ground
        obj.position.z=Math.min(obj.position.z,-3.8)
      }
      const spin=Math.min(t,Math.sqrt(position.y/11)+.2)
      obj.rotation.set(spin*3+j,spin*4,spin*2)
      obj.scale.copy(scale).multiplyScalar(kind===4?.68:1)
      obj.updateMatrix();debris.setMatrixAt(j,obj.matrix)
    })
    debris.instanceMatrix.needsUpdate=true
  }}
}
