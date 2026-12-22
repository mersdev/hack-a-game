import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
export const districts=['Bukit Bintang','KLCC','TRX']
export const basic=color=>new T.MeshBasicMaterial({color})
export function mesh(parent,geo,mat,x=0,y=0,z=0){
  let obj=new T.Mesh(geo,mat)
  parent.add(obj);obj.position.set(x,y,z);return obj
}
export function group(parent,x=0,y=0,z=0){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
const cube=new T.BoxGeometry()
export function box(g,m,x,y,z,w,h,d){
  const b=mesh(g,cube,m,x,y,z);b.scale.set(w,h,d);return b
}
export function texture(w,h,draw){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  draw(canvas.getContext('2d'),w,h)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
const glowMap=texture(128,128,c=>{
  const grad=c.createRadialGradient(64,64,0,64,64,64)
  for(const [s,a] of [[0,1],[.08,.78],[.22,.36],[.5,.114],[1,0]])grad.addColorStop(s,'rgba(255,255,255,'+a+')')
  c.fillStyle=grad;c.fillRect(0,0,128,128)
})
export function glow(g,x,y,z,size,color,opacity=1){
  const o=new T.Sprite(new T.SpriteMaterial({map:glowMap,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity,fog:false}))
  g.add(o);o.position.set(x,y,z);o.scale.setScalar(size);return o
}
let seed=73
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const pick=a=>a[Math.floor(rand()*a.length)]
const pi=Math.PI, sides=[-1,1]
function sky(){
  return texture(2048,1024,(c,w,h)=>{
    let gradient=c.createLinearGradient(0,0,0,h)
    for(const [t,color] of [[0,'#121433'],[.22,'#293c88'],[.42,'#6555ac'],[.52,'#e76c99'],[.59,'#ffaf6a'],[.7,'#542e64'],[1,'#181833']])gradient.addColorStop(t,color)
    c.fillStyle=gradient;c.fillRect(0,0,w,h)
    for(let i=0;i<1200;i++){
      c.fillStyle='rgba(255,225,241,'+rand()*.8+')'
      c.fillRect(rand()*w,rand()*530,rand()*2,1.5)
    }
    for(let i=0;i<65;i++){
      let x=rand()*w,y=rand()*280+270,s=rand()*95+16
      c.fillStyle=pick(['#ffb69b26','#fd80ab32','#3a387e44','#55449347'])
      c.beginPath()
      for(let j=0;j<13;j++){
        const u=rand()-.5
        c.ellipse(x+s*u*3,y+u*s*.18,s*.48,s*rand()*.15,0,0,2*pi)
      }
      c.fill()
    }
  })
}
function facade(k){
  const map=texture(512,1024,(c,w,h)=>{
    c.fillStyle=['#171930','#0d1832','#262348','#151834'][k];c.fillRect(0,0,w,h)
    for(let j=0;j<36;j++){
      const warm=rand()>.6
      for(let i=0;i<16;i++){
        c.fillStyle=rand()>.64?pick(warm?['#ffc37f','#ffedbf','#ed985a']:['#71adff','#d1faff','#7ce9ff']):pick(['#28355b','#19274b','#243766','#344373'])
        c.fillRect(32*i+3,28*j+3,26,k===1?22:17)
      }
      if(k===2){c.fillStyle='#536291';c.fillRect(0,j*28+23,512,2)}
    }
    if(k===3)for(let i=0;i<17;i++){c.fillStyle=i%4?'#33436d':'#5697ea';c.fillRect(i*32,0,4,h)}
  })
  map.wrapT=T.RepeatWrapping
  return new T.MeshBasicMaterial({map})
}
function ad(text,bg,light,art){
  const map=texture(1024,640,(c,w,h)=>{
    let grad=c.createLinearGradient(0,0,w,h)
    grad.addColorStop(0,bg);grad.addColorStop(1,art?'#ff4273':'#161334')
    c.fillStyle=grad;c.fillRect(0,0,w,h)
    c.fillStyle=light
    if(art){
      c.beginPath();c.arc(765,289,233,0,pi*2);c.fill()
      for(let i=0;i<10;i++){c.fillStyle='#ee4577';c.fillRect(520,285+i*26,500,3+i*2)}
      c.fillStyle='#471758';c.beginPath();c.moveTo(0,640)
      for(let x=0;x<=1100;x+=50)c.lineTo(x,490+Math.sin(x*.012)*72-rand()*75)
      c.lineTo(w,h);c.fill()
    }else{
      c.strokeStyle=light;c.lineWidth=8
      for(let i=0;i<8;i++){c.beginPath();c.arc(w,0,90+i*31,0,pi);c.stroke()}
      c.fillRect(58,509,226,13)
    }
    c.shadowColor=bg;c.shadowBlur=12;c.fillStyle='white'
    c.font='900 42px Arial';c.fillText('K U A L A    L U M P U R',58,90)
    const lines=text.split('|')
    c.font='italic 1000 175px Arial'
    lines.forEach((l,i)=>c.fillText(l,45,lines.length===1?382:293+165*i,920))
    c.fillStyle='#ffffff2a';for(let y=0;y<h;y+=6)c.fillRect(0,y,w,1)
  })
  return new T.MeshBasicMaterial({map})
}
function towerDetails(g,trx){
  const silver=basic(0xaad9ff),snow=basic(0xfff4d9),aqua=basic(0x60faff)
  if(trx){
    for(let i=0;i<8;i++){
      const wall=group(g);wall.rotation.y=i*pi/4
      for(let j=-2;j<=2;j++)box(wall,j===-2?aqua:silver,j*.59,16,3.32,.038,32,.045).rotation.x=-.017
      for(let j=0;j<4;j++)box(wall,j%2?snow:aqua,-1.07+j*.72,35.1,3.28,.087,5.55,.1).rotation.z=j%2?.14:-.14
    }
    glow(g,0,35,4,21,0x62dfff,.58)
    return
  }
  for(let s of sides){
    for(let i=0;i<83;i++){
      const y=i*.39,w=y<14?4.5:y<21?4.06:y<26?3.58:y<29.8?3.05:2.48
      for(let j=0;j<2;j++)box(g,i%4?silver:snow,4.4*s,y,0,w+.14,.135,w+.14).rotation.y=j*pi/4
    }
    for(let i=0;i<10;i++){
      let r=1.5-i*.125
      mesh(g,new T.CylinderGeometry(r,r,.13,16),snow,s*4.4,32+i*.33)
    }
    box(g,snow,4.4*s,36,0,.17,4.7,.17)
    glow(g,4.4*s,38.35,.2,2.6,0xff3644)
    glow(g,4.4*s,33,1.7,12,0xffc890,.55)
  }
  for(let i=0;i<3;i++)box(g,snow,0,14.68+i*.51,.59,5,.1,.12)
}
export async function city(renderer,camera){
  const loader=new GLTFLoader()
  const models=await Promise.all(['towers','trx'].map(k=>loader.loadAsync('assets/'+k+'.glb')))
  const world=new T.Scene(),skybox=mesh(world,new T.PlaneGeometry(420,210),new T.MeshBasicMaterial({map:sky(),fog:false}),0,16,-144)
  world.fog=new T.FogExp2(0x9563ac,.0076)
  world.add(new T.HemisphereLight(0xfffaff,0x7a84ed,2.4))
  let light=new T.DirectionalLight(0xffbd93,2);light.position.set(-20,30,18);world.add(light)
  const blocks=[],damage=new Set()
  function register(nodes){
    const root=group(world)
    root.add(...nodes);blocks.push(root);return root
  }
  const landmarks=models.map(({scene},i)=>{
    world.add(scene);towerDetails(scene,i);return scene
  })
  const mats=[0,1,2,3].map(facade),dark=basic(0x101225),stone=basic(0x45425e),white=basic(0xfff5cb),pink=basic(0xff257f),blue=basic(0x48dfff),amber=basic(0xffae43)
  const signs=districts.map((d,i)=>ad(i?d:'BUKIT|BINTANG','#721fa1','#ffd081',true))
  const billboard=box(world,signs[0],-8.65,6.45,-18,5.5,3.44,.32)
  billboard.rotation.y=.49
  const otherAds=[ad('KOPI','#ef3834','#ffb839'),ad('MALAM','#263dfe','#28fbe2'),ad('KL  88','#0073ba','#5ffff0'),ad('JALAN','#f55041','#ffdb5e',true)]
  for(let s of sides){
    for(let i=0;i<34;i++){
      const start=world.children.length
      let z=-(48+rand()*74),x=s*(10+rand()*67),h=(6+rand()*23)*Math.min(1,Math.abs(x)/22),w=4+rand()*11
      box(world,pick(mats),x,h/2,z,w,h,w)
      box(world,dark,x,h,z,w*.65,1,w*.68)
      if(rand()>.49)box(world,pick([pink,blue,amber]),x,h-.5,z,w+.18,.24,w+.18)
      register(world.children.slice(start))
    }
    for(let i=0;i<7;i++){
      const start=world.children.length
      const z=-9-i*9, x=s*(15+rand()*3),h=14+rand()*24
      box(world,pick(mats),x,h/2,z,10,h,8.9)
      box(world,dark,x,3.1,z,11,6.2,9)
      for(let j=0;j<6;j++){
        box(world,pick([stone,amber,blue,pink,stone]),x-s*5.54,1.8,z-3.5+j*1.4,.1,2.35,1.16)
      }
      for(let j=0;j<6;j++){
        box(world,dark,x-s*5.63,1.8,z-3.5+j*1.4,.1,.065,1.21)
        box(world,dark,x-s*5.63,1.8,z-3.5+j*1.4,.1,2.42,.054)
        box(world,stone,x-s*5.63,.58,z-3.5+j*1.4,.1,.34,1.26)
      }
      const neon=pick([pink,blue,amber])
      for(let j=0;j<3;j++)box(world,neon,x,3.6+j*.88,z,11.25,.11,9)
      if(i>0&&!(s===-1&&i<=2)){
        box(world,otherAds[(i+(s>0?1:2))%4],s*10,8.2,z,7.1,4.44,.3).rotation.y=-s*.88
      }
      box(world,pick([blue,white,pink]),x-s*5.07,h/2,z+4.46,.12,h,.13)
      const block=register(world.children.slice(start))
      if(s<0&&i===1)block.add(billboard)
    }
    box(world,stone,s*9.5,.09,-28,4,.18,60)
    for(let i=0;i<46;i++)box(world,i%2?dark:white,s*7.48,.09,-i*1.3,.18,.18,1.28)
    for(let i=0;i<6;i++){
      if(i===1&&s<0)continue
      const z=-6-i*8,x=s*7.92
      box(world,dark,x,2.9,z,.14,5.8,.14)
      box(world,dark,x-s*.8,5.8,z,1.75,.12,.18)
      box(world,white,x-s*1.36,5.71,z,.76,.08,.16)
      glow(world,x-s*1.36,5.64,z,3.9,0xffae59)
      if((i===1&&s===1)||i===3){
        box(world,dark,x-s*1.18,4.78,z, .48,1.3,.42)
        for(let j=0;j<3;j++)mesh(world,new T.CircleGeometry(.16,18),j?stone:pink,x-s*1.18,5.16-j*.38,z+.22)
        glow(world,x-s*1.18,5.16,z+.25,1.8,0xff1833)
      }
      const tree=group(world,s*9,0,z-3)
      const height=5+rand()*2
      mesh(tree,new T.CylinderGeometry(.11,.27,height,7),dark,0,height/2)
      for(let j=0;j<14;j++){
        const leaf=group(tree,0,height,0);leaf.rotation.y=j*2.4;leaf.rotation.z=.35+rand()
        for(let k=0;k<5;k++){
          let a=mesh(leaf,new T.OctahedronGeometry(),k%2?basic(0x143442):basic(0x142337),.56*k,.16*k-.123*k*k)
          a.scale.set(.62,.105,.42-.055*k);a.rotation.z=.3-.43*k
        }
      }
    }
  }
  // Elevated rail and a lit train along the right side of the street.
  const rail=group(world)
  for(let i=0;i<6;i++)box(rail,stone,7.12,2.8,-21-i*10,.66,5.6,1.08)
  box(rail,stone,7,5.54,-42,3.1,.7,51)
  box(rail,blue,5.43,5.6,-42,.07,.1,51)
  for(let i=0;i<3;i++){
    let z=-23-i*6.4
    box(rail,white,7,7,z,2.1,2.18,6.2)
    box(rail,pink,7,6.33,z,2.13,.31,6.23)
    box(rail,dark,7,7.24,z+3.12,1.84,1,.07)
    for(let j=0;j<5;j++)box(rail,dark,5.93,7.28,z-2.4+j*1.2,.05,.9,1)
    for(let j of sides)glow(rail,7+j*.69,6.52,z+3.2,1.6,0xffbf6d)
  }
  // KL Tower
  const needle=group(world,-13,0,-74)
  mesh(needle,new T.CylinderGeometry(.44,.89,21,14),stone,0,10.5)
  for(let j=0;j<7;j++)mesh(needle,new T.CylinderGeometry(1.5+Math.sin(j*.54),1.4+Math.sin(j*.54),.45,24),[stone,pink,white,dark,blue,white,stone][j],0,21+.45*j)
  box(needle,white,0,27,0,.16,7,.16);glow(needle,0,30.5,0,2,0xff2139)
  const park=group(world),exchange=group(world)
  const leaves=[0x15354b,0x265169,0x2f7464,0x163150].map(color=>new T.MeshStandardMaterial({color,flatShading:true}))
  const glass=basic(0x243455),edge=basic(0xffd394)
  const gem=new T.IcosahedronGeometry(1,0)
  for(const s of sides){
    for(let j=0;j<12;j++){
      const z=-7-j*3.65,x=s*8.45
      box(park,stone,x,.45,z,1.68,.54,3.65)
      box(park,blue,x,.64,z,1.74,.06,3.65)
      box(park,dark,x,2,z,.26,3.3,.26)
      for(let k=0;k<12;k++){
        const o=mesh(park,gem,pick(leaves),x+rand()*2-1,3.5+rand()*2,z+rand()*2)
        o.scale.set(1.2+rand(),1.3+rand(),1.3)
      }
      for(let k=0;k<8;k++){
        const x1=x-s*(1.6+rand()*.5),y=3+rand()*1.35
        mesh(park,gem,white,x1,y,z+rand()).scale.setScalar(.044)
        glow(park,x1,y,z,.76,0xffc765)
      }
      box(exchange,glass,x,4.5,z,1.6,9,3.65)
      for(let k=0;k<3;k++){
        box(exchange,edge,x-s*.88,4.5,z+k*1.19-1.78,.12,10,.06).rotation.x=j%2?.3:-.3
      }
      for(let k=0;k<3;k++)box(exchange,k===2?edge:dark,x-s*.6,2+k*3,z,.76,.17,3.65)
      const panel=box(exchange,kGlass(j),x-s*.84,3.1,z,.11,4.5,3.5)
      panel.rotation.z=s*.12
    }
    for(let j=0;j<14;j++){
      const z=-9-j*2.6
      box(exchange,glass,s*8.6,8.68,z,5.4,.42,2.61).rotation.z=s*.18
      box(exchange,edge,s*8.55,8.43,z,5.4,.065,.12).rotation.z=s*.18
      box(exchange,edge,s*5.92,8.16,z,.085,.12,2.63)
    }
  }
  function kGlass(j){return j%3?mats[1]:mats[3]}
  const trxSign=box(exchange,ad('TRX','#174260','#ffe0a5'),7,6.12,-16,5.3,3.31,.25)
  trxSign.rotation.y=-1.32
  const mirror=new T.WebGLRenderTarget(1,1),background=new T.WebGLRenderTarget(1,1)
  const noise=texture(1024,1024,(c,w,h)=>{
    for(let i=0;i<95000;i++){
      c.fillStyle='rgba(255,255,255,'+rand()*.65+')';c.fillRect(rand()*w,rand()*h,rand()*9,rand()*2)
    }
  })
  noise.wrapS=noise.wrapT=T.RepeatWrapping
  const backCam=camera.clone()
  const road=mesh(world,new T.PlaneGeometry(130,140),new T.ShaderMaterial({
    uniforms:{reflection:{value:mirror.texture},noise:{value:noise},vp:{value:new T.Matrix4()}},
    vertexShader:`varying vec4 projected;varying vec2 p;uniform mat4 vp;
    void main(){vec4 pos=modelMatrix*vec4(position,1.);p=pos.xz;projected=vp*pos;gl_Position=projectionMatrix*viewMatrix*pos;}`,
    fragmentShader:`uniform sampler2D reflection,noise;varying vec4 projected;varying vec2 p;
    void main(){
      vec2 uv=.5+.5*projected.xy/projected.w;
      float n=texture2D(noise,p*.13).r;float m=texture2D(noise,p*.028).r;
      uv+=vec2(n-.16,m-.16)*vec2(.016,.085);
      vec3 r=texture2D(reflection,uv).rgb;
      vec3 col=vec3(.018,.018,.045)+r*(.17+.39*m)+.028*n;
      float x=abs(p.x),z=-p.y;
      if((z>5.&&z<8.3&&x<7.4&&fract((x+.42)/.89)<.55)||(z>8.8&&z<9.&&x<7.4)||(abs(x-3.5)<.068&&mod(z,5.)<2.55&&(z>9.||z<4.)))col+=vec3(.25,.24,.31)*(.58+n);
      if(abs(x-7.)<.09||abs(x-6.7)<.07||(x<.064&&z>10.))col+=vec3(.72,.37,.065);
      gl_FragColor=vec4(col,1.);
    }`
  }),0,0,-63)
  road.rotation.x=-pi/2
  blocks.push(...landmarks,needle,rail,exchange)
  const ray=new T.Raycaster()
  const bounds=new Map()
  function render(district){
    blocks.forEach(b=>b.visible=!damage.has(b))
    bounds.clear()
    rail.visible=district===0&&!damage.has(rail);park.visible=district===1;exchange.visible=district===2&&!damage.has(exchange)
    skybox.material.color.set([0xffffff,0x94dfff,0xffad9a][district])
    billboard.material=signs[district]
    billboard.position.x=district===2?-7.06:-8.65
    billboard.rotation.y=district===2?1.31:.97
    landmarks[0].position.set(district===2?-12:district===1?0:1,-2,district===1?-93:-104)
    landmarks[1].position.set(district===2?1:19,-3,district===2?-96:-110)
    needle.position.x=district===2?10:-10
    const size=renderer.getDrawingBufferSize(new T.Vector2())
    background.setSize(size.x,size.y);mirror.setSize(Math.floor(size.x*.7),Math.floor(size.y*.7))
    backCam.copy(camera);backCam.position.y*=-1;backCam.rotation.x*=-1;backCam.updateMatrixWorld()
    road.material.uniforms.vp.value.multiplyMatrices(backCam.projectionMatrix,backCam.matrixWorldInverse)
    road.visible=false;renderer.setRenderTarget(mirror);renderer.render(world,backCam)
    road.visible=true;renderer.setRenderTarget(background);renderer.render(world,camera)
    renderer.setRenderTarget(null)
    for(const b of blocks)if(b.visible)bounds.set(b,new T.Box3().setFromObject(b))
    return background.texture
  }
  render.reset=()=>{damage.clear()}
  render.aim=pos=>{
    ray.setFromCamera(pos,camera)
    let hit
    for(const [b,bbox] of bounds){
      const p=ray.ray.intersectBox(bbox,new T.Vector3())
      if(p&&(!hit||p.distanceTo(camera.position)<hit.p.distanceTo(camera.position)))hit={b,p}
    }
    return hit
  }
  render.destroy=(target,direct,i,boost)=>{
    const radius=[3.6,8.2,5.4,0,23,16][i]*(boost?1.4:1)
    const fallen=[]
    const dir=target.clone().sub(camera.position).normalize()
    const line=new T.Ray(camera.position,dir)
    for(const [b,bbox] of bounds){
      const p=bbox.clampPoint(target,new T.Vector3())
      const near=i>=4?bbox.distanceToPoint(camera.position)<radius:p.distanceTo(target)<radius
      const pierce=i===2&&line.intersectsBox(bbox.clone().expandByScalar(2.7))
      if(b===direct||near||pierce){
        damage.add(b);fallen.push(bbox)
      }
    }
    return fallen
  }
  return render
}
