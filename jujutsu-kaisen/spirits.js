import * as T from 'three'
import {mesh,group,glow,basic,texture} from './city.js'

const shell=color=>new T.MeshStandardMaterial({color,roughness:.53,flatShading:true})
const ink=shell(0x22132f),black=basic(0x0c0616),ivory=shell(0xffe0be),crimson=shell(0xca1036)
const gold=shell(0xffb444),scarlet=basic(0xff123c)
const ball=new T.IcosahedronGeometry(1,2),point=new T.OctahedronGeometry()
const taper=new T.CylinderGeometry(.25,1,1,7),shaft=new T.CylinderGeometry(.72,1,1,8)
const plane=new T.PlaneGeometry(3.8,2.6),up=new T.Vector3(0,1,0)
const shadow=new T.MeshBasicMaterial({map:texture(64,64,c=>{
  const g=c.createRadialGradient(32,32,2,32,32,32)
  g.addColorStop(0,'#080416');g.addColorStop(1,'#08041600');c.fillStyle=g;c.fillRect(0,0,64,64)
}),transparent:true,depthWrite:false})
function oval(g,m,x,y,z,w,h,d,geo=ball){
  const b=mesh(g,geo,m,x,y,z);b.scale.set(w,h,d);return b
}
function bone(g,m,a,b,r,geo=taper){
  const start=new T.Vector3(...a),end=new T.Vector3(...b)
  const obj=oval(g,m,0,0,0,r,start.distanceTo(end),r,geo)
  obj.position.lerpVectors(start,end,.5)
  obj.quaternion.setFromUnitVectors(up,end.sub(start).normalize())
  return obj
}
function eye(g,light,x,y,z,r,angle=0){
  const socket=group(g,x,y,z)
  socket.rotation.z=angle
  oval(socket,black,0,0,0,r*1.26,r*.73,r*.3)
  oval(socket,light,0,0,r*.12,r,r*.49,r*.34)
  oval(socket,black,0,0,r*.44,r*.14,r*.46,r*.07)
  glow(socket,0,0,r*.52,r*3.6,0xff0823,.48)
}
const sides=[-1,1]
function watcher({face,eyes,limbs}){
  oval(face,ink,0,0,0,1,.91,.87)
  oval(face,ivory,0,0,.24,.92,.81,.74)
  oval(face,crimson,0,0,.8,.64,.67,.28)
  oval(face,eyes,0,0,.945,.52,.56,.18)
  oval(face,black,0,0,1.08,.17,.49,.1)
  oval(face,basic(0xffffff),-.22,.23,1.12,.095,.095,.04)
  for(const s of sides){
    for(let j=0;j<3;j++){
      const curl=group(face,s*(.22+j*.3),-.52,-.08)
      limbs.push(curl)
      const a=[s*.36,-.42,.16],b=[s*.17,-.87+j*.11,.38]
      bone(curl,ink,[0,0,0],a,.16,shaft)
      bone(curl,ink,a,b,.12,shaft)
      bone(curl,scarlet,b,[s*.45,b[1]-.31,.55],.08)
      bone(face,ink,[s*.6,.4-j*.21,-.36],[s*(1.55-j*.13),.83-j*.21,-.72],.27)
    }
  }
}
function grin(g,w,y){
  oval(g,black,0,y,.77,w,.34,.21)
  for(let j=-5;j<=5;j++){
    const x=j*w*.16,h=j*j*.004
    oval(g,ivory,x,y+.18+h,.962-h,.066,j%2?.17:.11,.07,point)
    oval(g,ivory,x,y-.2+h*2,.95-h,.064,.1,.06,point)
  }
}
function maw({face,eyes,limbs}){
  oval(face,ink,0,0,0,.88,1.09,.73)
  oval(face,ivory,0,.01,.18,.74,1,.73)
  grin(face,.89,-.45)
  for(const s of sides){
    eye(face,eyes,s*.31,.18,.82,.22,s*.27)
    for(let j=0;j<4;j++){
      const lock=group(face,s*(.55+j*.11),.55-j*.21,.14)
      bone(lock,ink,[0,0,0],[s*(.37+j*.1),-1.98+j*.17,-.43],.26)
      limbs.push(lock)
    }
    bone(face,crimson,[s*.61,-.43,.89],[s*.8,.07,.53],.08)
  }
}
function spider({face,eyes,limbs}){
  oval(face,ink,0,.23,-.6,.88,.78,1.15)
  oval(face,crimson,0,.4,-.58,.4,.67,.93,point)
  oval(face,black,0,0,.38,.82,.61,.67)
  for(const s of sides){
    for(let j=0;j<4;j++){
      const leg=group(face,s*.48,0,.62-j*.43)
      const knee=[s*(1.08-Math.abs(j-1.5)*.22),.6+j*.1,.64-j*.48]
      bone(leg,ink,[0,0,0],knee,.2,shaft)
      oval(leg,crimson,...knee,.19,.19,.19,point)
      bone(leg,ink,knee,[s*1.44,-.84,1.12-j*.72],.14)
      limbs.push(leg)
    }
    for(let j=0;j<3;j++)oval(face,eyes,s*(.21+.18*j),.1+j*.11,1.02-.12*j,.16-.03*j,.15-.025*j,.11)
    bone(face,ivory,[s*.34,-.18,.93],[s*.13,-.64,1.11],.13)
  }
}
function mask({face,eyes,kind,limbs}){
  const king=kind==='king',plate=king?ivory:crimson
  oval(face,ink,0,0,0,1,.97,.8)
  oval(face,plate,0,0,.28,.88,1.05,.55)
  grin(face,.54,-.48)
  for(const s of sides){
    for(let j=0;j<5;j++)bone(face,ink,[s*.64,.43-j*.21,0],[s*(1.48-j*.05),1.17-j*.52,-.39],.33)
    eye(face,eyes,s*.38,.07,.78,.31,s*.41)
    bone(face,plate,[s*.14,.23,.85],[s*1.03,.63,.55],.17)
    bone(face,ivory,[s*.46,-.62,.9],[s*.52,-.19,1],.09)
    bone(face,plate,[s*.48,.51,.26],[s*.98,1.07,.15],.26,shaft)
    bone(face,ivory,[s*.98,1.07,.15],[s*1.13,1.76,.08],.19)
    if(!king)continue
    for(let j=0;j<3;j++){
      const arm=group(face,s*.57,.07-j*.43,-.35)
      limbs.push(arm)
      const elbow=[s*(1.32-j*.24),1.14-j*.74,0],wrist=[s*(2.24-j*.32),.67-j*.64,.75]
      bone(arm,ink,[0,0,0],elbow,.26,shaft)
      bone(arm,ivory,elbow,wrist,.18,shaft)
      const hand=group(arm,...wrist)
      oval(hand,gold,0,0,0,.2,.14,.18)
      oval(hand,ivory,s*.12,-.17,.13,.28,.27,.16)
      for(let f=-1;f<=2;f++){
        const x=s*(.08+f*.13)
        bone(hand,ivory,[x,-.28,.19],[x*1.38,-.56,.29],.07,shaft)
        bone(hand,black,[x*1.38,-.56,.29],[x*1.36,-.74,.43],.056)
      }
    }
  }
  for(let j=0;j<(king?3:1);j++)eye(face,eyes,0,.43+j*.23,.85-j*.07,.19)
}
const builders={watcher,maw,spider,mask,king:mask}
const pools=new Map()
function create(scene,kind){
  const root=group(scene),face=group(root)
  const shade=mesh(root,plane,shadow,0,.018,0);shade.rotation.x=-Math.PI/2
  const spirit={kind,root,face,limbs:[],eyes:basic(0xff5c25)}
  builders[kind](spirit)
  spirit.wisps=Array.from({length:10},(_,i)=>oval(root,i%3?ink:scarlet,0,0,0,.1,.1,.1,point))
  spirit.aura=glow(face,0,0,-.53,4.6,kind==='spider'?0xa22aff:0xff0844,.7)
  spirit.ice=glow(face,0,0,1.24,3.6,0x3cbeff,.85)
  return spirit
}
export function spirit(scene,kind,x,z,size,hp,phase){
  if(!pools.has(kind))pools.set(kind,[])
  const obj=pools.get(kind).pop()||create(scene,kind)
  obj.root.visible=true;obj.root.scale.setScalar(size);obj.root.position.set(x,0,z)
  Object.assign(obj,{phase,x,size,hp,maxHp:hp,hit:0,freeze:0,enraged:false,age:0})
  animate(obj,0)
  return obj
}
export function removeSpirit(e){
  e.root.visible=false
  pools.get(e.kind).push(e)
}
export function animate(e,dt){
  const {face,root,phase,eyes,kind,limbs}=e
  e.hit=Math.max(0,e.hit-dt);e.freeze=Math.max(0,e.freeze-dt)
  if(!e.freeze)e.age+=dt
  const t=e.age*2.3+phase,sin=Math.sin
  const crawling=kind==='spider',king=kind==='king'
  face.position.y=crawling?.81+sin(6*t)*.04:1.52+sin(t)*.136
  face.rotation.set(-.1-e.hit*2,Math.atan2(-root.position.x,-root.position.z),Math.cos(t)*.07)
  face.scale.setScalar(1+e.hit*.8)
  limbs.forEach((joint,i)=>{
    const side=i<limbs.length/2?-1:1
    if(crawling){
      joint.rotation.y=.25*sin(6*t+i*3+side)
      joint.rotation.z=side*.14*Math.max(0,sin(6*t+i*3+side))
    }else joint.rotation.z=side*(king?(e.enraged?.45:.18)*sin(t+i):.26*sin(t*1.6+i))
  })
  eyes.color.set(e.freeze?0x6cefff:e.enraged?0xff002b:kind==='watcher'?0xff361d:0xffce54)
  e.ice.visible=e.freeze>0
  e.aura.material.opacity=e.hit||e.enraged?1:.57
  scatter(e,t,0)
}
function scatter(e,t,burst){
  e.wisps.forEach((o,i)=>{
    const u=(i/10+t*.23)%1,r=u*.89+burst*1.9,a=i*27+t
    o.position.set(Math.cos(a)*r,e.face.position.y-.3-u+burst*(i%5-.8),Math.sin(a)*r)
    o.scale.setScalar((.09+.42*(1-u)**2)*(1-burst))
    o.rotation.z=t+i
  })
}
export function dissolve(e,dt){
  e.death+=dt
  const u=Math.min(1,e.death/.52)
  e.face.scale.setScalar((1-u)**2)
  scatter(e,e.age+u,u)
  if(u===1)removeSpirit(e)
  return u<1
}
