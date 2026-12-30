const $=s=>document.querySelector(s), art=$('#art'), dialog=$('dialog')
const palettes=[
 ['Afterglow','121164','3637ff','a88aff','ffe6cd','ff6048'],
 ['Tidal pool','022536','056570','52dec4','e9ffad','91bdff'],
 ['Cassis','270a33','892589','f04a87','ffb471','ffeab8']
]
let phase=0,index=0,playing=false,last=0,drag=null
const inputs=palettes[0].slice(1).map((_,i)=>{
 const input=document.createElement('input')
 input.type='color'
 input.setAttribute('aria-label','Color '+(i+1))
 input.oninput=()=>{draw();$('#name').textContent='Custom mix'}
 $('.colors').append(input)
 return input
})
function render(canvas,w,h,t,colors){
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const ctx=canvas.getContext('2d'),im=ctx.createImageData(w,h),d=im.data
 const rgb=colors.map(hex=>hex.match(/\w\w/g).map(v=>parseInt(v,16)))
 const sin=Math.sin,cos=Math.cos
 let k=0,seed=421
 for(let j=0;j<h;j++){
  const y=j/h
  for(let i=0;i<w;i++){
   const x=i/w
   const u=x+.12*sin(4*y+t)+.07*cos(5*x+3*y-t)
   const v=y+.35*sin(5*u+t)+.19*cos(9*u+2*y+.7*t)-.46*x
   const wave=sin(3.9*v+.9*cos(4*x-t)+t*.64)
   const a=Math.max(0,Math.min(3.999,1.72+1.42*wave+1.45*(x-.34)+.4*sin(6*u-3*y+t)))
   const n=a|0,f=a-n,m=f*f*(3-2*f)
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const grain=(seed/4294967296-.5)*19
   for(let c=0;c<3;c++)d[k++]=rgb[n][c]*(1-m)+rgb[n+1][c]*m+grain
   d[k++]=255
  }
 }
 ctx.putImageData(im,0,0)
}
const colors=()=>inputs.map(i=>i.value)
function draw(){
 const w=Math.min(playing||drag!==null?640:1800,Math.round(art.clientWidth*devicePixelRatio))
 render(art,w,Math.round(w*art.clientHeight/art.clientWidth),phase,colors())
}
function tick(now){
 if(!playing)return
 phase+=Math.min(now-last,100)*.00055
 last=now;draw();frame=requestAnimationFrame(tick)
}
let frame
function play(on){
 cancelAnimationFrame(frame)
 playing=on
 $('#play').setAttribute('aria-label',on?'Pause motion':'Play motion')
 $('#play path').setAttribute('d',on?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 4L20 12 6 20Z')
 if(on){last=performance.now();frame=requestAnimationFrame(tick)}else draw()
}
function choose(i){
 index=i;phase=i*2
 inputs.forEach((el,j)=>el.value='#'+palettes[i][j+1])
 $('#name').textContent='0'+(i+1)+'   /   '+palettes[i][0]
 play(false)
}
palettes.forEach(([name,...colors],i)=>{
 const btn=document.createElement('button')
 btn.innerHTML='<canvas></canvas><span class="row">'+name+'<span>↗</span></span>'
 render(btn.firstChild,600,390,i*2,colors)
 btn.onclick=()=>{choose(i);$('#studio').scrollIntoView({block:'center'});inputs[0].focus({preventScroll:true})}
 $('.grid').append(btn)
})
$('#reset').onclick=()=>choose(index)
$('#play').onclick=()=>play(!playing)
$('#shuffle').onclick=()=>{phase+=1+Math.random()*4;play(false)}
art.onpointerdown=e=>{play(false);art.setPointerCapture(e.pointerId);drag=e.clientX}
art.onpointermove=e=>{if(drag!==null){phase+=(e.clientX-drag)*4/art.clientWidth;drag=e.clientX;draw()}}
art.onlostpointercapture=()=>{drag=null;draw()}
function preview(){
 const [w,h]=$('#size').value.split(',').map(Number)
 const p=$('#preview')
 p.style.objectFit='contain'
 render(p,w,h,phase,colors())
}
$('#size').onchange=preview
$('#export').onclick=()=>{play(false);preview();dialog.showModal()}
$('#close').onclick=()=>dialog.close()
$('#download').onclick=()=>{
 const a=document.createElement('a')
 a.download='Hueform-'+palettes[index][0]+'.png'
 a.href=$('#preview').toDataURL()
 a.click()
}
window.onresize=draw
choose(0)
