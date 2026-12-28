function today(){
 const d=new Date()
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
function titleScreen(){
 $('home').hidden=$('battle').hidden=true
 $('titleScreen').hidden=false
 if(g.day)inRun=false
 $('story').textContent=inRun?tr('续战 · ')+country(g.land):legacy.records.flat().some(Boolean)?tr('继续远征'):tr('开启远征')
 $('chronicle').textContent=tr('收复 ')+legacy.stars.filter(n=>n===3).length+' / '+lands.length+tr('　　战印 ')+legacy.records.flat().filter(n=>n===12).length+' / '+lands.length*modes.length
 $('daily').textContent=tr('每日同局　·　')+country(dailyRun(today()).land)
}
$('story').onclick=()=>{
 $('titleScreen').hidden=true
 if(inRun)enter()
 else hub()
}
$('rules').onclick=()=>dialog(tr('守城手册'),tr('在舆图选择中国，进入领地后点「出征」。守过第 4、8、12 波点亮灯火，最后一波必须击杀首领。<p>选法器，点击路旁的 ＋ 建塔。再点已建法器可升级，三级选择进化路线。冰莲减速，雷鼓连锁，火鼎灼烧。</p><p>每两张同系符法触发共鸣。接受试炼可赢遗物，每留 50 钱每波生息 5，最多 15。</p>空格开战或暂停　·　F 全场减速'),[[tr('返回'),()=>{}]])
function playDay(day){
 $('titleScreen').hidden=true
 prepareGame(dailyRun(day))
 enter()
}
$('daily').onclick=()=>{
 const day=today(),id=dailyRun(day).land
 dialog(tr('每日同局'),portrait(id)+'<h3>'+lands[id][0]+'</h3>'+day+tr('　·　本机最佳 ')+(legacy.bestDay?.day===day?legacy.bestDay.score:'—')+tr('<p>每日零点换图。统一开局，试炼和精英顺序固定。可反复挑战，不消耗或获得远征资源。</p><small>每守一波 1000 分 · 每件遗物 120 分<br>最长无漏每波 20 分 · 剩余耐久每点 10 分</small>')+(inRun?tr('<p>挑战会结束当前远征阵容。</p>'):''),[[tr('开始挑战'),()=>playDay(day)],[tr('返回'),()=>{}]])
}
function finishDaily(){
 inRun=false
 const day=g.day,score=dailyScore(g)
 const previous=legacy.bestDay?.day===day?legacy.bestDay.score:-1
 if(score>previous){legacy.bestDay={day,score};save()}
 dialog(g.state==='won'?tr('十二波全破'):tr('挑战结束'),'<div class="medal">'+(g.state==='won'?tr('胜'):tr('战'))+'</div><h3>'+score+tr(' 分　')+(score>previous?tr('本日新纪录'):tr('最佳 ')+previous)+'</h3>'+country(g.land)+tr(' · 守过 ')+(g.state==='won'?12:g.n-1)+tr(' 波 · 无漏连守 ')+g.bestStreak+tr(' 波 · 遗物 ')+g.relics.size+(saved?'':tr('<p>浏览器未能保存成绩</p>')),[[tr('同局再战'),()=>playDay(day)],[tr('主菜单'),titleScreen]])
}
titleScreen()

function setLanguage(code){
 language=code
 try{localStorage.setItem('veilfall.language',code)}catch{}
 document.documentElement.lang=code==='zh'?'zh-CN':'en'
 for(const {data,key,value} of translatedFields)data[key]=tr(value)
 $('languageChoice').hidden=true
 $('titleMenu').hidden=false
 $('language').hidden=false
 $('language').textContent=code==='zh'?'中文  /  EN':'EN  /  中文'
 $('rules').textContent=tr('守城手册')
 $('guide').textContent=code==='zh'?'妖录':'Bestiary'
 $('items').setAttribute('aria-label',code==='zh'?'随身符宝':'Inventory')
 $('reset').title=tr('重新开始')
 inventoryKey=null
 mountCards()
 paint()
 titleScreen()
}
function languageMenu(){
 $('languageChoice').hidden=false
 $('titleMenu').hidden=$('language').hidden=true
}
function initLanguage(){
 $('language').onclick=languageMenu
 $('zh').onclick=()=>setLanguage('zh')
 $('en').onclick=()=>setLanguage('en')
 let code
 try{code=localStorage.getItem('veilfall.language')}catch{}
 if(code==='en'||code==='zh')setLanguage(code)
 else languageMenu()
}
if(typeof document!=='undefined')initLanguage()
