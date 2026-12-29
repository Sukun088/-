import {db} from '../database'
import {identity} from '../identity'
import {bank} from '../questions'
export const dynamic='force-dynamic'
export async function GET(req:Request){
const id=await identity(req)||'',day=new Date(Date.now()+21600000).toISOString().slice(0,10)
let nick=await db.prepare('select nick from students where uid=?').bind(id).first<string>('nick')
if(req.method==='POST'){
if(!id||req.headers.get('content-type')!=='application/json')return new Response(null,{status:403})
const {name,topic,answers,grade}=await req.json() as any
if(grade!=null&&(!Number.isInteger(grade)||grade<7||grade>12))return new Response(null,{status:400})
if(grade!==undefined&&nick&&!name){
 await db.prepare('insert into accounts(uid,grade) values(?,?) on conflict(uid) do update set grade=excluded.grade').bind(id,grade).run()
}else if(name&&!nick){
if(typeof name!=='string'||!/^[-а-яА-ЯёЁҮүӨөҢңa-zA-Z0-9_]{3,20}$/.test(name))return new Response(null,{status:400})
const result=await db.prepare('insert or ignore into students values(?,?)').bind(id,name).run()
if(!result.meta.changes)return new Response(null,{status:409})
nick=name
if(grade)await db.prepare('insert into accounts(uid,grade) values(?,?) on conflict(uid) do update set grade=excluded.grade').bind(id,grade).run()
}else{
if(!nick||!Number.isInteger(topic)||!bank[topic]||!Array.isArray(answers)||answers.length!==bank[topic].length)return new Response(null,{status:400})
const points=bank[topic].filter((q,i)=>q[5]===answers[i]).length
await db.prepare('insert into results values(?,?,?,?,?) on conflict(uid,topic) do update set best=max(best,excluded.best),day=excluded.day,last=excluded.last').bind(id,topic,points,day,points).run()
}}
const data=(await db.prepare('select topic,best,last,day from results where uid=?').bind(id).all()).results
const top=(await db.prepare('select nick,sum(best)*10 as score from students join results using(uid) group by uid order by score desc,nick limit 100').all()).results
const grade=nick?await db.prepare('select grade from accounts where uid=?').bind(id).first<number>('grade'):null
return Response.json({signed:!!id,external:id.startsWith('supabase:'),grade,nick,data,day,top},{headers:{'Cache-Control':'private, no-store'}})
}
export const POST=GET
