import * as T from 'three'
import {group,mesh,box,basic,glow} from './city.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {noise,plasma} from './atmosphere.js'
import {caster} from './caster.js'
import {dispose} from './effects.js'

const loader=new GLTFLoader()
const [armor,shrine,basalt]=await Promise.all(['armor','shrine','basalt'].map(async name=>{
  const model=(await loader.loadAsync('assets/'+name+'.glb')).scene
  model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.userData.shared=true}})
  return model
}))
const pi=Math.PI,tau=pi*2,sin=Math.sin,cos=Math.cos
const clamp=v=>Math.min(1,Math.max(0,v))
function ease(v){v=clamp(v);return v*v*(3-2*v)}
export const cutAt=.84, strikeAt=3.15, returnAt=4.55

// Separate camera: the city's cached reflections and aim ray stay in player space.
export function expand(scene,id,color,cam,victims){
  const root=group(scene),stage=group(root,0,0,-21),motions=[]
  const ink=basic(0x0b0715),white=basic(0xfff6dd),bright=basic(color)
  const crimson=basic(0xb8152c),gold=basic(0xffb343)
  const stone=new T.MeshStandardMaterial({color:0x392536,flatShading:true})
  const pearl=new T.SphereGeometry(1,32,24),crystal=new T.OctahedronGeometry()
  const pose=caster(root,color,id,armor)
  const key=new T.DirectionalLight(id===0?0x95ceff:0xffaf67,3.2)
  key.position.set(7,15,-4);root.add(key)
  key.target.position.set(0,0,-14);root.add(key.target)
  key.castShadow=true
  Object.assign(key.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:.1,far:56})
  key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.04
  const contact=mesh(root,new T.CircleGeometry(1,36),new T.MeshBasicMaterial({color:0x05010e,transparent:true,opacity:.68}),0,.015,-1.8)
  contact.rotation.x=-pi/2;contact.scale.set(1.04,.42,1)
  const pulse=new T.PointLight(color,120,28);pulse.position.set(0,4,-12);root.add(pulse)
  const uniforms={c:{value:new T.Color(color)},clock:{value:0},kind:{value:id}}
  const vertexShader=`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
  const sky=new T.ShaderMaterial({
    side:T.BackSide,uniforms,vertexShader,
    fragmentShader:noise+`uniform vec3 c;uniform float clock,kind;varying vec3 p;
      void main(){
        vec3 d=normalize(p);
        float r=length(d.xy-vec2(0.,.21));
        float a=atan(d.y-.21,d.x);
        float v=.012+.16*exp(-4.*r)+.43*exp(-6.*abs(d.y));
        v+=(kind<.5?.22:.023)*pow(abs(sin(48.*a+sin(a*33.)+r*5.-clock*2.)),28.)*smoothstep(.12,.7,r);
        vec3 b=kind<.5?vec3(.015,.045,.27):kind<1.5?vec3(.18,.0,.01):vec3(.32,.018,.001);
        float cloud=fbm(vec2(a*1.9,r*6.-clock*.29)+fbm(d.xy*5.+clock*.17));
        v*=.17+1.4*cloud*cloud;
        if(kind<.5)v+=.95*step(.998,hash(floor(d.xy*370.)));
        gl_FragColor=vec4(c*v+b*(.19+1.65*cloud*cloud)*exp(-2.*abs(d.y)),1.);
        #include <colorspace_fragment>
      }`
  })
  mesh(root,new T.SphereGeometry(82,56,32),sky,0,2,0)
  const ground=new T.ShaderMaterial({
    uniforms,vertexShader,
    fragmentShader:`uniform vec3 c;uniform float clock,kind;varying vec3 p;
      void main(){
        vec2 q=p.xy; float r=length(q),a=atan(q.y,q.x);
        float seal=exp(-105.*abs(r-2.24)) + exp(-115.*abs(r-1.95));
        seal+=step(1.97,r)*step(r,2.2)*step(.72,cos(48.*a+clock*2.));
        float wave=exp(-3.*abs(r-9.*mod(clock,2.5)));
        float v=.009+.08*exp(-.07*r)+seal+.33*wave;
        if(kind<.5) v+=.12*pow(abs(sin(r*3.+sin(a*7.+clock*3.)-clock*7.)),45.);
        else if(kind<1.5) v+=.095*pow(abs(sin(52.*a)),70.)+.08*exp(-.23*abs(p.x))*step(0.,p.y);
        else{
          vec2 g=q*.49+.1*sin(q.yx*4.)+.18*sin(q.yx*1.65);
          float d=abs(sin(g.x)*sin(g.y));
          v+=smoothstep(2.6,5.,r)*(.45+.25*sin(6.*clock+r))*exp(-12.*d);
        }
        gl_FragColor=vec4(c*v+vec3(.006,.002,.012),1.);
        #include <colorspace_fragment>
      }`
  })
  mesh(root,new T.PlaneGeometry(120,120),ground,0,0,-1.8).rotation.x=-pi/2
  const shade=new T.MeshStandardMaterial({color:0x171224,transparent:true,opacity:.32,roughness:.52})
  const bed=mesh(root,new T.PlaneGeometry(80,80),shade,0,.007,-12)
  bed.rotation.x=-pi/2;bed.receiveShadow=true
  const orb=(g,m,x,y,z,r)=>{const o=mesh(g,pearl,m,x,y,z);o.scale.setScalar(r);return o}
  const ring=(g,r,w,m)=>mesh(g,new T.TorusGeometry(r,w,6,96),m)
  function repeat(n,fn){
    for(let j=0;j<n;j++){
      const a=tau*j/n,x=sin(37*j)*16,z=cos(54*j)*9
      const motion=fn(j,a,x,z)
      if(motion)motions.push(motion)
    }
  }
  const sun=glow(stage,0,6,-7,48,color,.95)
  const burst=glow(stage,0,4,8,36,color,0)
  if(id===0){
    const hole=group(stage,0,7,-3)
    orb(hole,ink,0,0,0,4.86)
    ring(hole,4.91,.086,white)
    const disk=group(hole);disk.rotation.z=.21
    repeat(58,(j,a)=>{
      const arc=mesh(disk,new T.TorusGeometry(5+j*.179,.024+.022*sin(j),5,84,2.6+.86*cos(j)),j%5?bright:white)
      arc.rotation.x=1.433
      arc.position.y=.23*sin(21*j)
      return t=>arc.rotation.z=a+t*(2.5-j*.028)
    })
    glow(hole,0,0,-1,39,0x6c6eff,1.5)
    repeat(22,(j,a)=>{
      const o=ring(hole,5+j*.19,j%3?.019:.051,j%4?bright:white)
      return t=>o.rotation.set(.44*sin(a+t)+j*.044,.31*cos(a+t),a+t)
    })
    repeat(200,(j,a,x,z)=>{
      const star=mesh(stage,crystal,j%4?white:bright,x,cos(j*1.4)*12+4,z)
      star.scale.setScalar(.012+(j%6)*.007)
      return t=>{star.position.z=-16+(j+t*10)%38;star.scale.z=.04+2.3*ease((t-1.7)/1.3)}
    })
    for(const enemy of victims){
      const cage=group(root,enemy.root.position.x,1.5,enemy.root.position.z)
      for(let j=0;j<3;j++)ring(cage,1.46*enemy.size,.018,j?bright:white).rotation.y=j*1.05
      motions.push(t=>{cage.rotation.set(t*2,t,0);cage.scale.setScalar(ease((t-1.1)*1.6))})
    }
  }else if(id===1){
    orb(stage,basic(0xff583a),0,8,-10,9.1)
    const temple=shrine.clone();stage.add(temple);temple.scale.setScalar(1.15)
    for(let s of [-1,1]){
      for(let j=0;j<8;j++){
        const x=s*(6+j*.84)
        box(stage,ink,x,3.6,-2-j*1.8,.76,8,.7)
        box(stage,crimson,x,6,-2-j*1.8,4,.35,.62)
        glow(stage,x,5.7,-1.5-j*1.8,2,0xff4634)
      }
      glow(temple,s*6.15,4.72,4.28,4.6,0xff6526)
      for(let j=0;j<7;j++){
        const x=s*(6.9+j*.71),z=6.2-j*1.7
        box(stage,ink,x,1.44,z,.22,2.88,.22)
        mesh(stage,new T.CylinderGeometry(.22,.22,.66,12),bright,x,2.84,z)
        glow(stage,x,2.84,z+.18,2.8,0xff4b1d)
      }
    }
    motions.push(t=>temple.position.y=-10*(1-ease((t-.52)*.96)))
    for(const enemy of victims){
      const {x,z}=enemy.root.position
      const wound=group(root,x,1.4,z+1)
      for(let k=0;k<3;k++){
        const strike=mesh(wound,crystal,k===1?white:bright)
        strike.rotation.z=.37+k*.08
        strike.position.y=k*.43
        motions.push(t=>{
          const u=clamp((t-2.69-.094*k)*2.7)
          strike.scale.set(4*sin(pi*u),.061,.055)
        })
      }
    }
    repeat(38,(j,a,x,z)=>{
      const b=box(stage,j%3?bright:white,x*.6,3+sin(j)*5,z+5,.02,.02,.02)
      b.rotation.z=sin(j*23)*1.9
      return t=>{
        const u=clamp((t-1.55-a*.28)*3)
        b.scale.set(34*sin(pi*u)**2,.023+.08*u,.03)
      }
    })
  }else{
    repeat(130,(j,a,x,z)=>{
      const o=mesh(stage,crystal,j%3?bright:white,x,0,z+9)
      o.scale.set(.061,.19,.061)
      return t=>{o.position.y=(t*5+a*3)%13;o.position.x=x+sin(t*3+a)}
    })
    repeat(42,(j,a)=>{
      const h=5+5*Math.abs(sin(j*13)),x=sin(a)*16,z=cos(a)*14
      if(z>0&&Math.abs(x)<12.5)return
      const o=basalt.clone();stage.add(o);o.position.set(x,0,z);o.scale.set(1,h/6,1);o.rotation.y=a
      o.rotation.z=-.34*sin(a)
      const vent=glow(stage,x,1,z,9,0xff4605)
      return t=>{o.position.y=-h*(1-ease(t-.52))+.18*sin(3*t+a);vent.material.opacity=.7+.3*sin(t*4+a)}
    })
    const volcano=group(stage,0,0,-5)
    const mountain=new T.CylinderGeometry(3.2,12,9,128,24,true)
    const pos=mountain.attributes.position
    for(let j=0;j<pos.count;j++){
      const a=Math.atan2(pos.getZ(j),pos.getX(j)),h=pos.getY(j)
      const rough=1+.14*sin(13*a+.21*h)+.08*cos(27*a-h)+.05*sin(44*a+h*3.6)
      pos.setXYZ(j,pos.getX(j)*rough,h+.27*sin(23*a+h),pos.getZ(j)*rough)
    }
    mountain.computeVertexNormals()
    const crust=stone.clone()
    crust.flatShading=true
    mesh(volcano,mountain,crust,0,4.5)
    repeat(17,(j,a)=>{
      const path=[]
      for(let k=0;k<20;k++){
        const h=4.5-k*.47,b=a+.049*sin(k*.58+j)
        const r=(3.32+k*.464)*(1+.14*sin(13*b+.21*h)+.08*cos(27*b-h)+.05*sin(44*b+h*3.6))
        path.push(new T.Vector3(r*cos(b),h+4.5,r*sin(b)))
      }
      const line=new T.CatmullRomCurve3(path)
      mesh(volcano,new T.TubeGeometry(line,46,.126,5),crimson)
      mesh(volcano,new T.TubeGeometry(line,46,.068,5),gold,0,.125)
    })
    repeat(7,(j,a)=>{
      const cloud=plasma(volcano,2)
      cloud.position.set(cos(a)*5,12,-2.5)
      cloud.scale.setScalar(8)
      return t=>{
        cloud.material.uniforms.t.value=t+j
        cloud.position.y=10+sin(a)*2+t*1.2
      }
    })
    mesh(volcano,new T.CylinderGeometry(3.2,3.7,.42,14),gold,0,9)
    glow(volcano,0,9,2,21,0xff4d00)
    repeat(34,(j,a)=>{
      const spire=basalt.clone()
      volcano.add(spire)
      spire.position.set(8*sin(a),-.5,8*cos(a))
      spire.rotation.order='YXZ';spire.rotation.y=a;spire.rotation.x=-.55
      spire.scale.set(.94,1.58+.27*cos(j*13),1.08)
    })
    repeat(54,(j,a)=>{
      const rock=mesh(volcano,crystal,j%2?gold:bright)
      return t=>{
        const u=clamp((t-1.25-j%7*.09)*.51)
        rock.position.set(sin(a)*u*18,9+32*u*(1-u)-9*u*u,cos(a)*u*13)
        rock.scale.set(.33,1.45,.33).multiplyScalar(sin(pi*u))
        rock.rotation.z=sin(a)*1.4*u
      }
    })
    for(const enemy of victims){
      const x=enemy.root.position.x,z=enemy.root.position.z
      const jet=plasma(root,0);jet.position.set(x,1.53,z);jet.scale.x=1.78
      const flare=glow(root,x,2,z,8,0xff4200)
      motions.push(t=>{jet.material.uniforms.t.value=t+x;jet.scale.y=5*sin(pi*clamp((t-2.5)*.73));flare.material.opacity=jet.scale.y*.19})
    }
  }
  return t=>{
    if(t>=returnAt){key.shadow.dispose();dispose(root);return false}
    root.visible=t>=cutAt
    if(!root.visible)return true
    const u=clamp((t-cutAt)/(returnAt-cutAt)),reveal=ease(u*1.85)
    const strike=ease((t-2.35)*1.25),hit=Math.exp(-9*Math.abs(t-strikeAt))
    const x=[-2.3+4*u,4.8-8*u,-4.25+6*u][id]
    const y=[2.45+4.5*reveal,2.28+1.92*sin(u*pi),2.2+8*reveal][id]
    const z=[4.2+7*reveal,6.2+4*sin(pi*u),5.8+6.4*reveal][id]
    cam.position.set(x,y+.17*hit*sin(t*80),z-1.6*strike)
    cam.lookAt(0,[3.36,3.25,2.6][id],-12)
    cam.rotateZ([-.08+.13*u,.045*sin(u*tau),-.04*sin(u*pi)][id])
    cam.fov=(cam.aspect<1?77:54)+reveal*6-hit*4;cam.updateProjectionMatrix()
    contact.material.opacity=id===0?.62-.41*reveal:.64
    pose(t,ease((t-1.18)*1.3))
    stage.scale.setScalar(.62+.38*ease((t-cutAt)*1.6))
    sun.material.opacity=.69+.18*sin(t*6)
    pulse.intensity=75+hit*640+40*sin(9*t)
    burst.material.opacity=hit*1.4+.1*strike
    uniforms.clock.value=t
    for(const fn of motions)fn(t)
    return true
  }
}
