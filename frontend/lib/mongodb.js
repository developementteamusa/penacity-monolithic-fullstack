import 'server-only'
import { MongoClient } from 'mongodb'
import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager'

const cache = globalThis
async function getUri(){
 const arn=process.env.MONGODB_SECRET_ARN
 if(arn){
  const region=arn.split(':')[3]
  const sm=new SecretsManagerClient({region})
  try{
   const result=await sm.send(new GetSecretValueCommand({SecretId:arn}))
   if(!result.SecretString)throw new Error('Missing secret string')
   return result.SecretString.trim()
  }finally{sm.destroy()}
 }
 if(process.env.MONGODB_URI)return process.env.MONGODB_URI
 throw new Error('MongoDB configuration missing')
}
async function connect(){
 const uri=await getUri()
 const client=new MongoClient(uri,{serverSelectionTimeoutMS:5000,maxPoolSize:5,minPoolSize:0,connectTimeoutMS:5000})
 try{await client.connect();return client}catch(error){await client.close();throw error}
}
export async function getDb(){
 if(!cache.__penacityMongoPromise){
  cache.__penacityMongoPromise=connect().catch(error=>{delete cache.__penacityMongoPromise;throw error})
 }
 const client=await cache.__penacityMongoPromise
 return client.db(process.env.MONGODB_DATABASE||'penacity')
}
