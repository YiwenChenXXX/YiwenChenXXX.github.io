// Pixel landscape. Cache distant layers, animate only the cloth, birds and cinders.
;(()=>{
 const canvas=$('vista'),scene=document.createElement('canvas')
 const view=canvas.getContext('2d'),c=scene.getContext('2d')
 let w,h,x,y,seed,layoutWidth,layoutHeight
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function block(ctx,color,x,y,width,height){
  ctx.fillStyle=color;ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(width),Math.ceil(height))
 }
 function ridge(points,color,rough,trees){
  let v=0
  for(let i=1;i<points.length;i++){
   const [a,b]=points[i-1],[d,e]=points[i]
   for(let j=a;j<d;j++){
    v=v*.88+(rand()-.5)*rough
    const t=Math.floor(b+(e-b)*(j-a)/(d-a)+v)
    block(c,color,j,t,1,h-t)
    if(trees&&rand()<.24)pine(j,t,trees*(.25+rand()),color)
   }
  }
 }
 function pine(a,b,size,color){
  block(c,color,a,b-size,1,size+2)
  for(let j=2;j<size*.93;j++){
   const width=j*.17*(.55+rand()*.6)
   block(c,color,a-width,b-size+j,width*2,2)
  }
 }
 function paintSky(){
  seed=8371
  if(!canvas.clientWidth)return
  layoutWidth=canvas.clientWidth;layoutHeight=canvas.clientHeight
  const narrow=canvas.clientWidth<canvas.clientHeight
  w=canvas.width=scene.width=narrow?320:Math.floor(360*canvas.clientWidth/canvas.clientHeight)
  h=canvas.height=scene.height=narrow?Math.floor(w*canvas.clientHeight/canvas.clientWidth):360
  x=Math.floor(w*(narrow?.69:.73));y=Math.floor(h*(narrow?.38:.6))
  const sky=c.createRadialGradient(x,y-24,2,x,y-24,Math.max(h*.88,w*.54))
  ;['#ffd8a6','#cf7772','#574366','#243050','#10182c','#0a1120'].forEach((v,i)=>sky.addColorStop([0,.16,.35,.55,.78,1][i],v))
  block(c,sky,0,0,w,h)
  for(let i=0;i<w*h*.002;i++)block(c,'#ffdfb87a',rand()*w,rand()*(y-30),1,1)
  const moonX=x-32,moonY=y-107
  const halo=c.createRadialGradient(moonX,moonY,42,moonX,moonY,75)
  halo.addColorStop(0,'#ffce9c');halo.addColorStop(.16,'#ff957e60');halo.addColorStop(1,'#ff886200')
  block(c,halo,moonX-76,moonY-76,152,152)
  for(let j=-46;j<=46;j++){
   let r=Math.round(Math.sqrt(46*46-j*j))
   block(c,'#ffdaac',moonX-r,moonY+j,2*r+1,1)
   if(Math.abs(j+2)<=44){
    r=Math.round(Math.sqrt(44*44-(j+2)**2))
    block(c,'#302843',moonX-r-1,moonY+j,2*r+1,1)
   }
  }
  for(let i=0;i<52;i++){
   const a=rand()*w,b=y-151+rand()*162
   for(let j=0;j<7;j++)block(c,i%2?'#331e4933':'#ffac9033',a+rand()*40,b+rand()*5,rand()*57,1)
  }
  for(let k=0;k<4;k++){
   let pts=[]
   for(let i=0;i<w+96;i+=32)pts.push([i,y-53+k*40+rand()*48-43*Math.abs(i/w-.62)])
   ridge(pts,['#754b68','#513f63','#303656','#1e283f'][k],3,k*3)
  }
  // Distant ruined town and beacons.
  for(let i=0;i<22;i++){
   const a=x-96-rand()*110,b=y+55+rand()*20
   block(c,'#34324a',a,b,5,42)
   if(i%5===0)block(c,'#ef9c68',a+2,b+3,1,2)
  }
  ridge([[0,y-90],[w*.18,y+12],[x-120,y+132],[x,y+94],[w,y-30]],'#101b2d',3,19)
  ridge([[x-75,y+163],[x-62,y+95],[x-38,y+76],[x-36,y+32],[x-52,y+15],[x-29,y],[x+48,y],[x+56,y+8],[w,y-16]],'#0a111c',2,0)
  for(let i=0;i<82;i++)block(c,'#2f2d40',x-40+rand()*106,y+3+rand()*16,rand()*6,1)
  const dark='#10121f'
  // A broken watchtower against the corona.
  block(c,dark,x-7,y-72,36,78)
  block(c,dark,x-12,y-69,46,8)
  for(let i=0;i<4;i++)block(c,dark,x-12+i*13,y-76,7,9)
  block(c,'#573443',x-7,y-60,4,57)
  for(let i=0;i<4;i++){
   block(c,'#342438',x-4,y-55+i*13,10,1)
   block(c,'#e47752',x+8,y-52+i*14,2,5)
  }
  for(let i=0;i<3;i++)block(c,'#ffbb71',x-4+i*11,y-68,3,4)
  block(c,dark,x+9,y-109,2,41)
  for(let i=0;i<32;i++)pine(x+52+rand()*(w-x-52),y+7,rand()*68+11,'#0b1321')
  for(let i=0;i<44;i++)pine(rand()*w*.27,h,rand()*105+20,'#080e19')
  const ink=c.createLinearGradient(0,0,w*.66,0)
  ink.addColorStop(0,'#070d1aee');ink.addColorStop(.57,'#080e1bb3');ink.addColorStop(1,'#080e1900')
  block(c,ink,0,0,w,h)
  for(let i=0;i<w*h*.24;i++)block(c,rand()<.5?'#fff1cf09':'#04041412',rand()*w,rand()*h,1,1)
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let previous=-100
 function frame(ms){
  requestAnimationFrame(frame)
  if($('titleScreen').hidden||ms-previous<50)return
  if(layoutWidth!==canvas.clientWidth||layoutHeight!==canvas.clientHeight)paintSky()
  previous=ms
  const t=reduced.matches?0:ms/1000
  view.drawImage(scene,0,0)
  for(let i=0;i<41;i++){
   const top=y-108+Math.sin(i*.22-5*t)*i*.085+i*.07
   block(view,i%12===1?'#ff996c':'#db493a',x+11+i,top,1,11-i*.22)
  }
  for(let i=0;i<9;i++){
   const a=x-50-(i*17+t*7)%156,b=y-69-i*6+Math.sin(i+t)*3
   block(view,'#231d32',a,b,1,1)
   for(const j of [-1,1])block(view,'#231d32',a+j,b-Math.round(Math.sin(4*t+i)),2,1)
  }
  for(let i=0;i<42;i++)block(view,'#ffb36c9a',x-78+(i*41+t*5)%172,y+23-(i*7+t*8)%85,1,1)
 }
 addEventListener('resize',paintSky);paintSky();requestAnimationFrame(frame)
})()
