// Hand-tuned sprite boundaries. The same rectangles drive the map and combat.
const townStyle=id=>id===5?2:id===6?3:id
function buildingRect(id,k,level){
 id=townStyle(id)
 const xs=id===4?[0,322,574,884,1204,1451,1774]:[0,298,588,887,1184,1474,1774]
 const ys=[[0,277,575,887],[0,286,578,887],[0,286,579,887],[0,284,569,887],[0,261,558,887]][id]
 const row=Math.max(1,level)-1
 return [xs[k]+2,ys[row]+2,xs[k+1]-xs[k]-4,ys[row+1]-ys[row]-4]
}
function building(id,k,level=legacy.towns[id][k]){
 const [x,y,w,h]=buildingRect(id,k,level)
 const size=177400/w+'% '+88700/h+'%'
 const pos=100*x/(1774-w)+'% '+100*y/(887-h)+'%'
 return '<span class="art" style="background-image:url(village'+townStyle(id)+'.png);background-size:'+size+';background-position:'+pos+'"></span>'
}
function benefit(k,n){
 const [,label,amount,unit]=facilities[k]
 return label+' +'+Math.round(n*amount*10)/10+unit
}
const decorNames=()=>({road:tr('铺路'),tree:tr('松树'),wall:tr('围墙'),erase:tr('清除')})
function ornament(type){
 const shapes={
  tree:'<path fill="#714121" d="M28 41h8v18h-8z"/><path fill="#184b3b" d="M32 3 15 26h7L9 39h8L5 50Q32 60 59 50L47 39h8L42 26h7Z"/><path stroke="#c2ad65" fill="none" d="M19 25q12 6 24 0M14 38q18 7 36 0M32 12v26"/>',
  wall:'<path fill="#9a8770" d="M3 18h58v32H3z"/><path fill="#d6b684" d="M2 10h12v8h12v-8h12v8h12v-8h12v16H2z"/><path fill="none" d="M3 37h58M32 26v11M16 37v13M48 37v13"/>',
  road:'<path fill="#dfc395" stroke="#957046" d="M1 20h28v11H1zm31-2h30v13H32zM3 34h13v11H3zm16 0h28v12H19zm31 0h12v10H50z"/>',
  erase:'<path fill="#dd926f" d="m7 39 30-30 19 18-29 29H21z"/><path fill="#fff1cd" d="m7 39 12-12 19 18-11 11H21z"/>'
 }
 return '<svg viewBox="0 0 64 64" aria-hidden="true" stroke="#382c21" stroke-width="2">'+shapes[type]+'</svg>'
}
function village(id,k=null,tool=null,finished=false){
 const scene=$('scene'),dock=$('dock')
 const levels=legacy.towns[id],level=levels[k],locked=legacy.stars[id]!==3
 const layout=legacy.layouts[id]
 const constructing=typeof tool==='number'&&!levels[tool]
 scene.className='village'
 scene.innerHTML='<div class="landscape biome'+id+'"><div class="townGrid"></div></div><div class="plans"></div>'
 dock.innerHTML=''
 $('wallet').innerHTML=art('frontier',3,3)+legacy.ink+(saved?'':tr(' · 未保存'))
 const field=scene.firstElementChild,grid=field.firstElementChild,panel=scene.lastElementChild
 const editing=tool!==null
 grid.classList.toggle('editing',editing)
 function place(what,cell){
  const fresh=typeof what==='number'&&!levels[what]
  if(fresh?legacy.construct(id,what,cell):legacy.arrange(id,what,cell)){
   save()
   village(id,typeof what==='number'?what:null,typeof what==='number'?null:what,fresh)
  }else notifyLayout(tr('这里已有建筑或装饰'))
 }
 function notifyLayout(msg){
  const note=panel.querySelector('.layoutNote')
  if(note)note.textContent=msg
 }
 for(let cell=0;cell<columns*rows;cell++){
  const slot=layout.plots.indexOf(cell),deco=layout.decor[cell]
  const n=levels[slot],name=facilities[slot]?.[0]
  const label=slot>=0?building(id,slot,n)+'<span>'+name+' '+'ⅠⅡⅢ'[n-1]+'</span>':deco?ornament(deco):''
  const el=button(grid,label,()=>{
   if(editing)return place(tool,cell)
   village(id,slot>=0?slot:null)
  },false,'lot '+(slot>=0?'house ':'')+(slot===k?'picked ':'')+(finished&&slot===k?'raised':''))
  const col=cell%columns,row=Math.floor(cell/columns)
  el.style.left=((col-row+rows)*100/(columns+rows))+'%'
  el.style.top=((col+row+1)*100/(columns+rows))+'%'
  const ground=document.createElement('span')
  ground.className='tile'
  ground.style.left=el.style.left;ground.style.top=el.style.top
  ground.style.zIndex=col+row+1
  el.style.zIndex=col+row+20
  grid.append(ground)
  el.dataset.cell=cell
  el.title=slot>=0?name+' · '+(n+tr(' 级'))+tr(' · 拖动换位'):deco?decorNames()[deco]:tr('空地')
  el.setAttribute('aria-label',el.title+' '+(cell+1))
  if(slot<0||editing)continue
  el.onpointerdown=e=>{
   if(e.button!==0)return
   el.setPointerCapture(e.pointerId)
   const x=e.clientX,y=e.clientY
   let target=null,dragging=false
   function move(ev){
    if(!dragging&&Math.hypot(ev.clientX-x,ev.clientY-y)<6)return
    dragging=true
    grid.classList.add('editing')
    el.classList.add('moving')
    el.style.transform='translate('+(ev.clientX-x)+'px,'+(ev.clientY-y)+'px)'
    target?.classList.remove('drop')
    target=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.lot')
    target?.classList.add('drop')
   }
   function stop(ev){
    el.onpointermove=el.onpointerup=el.onpointercancel=null
    if(!dragging)return
    el.style.transform=''
    el.classList.remove('moving')
    grid.classList.remove('editing')
    target?.classList.remove('drop')
    if(ev.type==='pointerup'&&target)place(slot,+target.dataset.cell)
   }
   el.onpointermove=move
   el.onpointerup=el.onpointercancel=stop
  }
 }
 const tools=document.createElement('div');tools.className='tools'
 field.append(tools)
 if(editing)button(tools,tr('取消'),()=>village(id),false,'active')
 else if(level)button(tools,tr('移动'),()=>village(id,k,k))
 for(const [key,title] of Object.entries(decorNames())){
  button(tools,ornament(key)+title,()=>village(id,null,key),false,tool===key?'active':'')
 }
 panel.innerHTML='<small>'+lands[id][0]+'　'+lamps(legacy.stars[id])+'</small>'
 if(level){
  const cost=legacy.buildingCost(id,k)
  panel.insertAdjacentHTML('beforeend','<h2>'+facilities[k][0]+'</h2>'+lamps(level)+'<strong>'+benefit(k,level)+'</strong>')
  button(panel,cost?tr('升级 · ')+cost+tr(' 玉'):tr('已满级'),()=>{
   if(legacy.construct(id,k)){save();village(id,k,null,true)}
  },editing||!cost||legacy.ink<cost,'red')
  button(panel,tr('返回建造'),()=>village(id))
 }else{
  panel.insertAdjacentHTML('beforeend',tr('<h2>营造</h2>'))
  const menu=document.createElement('div');menu.className='buildMenu';panel.append(menu)
  facilities.forEach(([name],slot)=>{
   const cost=legacy.buildingCost(id,slot),built=levels[slot]
   const label='<span>'+name+'</span><b>'+(built?'ⅠⅡⅢ'[built-1]:cost?cost+tr(' 玉'):tr('免费'))+'</b>'
   const option=button(menu,label,()=>village(id,slot,built?null:slot),!built&&legacy.ink<cost,tool===slot?'active':'')
   option.title=benefit(slot,built||1)
  })
 }
 const note=document.createElement('small')
 note.className='layoutNote'
 note.textContent=constructing?facilities[tool][0]+tr(' · 点空地建造'):editing?(typeof tool==='number'?tr('点空地移动，点建筑对调'):tr('点地块')+decorNames()[tool]):level?(finished?tr('竣工！'):tr('拖动建筑可换位')):levels.some(Boolean)?tr('点建筑查看或升级'):tr('首座免费 · 选建筑，再点空地')
 panel.append(note)
 dock.innerHTML=portrait(id)+'<span><strong>'+lands[id][0]+'</strong><small>'+bossName(id)+' · '+bestiary[id].skill+' '+seals(id)+'</small></span>'
 button(dock,tr('世界地图'),()=>hub(0,id))
 button(dock,inRun&&g.land===id?tr('续战'):locked?tr('出征'):tr('再战'),inRun&&g.land===id?enter:deploy,false,'red')
 residents(grid,layout,id)
}

