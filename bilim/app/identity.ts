import {cookies} from 'next/headers'
import {enabled,provider} from './provider'
export async function identity(req:Request){
 const token=req.headers.get('X-Bilim-Auth')
 if(!enabled){
   const value=(await cookies()).get('bilim-demo')?.value
   if(value && /^[a-f0-9-]{36}$/.test(value)) return 'demo:'+value
   return
 }
 if(!token)return
 const result=await fetch(provider.url+'/auth/v1/user',{headers:{apikey:provider.key,Authorization:'Bearer '+token},cache:'no-store'})
 if(!result.ok)return
 const user=await result.json() as {id?:string}
 if(user.id)return 'supabase:'+user.id
}
