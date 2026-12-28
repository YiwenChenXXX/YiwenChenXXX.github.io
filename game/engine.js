const basePath=[[0,110],[255,110],[255,265],[103,265],[103,450],[445,450],[445,335],[610,335],[610,170],[445,170],[445,65],[755,65],[755,395],[850,395]]
const basePads=[[90,42],[185,180],[328,109],[36,320],[181,341],[325,380],[380,246],[526,116],[530,254],[682,245],[525,420],[683,440],[327,518]]
const types=[
 {name:'惊雷鼓',info:'雷 · 连锁跳跃',cost:70,r:137,d:14,delay:.52,color:'#ffcb35'},
 {name:'烬火鼎',info:'火 · 群伤灼烧',cost:110,r:151,d:32,delay:1.4,color:'#ff5522'},
 {name:'寒玉莲',info:'冰 · 三击冻结',cost:85,r:128,d:17,delay:.62,color:'#5adfff'}
]
const branches=[
 [['万钧阵','额外跳 2 次，满级弹射不衰减'],['天罚矛','主目标伤害翻倍，满级对首领再加 50%']],
 [['连珠炮','连发三炮，每炮 50% 伤害，满级 65%'],['焚天炉','留下 3 秒火海，满级扩大并持续 5 秒']],
 [['霜华阵','额外冰缓 2 个目标，满级再加 1 个'],['破冰弩','射程 +55，击中冰缓目标伤害翻倍，满级变为三倍']]
]
const priorities=['最前','强敌','残血']
const elites=[
 ['疾行','附近 130 内的其他敌人移速 +35%'],
 ['护阵','附近 130 内的其他敌人承受的直接伤害降低 30%'],
 ['回春','每秒为附近 130 内的其他敌人回复 4% 生命，灼烧阻止回复']
]
const trials=[
 ['夜行','敌人移速 +35%'],
 ['铁甲','敌人生命 +55%'],
 ['围城','增援 6 只快妖，出怪间隔缩短 25%']
]
const relics=[
 ['聚宝盆','每次清场额外获得 24 铜钱，立刻获得 60'],
 ['回春玉','立刻恢复 3 耐久，此后每次清场恢复 1'],
 ['破军令','对重装与首领的直接伤害 +45%'],
 ['双生印','每座塔每第 5 次攻击，主目标额外受两倍基础伤害'],
 ['长明烛','止水诀持续时间 +2 秒，发动时清空所有塔的攻击冷却'],
 ['匠心锤','升塔费用再减 25%，立即获得 1 次换签']
]
const elementOf=id=>id<12?Math.floor(id/4):id<15?3:4
const resonance=['雷击主目标额外造成 40% 伤害','灼烧伤害翻倍','冻结时长增加 50%','全塔攻击间隔缩短 10%','中毒目标每秒额外损失最大生命的 2%']

