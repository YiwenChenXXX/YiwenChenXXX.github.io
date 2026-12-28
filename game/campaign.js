let region=0,page=0,inRun=false
const country=i=>lands[i][0].split(' · ')[0]
const bossName=i=>bestiary[i].names[3]
const lamps=n=>'<span class="lamps">'+'◆'.repeat(n)+'<u>'+'◇'.repeat(3-n)+'</u></span>'
function art(file,col,row,n=4){
 return '<span class="art" style="background-image:url('+file+'.png);background-size:'+n*100+'%;background-position:'+100*col/(n-1)+'% '+100*row/(n-1)+'%"></span>'
}
function portrait(i,k=3){return i>=5?'<span class="art" style="background-image:url(legends.svg);background-size:400% 200%;background-position:'+k*100/3+'% '+(i-5)*100+'%"></span>':i===4?art('frontier',k,0):art('monsters',k,i)}
function button(parent,label,fn,disabled=false,cls=''){
 const el=document.createElement('button')
 el.innerHTML=label;el.disabled=disabled;el.className=cls;el.onclick=fn
 parent.append(el);return el
}
function enter(){
 $('home').hidden=true;$('battle').hidden=false;inRun=true
 update()
}
const seals=id=>modes.map((m,i)=>'<i class="seal '+(legacy.records[id][i]===12?'earned':'')+'">'+m.seal+'</i>').join('')
function deploy(){
 if(!legacy.open(region))return
 const choose=()=>dialog(lands[region][0],tr('选择难度 · 任一难度通关即可收复'),[
  ...modes.map((m,i)=>{
   const best=legacy.records[region][i]
   return ['<i class="seal '+(best===12?'earned':'')+'">'+m.seal+'</i> '+m.name+'　'+(best===12?tr('已通关'):(best?tr('最佳 ')+best+tr(' 波 · '):'')+tr('首通 +')+m.bonus+tr(' 玉'))+'<small>'+m.info+'</small>',()=>{reset(region,i);enter()}]
  }),[tr('返回'),()=>{}]
 ])
 if(inRun)dialog(tr('另启远征？'),tr('新出征会解散当前阵容，已获得的墨玉和灯火保留。'),[[tr('返回'),()=>{}],[tr('选难度'),choose]])
 else choose()
}
function hub(tab=0,id=region,lit=false){
 if(tab===1&&!legacy.open(id))return
 region=id;page=tab
 $('home').hidden=false;$('battle').hidden=true
 const tabs=$('tabs'),scene=$('scene'),dock=$('dock')
 tabs.innerHTML=scene.innerHTML=dock.innerHTML=''
 button(tabs,tr('主菜单'),titleScreen)
 ;[0,2,3].forEach(i=>button(tabs,[tr('世界'),'',tr('修行'),tr('妖魂')][i],()=>hub(i),false,i===(tab===1?0:tab)?'active':''))
 $('wallet').innerHTML=art('frontier',3,3)+legacy.ink+(saved?'':tr(' · 未保存'))
 if(inRun)button(tabs,tr('续战'),enter,false,'red')
 scene.className=tab?'interior':'chart'
 if(tab===0){
  const count=legacy.stars.filter(x=>x===3).length
  scene.innerHTML='<div class="quest">'+(count===lands.length?tr('万里归明'):tr('收复 ')+count+' / '+lands.length)+tr('　战印 ')+legacy.records.flat().filter(v=>v===12).length+' / '+lands.length*modes.length+'</div>'
  fogMap(scene,id,lit)
  lands.forEach(([name,info,x,y],i)=>{
   const n=legacy.stars[i],open=legacy.open(i)
   if(!open){
    const label=document.createElement('span')
    label.className='occupied'
    label.textContent=country(i)
    label.style.left=x+'%';label.style.top=y+'%'
    label.title=language==='en'?'Reclaim '+country(routeParent[i])+' to unlock':'收复'+country(routeParent[i])+'后开放'
    scene.append(label)
    return
   }
   const marker=button(scene,(n===3?(legacy.towns[i].some(Boolean)?building(i,legacy.towns[i].findIndex(Boolean)):'<span class="art flag">⚑</span>'):portrait(i))+'<span>'+country(i)+'</span>'+(n===3?'<span>'+seals(i)+'</span>':lamps(n)),()=>hub(1,i),false,
    'pin '+(!n?'dark ':'')+(n<3?'chosen ':'')+(n===3?'free ':'')+(lit&&i===id?'flare':''))
   marker.style.left=x+'%';marker.style.top=y+'%'
   marker.style.setProperty('--fog',1-n/3)
   marker.title=name+' · '+bossName(i)
  })
  const n=legacy.stars[id]
  const targets=lands.map((_,i)=>i).filter(i=>legacy.open(i)&&legacy.stars[i]<3)
  dock.innerHTML='<span>'+(targets.length?tr('可出征'):tr('七境已收复'))+'</span>'
  for(const i of targets)button(dock,country(i)+' ›',()=>hub(1,i),false,'red')
  if(!targets.length)button(dock,tr('返回驻地'),()=>hub(1,id))
  if(lit){
   const stamp=document.createElement('div')
   stamp.className='stamp';stamp.textContent=n===3?country(id)+tr(' · 收复'):tr('点灯 · ')+n+' / 3'
   scene.append(stamp)
  }
  return
 }
 if(tab===1)return village(id)
 const title=document.createElement('h2')
 title.textContent=tab===2?tr('行囊修行'):tr('妖魂契约')
 scene.append(title)
 const group=document.createElement('div')
 group.className='tiles';scene.append(group)
 if(tab===3){
  group.classList.add('souls')
  soulTraits.forEach((trait,i)=>{
   const unlocked=legacy.souls[i],on=legacy.equipped===i
   button(group,portrait(i)+'<strong>'+bossName(i)+'</strong><small>'+trait+'</small><b>'+(on?tr('已装备'):unlocked?tr('装备'):tr('击败首领'))+'</b>',()=>{
    legacy.equipped=on?-1:i;save();hub(3)
   },!unlocked,on?'active':'')
  })
  dock.textContent=tr('击败当地首领并守住该波即可契约 · 每次出征携带一魂')
 }else{
  training.forEach((item,k)=>{
   const level=legacy.levels[k],cost=legacy.cost(k)
   const [name,desc]=item.split(' · ')
   button(group,art('frontier',k,3)+'<strong>'+name+'</strong>'+lamps(level)+'<small>'+desc+'</small><b>'+(level===3?tr('圆满'):tr('升级 · ')+cost+tr(' 玉'))+'</b>',()=>{
    legacy.buy(k);save();hub(tab,id)
   },level>=3||legacy.ink<cost)
  })
  dock.textContent=tr('每波获得 1 墨玉 · 首领波 3 墨玉 · 下次出征生效')
 }
 button(dock,tr('返回舆图'),()=>hub(0,id))
}
// The corrupted map stays underneath. Reveal the healthy map through a
// feathered alpha mask without reading image pixels, even on file://.
function fogMap(scene,focus,animate){
 if(!legacy.stars.some(Boolean))return
 const canvas=document.createElement('canvas')
 const W=canvas.width=1774,H=canvas.height=887
 canvas.className='mist'
 scene.prepend(canvas)
 const ctx=canvas.getContext('2d')
 const image=new Image()
 image.onload=()=>{
  if(!canvas.isConnected)return
  const points=lands.map(([,,x,y])=>[x*W/100,y*H/100])
  const mask=ctx.createImageData(W,H)
  const steps=Array.from({length:50},()=>[])
  const moving=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches
  const radii=[0,103,195,Infinity]
  for(let y=0;y<H;y++){
   for(let x=0;x<W;x++){
    let owner=0,best=Infinity
    for(let i=0;i<points.length;i++){
     const dx=x-points[i][0],dy=y-points[i][1],d=dx*dx+dy*dy
     if(d<best){best=d;owner=i}
    }
    const stage=legacy.stars[owner]
    if(!stage)continue
    const dist=Math.sqrt(best)+7*Math.sin(x*.093)+6*Math.cos(y*.067)
    const margin=radii[stage]-dist
    if(margin<=0)continue
    const p=(y*W+x)*4+3
    const alpha=Math.round(255*Math.min(1,margin/36))
    if(moving&&owner===focus&&dist>radii[stage-1]-36){
     const step=Math.min(49,Math.max(0,Math.floor((dist-radii[stage-1])/(stage===3?13:2.6))))
     steps[step].push(p,alpha)
    }else mask.data[p]=alpha
   }
  }
  let frame=0
  function paint(){
   if(!canvas.isConnected)return
   const changes=steps[frame++]
   for(let i=0;i<changes.length;i+=2)mask.data[changes[i]]=changes[i+1]
   ctx.putImageData(mask,0,0)
   ctx.globalCompositeOperation='source-in'
   ctx.drawImage(image,0,0,W,H)
   if(moving&&frame<steps.length)requestAnimationFrame(paint)
  }
  paint()
 }
 image.src='world.png'
}
