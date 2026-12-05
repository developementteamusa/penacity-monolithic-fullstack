const {test}=require('node:test')
const assert=require('node:assert/strict')
const {submit}=require('../lib/forms')
const base={first_name:'Test',last_name:'User',email:'test@example.com',phone:'555-0100',message:'Test',consent:true}
const make=(data)=>new Request('http://localhost/api/forms/careers',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)})
test('all forms route to their own collections',async()=>{
 const records=[]
 const db=async()=>({collection:name=>({insertOne:async doc=>{records.push({name,doc});return {insertedId:'test-id'}}})})
 for(const [kind,extra] of [['careers',{position:'Other',resume_url:''}],['quote',{organization:'Test',service:'Other / Not sure'}],['contact',{organization:'Test'}]]){
  assert.equal((await submit(kind,make({...base,...extra}),db)).status,201)
 }
 assert.deepEqual(records.map(x=>x.name),['career_applications','quote_requests','contact_messages'])
 assert.ok(records.every(x=>x.doc.created_at instanceof Date))
})
test('rejects invalid data, spam, unknown route and database failure',async()=>{
 const fail=async()=>{throw new Error('test')}
 assert.equal((await submit('careers',make({...base,position:'Other',consent:false}),fail)).status,422)
 assert.equal((await submit('careers',make({...base,position:'Other',website:'spam'}),fail)).status,422)
 assert.equal((await submit('careers',make({...base,position:'Other',resume_url:'javascript:alert(1)'}),fail)).status,422)
 assert.equal((await submit('careers',make({...base,position:'Other'}),fail)).status,503)
 assert.equal((await submit('constructor',make(base),fail)).status,404)
 assert.equal((await submit('careers',make({...base,message:'a'.repeat(33000)}),fail)).status,413)
})