const perks=[
 ['奔雷','雷电额外跳跃 2 次'],
 ['惊蛰','雷击冰缓或冻结目标造成双倍伤害'],
 ['霹雳','雷鼓每第 4 击伤害翻三倍'],
 ['孤鸣','雷击无法跳跃时，主目标额外受到一次基础伤害'],
 ['野火','火鼎爆炸半径从 79 增至 110'],
 ['长明','灼烧持续 4 秒，每秒伤害翻倍'],
 ['引燃','雷击灼烧目标时额外造成 45 点伤害'],
 ['爆竹','火鼎攻击间隔缩短 30%'],
 ['朔风','冰莲同时攻击第二个目标'],
 ['凝霜','冰莲 2 击即可冻结'],
 ['碎玉','冻结时对周围 90 范围造成 100 点伤害'],
 ['雪崩','火鼎击中冻结目标造成三倍伤害'],
 ['风 · 回流','所有塔每第 4 击将主目标击退 42，首领减半'],
 ['风 · 疾行','所有塔攻击间隔缩短 15%'],
 ['风 · 远岚','所有塔射程增加 24'],
 ['毒 · 蛇吻','每次主目标命中叠一层毒，持续 4 秒，每层每秒 9 伤害，最多 8 层'],
 ['毒 · 蚀骨','主目标受到 3 秒腐蚀，期间所有直接伤害提高 30%'],
 ['毒 · 瘴雾','主目标中毒 4 秒，持续对周围敌人每秒造成 15 伤害']
]
const rarityNames=['普通','稀有','史诗','传说']
const rarity=[1,3,2,0, 0,1,0,2, 1,0,0,3, 2,2,1,0,1,0]
const training=['行囊 · 初始铜钱 +15','护符 · 庙门耐久 +1','悟道 · 每局换签 +1']
// Per-level effects stack across all reclaimed settlements.
const facilities=[
 ['粮仓','开局铜钱',5,''],
 ['箭楼','防线护甲',1,''],
 ['灵殿','法器伤害',2,'%'],
 ['铁匠铺','升塔折扣',1,'%'],
 ['风车','止水诀冷却缩减',.4,' 秒'],
 ['集市','波间铜钱',1,'']
]
const constructionCosts=[4,8,12]
const soulTraits=[
 '每座雷鼓第 4 击卷起龙卷，范围伤害并减速',
 '每座法器第 6 击分裂为八道蛇影',
 '每镇压 10 只妖怪，全塔伤害 +2%，上限 30%',
 '庙门每损失 1 点耐久，攻击间隔缩短 4%，上限 40%',
 '止水诀额外持续 1 秒，冷却缩短 6 秒',
 '止水诀生效时全塔直接伤害 +45%',
 '直接命中生命不足 35% 的敌人增伤 35%'
]
const routeParent=[-1,0,1,4,0,4,2]
const columns=7,rows=5
const initialPlots=[8,10,12,22,24,26]
const validCell=cell=>Number.isInteger(cell)&&cell>=0&&cell<columns*rows
function layoutFrom(data,levels){
 const layout={plots:levels.map(()=>null),decor:{}}
 levels.forEach((n,k)=>{
  if(!n)return
  const cell=data?.plots?.[k]??initialPlots[k]
  layout.plots[k]=validCell(cell)&&!layout.plots.includes(cell)?cell:
   Array.from({length:rows*columns},(_,i)=>i).find(i=>!layout.plots.includes(i))
 })
 for(const [key,value] of Object.entries(data?.decor||{})){
  if(validCell(+key)&&!layout.plots.includes(+key)&&['road','tree','wall'].includes(value))layout.decor[key]=value
 }
 return layout
}
const modes=[
 {name:'守境',seal:'镇',bonus:6,hp:1,info:'标准妖潮 · 十二波守城'},
 {name:'夜袭',seal:'斩',bonus:12,hp:1.15,info:'妖血 +15% · 第三波起快妖突袭'},
 {name:'天劫',seal:'劫',bonus:20,hp:1.3,info:'妖血 +30% · 快妖突袭 · 首领带重卫且血量再翻倍'}
]
class Legacy{
 constructor(data={}){
  const regions=Array.from({length:lands.length},(_,i)=>i)
  this.stars=regions.map(i=>data.stars?.[i]||0)
  this.records=regions.map(i=>modes.map((_,d)=>data.records?.[i]?.[d]??(d?0:this.stars[i]*4)))
  this.souls=regions.map(i=>data.souls?.[i]??(this.stars[i]===3))
  this.equipped=this.souls[data.equipped]?data.equipped:-1
  this.towns=regions.map(i=>facilities.map((_,k)=>data.towns?.[i]?.[k]??0))
  this.layouts=regions.map(i=>layoutFrom(data.layouts?.[i],this.towns[i]))
  this.bestDay=data.bestDay||null;this.ink=data.ink||0
  this.levels=data.levels||[0,0,0]
 }
 open(i){return i===0||this.stars[routeParent[i]]===3||this.stars[i]===3}
 arrange(id,tool,cell){
  if(!this.open(id)||!validCell(cell))return false
  const {plots,decor}=this.layouts[id]
  const occupied=plots.indexOf(cell)
  if(Number.isInteger(tool)&&tool>=0&&tool<plots.length){
   if(!this.towns[id][tool]||decor[cell])return false
   if(occupied>=0)plots[occupied]=plots[tool]
   plots[tool]=cell
  }else{
   if(occupied>=0)return false
   if(tool==='erase')delete decor[cell]
   else if(['tree','wall','road'].includes(tool))decor[cell]=tool
   else return false
  }
  return true
 }
 total(k){return this.towns.reduce((n,row)=>n+row[k],0)}
 buildingCost(i,k){
  if(this.towns[i][k]===0&&!this.towns[i].some(Boolean))return 0
  return constructionCosts[this.towns[i][k]]
 }
 construct(i,k,cell){
  if(!this.open(i)||!facilities[k])return false
  const cost=this.buildingCost(i,k)
  if(cost===undefined||this.ink<cost)return false
  if(!this.towns[i][k]){
   const {plots,decor}=this.layouts[i]
   if(!validCell(cell)||plots.includes(cell)||decor[cell])return false
   plots[k]=cell
  }
  this.ink-=cost;this.towns[i][k]++;return true
 }
 settle(g){
  const old=this.stars[g.land]
  this.ink+=g.earned;g.earned=0
  const cleared=g.state==='won'?12:g.n-1
  this.stars[g.land]=Math.max(old,Math.floor(cleared/4))
  const soul=g.bossSlain&&!this.souls[g.land]
  if(soul)this.souls[g.land]=true
  const row=this.records[g.land],d=g.mode,previous=row[d]
  row[d]=Math.max(previous,cleared)
  const bonus=cleared===12&&previous<12?modes[d].bonus:0
  this.ink+=bonus
  return {lit:this.stars[g.land]>old,soul,bonus,record:row[d]>previous}
 }
 cost(i){return (this.levels[i]+1)*3}
 buy(i){
  if(this.levels[i]>=3||this.ink<this.cost(i))return false
  this.ink-=this.cost(i);this.levels[i]++;return true
 }
}
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const lands=[
 ['中国 · 松烟岭','群妖夜行',79,37],
 ['日本 · 樱吹雪','天狗速度 +20%',88,35],
 ['埃及 · 日轮谷','胡狼卫生命 +25%',55,39],
 ['挪威 · 极夜湾','芬里尔生命 +30%',50,16],
 ['美国 · 赤岩峡','蛾人半血突进',17,32],
 ['墨西哥 · 蚀日阶庭','日蚀期间妖群加速',20,47],
 ['法国 · 雾松猎场','狼群护主',45,29]
]
const bestiary=[
 {names:['僵尸','九尾狐','野猪精','青龙'],skill:'腾云',hint:'半血时解除冰缓与冻结，速度翻倍 3 秒。留着止水诀等它腾云。'},
 {names:['河童','天狗','赤鬼','八岐大蛇'],skill:'百鬼夜行',hint:'生命降至 75% 和 35% 时，各召来两只河童和两只天狗。沿后段弯道布置火鼎。'},
 {names:['木乃伊','圣甲虫','胡狼卫','阿米特'],skill:'吞魂',hint:'半血时吞噬身边 160 范围内最多三只小妖，每只回复 8% 最大生命。提前清掉随从。'},
 {names:['亡灵战士','雪狼','霜巨人','芬里尔'],skill:'断链',hint:'生命降至 40% 时挣断锁链，此后免疫击退，速度提高 45%。在终点前留一座冰莲。'},
 {names:['荒野幽灵','鹿角兔','大脚怪','蛾人'],skill:'扑灯',hint:'半血时向前飞跃 180 距离。别把火力全堆在前半段。'},
 {names:['骷髅舞者','夜翼蝠','黑曜豹卫','羽蛇神'],skill:'蚀日',hint:'生命降至 70% 和 30% 时，日蚀令全体敌人加速 65%，持续 4 秒。留住止水诀。'},
 {names:['提灯幽魂','灰狼','石像鬼','热沃当巨兽'],skill:'夜猎',hint:'半血时召来四只灰狼。只要召来的狼还存活，巨兽受到的直接伤害降低 40%。用群攻击破狼群。'}
]
function terrain(id){
 const transform=([x,y])=>[id>=2?850-x:x,id%2?560-y:y]
 const path=basePath.map(transform),pads=basePads.map(transform)
 // Change the bends and choke points before calculating arc lengths.
 if(id===1){
  path[1]=[320,450];path[2]=[320,280];path[3]=[135,280];path[4]=[135,110]
  pads[1]=[242,369];pads[2]=[390,408];pads[4]=[215,191];pads[5]=[355,175]
  path.splice(7,6,[530,225],[530,350],[705,350],[705,490],[810,490],[810,165])
  pads[8]=[608,280];pads[7]=[615,418];pads[9]=[745,255];pads[11]=[718,104]
 }
 if(id===2){
  path.splice(5,6,[525,450],[525,220],[250,220],[250,355],[455,355],[455,65])
  pads[5]=[602,385];pads[6]=[385,282];pads[8]=[325,290];pads[10]=[316,426]
 }
 if(id===3){
  path.splice(1,6,[734,450],[734,298],[570,298],[570,470],[445,470],[445,225])
  path[9]=[345,390];path[10]=[345,495];pads[2]=[503,390];pads[6]=[383,293];pads[12]=[196,128];pads[8]=[296,306];pads[7]=[270,444];pads[0]=[775,517];pads[1]=[659,379];pads[4]=[651,233];pads[5]=[500,174];pads[3]=[793,258]
 }
 if(id===4){
  path.splice(0,path.length,[0,265],[180,265],[180,80],[420,80],[420,395],[270,395],[270,490],[610,490],[610,190],[770,190],[770,385],[850,385])
  pads.splice(0,pads.length,[89,188],[251,155],[348,248],[346,322],[194,413],[496,412],[540,260],[494,105],[685,260],[696,392],[689,116],[101,342],[327,150])
 }
 if(id===5){
  path.splice(0,path.length,[0,425],[145,425],[145,145],[295,145],[295,295],[555,295],[555,145],[705,145],[705,425],[425,425],[425,535],[850,535])
  pads.splice(0,pads.length,[70,330],[220,220],[217,354],[360,215],[383,359],[490,360],[486,209],[626,222],[627,354],[785,326],[263,72],[333,471],[551,479])
 }
 if(id===6){
  path.splice(0,path.length,[0,120],[240,120],[240,390],[110,390],[110,490],[460,490],[460,205],[358,205],[358,68],[730,68],[730,267],[586,267],[586,435],[850,435])
  pads.splice(0,pads.length,[106,191],[174,304],[302,290],[310,442],[390,373],[523,407],[527,268],[423,136],[580,141],[664,202],[662,353],[789,341],[166,57])
 }
 const lengths=path.slice(1).map((p,i)=>distance(p,path[i]))
const total=lengths.reduce((a,b)=>a+b)
function point(s){
 for(let i=0;i<lengths.length;i++){
  if(s<=lengths[i])return path[i].map((n,j)=>n+(path[i+1][j]-n)*s/lengths[i])
  s-=lengths[i]
 }
 return path.at(-1)
}
 return {point,total,pads,path}
}
function wave(n,land=0){
 const queue=Array.from({length:9+n*2},(_,i)=>i===8+n*2&&n%4===0?3:n>=3&&i%6===4?2:n>=2&&i%4===1?1:0) 
 // Slow escorts trail Ammit so the player can interrupt its heal.
 if(land===2&&n%4===0)queue.push(2,2,2)
 return queue
}
class Game{
 constructor(legacy=new Legacy(),rng=Math.random,land=0,mode=0){
  this.encounters=rng;this.mode=mode;this.eclipse=0
  this.streak=0;this.bestStreak=0;this.interest=0;this.runInk=0;this.paid=false
  this.soul=legacy.equipped;this.bossSlain=false
  this.armor=legacy.total(1)
  this.land=land;Object.assign(this,terrain(land))
  Object.assign(this,{rng,owned:new Set(),rerolls:1+legacy.levels[2],earned:0,gold:200+5*legacy.total(0)+15*legacy.levels[0],hp:10+legacy.levels[1],n:1,state:'ready',towers:[],foes:[],shots:[],power:1+.02*legacy.total(2),range:1,cool:0,freeze:0,kills:0})
  this.settlement=legacy.towns[land].slice()
  this.discount=legacy.total(3)
  this.skillCooldown=((this.soul===4?180:240)-4*legacy.total(4))/10
  this.waveIncome=35+legacy.total(5)
  this.maxHp=this.hp
  this.relics=new Set()
  this.pools=[]
  this.trial=-1;this.challenge=false;this.elite=-1
  this.trialDeck=[0,1,2]
  this.resonant=new Set()
 }
 at(id){return this.towers.find(t=>t.id===id)}
 build(id,k){
  let cost=types[k].cost
  if(!this.pads[id]||this.at(id)||this.gold<cost)return false
  this.gold-=cost
  this.towers.push({id,k,level:1,priority:0,branch:null,spent:cost,cd:0,angle:-Math.PI/2})
  return true
 }
 price(t){return Math.round(types[t.k].cost*t.level*.8*(100-this.discount)/100)}
 upgrade(t,branch){
  let cost=this.price(t)
  if(!this.towers.includes(t)||t.level>=4||this.gold<cost)return false
  if(t.level===2){
   if(branch!==0&&branch!==1)return false
   t.branch=branch
  }
  t.level++;t.spent+=cost;this.gold-=cost;return true
 }
 sell(t){this.gold+=Math.floor(t.spent*.75);this.towers.splice(this.towers.indexOf(t),1)}
 radius(t){return types[t.k].r*this.range+(this.owned.has(14)?24:0)+9*(t.level-1)+(t.k===2&&t.branch===1?55:0)}
 damage(t){return Math.round(types[t.k].d*this.power*(this.soul===2?1+Math.min(15,Math.floor(this.kills/10))*.02:1)*[1,1.85,2.65,3.95][t.level-1])}
 target(t){
  const inRange=f=>f.hp>0&&distance(this.pads[t.id],f.p)<=this.radius(t)
  if(!t.priority)return this.foes.find(inRange)
  return this.foes.filter(inRange).reduce((best,f)=>{
   if(!best)return f
   if(t.priority===1)return f.max>best.max?f:best
   return f.hp<best.hp?f:best
  },null)
 }
 forecast(){
  const list=wave(this.n,this.land)
  if(this.mode&&this.n>=3)list.splice(Math.floor(list.length/2),0,1,1)
  if(this.mode===2&&this.n%4===0)list.splice(list.indexOf(3),0,2,2)
  if(this.challenge&&this.trial===2)list.push(1,1,1,1,1,1)
  return list
 }
 start(){
  if(this.state!=='ready')return
  this.reserve=this.gold;this.leaked=false
  this.queue=this.forecast();this.elitePending=this.elite>=0;this.timer=0;this.state='fight'
 }
 cast(){
  if(this.state!=='fight'||this.cool>0)return
  this.cool=this.skillCooldown;this.freeze=(this.soul===4?4:3)+(this.relics.has(4)?2:0)
  if(this.relics.has(4))for(const t of this.towers)t.cd=0
 }
 offerRelics(){
  const pool=relics.map((_,i)=>i).filter(i=>!this.relics.has(i))
  this.options=Array.from({length:3},()=>pool.splice(Math.floor(this.rng()*pool.length),1)[0])
  this.state='relic'
 }
 takeRelic(i){
  if(this.state!=='relic'||this.options[i]===undefined)return
  const id=this.options[i]
  this.relics.add(id)
  if(id===0){this.waveIncome+=24;this.gold+=60}
  if(id===1)this.hp=Math.min(this.maxHp,this.hp+3)
  if(id===5){this.discount+=25;this.rerolls++}
  this.state='ready'
 }
 draft(exclude=[]){
  const pool=perks.map((_,i)=>i).filter(i=>!this.owned.has(i)&&!exclude.includes(i))
  const weights=this.n>=10?[40,34,20,6]:this.n>=6?[50,32,15,3]:[62,27,10,1]
  this.options=[]
  while(this.options.length<3){
   const unused=pool.filter(id=>!this.options.includes(id))
   const fresh=unused.filter(id=>!this.options.some(other=>elementOf(other)===elementOf(id)))
   const groups=weights.map((weight,tier)=>({
    weight,ids:(fresh.length?fresh:unused).filter(id=>rarity[id]===tier)
   })).filter(group=>group.ids.length)
   let roll=this.rng()*groups.reduce((sum,g)=>sum+g.weight,0)
   const group=groups.find(g=>(roll-=g.weight)<0)||groups.at(-1)
   this.options.push(group.ids[Math.floor(this.rng()*group.ids.length)])
  }
 }
 get yieldGold(){return Math.min(15,Math.floor((this.state==='fight'?Math.min(this.reserve,this.gold):this.gold)/50)*5)}
 trade(){
  if(this.state!=='perk')return
  this.gold+=65;this.state='ready'
 }
 reroll(){
  if(this.state!=='perk')return
  if(this.rerolls)this.rerolls--
  else if(!this.paid&&this.gold>=45){this.gold-=45;this.paid=true}
  else return
  this.draft(this.options)
 }
 choose(i){
  if(this.state!=='perk'||this.options[i]===undefined)return
  const id=this.options[i],element=elementOf(id)
  this.owned.add(id)
  if([...this.owned].filter(j=>elementOf(j)===element).length>=2)this.resonant.add(element)
  this.state='ready' 
 }
 attack(t,target){
  const has=i=>this.owned.has(i),d=this.damage(t),p=target.p
  const alive=this.foes.filter(f=>f.hp>0)
  t.hits=(t.hits||0)+1
  if(has(12)&&t.hits%4===0&&!(target.phase&&this.land===3))target.s=Math.max(0,target.s-(target.k===3?21:42))
  if(has(15)){target.poison=4;target.stacks=Math.min(8,target.stacks+1)}
  if(has(16))target.rot=3
  if(has(17))target.fog=4
  const hitDamage=(f,value)=>{f.hp-=value*(this.soul===5&&this.freeze>0?1.45:this.soul===6&&f.hp<f.max*.35?1.35:1)*(f.k===3&&this.land===6&&alive.some(w=>w.pack&&w.hp>0)?.6:1)*(f.protected?.7:1)*(f.rot>0?1.3:1)*(f.k>=2&&this.relics.has(2)?1.45:1)}
  const master=t.level===4
  if(this.relics.has(3)&&t.hits%5===0)hitDamage(target,d*2)
  t.cd=types[t.k].delay*(this.resonant.has(3)?.9:1)*(this.soul===3?1-Math.min(.4,(this.maxHp-this.hp)*.04):1)*(has(13)?.85:1)*(t.k===1&&has(7)?.7:1)
  const shot=(a,p,r=10,proc='',arc=0)=>{
   const duration=proc?.38:t.level>=3?.26:.16
   this.shots.push({a,p,k:t.k,r,branch:t.branch,master,proc,arc,duration,life:duration})
  }
  const a=this.pads[t.id]
  if(this.soul===0&&t.k===0&&t.hits%4===0){
   shot(a,p,92)
   for(const f of alive)if(distance(f.p,p)<=92){
    hitDamage(f,d);f.slow=Math.max(f.slow,1)
   }
  }
  if(this.soul===1&&t.hits%6===0){
   for(let j=0;j<8;j++){
    const f=alive[j%alive.length]
    shot(p,f.p);hitDamage(f,d*.25)
   }
  }
  if(t.k===0){
   let from=a,current=target
   const hit=new Set()
   for(let j=0;current&&j<=(has(0)?3:1)+(t.branch===0?2:0);j++){
    const proc=current.slow>0&&has(1)?'storm':has(2)&&t.hits%4===0?'thunder':''
    shot(from,current.p,10,proc)
    hit.add(current)
    let amount=d*(j&&!(master&&t.branch===0)?.65:1)*(has(2)&&t.hits%4===0?3:1)
    if(j===0&&t.branch===1)amount*=master&&current.k===3?3:2
    if(j===0&&this.resonant.has(0))amount*=1.4
    if(current.slow>0&&has(1))amount*=2
    if(current.burn>0&&has(6))amount+=45
    hitDamage(current,amount)
    from=current.p
    current=alive.find(f=>!hit.has(f)&&distance(from,f.p)<=110)
   }
   if(hit.size===1&&has(3))hitDamage(target,d)
  }else if(t.k===1){
   const r=has(4)?110:79
   const volley=t.branch===0
   const targets=[target,...alive.filter(f=>f!==target&&distance(a,f.p)<=this.radius(t))]
   for(let j=0;j<(volley?3:1);j++){
    const center=targets[j%targets.length].p
    const shatter=has(11)&&alive.some(f=>f.frozen>0&&distance(f.p,center)<=r)
    shot(a,center,r,shatter?'avalanche':has(7)?'ember':'',volley?j-1:0)
    for(const f of alive)if(distance(f.p,center)<=r){
     hitDamage(f,d*(volley?(master?.65:.5):1)*(f.frozen>0&&has(11)?3:1))
     f.burn=has(5)?4:2;f.dot=Math.max(f.dot,d*(has(5)?.5:.25))
    }
   }
   if(t.branch===1)this.pools.push({p,r:r+(master?30:0),life:master?5:3,dps:d*.32})
  }else{
   const limit=(has(8)?2:1)+(t.branch===0?(master?3:2):0)
   const victims=[target,...alive.filter(f=>f!==target&&distance(a,f.p)<=this.radius(t))]
   for(const f of victims.slice(0,limit)){
    shot(a,f.p,10,t.branch===1&&f.slow>0?'pierce':'');hitDamage(f,d*(t.branch===1&&f.slow>0?(master?3:2):1));f.slow=1.6
    if(f.immunity<=0&&++f.chill>=(has(9)?2:3)){
     f.immunity=f.k===3?2:1.5;f.chill=0;f.frozen=(f.k===3?.35:.8)*(this.resonant.has(2)?1.5:1)
     if(has(10)){
      shot(a,f.p,90)
      for(const other of alive)if(distance(other.p,f.p)<=90)hitDamage(other,100)
     }
    }
   }
  }
 }
 spawn(k,s=0){
  const bonus=this.land===2&&k===2?1.25:this.land===3&&k===3?1.3:1
  const max=Math.round(44*modes[this.mode].hp*(this.mode===2&&k===3?2:1)*(this.challenge&&this.trial===1?1.55:1)*1.39**(this.n-1)*(1+Math.max(0,this.n-3)*.055)*[1,.72,2.55,6.5][k]*bonus)
  const foe={k,max,hp:max,s,p:this.point(s),immunity:0,phase:0,aura:0,poison:0,rot:0,fog:0,stacks:0,burn:0,dot:0,chill:0,frozen:0,slow:0}
  this.foes.push(foe)
  return foe
 }
 bossSkill(b){
  if(b.hp<=0)return
  if(this.land===1){
   while(b.phase<2&&b.hp<=b.max*[.75,.35][b.phase]){
    b.phase++;b.aura=1.6
    for(let i=1;i<=4;i++)this.spawn(i%2,Math.max(0,b.s-i*36))
   }
   return
  }
  if(this.land===5){
   if(b.phase<2&&b.hp<=b.max*[.7,.3][b.phase]){
    b.phase++;this.eclipse=b.aura=4
   }
   return
  }
  if(b.phase||b.hp>b.max*(this.land===3?.4:.5))return
  b.phase=1;b.aura=3
  if(this.land===6)for(let j=1;j<=4;j++)this.spawn(1,Math.max(0,b.s-j*30)).pack=true
  if(this.land===4){b.s+=180;b.p=this.point(b.s)}
  if(this.land===0)b.frozen=b.slow=b.chill=0
  if(this.land===2){
   const prey=this.foes.filter(f=>f.k!==3&&f.hp>0&&distance(f.p,b.p)<=160).slice(0,3)
   for(const f of prey)f.consumed=true
   b.hp+=prey.length*b.max*.08
  }
 }
 tick(dt){
  if(this.state!=='fight')return
  this.reserve=Math.min(this.reserve,this.gold)
  this.eclipse=Math.max(0,this.eclipse-dt)
  this.cool=Math.max(0,this.cool-dt);this.freeze=Math.max(0,this.freeze-dt)
  this.shots=this.shots.filter(s=>(s.life-=dt)>0)
  if((this.timer-=dt)<=0&&this.queue.length){
   const spawned=this.spawn(this.queue.shift())
   if(this.elitePending&&spawned.k===2){
    spawned.elite=true;spawned.max*=1.65;spawned.hp=spawned.max
    this.elitePending=false
   }
   this.timer=(.89-.033*this.n)*(this.challenge&&this.trial===2?.75:1)
  }
  this.pools=this.pools.filter(area=>(area.life-=dt)>0)
  for(const area of this.pools)for(const f of this.foes){
   if(distance(f.p,area.p)<=area.r)f.hp-=area.dps*dt
  }
  for(const source of this.foes)if(source.fog>0)
   for(const f of this.foes)if(distance(f.p,source.p)<85)f.hp-=15*dt
  const leader=this.foes.find(f=>f.elite&&f.hp>0)
  for(let f of this.foes){
   const nearby=leader&&leader!==f&&distance(f.p,leader.p)<=130
   f.protected=nearby&&this.elite===1
   if(nearby&&this.elite===2&&f.burn<=0&&f.hp>0)f.hp=Math.min(f.max,f.hp+f.max*.04*dt)
   f.aura=Math.max(0,f.aura-dt)
   f.immunity-=dt;f.rot-=dt;f.fog-=dt
   if(this.resonant.has(4)&&(f.poison>0||f.rot>0||f.fog>0))f.hp-=f.max*.02*dt
   if(f.poison>0)f.hp-=9*f.stacks*dt
   if((f.poison-=dt)<=0)f.stacks=0
   if(f.burn>0)f.hp-=f.dot*Math.min(dt,f.burn)*(this.resonant.has(1)?2:1)
   if((f.burn-=dt)<=0)f.dot=0
   if(f.hp<=0)continue
   f.slow-=dt
   if((f.frozen-=dt)>0)continue
   const boost=this.eclipse>0?1.65:this.land===0&&f.aura>0?2:this.land===3&&f.phase?1.45:1
   f.s+=dt*boost*(nearby&&this.elite===0?1.35:1)*(this.challenge&&this.trial===0?1.35:1)*([76,125,53,44][f.k]+this.n*2)*(this.land===1&&f.k===1?1.2:1)*(this.freeze?.18:1)*(f.slow>0?.5:1)
   f.p=this.point(f.s)
   if(f.s>=this.total){
    this.leaked=true
    if(f.k===3&&this.n===12)this.hp=0
    const loss=[1,1,2,5][f.k],blocked=Math.min(loss,this.armor)
    this.armor-=blocked;this.hp=Math.max(0,this.hp-loss+blocked)
   }
  }
  this.foes=this.foes.filter(f=>f.s<this.total).sort((a,b)=>b.s-a.s)
  if(!this.hp){this.state='lost';return}
  for(let t of this.towers){
   if((t.cd-=dt)>0)continue
   const target=this.target(t)
   if(!target)continue
   this.attack(t,target)
  }
  const boss=this.foes.find(f=>f.k===3)
  if(boss)this.bossSkill(boss)
  this.foes=this.foes.filter(f=>{
   if(f.consumed)return false
   if(f.hp>0)return true
   if(f.k===3)this.bossSlain=true
   this.gold+=[6,6,10,45][f.k]+(f.elite?15:0);this.kills++;return false
  })
  if(!this.queue.length&&!this.foes.length){
   this.shots=[];this.pools=[];this.freeze=0;this.eclipse=0
   const income=this.n%4===0?3:1
   this.earned+=income;this.runInk+=income
   this.streak=this.leaked?0:this.streak+1
   this.extraRoll=this.streak===3&&this.bestStreak<3
   if(this.extraRoll)this.rerolls++
   this.bestStreak=Math.max(this.bestStreak,this.streak)
   this.interest=this.yieldGold
   this.paid=false
   if(this.n===12){this.state='won';return}
   if(this.relics.has(1))this.hp=Math.min(this.maxHp,this.hp+1)
   this.gold+=this.waveIncome+this.interest
   this.state=this.n%2?'perk':'ready'
   if(this.challenge)this.offerRelics()
   this.challenge=false;this.trial=-1;this.n++
   this.elite=this.n>=5&&this.n%4!==0?Math.floor(this.encounters()*elites.length):-1
   if(this.n%4===2)this.trial=this.trialDeck.splice(Math.floor(this.encounters()*this.trialDeck.length),1)[0]
   if(this.state==='perk')this.draft()
  }
 }
}

