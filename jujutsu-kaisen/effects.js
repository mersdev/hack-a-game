import {plasma} from './atmosphere.js'
import * as T from 'three'
import {mesh,group,basic,glow} from './city.js'
const V=T.Vector3,pi=Math.PI,rand=Math.random,up=new V(0,1,0)
const clamp=t=>Math.min(1,Math.max(0,t))
export function dispose(root){
  root.removeFromParent()
  const materials=new Set(),geometries=new Set()
  root.traverse(o=>{
    if(o.userData.shared)return
    if(o.geometry&&!o.isSprite)geometries.add(o.geometry)
    if(o.material)materials.add(o.material)
    if(o.isInstancedMesh)o.dispose()
  })
  for(const item of [...materials,...geometries])item.dispose()
}
export function effect(scene,i,color,target){
  const root=group(scene),cast=group(root),impact=group(root)
  const origin=new V(0,2.07,-1.54),hot=basic(0xfffaff),tint=basic(color)
  const fade=new T.MeshBasicMaterial({color,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})
  const dark=basic(0x090637)
  function sphere(parent,c){
    const body=group(parent)
    mesh(body,new T.SphereGeometry(.76,24,16),c===0x135cff?dark:basic(c))
    glow(body,0,0,0,7,c)
    glow(body,0,0,.78,1.39,c)
    const spin=plasma(body,1)
    spin.position.z=.64
    spin.scale.setScalar(1.17)
    spin.material.uniforms.tint.value.set(c)
    return {body,spin}
  }
  const core=sphere(cast,[0x135cff,0xff0c36,0xaa36ff][i])
  const fusion=i===2?[sphere(root,0x135cff),sphere(root,0xff0c36)]:[]
  const light=glow(impact,0,0,.3,13,color)
  impact.position.copy(target)
  const shard=new T.OctahedronGeometry()
  const sparks=Array.from({length:108},(_,j)=>{
    const v=new V().randomDirection().multiplyScalar(2+rand()*5)
    const o=mesh(impact,shard,j%3?tint:hot)
    o.quaternion.setFromUnitVectors(up,v.clone().normalize())
    return {v,o}
  })
  const rings=Array.from({length:12},(_,j)=>{
    const o=mesh(i===0?cast:impact,new T.TorusGeometry(1,.013,5,72,i===1?2*pi:4.6),i===0?(j%3?tint:hot):fade)
    o.rotation.z=j*1.4
    return o
  })
  const arcs=[]
  if(i===2){
    for(let j=0;j<13;j++){
      const points=Array.from({length:10},(_,k)=>new V(.84+k*.4,rand()-.5,rand()-.5))
      const arc=mesh(cast,new T.TubeGeometry(new T.CatmullRomCurve3(points),28,.024,4),j%2?hot:tint)
      arcs.push(arc)
    }
  }
  if(i===1){
    const burst=mesh(cast,shard,hot)
    burst.scale.set(4,.083,.13)
  }
  const duration=[1.78,1.47,1.92][i],hit=i===2?1.04:.7
  return t=>{
    if(t>=duration){dispose(root);return false}
    const flight=clamp((t-hit+.31)/.31),u=clamp((t-hit)/(duration-hit)),f=1-u
    const wind=clamp((t-(i===2?.46:0))*6)
    cast.position.lerpVectors(origin,target,flight**2)
    if(i===2)cast.position.addScaledVector(target.clone().sub(origin).normalize(),u*19)
    core.spin.material.uniforms.t.value=t
    const radius=([.18,.11,.23][i]+flight**2*[1.56,.79,2.95][i])*wind*f
    cast.scale.setScalar(radius)
    for(const [j,orb] of fusion.entries()){
      const split=1-clamp((t-.25)/.29)
      orb.body.position.copy(origin);orb.body.position.x=(j?1:-1)*split*.46
      orb.body.scale.setScalar(.13*clamp(t*7)*clamp(split*4))
      orb.spin.material.uniforms.t.value=t
    }
    arcs.forEach((o,j)=>o.rotation.set(Math.sin(j+t*11)*.45,Math.cos(t*8+j)*.51,j*2.4+t*3))
    impact.visible=t>=hit
    light.material.opacity=f;fade.opacity=.77*f
    rings.forEach((o,j)=>{
      if(i===0){
        o.scale.setScalar(1.02+j*.077)
        o.rotation.set(t*3+j*.48,1.08,7*t+j)
      }else if(i===1){
        const step=clamp(u*1.36-j*.034)
        o.scale.setScalar(12*Math.sqrt(step))
        o.rotation.x=j%2?1.52:.17
      }else{
        o.position.lerpVectors(origin,cast.position,.22+.07*j).sub(target)
        o.scale.setScalar((.28+j*.27)*f)
        o.rotation.z=t*4+j
      }
    })
    for(const {o,v} of sparks){
      o.position.copy(v).multiplyScalar(i===0?f:Math.sqrt(u))
      o.scale.set(.05*f,(i===1?1.12:.46)*f,.05*f)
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