function residentArt(coat,hat){
 return '<svg viewBox="0 0 32 43" stroke="#301f1b" stroke-width="1.5" stroke-linejoin="round">'+
 '<ellipse cx="16" cy="39" rx="13" ry="3" fill="#25170855" stroke="none"/>'+
 '<g class="legs" fill="#362429"><rect x="9" y="29" width="6" height="11" rx="2"/><rect x="18" y="29" width="6" height="11" rx="2"/></g>'+
 '<g class="torso"><path d="M10 18h12l6 13-12 3-12-3z" fill="'+coat+'"/>'+
 '<path d="M10 19l10 10m2-10-9 9" stroke="#ffeabe"/><path d="M8 28h16" stroke="#663723" stroke-width="3"/>'+
 '<rect x="6" y="6" width="20" height="16" rx="7" fill="#f7c285"/>'+
 '<path d="M6 16C1 1 25-2 26 11L14 9l-5 8z" fill="#30272b"/>'+
 '<path d="M15 14v2m7-2v2" stroke-width="2.2"/>'+
 (hat?'<path d="M1 12 15 1 31 12Q15 15 1 12" fill="#eeb451"/>':'<circle cx="10" cy="5" r="4" fill="#37292b"/>')+
 '<g class="cargo"><path d="M19 20h10l-2 4q12 14-4 13-11-2-2-13z" fill="#efb74f"/><path d="M19 24h10"/></g>'+
 '<circle cx="19" cy="28" r="3" fill="#ffd29a"/></g></svg>'
}
function residents(grid,layout,id){
 const free=Array.from({length:columns*rows},(_,i)=>i).filter(i=>walkable(layout,i))
 if(!free.length)return
 const visits=layout.plots.map((cell,k)=>({k,cell,doors:cell===null?[]:neighbours(cell).filter(i=>walkable(layout,i))})).filter(v=>v.doors.length)
 const jobs=[tr('取粮'),tr('巡防'),tr('祈福'),tr('锻造'),tr('磨粉'),tr('摆摊')]
 const colours=['#cb4935','#46777a','#605392','#c2752e','#486595']
 const active=[]
 const farmers=Math.min(free.length,2+Math.floor(visits.length/2))
 for(let i=0;i<farmers;i++){
  const node=document.createElement('div')
  node.className='resident'
  node.innerHTML=residentArt(colours[(i+id)%5],i%2===0)+'<span></span>'
  grid.append(node)
  const home=visits[i]?.doors[0]??free[Math.floor((i+.5)*free.length/farmers)]
  active.push({node,cell:home,route:[],wait:i*.28,elapsed:0,job:null,last:-1,carrying:false,index:i})
 }
 function plan(worker){
  const order=visits.map((_,i)=>visits[(i+worker.index)%visits.length])
  const preferred=worker.carrying?5:0
  if(worker.index===0)order.sort((a,b)=>Number(b.k===preferred)-Number(a.k===preferred))
  for(const v of order){
   if(v.k===worker.last)continue
   const paths=v.doors.map(to=>walkingRoute(layout,worker.cell,to)).filter(Boolean)
   if(!paths.length)continue
   worker.route=paths.sort((a,b)=>a.length-b.length)[0]
   worker.job=v;worker.index+=worker.index?1:0
   return
  }
  worker.last=-1
  for(let i=0;i<free.length;i++){
   const to=free[(worker.cell+7+i)%free.length]
   const path=walkingRoute(layout,worker.cell,to)
   if(path?.length){worker.route=path.slice(0,3);return}
  }
  worker.wait=1
 }
 function work(w){
  const {cell,k}=w.job
  w.last=k;w.job=null
  let action=jobs[k]
  if(k===0)w.carrying=true
  if(k===5&&w.carrying){action=tr('交货');w.carrying=false}
  if(k!==0&&!visits.some(v=>v.k===5))w.carrying=false
  w.node.querySelector('span').textContent=action
  w.node.classList.toggle('loaded',w.carrying)
  w.node.classList.add('working')
  const house=grid.querySelector('[data-cell="'+cell+'"]')
  house.classList.add('busy')
  setTimeout(()=>house.classList.remove('busy'),1300)
  w.wait=1.7
 }
 let last=performance.now()
 function step(now){
  if(!grid.isConnected||$('home').hidden)return
  const dt=Math.min(.1,(now-last)/1000);last=now
  for(const w of active){
   w.wait-=dt
   if(w.wait<=0&&!w.route.length){
    w.node.classList.remove('working')
    if(w.job)work(w)
    else plan(w)
   }
   const moving=w.route.length>0
   w.node.classList.toggle('walking',moving)
   if(moving){
    const speed=layout.decor[w.cell]==='road'?2.5:1.55
    w.elapsed+=dt*speed
    if(w.elapsed>=1){w.cell=w.route.shift();w.elapsed=0}
   }
   const next=w.route[0]??w.cell
   const x=w.cell%columns,y=Math.floor(w.cell/columns)
   const dx=next%columns-x,dy=Math.floor(next/columns)-y
   const u=x+dx*w.elapsed,v=y+dy*w.elapsed
   if(dx!==dy)w.node.classList.toggle('left',dx<dy)
   w.node.style.left=((u-v+rows)*100/(columns+rows))+'%'
   w.node.style.top=((u+v+1)*100/(columns+rows))+'%'
   w.node.style.zIndex=20+Math.round(u+v)
  }
  requestAnimationFrame(step)
 }
 requestAnimationFrame(step)
}
