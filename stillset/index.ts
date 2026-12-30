import {createClient} from 'npm:@supabase/supabase-js@2.121.0'
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'apikey, authorization, content-type, x-client-info','Cache-Control':'no-store'}
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:cors})
function fail(s:string){throw new Error(s)}
function value(result:any){if(result.error)throw new Error('Service unavailable. Please retry.');return result.data}
const valid=(s:unknown,n:number)=>typeof s==='string'&&s.trim().length>0&&s.length<=n
const uuid=(s:string)=>typeof s==='string'&&/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(s)
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:cors})
 if(req.method!=='POST')return reply({error:'POST only'},405)
 try{
 const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}})
 const media=db.storage.from('proofs')
 const raw=await req.text()
 if(raw.length>2100000)fail('Request too large')
 const {action,id,token,title,names,username,password,frames,reviewer,position,jpeg}=JSON.parse(raw)
 if(action==='register'){
  if(typeof username!=='string'||!/^[a-z][a-z0-9_]{3,29}$/.test(username)||!valid(password,64)||password.length<12||new TextEncoder().encode(password).length>72)fail('Check username and password length.')
  const recent=value(await db.from('registrations').select('id').gt('ts',new Date(Date.now()-3600000).toISOString()).limit(20))
  if(recent.length>=20)fail('Registration is busy. Try again in an hour.')
  value(await db.from('registrations').insert({}))
  const {error}=await db.auth.admin.createUser({email:username+'@accounts.stillset.invalid',email_confirm:true,password})
  if(error)fail('Could not register. Try a different username or password.')
  return reply({ok:true})
 }
 const guest=['review','submit'].includes(action)
 let owner=''
 if(!guest){
  const auth=req.headers.get('authorization')||''
  const {data,error}=await db.auth.getUser(auth.replace(/^Bearer /i,''))
  if(error||!data.user?.email?.endsWith('@accounts.stillset.invalid')||!data.user.email_confirmed_at)return reply({error:'Sign in again.'},401)
  owner=data.user.id
 }
 const mine=()=>db.from('shoots').select('*').eq('photographer',owner)
 if(action==='list')return reply(value(await mine().order('created_at',{ascending:false})))
 if(action==='create'){
  if(!valid(title,80)||!Array.isArray(names)||!names.length||names.length>30||!names.every(n=>valid(n,255)))fail('Invalid gallery details')
  if(value(await mine().limit(5)).length>=5)fail('Five galleries per account. Remove a gallery to continue.')
  return reply(value(await db.from('shoots').insert({photographer:owner,title,filenames:names}).select('id').single()))
 }
 if(!uuid(guest?token:id))fail('Invalid gallery link.')
 const g=value(await (guest?db.from('shoots').select('*').eq('link',token).eq('ready',true):mine().eq('id',id)).maybeSingle())
 if(!g)return reply({error:'Gallery unavailable or link revoked.'},404)
 const paths=g.filenames.map((_:string,i:number)=>g.photographer+'/'+g.id+'/'+i+'.jpg')
 const update=async(changes:object)=>value(await db.from('shoots').update(changes).eq('id',g.id).eq('photographer',owner).select('id').single())
 if(action==='upload'&&!g.ready){
  if(!Number.isInteger(position)||position<0||position>=paths.length||typeof jpeg!=='string')fail('Invalid upload')
  const bytes=Uint8Array.from(atob(jpeg),c=>c.charCodeAt(0))
  if(bytes[0]!==255||bytes[1]!==216||bytes[2]!==255||bytes.length>1500000)fail('Invalid JPEG preview.')
  value(await media.upload(paths[position],bytes,{contentType:'image/jpeg',upsert:false}))
  return reply({ok:true})
 }
 if(action==='complete'){
  const files=value(await media.list(owner+'/'+id))
  if(!paths.every((_:string,i:number)=>files.some((f:any)=>f.name===i+'.jpg')))fail('Upload incomplete')
  await update({ready:true});return reply({ok:true})
 }
 if(action==='delete'){
  await update({link:null})
  value(await media.remove(paths))
  value(await db.from('shoots').delete().eq('id',id).eq('photographer',owner))
  return reply({ok:true})
 }
 if(action==='share'&&g.ready){
  const link=crypto.randomUUID();await update({link});return reply({link})
 }
 if(action==='revoke'){await update({link:null});return reply({ok:true})}
 if(action==='submit'){
  if(!valid(reviewer,64)||!Array.isArray(frames)||frames.length!==paths.length)fail('Enter your name and check the review.')
  const cleaned=frames.map(f=>{
   if(typeof f.pick!=='boolean'||!Array.isArray(f.notes)||f.notes.length>30)fail('Limit feedback to 30 notes per frame.')
   return {pick:f.pick,notes:f.notes.map((n:any)=>{
    if(![n.x,n.y].every(x=>Number.isFinite(x)&&x>=0&&x<=100)||!valid(n.text,500))fail('Invalid note.')
    return {x:n.x,y:n.y,text:n.text}
   })}
  })
  if(JSON.stringify(cleaned).length>35000||!cleaned.some(f=>f.pick||f.notes.length))fail('Add a pick or note. Keep reviews under 35,000 characters.')
  if(value(await db.from('responses').select('id').eq('shoot',g.id).limit(50)).length>=50)fail('Review limit reached. Contact your photographer.')
  value(await db.from('responses').insert({shoot:g.id,reviewer,frames:cleaned}))
  return reply({ok:true})
 }
 if(action==='review'||action==='open'){
  const signed=value(await media.createSignedUrls(paths,900))
  const urls=signed.map((s:any)=>s.signedUrl||fail('Preview unavailable'))
  const result:any={title:g.title,names:g.filenames,urls}
  if(!guest){
   result.link=g.link
   result.responses=value(await db.from('responses').select('reviewer,frames,created_at').eq('shoot',id).order('created_at',{ascending:false}))
  }
  return reply(result)
 }
 return reply({error:'Unsupported action'},400)
 }catch(e){return reply({error:e instanceof Error&&e.message.length<90&&!/json|token|input|syntax/i.test(e.message)?e.message:'Could not process this request.'},400)}
})
