'use client'
import {useState,useEffect} from 'react'
import {auth} from './client'
import {provider} from './provider'
export function Grade({t,grade}:{t:(s:string)=>string,grade?:number}){
return <label>{t('Класс|Класс')}<select name="grade" defaultValue={grade||''}><option value="">{t('Не указывать|Көрсөтпөө')}</option>{[7,8,9,10,11,12].map(n=><option key={n}>{n}</option>)}</select></label>
}
export default function Access({t,login,recovery,done}:{t:(s:string)=>string,login:string,recovery:boolean,done:(x?:any)=>Promise<any>}){
const [mode,set]=useState(recovery?'change':'login'),[msg,M]=useState(''),[pending,P]=useState(false)
const [methods,update]=useState<{email:boolean,google:boolean,signup:boolean}>()
useEffect(()=>{fetch('/api/methods',{cache:'no-store'}).then(r=>r.json()).then(v=>update(v as {email:boolean,signup:boolean,google:boolean})).catch(()=>update({email:false,signup:false,google:false}))},[])
const signup=mode==='signup',change=mode==='change',reset=mode==='reset'
function choose(v:string){set(v);M('')}
if(!auth)return <form method="post" action={login}><p>{t('Демо без пароля. После выхода доступ к этому профилю пропадёт.|Сырсөзсүз демо. Чыккандан кийин бул профилге кайра кире албайсыз.')}</p><button className="primary">{t('Создать демопрофиль|Демо профиль түзүү')}</button></form>
return <div className="access">
{!methods&&!change&&<p>{t('Проверяем способы входа…|Кирүү жолдорун текшерүү…')}</p>}
{!change&&methods?.signup&&<div className="tabs"><button className={!signup&&!reset?'selected':''} onClick={()=>choose('login')}>{t('Вход|Кирүү')}</button><button className={signup?'selected':''} onClick={()=>choose('signup')}>{t('Регистрация|Катталуу')}</button></div>}
{(change||methods?.signup)&&<form onSubmit={async e=>{
e.preventDefault();if(!auth||pending)return
const f=new FormData(e.currentTarget),email=String(f.get('email')||'').trim(),password=String(f.get('password')||''),name=String(f.get('nick')||''),grade=Number(f.get('grade'))||undefined
P(true);M('')
try{
if(reset){
 const {error}=await auth.resetPasswordForEmail(email,{redirectTo:location.origin+'/?reset=1'})
 if(error)throw error
 M(t('Если аккаунт существует, проверь почту.|Аккаунт бар болсо, почтаңды текшер.'));return
}
if(change){const {error}=await auth.updateUser({password});if(error)throw error;location.replace('/?join=1');return}
if(signup&&methods?.signup){
 const {data,error}=await auth.signUp({email,password,options:{emailRedirectTo:location.origin+'/?join=1'}})
 if(error)throw error
 if(!data.session){M(t('Проверь почту, чтобы подтвердить регистрацию.|Катталууну ырастоо үчүн почтаңды текшер.'));return}
 if(!await done({name,grade}))await done()
}else{const {error}=await auth.signInWithPassword({email,password});if(error)throw error;await done()}
}catch{M(t('Не удалось выполнить запрос. Проверь данные и попробуй снова.|Маалыматты текшерип, кайра аракет кыл.'))}finally{P(false)}
}}>
{signup&&<><label>{t('Псевдоним без настоящего имени|Чыныгы ысымсыз лакап ат')}<input name="nick" required pattern="[а-яА-ЯёЁҮүӨөҢңa-zA-Z0-9_]{3,20}" placeholder="Bars_2027"/></label><Grade t={t}/></>}
{!change&&<label>Email<input type="email" name="email" required autoComplete="email"/></label>}
{!reset&&<label>{t(change||signup?'Новый пароль, от 10 символов|Жаңы сырсөз, кеминде 10 белги':'Пароль|Сырсөз')}<input name="password" required minLength={change||signup?10:1} type="password" autoComplete={change||signup?'new-password':'current-password'}/></label>}
{signup&&!provider.recovery&&<p>{t('Запомни пароль. Восстановление по почте пока недоступно.|Сырсөздү эстеп кал. Почта аркылуу калыбына келтирүү азырынча жеткиликсиз.')}</p>}
<button className="primary" disabled={pending}>{t(reset?'Отправить ссылку|Шилтеме жөнөтүү':change?'Сохранить пароль|Сырсөздү сактоо':signup?'Создать аккаунт|Катталуу':'Войти|Кирүү')}</button>
</form>}
{msg&&<p role="status">{msg}</p>}
{!change&&<>{provider.recovery&&methods?.email&&!reset&&!signup&&<button onClick={()=>choose('reset')}>{t('Забыли пароль?|Сырсөздү унуттуңбу?')}</button>}
{methods?.google&&<button className="option" onClick={async()=>{const res=await auth!.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+'/?join=1'}});if(res.error)M('Google · '+t('Ошибка входа|Кирүү катасы'))}}>{t('Войти через Google|Google аркылуу кирүү')}</button>}
{methods&&!methods.email&&!methods.google&&<p>{t('Вход недоступен|Кирүү жеткиликсиз')}</p>}</>}
</div>}
