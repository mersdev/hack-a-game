const victory=document.getElementById('victory')
const card=document.getElementById('certificate')
const holder=document.getElementById('holder')
const mask=new Image()
mask.src='assets/fox-seal.jpg'

function draw(name,hp,date,serial){
  const c=card.getContext('2d')
  const ink='#16172a',red='#a11d25',gold='#b58b48'
  function text(value,x,y,font,color=ink,width=770){
    c.fillStyle=color;c.font=font;c.fillText(value,x,y,width)
  }
  function line(x,y,w,h,color){
    c.fillStyle=color;c.fillRect(x,y,w,h)
  }
  const paper=c.createLinearGradient(0,0,960,864)
  paper.addColorStop(0,'#ead6ad');paper.addColorStop(.44,'#fff6df');paper.addColorStop(1,'#ebd1a0')
  line(0,0,1440,864,paper)
  // Interlocking wave pattern printed beneath the lettering.
  c.lineWidth=2;c.strokeStyle='#98642913'
  for(let row=0;row<23;row++){
    for(let x=(row%2)*48;x<1060;x+=96){
      c.beginPath()
      for(let r=8;r<=48;r+=8){
        c.moveTo(x-r,row*40)
        c.arc(x,row*40,r,Math.PI,2*Math.PI)
      }
      c.stroke()
    }
  }
  line(896,0,544,864,'#10142b')
  if(mask.naturalWidth)c.drawImage(mask,896,74,544,680)
  else text('新宿',995,465,'165px Yuji,serif','#ffe5ad')
  line(886,0,10,864,red)
  line(899,0,4,864,gold)
  c.strokeStyle=gold;c.lineWidth=4;c.strokeRect(21,21,1398,822)
  c.lineWidth=1.5;c.strokeRect(31,31,1378,802)
  for(const x of [31,1409])for(const y of [31,833]){
    c.save();c.translate(x,y);c.rotate(Math.PI/4)
    line(-10,-10,20,20,gold);c.restore()
  }
  text('転生して新宿でバイト',79,102,'36px Yuji,serif',red)
  text('NO.  SJ–'+serial,579,100,'bold 27px monospace',ink,252)
  line(80,127,746,2,gold)
  text('呪術師認定証',70,273,'126px Yuji,serif')
  text('CERTIFIED JUJUTSU SORCERER',83,337,'bold 41px Cinzel,serif',red,744)
  text('氏名   /   NAME',83,423,'bold 28px sans-serif','#695538')
  text(name,79,508,'bold 74px Georgia, "Yu Mincho", serif',ink,737)
  line(80,536,746,2,gold)
  text('等級   /   GRADE',83,600,'bold 27px sans-serif','#695538')
  text('一級',80,684,'78px Yuji,serif',red)
  text('Grade 1',260,679,'bold 48px Cinzel,serif')
  text('新宿を救った！',84,789,'50px Yuji,serif')
  text(date,471,788,'bold 29px monospace')
  c.save();c.translate(747,660);c.rotate(-.13)
  c.lineWidth=8;c.strokeStyle=red;c.strokeRect(-83,-83,166,166)
  c.lineWidth=2;c.strokeRect(-74,-74,148,148)
  text('任務',-66,-6,'66px Yuji,serif',red)
  text('完了',-66,60,'66px Yuji,serif',red)
  c.restore()
  c.save();c.textAlign='center'
  text('百鬼夜行  ·  新宿編',1165,84,'36px Yuji,serif','#ffdf9a')
  text('6 / 6 WAVES     ◆     '+hp+' HP',1165,795,'bold 32px Cinzel,serif','#ffe2aa',445)
  c.restore()
}

export function award(hp,replay){
  const date=new Date().toLocaleDateString('sv-SE')
  const serial=date.replaceAll('-','')+'-'+String(Math.floor(Math.random()*10000)).padStart(4,'0')
  function render(){
    const name=holder.value.trim()||holder.placeholder
    draw(name,hp,date,serial)
    card.setAttribute('aria-label',name+' · Certified Grade 1 Jujutsu Sorcerer · Shinjuku saved · 6 waves · '+hp+' HP · '+date)
  }
  render()
  holder.oninput=render
  mask.onload=render
  victory.oncancel=e=>e.preventDefault()
  document.getElementById('saveCard').onclick=()=>{
    const link=document.createElement('a')
    link.href=card.toDataURL('image/png')
    link.download='Shinjuku-'+serial+'.png'
    link.click()
  }
  document.getElementById('replay').onclick=()=>{
    victory.close()
    replay()
  }
  victory.showModal()
}
