import {createClient} from '@supabase/supabase-js'
import {url,key} from './config.js'
const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog'), edit=$('#edit')
const token=new URLSearchParams(location.hash.slice(1)).get('review')
const db=createClient(url,key,{auth:{detectSessionInUrl:false,persistSession:!token,autoRefreshToken:!token}})
let project,index=0,draft,filter='All',response=0,reviewer='',timer
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const button=(id,label,style='')=>'<button class="'+style+'" id="'+id+'">'+label+'</button>'
const bind=(id,fn)=>$('#'+id).onclick=fn
function message(text){$('#message').textContent=text}
function error(e){message(e.message||'Unable to connect. Please retry.')}
window.addEventListener('unhandledrejection',e=>error(e.reason))
function busy(){main.innerHTML='<p>Loading gallery…</p>'}
async function api(action,body={}){
 const headers={'Content-Type':'application/json',apikey:key}
 if(!token&&action!=='register'){
  const {data}=await db.auth.getSession()
  if(!data.session)throw Error('Sign in to continue.')
  headers.Authorization='Bearer '+data.session.access_token
 }
 const res=await fetch(url+'/functions/v1/stillset',{method:'POST',headers,body:JSON.stringify({action,...body,token}),cache:'no-store'})
 const data=await res.json()
 if(!res.ok)throw Error(data.error||'Please try again.')
 return data
}
function login(create=false){
 $('#nav').innerHTML='<a href="index.html">Back to Stillset</a>'
 main.innerHTML='<form class="panel" id="login"><h2>'+(create?'Create account':'Welcome back')+'</h2><p>'+(create?'Use 4–30 lowercase letters, numbers or underscores, starting with a letter. Save your login. Email recovery is unavailable.':'Sign in to manage your photo galleries.')+'</p><label>Username<input id="user" autocomplete="username" required pattern="[a-z][a-z0-9_]{3,29}"></label><label>Password<input id="pass" required type="password" minlength="12" maxlength="64" placeholder="At least 12 characters" autocomplete="'+(create?'new-password':'current-password')+'"></label><button class="primary">'+(create?'Create account':'Sign in')+'</button><button type="button" id="toggle">'+(create?'Already registered? Sign in':'Create a free account')+'</button></form>'
 bind('toggle',()=>{message('');login(!create)})
 $('#login').onsubmit=async e=>{
  e.preventDefault();message('')
  const username=$('#user').value,password=$('#pass').value
  const btn=$('#login button');btn.disabled=true;$('#toggle').disabled=true
  try{
   if(create)await api('register',{username,password})
   const result=await db.auth.signInWithPassword({email:username+'@accounts.stillset.invalid',password})
   if(result.error)throw result.error
   await start()
  }catch(e){error(e);btn.disabled=false;if($('#toggle'))$('#toggle').disabled=false}
 }
}
async function start(){
 message('')
 if(token){$('#storage').textContent='Client gallery';return openGallery()}
 const {data}=await db.auth.getSession()
 if(!data.session)return login(location.hash==='#new')
 $('#nav').innerHTML='<span>'+esc(data.session.user.email.split('@')[0])+'</span>'+button('projects','Projects')+button('logout','Sign out')
 bind('projects',home);bind('logout',async()=>{await db.auth.signOut({scope:'local'});location.replace('studio.html')})
 if(location.hash==='#new'){history.replaceState(null,'',location.pathname);create()}else await home()
}
async function home(){
 message('');busy();project=null
 const shoots=await api('list')
 main.innerHTML='<div class="row"><h1>My galleries</h1>'+button('new','New gallery ＋','primary')+'</div><p>'+shoots.length+' of 5 galleries · Previews are private until you share a link.</p><div class="grid"></div>'
 bind('new',create)
 if(!shoots.length){
  main.innerHTML+='<section class="panel"><h2>Start with your first shoot.</h2><p>Choose photos, create a link and collect your client’s favorite frames.</p>'+button('first','Choose photos →','primary')+'</section>'
  bind('first',create);bind('new',create)
 }
 for(const g of shoots){
  const b=document.createElement('button')
  b.className='panel';b.style='text-align:left;margin:0;padding:25px;overflow-wrap:anywhere'
  b.innerHTML='<small>'+(g.ready?g.link?'LINK ACTIVE':'PRIVATE':'INCOMPLETE')+'</small><h3 style="margin:26px 0">'+esc(g.title)+'</h3>'+g.filenames.length+' frames · '+new Date(g.created_at).toLocaleDateString()+' ↗'
  b.onclick=()=>g.ready?openGallery(g.id):remove(g.id)
  $('.grid').append(b)
 }
}
async function remove(id){if(confirm('Permanently remove this gallery, its photos and all client reviews?')){await api('delete',{id});home()}}
function create(){
 message('')
 main.innerHTML='<form id="new" class="panel"><h2>New gallery</h2><p>Upload up to 30 photos, 25 MB each. We store resized JPEG previews and filenames. Keep your originals.</p><label>Gallery name<input required id="title" maxlength="80" placeholder="Spring campaign"></label><label>JPEG, PNG or WebP<input id="files" type="file" accept="image/jpeg,image/png,image/webp" required multiple></label><button class="primary">Upload gallery →</button><p id="progress" role="status"></p></form>'
 $('#new').onsubmit=async e=>{
  e.preventDefault();message('')
  const files=[...$('#files').files],title=$('#title').value.trim()
  if(files.length>30||!title||files.some(f=>f.size>25e6||!['image/jpeg','image/png','image/webp'].includes(f.type)))return message('Check gallery name, file count, type and size.')
  const controls=document.querySelectorAll('button,input')
  controls.forEach(b=>b.disabled=true)
  let id
  try{
   id=(await api('create',{title,names:files.map(f=>f.name)})).id
   let position=0
   for(const file of files){
    $('#progress').textContent='Uploading '+(position+1)+' of '+files.length
    const img=new Image(),src=URL.createObjectURL(file)
    try{img.src=src;await img.decode();const jpeg=preview(img,file.name).src.split(',')[1];await api('upload',{id,position,jpeg});position++}finally{URL.revokeObjectURL(src)}
   }
   await api('complete',{id});const ready=id;id=null;await openGallery(ready)
  }catch(e){error(e);if(id)await api('delete',{id}).catch(()=>message('Incomplete upload. Remove it from Projects.'));if($('#progress'))$('#progress').textContent='Upload failed.'}
  finally{controls.forEach(b=>b.disabled=false)}
 }
}
function save(){
 if(token)try{sessionStorage.setItem('draft-'+token,JSON.stringify(project.photos.map(({notes,pick})=>({notes,pick}))))}catch{}
}
async function openGallery(id){
 busy();message('')
 try{
 const data=await api(token?'review':'open',{id})
 project={...data,id,photos:data.names.map((name,i)=>({name,src:data.urls[i],notes:[],pick:false}))}
 filter='All';response=0
 if(token){
  try{const saved=JSON.parse(sessionStorage.getItem('draft-'+token));if(saved)project.photos.forEach((f,i)=>{f.pick=saved[i].pick;f.notes=saved[i].notes})}catch{}
 }else loadResponse()
 gallery()
 clearTimeout(timer)
 timer=setTimeout(()=>{message('Photo access expired. Refresh to reload previews.');if(modal.open&&edit.hidden)modal.close()},895000)
 }catch(e){main.innerHTML='<h2>Gallery unavailable</h2><p>Check your connection or ask for a new link.</p>';error(e)}
}
function loadResponse(){
 const r=project.responses[response]
 if(r)project.photos.forEach((f,i)=>Object.assign(f,r.frames[i]))
}
function gallery(){
 const p=project
 $('#add').hidden=$('#finish').hidden=!token
 main.innerHTML='<h1>'+esc(p.title)+'</h1><p>'+(token?'Open any photo to choose favorites and pin notes. Submit when you’re finished.':'Only people with the link can open this gallery. Revoke it to block new visits. Existing photo URLs expire within 15 minutes.')+'</p><div id="ops"></div><div class="row rule"><small>'+p.photos.length+' frames · '+p.photos.filter(f=>f.pick).length+' picks · '+p.photos.reduce((n,f)=>n+f.notes.length,0)+' notes</small><select id="filter" aria-label="Filter photos"><option>All</option><option>Favorites</option><option>With notes</option></select></div><div class="grid"></div>'
 const ops=$('#ops')
 if(token){
  ops.innerHTML='<form id="send" class="buttons"><input style="max-width:280px;margin:0" required maxlength="64" id="reviewer" placeholder="Your name" aria-label="Reviewer name">'+button('submit','Submit review →','primary')+'</form>'
  $('#reviewer').value=reviewer
  $('#reviewer').oninput=e=>reviewer=e.target.value
  $('#send').onsubmit=async e=>{
   e.preventDefault();message('')
   if(!p.photos.some(f=>f.pick||f.notes.length))return message('Choose a favorite or add a note before submitting.')
   $('#submit').disabled=true
   try{
    await api('submit',{reviewer:reviewer.trim(),frames:p.photos.map(({pick,notes})=>({pick,notes}))})
    clearTimeout(timer)
    main.innerHTML='<h1>Review sent.</h1><p>Your photographer can now see your selections and notes for '+esc(p.title)+'. You can close this window.</p>'
    try{sessionStorage.removeItem('draft-'+token)}catch{}
   }catch(err){error(err);$('#submit').disabled=false}
  }
 }else{
  ops.innerHTML='<div class="buttons">'+(p.link?button('copy','Copy link','primary')+button('revoke','Revoke link'):button('share','Create review link','primary'))+button('reload','Refresh reviews')+button('delete','Delete gallery')+'</div>'
  if(p.link){
   const link=location.href.split('#')[0]+'#review='+p.link
   ops.insertAdjacentHTML('beforeend','<input readonly aria-label="Private review link" id="link">')
   $('#link').value=link
   bind('copy',async()=>{try{await navigator.clipboard.writeText(link);message('Link copied.')}catch{$('#link').select();message('Use Copy to copy the selected link.')}})
   bind('revoke',async()=>{await api('revoke',{id:p.id});p.link=null;gallery();message('Review link revoked.')})
  }else bind('share',async()=>{const data=await api('share',{id:p.id});p.link=data.link;gallery();message('Link created. Share it privately.')})
  bind('reload',()=>openGallery(p.id));bind('delete',()=>remove(p.id))
  if(p.responses.length){
   ops.insertAdjacentHTML('beforeend','<div class="buttons rule"><label for="responses">Reviews ('+p.responses.length+')</label><select id="responses">'+p.responses.map(r=>'<option>'+esc(r.reviewer)+' · '+new Date(r.created_at).toLocaleString()+'</option>').join('')+'</select>'+button('list','Editing list ↓')+'</div>')
   $('#responses').selectedIndex=response
   $('#responses').onchange=e=>{response=e.target.selectedIndex;loadResponse();gallery()}
   bind('list',()=>{
    const lines=p.photos.map(f=>[f.name+(f.pick?' [FAVORITE]':''),...f.notes.map(n=>n.x.toFixed(1)+'% from left, '+n.y.toFixed(1)+'% from top: '+n.text)].join('\n'))
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([[p.title,p.responses[response].reviewer,...lines].join('\n\n')],{type:'text/plain'}));a.download='Stillset-review.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
   })
  }else ops.insertAdjacentHTML('beforeend','<p>No reviews yet.</p>')
 }
 $('#filter').value=filter
 $('#filter').onchange=e=>{filter=e.target.value;gallery()}
 p.photos.forEach((f,i)=>{
  if(filter==='Favorites'&&!f.pick||filter==='With notes'&&!f.notes.length)return
  const el=card(f,f.name,'Frame '+(i+1)+' · '+f.notes.length+' notes',()=>view(i))
  if(f.pick)el.insertAdjacentHTML('beforeend','<i>♥</i>')
 })
 if(!$('.grid').children.length)$('.grid').textContent='No matching photos. Choose All to see every frame.'
}
function preview(img,name){
 const c=document.createElement('canvas'),scale=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight))
 c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale))
 const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height)
 return {name,src:c.toDataURL('image/jpeg',.86),pick:false,notes:[]}
}
function card(f,title,subtitle,fn){
 const b=document.createElement('button');b.className='card'
 b.innerHTML='<img loading="lazy" alt=""><strong>'+esc(title)+'</strong><small>'+esc(subtitle)+'</small>'
 b.querySelector('img').src=f.src;b.onclick=fn;$('.grid').append(b)
 return b
}
const img=$('#image img'),area=$('textarea')
function fit(){
 if(!img.naturalWidth)return
 const s=Math.min(($('#stage').clientWidth-36)/img.naturalWidth,($('#stage').clientHeight-36)/img.naturalHeight)
 $('#image').style.width=img.naturalWidth*s+'px';$('#image').style.height=img.naturalHeight*s+'px'
}
new ResizeObserver(fit).observe($('#stage'));img.onload=fit
function view(i){
 if(!edit.hidden){area.focus();return}
 index=(i+project.photos.length)%project.photos.length
 const f=project.photos[index]
 if(!modal.open)modal.showModal()
 $('#file').textContent=f.name;$('#number').textContent=(index+1)+' / '+project.photos.length
 img.src=f.src;img.alt=f.name
 refresh();fit()
}
function refresh(){
 const f=project.photos[index]
 $('#pick').disabled=!token;$('#pick').textContent=f.pick?'♥ Selected':'♡ Favorite'
 $('#pick').setAttribute('aria-pressed',f.pick)
 document.querySelectorAll('#image button').forEach(b=>b.remove())
 f.notes.forEach((n,i)=>{
  const b=document.createElement('button');b.textContent=i+1;b.title=n.text
  b.setAttribute('aria-label','Edit note '+(i+1)+': '+n.text)
  b.style.left=n.x+'%';b.style.top=n.y+'%';b.onclick=()=>annotate(n);$('#image').append(b)
 })
 $('#hint').textContent=!token?'Select a numbered pin to read feedback':f.notes.length?f.notes.length+' notes · Tap a number to edit':'Tap a detail to pin a note'
}
function annotate(n){
 if(!token){alert(n.text);return}
 if(!edit.hidden){area.focus();return}
 draft=n;edit.hidden=false;area.value=n.text;area.focus()
 $('#erase').hidden=!project.photos[index].notes.includes(n)
}
img.onclick=e=>token&&annotate({x:e.offsetX/img.clientWidth*100,y:e.offsetY/img.clientHeight*100,text:''})
bind('add',()=>annotate({x:50,y:50,text:''}))
bind('cancel',()=>edit.hidden=true)
bind('erase',()=>{
 const f=project.photos[index];f.notes=f.notes.filter(n=>n!==draft);edit.hidden=true;refresh();save()
})
edit.onsubmit=e=>{
 e.preventDefault()
 if(!area.value.trim())return
 draft.text=area.value.trim()
 const notes=project.photos[index].notes;if(!notes.includes(draft)&&notes.length>=30)return alert("Limit of 30 notes per photo.")
 if(!notes.includes(draft))notes.push(draft)
 edit.hidden=true;refresh();save()
}
bind('pick',()=>{const f=project.photos[index];f.pick=!f.pick;refresh();save()})
bind('done',()=>edit.hidden?modal.close():area.focus())
bind('prior',()=>view(index-1));bind('next',()=>view(index+1))
bind('finish',()=>{if(edit.hidden){modal.close();requestAnimationFrame(()=>$('#reviewer')?.focus())}else area.focus()})
modal.oncancel=e=>{if(!edit.hidden){e.preventDefault();edit.hidden=true}}
modal.onclose=()=>{if(token)gallery()}
modal.onkeydown=e=>{
 if(!edit.hidden)return
 if(e.key==='ArrowLeft')view(index-1)
 if(e.key==='ArrowRight')view(index+1)
}
start().catch(error)
