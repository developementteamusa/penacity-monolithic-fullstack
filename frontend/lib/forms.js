const {z} = require('zod')
const text = (min,max) => z.string().trim().min(min).max(max)
const base = z.object({
  first_name:text(1,100),last_name:text(1,100),
  email:z.string().trim().email().max(254),
  phone:text(3,40),message:text(1,4000),
  consent:z.literal(true),website:z.literal('').optional()
}).strict()
const contact=base.extend({organization:text(1,254)})
const resume=z.string().trim().max(500).refine(v=>{if(!v)return true;try{return ['https:','http:'].includes(new URL(v).protocol)}catch{return false}},'Enter a valid HTTP(S) link').optional().nullable()
const forms={
 careers:{collection:'career_applications',schema:base.extend({position:z.enum(['Cybersecurity operations','Risk & compliance','Security engineering','Other']),resume_url:resume})},
 quote:{collection:'quote_requests',schema:contact.extend({service:z.enum(['Managed Detection & Response','CMMC & NIST Compliance','Penetration Testing','Federal Services','Other / Not sure'])})},
 contact:{collection:'contact_messages',schema:contact}
}
const MAX_BYTES=32768
async function readJson(request) {
 if(request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')return {status:415,detail:'JSON required.'}
 if(Number(request.headers.get('content-length'))>MAX_BYTES)return {status:413,detail:'Request too large.'}
 if(!request.body)return {status:400,detail:'Invalid JSON.'}
 const reader=request.body.getReader();let total=0;const chunks=[]
 try{
  while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_BYTES){await reader.cancel();return {status:413,detail:'Request too large.'}}chunks.push(Buffer.from(value))}
  return {data:JSON.parse(Buffer.concat(chunks).toString('utf8'))}
 }catch{return {status:400,detail:'Invalid JSON.'}}finally{reader.releaseLock()}
}
async function submit(kind,request,getDb){
 if(!Object.hasOwn(forms,kind))return {status:404,body:{detail:'Unknown form.'}}
 const {schema,collection}=forms[kind]
 const parsed=await readJson(request)
 if(parsed.status)return {status:parsed.status,body:{detail:parsed.detail}}
 const result=schema.safeParse(parsed.data)
 if(!result.success)return {status:422,body:{detail:'Please check the required fields and try again.'}}
 const {website,...doc}=result.data
 if(kind==='careers')doc.resume_url=doc.resume_url||null
 try{
  const db=await getDb()
  const saved=await db.collection(collection).insertOne({...doc,created_at:new Date()})
  return {status:201,body:{success:true,id:String(saved.insertedId)}}
 }catch(error){
  console.error('Form storage failed:',error?.name||'Error')
  return {status:503,body:{detail:'Submission service temporarily unavailable. Please try again.'}}
 }
}
module.exports={submit,forms}
