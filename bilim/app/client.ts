'use client'
import {createClient} from '@supabase/supabase-js'
import {enabled,provider} from './provider'
export const auth=enabled&&typeof window!=='undefined'?createClient(provider.url,provider.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}).auth:null
export async function api(path:string,body?:unknown){
 const headers=new Headers()
 if(auth){const {data,error}=await auth.getSession();if(error)throw error
 if(data.session)headers.set('X-Bilim-Auth',data.session.access_token)}
 if(body)headers.set('Content-Type','application/json')
 return fetch(path,{headers,method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,cache:'no-store'})
}
