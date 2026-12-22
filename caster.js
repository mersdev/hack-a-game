import * as T from 'three'
import {mesh,group,basic,glow} from './city.js'

// A separate articulated body for the cutaway. Its feet stay planted at the seal.
export function caster(parent,color,id,armor){
  const body=group(parent,0,0,-1.8)
  const fabric=new T.MeshStandardMaterial({color:0x252038,roughness:.73,flatShading:true})
  const boot=basic(0x110d1d),trim=basic(0xfcb951),thread=basic(color)
  const red=basic(0xe32438),shade=basic(0x8d182b)
  const joints=[],sphere=new T.IcosahedronGeometry(1,1)
  function band(parent,m,x,y,z,r,b,h,depth=1){
    const part=mesh(parent,new T.CylinderGeometry(r,b,h,10),m,x,y,z)
    part.scale.z=depth
    return part
  }
  function volume(parent,m,x,y,z,w,h,d){
    const part=mesh(parent,sphere,m,x,y,z)
    part.scale.set(w,h,d)
    return part
  }
  const torso=group(body,0,1.02,0)
  band(torso,fabric,0,.38,0,.425,.29,.75,.71)
  band(torso,fabric,0,-.12,0,.29,.48,.55,.68)
  band(torso,trim,0,-.365,0,.47,.48,.027,.69)
  band(torso,boot,0,.09,0,.35,.36,.18,.79)
  band(torso,red,0,.09,0,.36,.37,.067,.8)
  volume(torso,boot,0,1.08,-.06,.263,.315,.264)
  volume(torso,fabric,0,1.135,0,.28,.3,.264)
  band(torso,red,0,.836,0,.353,.3,.168,.91)
  band(torso,shade,0,.78,0,.337,.34,.048,.95)
  const seal=group(torso,0,.47,.277)
  mesh(seal,new T.TorusGeometry(.144,.014,6,4),trim)
  mesh(seal,new T.TorusGeometry(.09,.009,6,24),thread)
  mesh(seal,new T.OctahedronGeometry(.056),thread).scale.y=1.45
  glow(seal,0,0,.04,.8,color,.7)
  for(const s of [-1,1]){
    const leg=group(body,s*.195,.95,0)
    leg.rotation.z=s*.25
    band(leg,fabric,0,-.245,0,.195,.173,.55)
    band(leg,boot,0,-.663,0,.15,.101,.52)
    for(let j=0;j<4;j++)band(leg,j?fabric:trim,0,-.54-j*.086,0,.154-j*.012,.15-j*.012,.034)
    volume(leg,boot,0,-.894,-.074,.15,.115,.25)
    const shoulder=group(torso,s*.377,.63,0)
    band(shoulder,fabric,0,-.166,0,.171,.117,.45)
    volume(shoulder,fabric,0,0,0,.178,.151,.16)
    const guard=armor.clone()
    shoulder.add(guard)
    guard.position.set(0,-.055,.132)
    guard.rotation.y=s*.39;guard.scale.setScalar(.82)
    const bracer=armor.clone()
    leg.add(bracer);bracer.position.set(0,-.58,.13);bracer.scale.set(.56,.89,.76)
    band(shoulder,trim,0,-.29,0,.145,.14,.037)
    const elbow=group(shoulder,0,-.38,0)
    band(elbow,boot,0,-.181,0,.135,.082,.4)
    for(let j=0;j<3;j++)band(elbow,j===1?red:trim,0,-.225-j*.044,0,.118-j*.006,.117-j*.006,.022)
    volume(elbow,boot,0,-.443,-.02,.094,.139,.115)
    glow(elbow,0,-.46,0,.87,color)
    joints.push({s,shoulder,elbow})
  }
  const tails=[]
  for(let k=0;k<2;k++){
    let end=group(torso,-.18,.86,.19)
    for(let j=0;j<14;j++){
      const joint=group(end,j?-.129:0,0,0)
      const strip=mesh(joint,new T.BoxGeometry(.16,(.142-j*.006)*(1-.35*k),.034),k?shade:red,-.067)
      tails.push({joint,k,j});end=joint
    }
  }
  body.traverse(o=>{if(o.isMesh)o.castShadow=true})
  return (t,p)=>{
    const release=Math.min(1,Math.max(0,(t-2.79)/.36))
    const follow=release*release*(3-2*release)
    const slam=id===2?Math.exp(-4.1*Math.abs(t-3.15)):0
    const lift=Math.max(0,Math.min(1,(4.52-t)*1.5))
    body.position.y=id===0?p*lift*(1.16+.12*Math.sin(t*4)):0
    torso.rotation.x=-.14+.13*p-.83*slam
    torso.rotation.y=id===1?-.48*p+1.14*follow:.12*Math.sin(t*2)-.15
    torso.rotation.z=id===1?.19*Math.sin(p*3+follow*3):0
    for(const {s,shoulder,elbow} of joints){
      const extent=[s>0?2.48:.52,s>0?2.16-1.55*follow:.29+.71*follow,2.58-1.93*follow][id]
      shoulder.rotation.set(.98*(1-p)+slam*1.45,0,s*(-.35+extent*p))
      elbow.rotation.set(1.35*(1-p)+.56,0,s*(.24+.29*p))
    }
    for(const {joint,j,k} of tails){
      joint.rotation.z=j?.079*Math.sin(j*.69-t*7+k):.13*k+.11*Math.sin(5*t)
      joint.rotation.y=j?.085*Math.cos(j*.53-t*6):.35
    }
  }
}
