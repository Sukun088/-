import {db} from '../../database'
import {identity} from '../../identity'
import {z} from 'zod'
export const dynamic='force-dynamic'
const attempt=z.object({seed:z.number().int().min(1).max(2000000000),ky:z.boolean(),part:z.literal(5),index:z.number().int().min(0).max(29),end:z.number().int().nonnegative(),answers:z.record(z.string().regex(/^(?:[0-9]|[1-9][0-9]|1[0-4][0-9])$/),z.number().int().min(0).max(4)),marks:z.record(z.string().max(3),z.boolean())})
const schema=z.object({target:z.number().int().min(1).max(245),points:z.number().int().min(0).max(245).optional(),last:attempt.optional(),best:z.number().int().min(0).max(150).optional(),revision:z.number().int().nonnegative()})
export async function GET(req:Request){
 const id=await identity(req)
 if(!id||!await db.prepare('select nick from students where uid=?').bind(id).first())return new Response(null,{status:401})
 if(req.method==='POST'){
 if(req.headers.get('content-type')!=='application/json')return new Response(null,{status:415})
 const input=await req.text()
 if(input.length>12000)return new Response(null,{status:413})
 const parsed=schema.safeParse(JSON.parse(input))
 if(!parsed.success)return new Response(null,{status:400})
 const {revision,...data}=parsed.data
 const r=await db.prepare('insert into accounts(uid,exam,revision) values(?,?,1) on conflict(uid) do update set exam=excluded.exam,revision=accounts.revision+1 where accounts.revision=?').bind(id,JSON.stringify(data),revision).run()
 if(!r.meta.changes)return new Response(null,{status:409})
 }
 const row=await db.prepare('select exam,revision from accounts where uid=?').bind(id).first<{exam:string|null,revision:number}>()
 return Response.json({exam:row?.exam?JSON.parse(row.exam):null,revision:row?.revision||0},{headers:{'Cache-Control':'private, no-store'}})
}
export const POST=GET
