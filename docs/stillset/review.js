const $=s=>document.querySelector(s)
const photos=['2Vi_g7n_OCM','1_gd5y2G2so','FkgfAg2CZX0','h2xn0tQmNmA'].map((id,i)=>({
 id,src:id+'.jpg',title:['Jagged peaks at sunset','Snowy mountains in golden light','Rocky peaks at dusk','Sunset over a snowy forest'][i],notes:[],pick:false
}))
const dialog=$('dialog'),note=$('#note'),area=$('textarea'),photo=$('#photo'),img=$('#photo img')
let current=0,editing
photos.forEach((p,i)=>{
 const b=document.createElement('button')
 b.className='thumb'
 b.innerHTML='<img src="'+p.src+'" alt="'+p.title+'">'
 b.onclick=()=>select(i)
 $('.rail').append(b)
})
function select(i){
 if(!note.hidden){area.focus();return}
 current=(i+photos.length)%photos.length
 const p=photos[current]
 $('#back').src=p.src;$('#back').alt=p.title
 $('#count').textContent='Alpine study  /  0'+(current+1)+' — 04'
 document.querySelectorAll('.thumb').forEach((b,j)=>b.setAttribute('aria-pressed',j===current))
 img.src=p.src;img.alt=p.title
 $('#filename').textContent=p.src
 refresh()
}
function refresh(){
 const p=photos[current]
 $('#favorite').textContent=p.pick?'♥ Selected':'♡ Favorite'
 $('#favorite').setAttribute('aria-pressed',p.pick)
 $('#stats').textContent=photos.filter(f=>f.pick).length+' selected · '+photos.flatMap(f=>f.notes).length+' notes'
 $('#pins').replaceChildren()
 p.notes.forEach((n,j)=>{
  const b=document.createElement('button')
  b.style.left=n.x+'%';b.style.top=n.y+'%'
  b.textContent=j+1;b.title=n.text
  b.setAttribute('aria-label','Edit note '+(j+1)+': '+n.text)
  b.onclick=()=>edit(n)
  $('#pins').append(b)
 })
 $('#download').disabled=!photos.some(f=>f.pick||f.notes.length)
 $('#download').style.opacity=$('#download').disabled?'.5':'1'
}
function fit(){
 const frame=$('#frame')
 if(!img.naturalWidth)return
 const scale=Math.min((frame.clientWidth-32)/img.naturalWidth,(frame.clientHeight-32)/img.naturalHeight)
 photo.style.width=img.naturalWidth*scale+'px';photo.style.height=img.naturalHeight*scale+'px'
}
new ResizeObserver(fit).observe($('#frame'))
img.onload=fit
document.querySelectorAll('.launch').forEach(b=>b.onclick=()=>{dialog.showModal();fit()})
document.querySelectorAll('.next').forEach(b=>b.onclick=()=>select(current+1))
document.querySelectorAll('.prev').forEach(b=>b.onclick=()=>select(current-1))
$('#exit').onclick=()=>{if(note.hidden)dialog.close();else area.focus()}
dialog.oncancel=e=>{if(!note.hidden){e.preventDefault();note.hidden=true}}
dialog.onkeydown=e=>{
 if(!note.hidden)return
 if(e.key==='ArrowRight')select(current+1)
 if(e.key==='ArrowLeft')select(current-1)
}
$('#favorite').onclick=()=>{photos[current].pick=!photos[current].pick;refresh()}
function edit(n){
 if(!note.hidden){area.focus();return}
 editing=n;note.hidden=false;area.value=n.text;area.focus()
 $('#remove').hidden=!photos[current].notes.includes(n)
}
img.onclick=e=>edit({x:100*e.offsetX/img.clientWidth,y:100*e.offsetY/img.clientHeight,text:''})
$('#add').onclick=()=>edit({x:50,y:50,text:''})
$('#cancel').onclick=()=>note.hidden=true
$('#remove').onclick=()=>{
 const p=photos[current];p.notes=p.notes.filter(n=>n!==editing);note.hidden=true;refresh()
}
note.onsubmit=e=>{
 e.preventDefault()
 if(!area.value.trim()){area.focus();return}
 editing.text=area.value.trim()
 const ns=photos[current].notes
 if(!ns.includes(editing))ns.push(editing)
 note.hidden=true;refresh()
}
$('#download').onclick=()=>{
 if(!note.hidden){area.focus();return}
 const data=photos.filter(p=>p.pick||p.notes.length).map(p=>[
 p.src+(p.pick?' [FAVORITE]':''),'https://unsplash.com/photos/'+p.id,
 ...p.notes.map((n,i)=>(i+1)+'. '+n.x.toFixed(1)+'% from left, '+n.y.toFixed(1)+'% from top — '+n.text)
 ].join('\n')).join('\n\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['Stillset / Alpine Study\n\n'+data],{type:'text/plain'}))
 a.download='Alpine-Study-review.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
select(0)
