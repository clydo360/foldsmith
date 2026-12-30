import {url,key} from './config.js'
import {createClient} from '@supabase/supabase-js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const client=createClient(url,key,{auth:{persistSession:false}})
let auth=''
async function call(action,args={},status=200){
 const r=await fetch(url+'/functions/v1/stillset',{method:'POST',headers:{apikey:key,'Content-Type':'application/json',...(auth?{Authorization:'Bearer '+auth}:{})},body:JSON.stringify({action,...args})})
 const body=await r.json()
 assert.equal(r.status,status,action+' '+(body.error||body.message||r.status))
 return body
}
await call('list',{},401)
const username='test'+crypto.randomUUID().replaceAll('-','').slice(0,16),password=crypto.randomUUID()
await call('register',{username,password})
const {data,error}=await client.auth.signInWithPassword({email:username+'@accounts.stillset.invalid',password})
if(error)throw error
auth=data.session.access_token
console.log('Temporary test account',data.user.id)
const {id}=await call('create',{title:'QA Alpine',names:['sample.jpg']})
await call('upload',{id,position:0,jpeg:fs.readFileSync('../docs/stillset/1_gd5y2G2so.jpg','base64')})
await call('complete',{id})
const {link:token}=await call('share',{id})
auth=''
const g=await call('review',{token})
assert.equal(g.responses,undefined)
assert.equal((await fetch(g.urls[0])).status,200)
await call('submit',{token,reviewer:'QA',frames:[{pick:true,notes:[{x:40,y:35,text:'Adjust shadows'}]}]})
auth=data.session.access_token
assert.equal((await call('open',{id})).responses[0].frames[0].notes[0].text,'Adjust shadows')
await call('revoke',{id})
await call('review',{token},404)
await call('delete',{id})
await client.auth.signOut()
console.log('Round trip OK')
