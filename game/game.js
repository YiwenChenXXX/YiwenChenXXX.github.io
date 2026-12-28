const $=id=>document.getElementById(id)
let g=new Game(),selected=-1,kind=0,hover=-1,speed=1,paused=false
const ctx=$('board').getContext('2d')
ctx.scale(2,2)
const mint='#47edda',red='#ff627a'
function line(c,pts,color,w=1,fill=false){
 c.beginPath();pts.forEach(p=>c.lineTo(...p))
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(color){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
}
function poly(c,x,y,r,n,col,edge,w=2,a=0){
 line(c,Array.from({length:n},(_,i)=>[x+r*Math.cos(a+i*6.283185/n),y+r*Math.sin(a+i*6.283185/n)]),edge,w,col)
}
function glow(c,color,r=12){c.shadowBlur=r*2;c.shadowColor=color}
let saved=true,legacy
try{legacy=new Legacy(JSON.parse(localStorage.getItem('wandering-v1')||'{}'))}
catch{saved=false;legacy=new Legacy()}
function save(){
 try{localStorage.setItem('wandering-v1',JSON.stringify(legacy))}
 catch{saved=false}
}
g=new Game(legacy)
const frontier=new Image(),canyon=new Image(),townSheets=new Map()
function villageSheet(id){
 if(!townSheets.has(id)){
  const img=new Image()
  img.onload=paint
  townSheets.set(id,img)
  img.src='village'+townStyle(id)+'.png'
 }
 return townSheets.get(id)
}
frontier.src='frontier.png';canyon.src='canyon.png'
const legends=new Image()
legends.src='legends.svg'
const monsters=new Image()
monsters.src='monsters.png'
function monster(c,land,k,x,y,size){
 if(land>=5){
  if(legends.naturalWidth)c.drawImage(legends,k*100,(land-5)*100,100,100,x-size/2,y-size/2,size,size)
  return
 }
 const sheet=land===4?frontier:monsters
 if(!sheet.naturalWidth)return
 const tile=sheet.naturalWidth/4
 c.drawImage(sheet,k*tile,(land%4)*tile,tile,tile,x-size/2,y-size/2,size,size)
}
const forest=new Image(),atlas=new Image(),sprites=new Image()
forest.src='forest.png';atlas.src='atlas.png';sprites.src='spirits.png'
function icon(c,k,x,y,size){
 if(sprites.naturalWidth)c.drawImage(sprites,k%3*418,Math.floor(k/3)*418,418,418,x-size/2,y-size/2,size,size)
}
const evolved=new Image()
evolved.src='evolution.png'
function tower(c,k,a,l=1,branch=null){
 if(branch!==null&&evolved.naturalWidth){
  c.save()
  const r=l===4?36:31
  glow(c,types[k].color,l===4?12:4)
  c.beginPath();c.arc(0,-4,r,0,Math.PI*2)
  c.strokeStyle=l===4?'#fff09b':types[k].color;c.lineWidth=4;c.stroke()
  c.clip()
  c.drawImage(evolved,k*512,branch?474:0,512,branch?540:472,-r,-4-r,2*r,2*r)
  c.restore()
 }else icon(c,k,0,-5,l===2?73:64)
 for(let i=0;i<l;i++)poly(c,(i-(l-1)/2)*10,26,5,4,'#ffce59','#302216',1.5)
}
const bg=document.createElement('canvas')
bg.width=1700;bg.height=1120
function paint(){
 const b=bg.getContext('2d')
 b.setTransform(2,0,0,2,0,0)
 b.fillStyle='#babc8f';b.fillRect(0,0,850,560)
 if(!g.land&&forest.naturalWidth)b.drawImage(forest,0,0,850,560)
 if(g.land===4&&canyon.naturalWidth)b.drawImage(canyon,0,0,850,560)
 if(g.land&&g.land<4&&atlas.naturalWidth)b.drawImage(atlas,g.land===2?768:0,g.land===3?512:0,768,512,0,0,850,560)
 if(g.land>=5){
  const mexico=g.land===5,source=mexico?canyon:forest
  if(source.naturalWidth)b.drawImage(source,0,0,850,560)
  const fog=b.createLinearGradient(0,0,0,560)
  fog.addColorStop(0,mexico?'#133e3bdf':'#182342db')
  fog.addColorStop(1,mexico?'#aa4d1944':'#697e96a6')
  b.fillStyle=fog;b.fillRect(0,0,850,560)
  if(mexico){
   b.save();b.translate(425,142)
   for(let i=0;i<32;i++){
    b.rotate(Math.PI/16)
    line(b,[[64,0],[93,0],[93,6],[78,6],[78,12],[68,12]],'#e1ad5a',2)
   }
   poly(b,0,0,59,48,'#251f22','#ffc778',4)
   b.restore()
  }else{
   for(let i=0;i<95;i++){
    const x=(i*131)%850,y=i%2?560-i%54:20+i%52
    line(b,[[x-22,y],[x,y-75],[x+22,y]],null,1,'#0e283977')
   }
  }
 }
 b.lineJoin='round'
 const route=[]
 for(let s=0;s<g.total;s+=9){
  const [x,y]=g.point(s)
  route.push([x+Math.sin(s*.07)*2,y+Math.cos(s*.08)*2])
 }
 for(const [width,col] of [[46,'#37312280'],[41,'#8a6848'],[38,'#ebd19ecf']])line(b,route,col,width)
 for(let s=0;s<g.total;s+=3){
  const [x,y]=g.point(s)
  b.fillStyle='#63422a48';b.fillRect(x+15*Math.sin(s*3),y+15*Math.cos(s*7),3,1.4)
 }
 for(let s=76;s<g.total-65;s+=89){
  const [x,y]=g.point(s),[u,v]=g.point(s+1)
  b.save();b.translate(x,y);b.rotate(Math.atan2(v-y,u-x))
  line(b,[[-5,-6],[4,0],[-5,6]],'#995339',3);b.restore()
 }
 const sheet=villageSheet(g.land)
 if(sheet.naturalWidth){
  for(const k of [1,2]){
   const [x,y]=g.point(k===1?32:g.total-36)
   const level=g.settlement[k]
   if(!level){
    b.save()
    poly(b,x,y,20,8,k===1?'#762e25':'#18453f','#ffdf97',2)
    b.font='bold 18px serif';b.fillStyle='#fff1cd';b.textAlign='center'
    b.fillText(k===1?tr('入'):tr('守'),x,y+6,32)
    b.restore()
    continue
   }
   const width=56+8*level
   b.drawImage(sheet,...buildingRect(g.land,k,level),x-width/2,y-width/2,width,width)
  }
 }
}
frontier.onload=canyon.onload=forest.onload=atlas.onload=paint
sprites.onload=()=>{
 paint()
 Array.from($('cards').children).forEach((el,i)=>tower(el.firstChild.getContext('2d'),i))
}
paint()
function draw(){
 const c=ctx,pads=g.pads
 c.drawImage(bg,0,0,850,560)
 if(g.eclipse>0){
  c.fillStyle='#170d4255';c.fillRect(0,0,850,560)
  poly(c,425,142,60,60,'#110912','#ff8d46',5)
  c.fillStyle='#ffda82';c.textAlign='center';c.font='bold 16px serif'
  c.fillText(tr('蚀日 ')+Math.ceil(g.eclipse),425,149);c.textAlign='start'
 }
 for(const area of g.pools){
  c.save();c.globalAlpha=Math.min(1,area.life)
  const [x,y]=area.p
  const fire=c.createRadialGradient(x,y,0,x,y,area.r)
  fire.addColorStop(0,'#ffb51aac');fire.addColorStop(.75,'#ef3b1466');fire.addColorStop(1,'#b30a0011')
  poly(c,x,y,area.r,48,fire,'#e43a19',1)
  for(let i=0;i<18;i++){
   const u=x+Math.sin(i*7)*area.r*.72,v=y+Math.cos(i*3)*area.r*.58
   line(c,[[u-4,v],[u+Math.sin(area.life*9+i)*3,v-10],[u+4,v]],'#b1270c',1,'#ffcf35')
  }
  c.restore()
 }
 let id=hover>=0?hover:selected,t=g.at(id)
 if(id>=0&&(t||kind>=0)){
  c.setLineDash([6,4]);poly(c,...pads[id],g.radius(t||{k:kind,level:1}),100,'#fff4b644','#47351e',2);c.setLineDash([])
 }
 pads.forEach(([x,y],i)=>{
  c.save();c.translate(x,y)
  let t=g.at(i),lit=i===selected||i===hover
  if(lit)poly(c,0,0,35,36,'#fff0be80','#a13520',3)
  if(t)tower(c,t.k,0,t.level,t.branch)
  else{
   poly(c,0,2,23,32,'#35281588')
   poly(c,0,0,21,32,'#f4dfaccf','#433522')
   poly(c,0,0,17,32,null,'#957044',1)
   line(c,[[-8,0],[8,0]],'#4a3922',3);line(c,[[0,-8],[0,8]],'#4a3922',3)
  }
  c.restore()
 })
 const leader=g.foes.find(f=>f.elite)
 if(leader){
  const tone=['#55efb1','#95baff','#b4ed49'][g.elite]
  poly(c,...leader.p,130,64,tone+'33',tone,2)
  poly(c,...leader.p,29,8,'#ffe48255','#fff395',3)
 }
 for(const f of g.foes){
  const [x,y]=f.p,r=[21,22,26,42][f.k]
  c.save()
  if(f.frozen>0||g.freeze||f.slow>0)glow(c,'#00edff')
  else if(f.burn>0)glow(c,'#ff3900')
  if(f.aura>0||f.pack){
   const radius=g.land===2?160:48
   poly(c,x,y,radius,48,'#f4b62b30','#ffe29c',2)
  }
  monster(c,g.land,f.k,x,y+Math.sin(f.s*.1)*2,r*2)
  c.restore()
  c.fillStyle='#301c16';c.fillRect(x-r,y-r-8,r*2,5)
  c.fillStyle=f.poison>0||f.rot>0||f.fog>0?'#9ac941':f.frozen>0?'#78edff':'#de4232'
  c.fillRect(x-r,y-r-8,r*2*f.hp/f.max,4)
  if(f.elite){
   c.fillStyle='#381e10';c.fillRect(x-23,y-52,46,19)
   c.fillStyle='#ffea96';c.font='bold 13px serif';c.fillText('★'+elites[g.elite][0],x-20,y-38,40)
  }
 }
 const boss=g.foes.find(f=>f.k===3)
 if(boss){
  const entry=bestiary[g.land]
  const left=boss.p[0]>425?16:538
  c.fillStyle='#241e19eb';c.fillRect(left,12,296,44)
  c.fillStyle='#fff1cb';c.font='bold 16px serif'
  c.fillText(entry.names[3]+'  '+Math.ceil(100*boss.hp/boss.max)+'%'+(boss.aura>0?'   ✦ '+entry.skill:''),left+12,36,274)
  c.fillStyle='#d75732';c.fillRect(left+12,43,272*boss.hp/boss.max,6)
 }
 for(const s of g.shots)drawShot(c,s)
}
function drawShot(c,s){
 const [x,y]=s.p,[u,v]=s.a,t=1-s.life/s.duration
 const evolved=s.branch!==null,strong=evolved||s.proc
 const colors={storm:'#96faff',thunder:'#d791ff',avalanche:'#ff9979',ember:'#ffc64a',pierce:'#bbfcff'}
 const col=colors[s.proc]||types[s.k].color
 const size=s.master?7:strong?5:3
 c.save()
 c.globalAlpha=1-t*t
 c.lineCap='round'
 const path=[s.a]
 if(!s.k){
  const spread=s.branch===1?3:10
  for(let i=1;i<8;i++){
   const jitter=Math.sin(i*7.6+x+Math.floor(t*4))*spread
   path.push([u+(x-u)*i/8+jitter,v+(y-v)*i/8-jitter*.7])
  }
 }else if(s.k===1){
  for(let i=1;i<12;i++){
   const q=i/12,bend=4*q*(1-q)
   path.push([u+(x-u)*q+18*s.arc*bend,v+(y-v)*q-(22+s.arc*18)*bend])
  }
 }
 path.push(s.p)
 glow(c,col,4)
 line(c,path,col,size)
 line(c,path,'#fffbea',size*.34)
 c.shadowBlur=0
 c.translate(x,y)
 if(s.k===0&&s.branch===1){
  line(c,[[0,-87],[4,-42],[-5,-46],[0,0]],'#ffca48',2,'#fff7cd')
 }
 if(s.k===2&&s.branch===1){
  c.save();c.rotate(Math.atan2(y-v,x-u))
  line(c,[[9,0],[-14,-6],[-8,0],[-14,6]],col,1,'#eaffff')
  c.restore()
 }
 const radius=s.r>10?s.r*(.55+.45*t):8+(strong?19:6)*t
 poly(c,0,0,radius,32,col+'23',col,strong?1.8:1)
 if(strong){
  const frost=s.proc==='storm'||s.proc==='avalanche'||s.k===2
  const n=frost?6:s.master?10:7
  c.rotate(t*.45)
  for(let i=0;i<n;i++){
   c.rotate(Math.PI*2/n)
   const d=(s.k===1?radius*.65:radius)+i%2*5
   if(frost){
    line(c,[[d-9,0],[d,-3],[d+8,0],[d,3]],'#64dbff',1,'#e5ffff')
   }else line(c,[[d-8,0],[d+3,0]],i%2?'#fff5c4':col,2)
  }
  if(s.proc==='storm'||s.proc==='avalanche'){
   poly(c,0,0,17+22*t,6,'#aafaff11',s.k?'#ff6828':'#ffda51',2,t)
  }
 }
 c.restore()
}
function rune(k){
 const paths=[
 'M14 1 3 14h7l-2 9 13-14h-8z',
 'M13 1C14 8 1 10 5 18Q12 27 20 18Q23 13 17 7L15 13Q16 5 13 1Z',
 'M12 2V22M3 7L21 17M3 17L21 7M9 4L12 7 15 4M9 20L12 17 15 20',
 'M2 8H14A3 3 0 1 0 11 5M2 12H19A3 3 0 1 0 16 9M4 16H14A3 3 0 1 1 11 19',
 'M12 2Q-4 21 12 22Q28 21 12 2Z']
 const col=['#ffbe27','#fa5b27','#7ceaff','#87efbd','#c8ed44'][k]
 return '<svg class="rune" viewBox="0 0 24 24" aria-label="'+[tr('雷'),tr('火'),tr('冰'),tr('风'),tr('毒')][k]+'"><path stroke-linecap="round" stroke-linejoin="round" d="'+paths[k]+'" fill="'+([2,3].includes(k)?'none':col)+'" stroke="'+col+'" stroke-width="2"/></svg>'
}
function perkLabel(id){
 const keys=({1:[0,2],6:[1,0],11:[2,1]})[id]||[id<12?Math.floor(id/4):id<15?3:4]
 const tier=rarity[id]
 return '<span class="perk"><span class="rarity r'+tier+'">'+rarityNames[tier]+'</span>'+keys.map(rune).join('')+' '+perks[id][0].split(' · ').pop()+'</span>'
}
function select(k){kind=k;selected=-1;update();notifyPlayer(rune(k)+types[k].name+' · '+types[k].info)}
function mountCards(){
 $('cards').replaceChildren()
 types.forEach((t,k)=>{
 let el=document.createElement('button')
 el.innerHTML='<canvas width="140" height="140"></canvas><span>'+rune(k)+t.cost+'</span>'
 el.title=t.name+' · '+t.info+' · '+t.delay+tr(' 秒')
 el.onclick=()=>select(k);$('cards').append(el)
 let c=el.firstChild.getContext('2d');c.translate(70,70);c.scale(2,2);tower(c,k,-.68)
})
}
mountCards()
function dialog(title,body,actions){
 $('content').className='';$('modal').hidden=false;$('guide').disabled=$('world').disabled=$('help').disabled=$('book').disabled=$('reset').disabled=true;$('content').innerHTML='<h2>'+title+'</h2>'+body
 actions.forEach(([name,fn])=>{
 let el=document.createElement('button');el.innerHTML=name
 el.onclick=()=>{$('modal').hidden=true;$('guide').disabled=$('world').disabled=$('help').disabled=$('book').disabled=$('reset').disabled=false;fn();update()};$('content').append(el)
 })
}
function reset(id=g.land,mode=g.mode){
 prepareGame(new Game(legacy,Math.random,id,mode))
}
function prepareGame(game){
 g=game;acc=0;ui='';speed=1;paused=false;hover=-1;paint();select(0)
}
function guide(id=g.land){
 const entry=bestiary[id]
 const row=entry.names.map((name,k)=>'<div>'+portrait(id,k)+name+'</div>').join('')
 dialog(lands[id][0]+tr(' · 妖录'),'<div class="roster">'+row+'</div>'+lands[id][1]+(g.elite>=0&&id===g.land?'<p>★ '+elites[g.elite].join(' · ')+'</p>':'')+'<p><strong>'+entry.names[3]+' · '+entry.skill+'</strong><br>'+entry.hint+tr('</p>第 4、8 波突破扣 5 耐久，第 12 波突破即失败。'),[
  [tr('下一卷 · ')+lands[(id+1)%lands.length][0],()=>guide((id+1)%lands.length)],[tr('返回战场'),()=>{}]
 ])
}
$('guide').onclick=()=>guide()
function draft(){
 const choices=g.options.map((id,i)=>{
  const e=elementOf(id)
  const bonus=!g.resonant.has(e)&&[...g.owned].some(other=>elementOf(other)===e)
  return [perkLabel(id)+'<small>'+perks[id][1]+'</small>'+(bonus?tr('<small class="bonus">共鸣 · ')+resonance[e]+'</small>':''),()=>{
   g.choose(i)
   if(bonus)notifyPlayer(rune(e)+tr(' 共鸣 · ')+resonance[e])
  }]
 })
 if(g.rerolls||(!g.paid&&g.gold>=45))choices.push([g.rerolls?tr('换签 × ')+g.rerolls:tr('换签 · ◆45'),()=>{g.reroll();draft()}])
 choices.push([tr('弃符换钱 · +65'),()=>{g.trade();notifyPlayer(tr('化符 · 铜钱 +65'))}])
 dialog(tr('择一符法'),'◆ '+g.gold+'　'+(g.streak?tr('无漏 ')+g.streak+tr(' 波'):'')+(g.extraRoll?tr(' · 换签 +1'):'')+(g.interest?tr(' · 利息 +')+g.interest:'')+tr('<small>同系两张共鸣 · 后期更易出高阶符</small>'),choices)
}
function relicDraft(){
 dialog(tr('试炼告捷'),tr('选一件遗物，持续到本局结束'),g.options.map((id,i)=>[
  '<strong>✦ '+relics[id][0]+'</strong><small>'+relics[id][1]+'</small>',()=>g.takeRelic(i)
 ]))
}
function evolve(t){
 const options=branches[t.k].map(([name,info],i)=>[
  '<span class="branchPic" style="background-position:'+t.k*50+'% '+i*100+'%"></span>'+name+'<small>'+info+'</small>',
  ()=>{if(g.upgrade(t,i))notifyPlayer(name+tr(' · 进化完成'))}
 ])
 dialog(tr('选择进化'),tr('本塔本局锁定分支 · ◆ ')+g.price(t),options.concat([[tr('取消'),()=>{}]]))
}
$('world').onclick=()=>g.day?dialog(tr('退出每日同局？'),tr('本次挑战将结束。完成挑战或失守后才会记录成绩。'),[[tr('继续'),()=>{}],[tr('退出'),titleScreen]]):hub(0,g.land)
$('book').onclick=()=>{
 const notes=[
  g.soul>=0?tr('契约 · ')+bossName(g.soul):'',
  ...[...g.relics].map(i=>'✦ '+relics[i][0]+'<small>'+relics[i][1]+'</small>'),
  ...[...g.resonant].map(i=>rune(i)+tr(' 共鸣 · ')+resonance[i]),
  ...[...g.owned].map(i=>perkLabel(i)+'<small>'+perks[i][1]+'</small>')
 ].filter(Boolean)
 dialog(tr('本局流派'),notes.length?notes.join('<hr>'):tr('守过奇数波后选符，同系两张触发共鸣 · 后期更易出高阶符。'),[[tr('返回'),()=>{}]])
}
$('trial').onclick=()=>{
 if(g.state!=='ready'||g.trial<0)return
 const [name,desc]=trials[g.trial]
 dialog(name+' · '+tr('试炼'),desc+tr('<p>守过本波，额外获得一件三选一遗物。</p>'),[
  [g.challenge?tr('撤销试炼'):tr('接受试炼'),()=>{g.challenge=!g.challenge}],[tr('返回'),()=>{}]
 ])
}
function towerPanel(t,d){
 const name=t.branch===null?types[t.k].name:branches[t.k][t.branch][0]
 const price=g.price(t)
 const action=t.level===4?tr('满级'):(t.level===2?tr('进化'):tr('升级'))+' ◆'+price
 d.innerHTML='<strong>'+rune(t.k)+' '+name+' · '+t.level+tr(' 级</strong><button id="closeTower">×</button>')+
  tr('<small>伤害 ')+g.damage(t)+tr('　射程 ')+Math.round(g.radius(t))+'</small>'+
  (t.branch===null?'':'<small>'+branches[t.k][t.branch][1]+'</small>')+
  tr('<button id="priority">目标 · ')+priorities[t.priority]+' ↻</button>'+
  '<div class="pair"><button id="up">'+action+tr('</button><button id="sell">出售 +')+Math.floor(t.spent*.75)+'</button></div>'
 $('up').disabled=t.level===4||g.gold<price
 $('up').onclick=()=>{if(t.level===2)return evolve(t);g.upgrade(t);update()}
 $('sell').onclick=()=>{g.sell(t);select(t.k)}
 $('closeTower').onclick=()=>select(t.k)
 $('priority').onclick=()=>{t.priority=(t.priority+1)%3;update()}
 d.style.left=g.pads[t.id][0]>425?'1%':'auto'
 d.style.right=g.pads[t.id][0]>425?'auto':'1%'
}
let inventoryKey=''
function updateItems(){
 const key=JSON.stringify([[...g.owned],[...g.relics]])
 if(key===inventoryKey)return
 inventoryKey=key
 const items=[
  ...[...g.owned].map(id=>[rune(elementOf(id)),perks[id][0].split(' · ').pop(),perks[id][1],rarity[id]]),
  ...[...g.relics].map(id=>['✦',...relics[id],4])
 ]
 $('book').textContent=tr('流派 ')+items.length
 $('items').replaceChildren()
 for(const [icon,name,desc,tier] of items){
  const b=document.createElement('button')
  b.className='rarity r'+tier
  const label=(rarityNames[tier]||tr('遗物'))+' · '+name
  b.title=label+' · '+desc
  b.setAttribute('aria-label',b.title)
  b.innerHTML=icon+'<span>'+name+'</span>'
  b.onclick=()=>dialog(label,icon+'<p>'+desc+'</p>',[[tr('返回'),()=>{}],[tr('查看全部'),$('book').onclick]])
  $('items').append(b)
 }
}
function update(){
 let t=g.at(selected),fight=g.state==='fight'
 $('place').textContent=lands[g.land][0].split(' · ')[1]
 updateItems()
 $('trial').hidden=g.state!=='ready'||g.trial<0
 $('trial').textContent=g.challenge?tr('✓ 试炼'):tr('✦ 试炼')
 $('trial').className=g.challenge?'active':''
 $('hp').textContent='♥ '+g.hp+(g.armor?' ◈'+g.armor:'')
 $('gold').textContent='◆ '+g.gold+(g.n<12?tr(' · 息+')+g.yieldGold:'')
 $('gold').title=tr('本波最低余额每 50 铜钱生息 5，最多 15。连续三波无漏首次送一次换签。')
 $('world').textContent=g.day?tr('‹ 退出'):tr('‹ 舆图')
 $('num').textContent=(g.day?tr('每日'):modes[g.mode].name)+' '+g.n+'/12'
 Array.from($('cards').children).forEach((el,i)=>el.className=kind===i?'active':'')
 let d=$('detail');d.hidden=!t
 if(t)towerPanel(t,d)
 $('speed').textContent=speed+'×';$('pause').textContent=paused?'▶':'Ⅱ';$('pause').disabled=!fight
 $('start').disabled=fight;$('start').textContent=fight?tr('迎敌'):g.state!=='ready'?tr('舆图'):g.challenge?tr('▶ 挑战'):tr('▶ 开战')
 $('skill').disabled=!fight||paused||g.cool>0
 $('skill').textContent='❄ '+(g.freeze?tr('生效中'):g.cool?Math.ceil(g.cool)+'s':'[F]')
 $('status').textContent=paused?tr('已暂停'):fight?tr('防守中  /  ')+(g.queue.length+g.foes.length)+tr(' 敌人剩余'):tr('第 ')+g.n+tr(' 波预告')
 if(g.elite>=0){
  const [name,desc]=elites[g.elite]
  $('status').textContent+=' · ★'+name
  $('status').title=desc
 }else $('status').title=''
 if(g.n===12&&!fight)$('status').textContent+=tr(' · 必须击杀首领')
 if(g.challenge)$('status').textContent+=' · '+trials[g.trial][0]
 let q=fight?[...g.queue,...g.foes.map(f=>f.k)]:g.forecast()
 $('next').innerHTML=bestiary[g.land].names.map((v,k)=>q.includes(k)?'<span title="'+v+'">'+portrait(g.land,k)+' ×'+q.filter(i=>i===k).length+'</span>':'').join('')
}
function locate(e){
 let r=$('board').getBoundingClientRect()
 return g.pads.findIndex(p=>distance(p,[(e.clientX-r.left)*850/r.width,(e.clientY-r.top)*560/r.height])<32)
}
$('board').onpointermove=e=>hover=locate(e)
$('board').onpointerleave=()=>hover=-1
$('board').onclick=e=>{
 let i=locate(e);hover=-1
 if(i<0)return select(kind<0?0:kind)
 if(g.at(i)){selected=i;kind=-1}
 else if(kind>=0){if(!g.build(i,kind))notifyPlayer(tr("铜钱不足"));else if(g.towers.length===1)notifyPlayer(tr("再点塔可升级 · 三级进化"))}
 else return select(0)
 update()
}
$('help').onclick=()=>dialog('VEILFALL',tr('选择法器，点地图上的 ＋ 放置，再点法器升级。三级选进化，四级精通。点目标切换最前、最高生命上限或残血。<p>每波最低余额每 50 钱生息 5，上限 15，终波不计息。首次连续三波无漏获得换签。免费次数耗尽后，每次选符可花 45 钱换一次。<p>第 2、6、10 波可选试炼，守住额外获得遗物。同系符法两张触发共鸣。</p><p>雷鼓连锁两敌，火鼎范围灼烧，冰莲减速并每三击冻结。奇数波结束选符，偶数波连战前可整备。第 5 波起，非首领波的首只重装携带光环，优先击杀可破阵。每四波出现当地首领，点击妖录查看招式。最终首领突破防线即失败。</p>空格开战或暂停，1–3 选塔，F 全场减速 82%，持续 ')+((g.soul===4?4:3)+(g.relics.has(4)?2:0))+tr(' 秒。点击舆图查看远征与修行。'),[[tr('知道了'),()=>{}]])
$('reset').onclick=()=>dialog(tr('重新开始？'),tr('本局进度将清空。'),[[tr('继续本局'),()=>{}],[tr('重新开始'),()=>g.day?prepareGame(dailyRun(g.day)):reset()]])
$('start').onclick=()=>{if(g.state!=='ready')return hub(0,g.land);g.start();update()}
$('speed').onclick=()=>{speed=speed===1?2:1;update()}
$('pause').onclick=()=>{paused=!paused;update()}
$('skill').onclick=()=>{g.cast();update()}
document.onkeydown=e=>{
 if($('battle').hidden||!$('modal').hidden||e.repeat)return
 if(e.code==='Space'){e.preventDefault();$(g.state==='fight'?'pause':'start').click()}
 if(e.code==='KeyF')$('skill').click()
 if(['1','2','3'].includes(e.key))select(+e.key-1)
}
let toastTimer
function notifyPlayer(message){
 clearTimeout(toastTimer);$('toast').hidden=false;$('toast').innerHTML=message
 toastTimer=setTimeout(()=>$('toast').hidden=true,1800)
}
let last=0,acc=0,ui=''
function frame(now){
 if($('battle').hidden){last=now;requestAnimationFrame(frame);return}
 if(!paused&&$('modal').hidden&&g.state==='fight'){
 acc+=Math.min(.1,(now-last)/1000)*speed
 while(acc>=1/60){g.tick(1/60);acc-=1/60}
 let result
 if(g.day){
  g.earned=0
  if(g.state==='won'||g.state==='lost')finishDaily()
 }else if(g.earned){
  result=legacy.settle(g);save()
  if(g.state==='won'){
   inRun=false
   const m=modes[g.mode],clears=legacy.records.flat().filter(v=>v===12).length
   const unlock=lands.filter((_,i)=>routeParent[i]===g.land&&legacy.stars[i]<3).map(([name])=>name.split(' · ')[0])
   dialog(result.bonus?tr('战印入册'):tr('守城告捷'),'<div class="medal">'+m.seal+'</div><h3>'+country(g.land)+' · '+m.name+'　'+seals(g.land)+tr('</h3>镇妖 ')+g.kills+tr(' · 最长无漏 ')+g.bestStreak+tr(' 波 · 遗物 ')+g.relics.size+tr('<p>墨玉 +')+g.runInk+(result.bonus?tr('　首通 +')+result.bonus:'')+tr(' · 战印 ')+clears+'/21</p>'+(result.lit&&unlock.length?tr('新征途 · ')+unlock.join(' / '):'')+(result.soul?tr(' · 获得')+bossName(g.land)+tr('之魂'):''),[[tr('返回舆图'),()=>hub(0,g.land,result.lit)],[tr('建设领地'),()=>hub(1,g.land)],[tr('再战 · 选难度'),()=>{region=g.land;deploy()}]])
  }else if(result.lit||result.soul){
   const title=result.lit?tr('点亮灯火'):tr('妖魂入手')
   const body=portrait(g.land)+'<h3>'+lands[g.land][0]+' '+lamps(legacy.stars[g.land])+'</h3>'+(result.soul?tr('获得 ')+bossName(g.land)+tr(' 之魂'):'')
   inRun=true
   dialog(title,body,[[tr('继续守城'),()=>{}],[tr('查看舆图'),()=>hub(0,g.land,true)]])
   $('content').className='victory'
  }else if(g.state==='ready')notifyPlayer((g.streak?tr('无漏 ')+g.streak+tr(' 波 · '):'')+tr('清场 +')+g.waveIncome+tr('　利息 +')+g.interest)
 }
 if(g.state==='perk')draft()
 if(g.state==='relic')relicDraft()
 if(['lost','won'].includes(g.state)&&$('modal').hidden){
  inRun=false
  dialog(tr('庙门失守'),modes[g.mode].name+tr(' · 第 ')+g.n+tr(' 波 · 镇妖 ')+g.kills+tr(' · 墨玉 +')+g.runInk+tr('<p>最佳守过 ')+legacy.records[g.land][g.mode]+tr(' 波 · 最长无漏 ')+g.bestStreak+tr(' 波</p>'),[[tr('返回舆图'),()=>hub(0,g.land)],[tr('再来一局'),()=>{reset();enter()}]])
 }
 let key=[g.state,g.gold,g.hp,g.foes.length,g.queue.length,Math.ceil(g.cool),!!g.freeze].join()
 if(ui!==key){update();ui=key}
 }
 last=now;draw();requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
