import * as T from 'three'
import {mesh,group,glow,basic,texture} from './city.js'
const body=new T.MeshStandardMaterial({color:0x241830,roughness:.37,flatShading:true})
const jet=basic(0x0e0719),bone=new T.MeshStandardMaterial({color:0xffcd91}),red=basic(0xff174f)
const sphere=new T.IcosahedronGeometry(1,2),shard=new T.OctahedronGeometry()
const shadow=new T.MeshBasicMaterial({map:texture(64,64,c=>{
  let g=c.createRadialGradient(32,32,2,32,32,32)
  g.addColorStop(0,'#080416');g.addColorStop(1,'#08041600');c.fillStyle=g;c.fillRect(0,0,64,64)
}),transparent:true,depthWrite:false})
function blob(g,m,x,y,z,w,h,d,geo=sphere){
  let b=mesh(g,geo,m,x,y,z);b.scale.set(w,h,d);return b
}
function horn(g,s){
  const path=new T.CatmullRomCurve3([new T.Vector3(.47*s,.4,0),new T.Vector3(.79*s,.75,0),new T.Vector3(.85*s,1.27,0)])
  for(let j=0;j<5;j++){
    const a=path.getPoint(j/5),b=path.getPoint((j+1)/5)
    const o=mesh(g,new T.CylinderGeometry(.052*(4-j),.052*(5-j),a.distanceTo(b)+.02,9),j<2?red:bone)
    o.position.lerpVectors(a,b,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize())
  }
}
const pool=[]
export function spirit(scene,x,z,size,hp,phase){
  let obj=pool.pop()
  if(!obj){
    const root=group(scene),face=group(root)
    const shade=mesh(root,new T.PlaneGeometry(3.8,2.6),shadow);shade.rotation.x=-Math.PI/2
    const eyes=basic(0xffe48d)
    blob(face,body,0,0,0,1,.9,.86)
    blob(face,jet,0,-.09,.26,.922,.752,.68)
    for(let s of [-1,1]){
      horn(face,s)
      for(let j=0;j<3;j++)blob(face,body,s*.82,.11-j*.24,-.1,.55-j*.07,.24,.28,shard).rotation.z=s*.59
      const pupil=group(face,s*.393,.035,.86)
      pupil.rotation.z=s*.43;pupil.rotation.y=s*.4
      blob(pupil,red,0,0,0,.375,.153,.07,shard)
      blob(pupil,eyes,0,.01,.036,.31,.088,.06)
      glow(pupil,0,0,.125,.91,0xff0033,.95)
      glow(face,s*.87,.1,.05,1.65,0xff0565,.53)
      blob(face,red,s*.46,-.28,.86,.13,.026,.03,shard).rotation.z=s*.31
    }
    blob(face,red,0,.38,.84,.107,.186,.04,shard)
    for(let j=-4;j<=4;j++){
      blob(face,bone,j*.095,-.4+j*j*.006,.86-j*j*.004,.054,j%2?.046:.09,.036,shard)
    }
    const wisps=Array.from({length:12},(_,i)=>blob(face,i%4?body:red,0,0,0,.1,.1,.1,shard))
    const aura=glow(face,0,0,-.48,4.6,0xff0858,.7)
    const ice=glow(face,0,0,.95,3.6,0x3cbeff,.85)
    obj={root,face,shade,wisps,eyes,aura,ice}
  }
  obj.root.visible=true;obj.root.scale.setScalar(size);obj.root.position.set(x,0,z)
  return Object.assign(obj,{phase,x,size,hp,hit:0,freeze:0})
}
export function removeSpirit(e){e.root.visible=false;pool.push(e)}
export function animate(e,time,dt){
  const {face,shade,wisps,root,phase,eyes}=e,t=time*2.3+phase
  e.hit=Math.max(0,e.hit-dt);e.freeze=Math.max(0,e.freeze-dt)
  face.position.y=1.52+Math.sin(t)*.136
  face.rotation.set(-.1-e.hit*2,Math.atan2(-root.position.x,-root.position.z),Math.cos(t)*.07)
  face.scale.setScalar(1+e.hit*.8)
  shade.position.y=.018;shade.material.opacity=.96
  eyes.color.set(e.freeze?0x6cefff:0xffe78e)
  e.ice.visible=e.freeze>0
  e.aura.material.opacity=e.hit?1:.57
  wisps.forEach((o,i)=>{
    const u=(i/12+time*.65)%1
    o.position.set(Math.cos(i*27+t)*u*.83,-.33-u*.99,Math.sin(i*27+t)*u*.5)
    o.scale.setScalar(.09+.46*(1-u)**2);o.rotation.z=t+i
  })
}
