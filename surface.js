const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
function renderSurface(){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w)return;
 canvas.width=2*w;canvas.height=2*h;ctx.scale(2,2);
 for(let i=0;i<=68;i++){
  const t=i/68;
  ctx.beginPath();
  for(let j=0;j<=200;j++){
   const x=j/200;
   const g=(a,b,r)=>Math.exp(-((x-a)**2+(t-b)**2)/r);
   const z=.57*g(.56,.32,.047)-.18*g(.33,.43,.033)+.34*g(.27,.76,.043)+.18*g(.83,.64,.047);
   const u=w*(.03+.71*x+.23*t),v=h*(.52-.10*x+.44*t-z);
   if(j===0)ctx.moveTo(u,v);else ctx.lineTo(u,v);
  }
  ctx.strokeStyle='hsl('+(218-40*t)+' 65% '+(43-15*t)+'%)';ctx.lineWidth=1.15;
  ctx.fillStyle='#f9faf8';ctx.fill();ctx.stroke();
 }
}
renderSurface();window.addEventListener('resize',renderSurface)