// Routes end on a walkable tile next to a doorway. Prefer roads on equal paths.
function neighbours(cell){
 const x=cell%columns
 return [cell+columns,cell-columns,x?cell-1:-1,x<columns-1?cell+1:-1].filter(validCell)
}
function walkable(layout,cell){
 return validCell(cell)&&!layout.plots.includes(cell)&&(!layout.decor[cell]||layout.decor[cell]==='road')
}
function walkingRoute(layout,from,to){
 const queue=[from],parent=new Map([[from,null]])
 for(const cell of queue){
  if(cell===to){
   const path=[]
   for(let i=to;i!==from;i=parent.get(i))path.push(i)
   return path.reverse()
  }
  const options=neighbours(cell).sort((a,b)=>Number(layout.decor[b]==='road')-Number(layout.decor[a]==='road'))
  for(const n of options)if(!parent.has(n)&&walkable(layout,n)){
   parent.set(n,cell);queue.push(n)
  }
 }
 return null
}

// Separate encounter rolls from the player's choices and rerolls.
function dailyRun(day){
 const seed=Date.parse(day+'T00:00:00Z')/86400000
 function stream(offset){
  let state=(Math.imul(seed,2654435761)+offset)>>>0
  return ()=>{
   state=(Math.imul(state,1664525)+1013904223)>>>0
   return state/4294967296
  }
 }
 const game=new Game(new Legacy(),stream(11),seed%lands.length,0)
 game.encounters=stream(7919)
 game.day=day
 return game
}
function dailyScore(game){
 const waves=game.state==='won'?12:game.n-1
 return waves*1000+game.relics.size*120+game.bestStreak*20+game.hp*10
}
