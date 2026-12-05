import {NextResponse} from 'next/server'
import {getDb} from '../../../lib/mongodb'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export async function GET(){
 try{const db=await getDb();await db.command({ping:1});return NextResponse.json({status:'ok',database:'connected'},{headers:{'Cache-Control':'no-store'}})}
 catch{return NextResponse.json({status:'unavailable',database:'unavailable'},{status:503,headers:{'Cache-Control':'no-store'}})}
}
