import {enabled,provider} from '../../provider'
export const dynamic='force-dynamic'
export async function GET(){
 if (!enabled) return Response.json({email:false,signup:false,google:false})
 try{
 const res=await fetch(provider.url+'/auth/v1/settings',{headers:{apikey:provider.key},cache:'no-store',signal:AbortSignal.timeout(6000)})
 if(!res.ok)throw Error()
 const settings=await res.json() as {disable_signup?:boolean,external?:{google?:boolean,email?:boolean},mailer_autoconfirm?:boolean}
 const email=settings.external?.email===true
 return Response.json({email,signup:email&&!settings.disable_signup&&(settings.mailer_autoconfirm===true||provider.recovery),google:settings.external?.google===true},{headers:{'Cache-Control':'no-store'}})
 }catch{return Response.json({email:false,signup:false,google:false},{headers:{'Cache-Control':'no-store'}})}
}
