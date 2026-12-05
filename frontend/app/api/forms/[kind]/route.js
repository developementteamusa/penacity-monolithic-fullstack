import { NextResponse } from 'next/server'
import { getDb } from '../../../../lib/mongodb'
import forms from '../../../../lib/forms'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export async function POST(request,{params}){
 const {kind}=await params
 const {status,body}=await forms.submit(kind,request,getDb)
 return NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}})
}
