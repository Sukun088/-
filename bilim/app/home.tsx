'use client'
import Access,{Grade} from './access'
import {api,auth} from './client'
import Exam from './exam'
import {useState,useEffect,useRef} from 'react'
import {BookOpen,Shapes,Calculator,Languages,Atom,FlaskConical,Leaf,Globe2,Landmark,GraduationCap,Trophy,ChartNoAxesColumn,House,Play,X,UserRound,Check,CircleX,LibraryBig,ChevronRight,Menu,Clock3} from 'lucide-react'
import {names,bank,pick,subjects,meta} from './questions'
const icons=[Calculator,Shapes,BookOpen,Languages,Atom,FlaskConical,Leaf,Globe2,Landmark]
const colors=['#7060e9','#f28a27','#168bcf','#da5c95','#2974e9','#009e85','#65a32c','#9761dd','#bf7624']
const nav=['Главная|Башкы бет','Тесты|Тесттер','Мой прогресс|Жетишкендиктерим','Рейтинг|Рейтинг','Экзамен|Сынак']
type Row={topic:number,best:number,last:number,day:string}
type Profile={external?:boolean,grade?:number,signed:boolean,nick:string,data:Row[],top:{nick:string,score:number}[]}
export default function Home({login,logout}:{login:string,logout:string}){
const [k,K]=useState(false),[tab,T]=useState(0),[filter,F]=useState(0),[modal,M]=useState(''),[menu,U]=useState(false),[topic,S]=useState(0),[ans,A]=useState<number[]>([]),[idx,I]=useState(0),[error,E]=useState(''),[busy,B]=useState(false),[p,P]=useState<Profile>({signed:false,nick:'',data:[],top:[]}),[guest,G]=useState<Record<number,number[]>>({})
const [sub,D]=useState(-1),[lang,L]=useState(''),[src,R]=useState(''),[status,H]=useState(''),[query,Q]=useState('')
const [loaded,loadedSet]=useState(false)
const dialog=useRef<HTMLDialogElement>(null)
const t=(s:string)=>pick(s,k),q=bank[topic][idx],score=(i:number,a:number[])=>bank[i].filter((x,j)=>x[5]===a[j]).length
async function sync(body?:any){
B(true);E('')
try{
let r=await api('/api',body)
if(!r.ok){E(r.status===409?'Псевдоним занят|Бул ат бош эмес':'Не удалось загрузить данные. Повтори попытку.|Маалымат жүктөлгөн жок. Кайра аракет кыл.');return}
let x=await r.json() as Profile;P(x)
if(!body&&x.signed&&location.search.includes('join=1')){
 if(!x.nick)M('profile');else go(2)
}
if(body&&'grade' in body&&!body.name)M('')
if(body?.name){for(const [i,a] of Object.entries(guest))await sync({topic:+i,answers:a});M('');go(2)}
return true
}catch{E('Ошибка соединения|Байланыш катасы')}finally{B(false);loadedSet(true)}
}
useEffect(()=>{if(location.hash==='#exam')T(4);if(['#materials','#tests'].includes(location.hash))T(1);K(localStorage.lang==='ky');sync();const subscription=auth?.onAuthStateChange((event)=>{if(event==='PASSWORD_RECOVERY')M('recovery')});return ()=>subscription?.data.subscription.unsubscribe()},[])
useEffect(()=>{if(dialog.current)dialog.current.scrollTop=0},[idx,modal]);useEffect(()=>{if(modal)dialog.current?.showModal();else dialog.current?.close()},[modal])
const rows=p.nick?p.data:Object.entries(guest).map(([i,a])=>({topic:+i,best:score(+i,a),last:score(+i,a),day:''}))
const best=(i:number)=>rows.find(r=>r.topic===i)?.best
const points=rows.reduce((n,r)=>n+r.best*10,0)
function start(i:number){S(i);I(0);A([]);M('test')}
function go(i:number){history.replaceState(null,'',i===1?'/#tests':i===4?'/#exam':'/');T(i);U(false);F(0);reset();window.scrollTo(0,0);if(i===3)sync()}
async function finish(){
if(p.nick){if(!await sync({topic,answers:ans}))return}
else if(score(topic,ans)>=(best(topic)??0))G({...guest,[topic]:ans})
M('done')
}
const size=bank[topic].length
function reset(){D(-1);L('');R('');H('');Q('')}
function selectSubject(i:number){go(1);D(i)}
const list=meta.map((m,i)=>({...m,i})).filter(({i,subject,title,source,lang:l})=>
(sub<0||subject===sub)&&l.includes(lang)&&(!src||src===source)&&
(!status||(status==='new'?best(i)==null:status==='retry'?best(i)!=null&&best(i)!<bank[i].length:best(i)===bank[i].length))&&
[subjects[subject],title,source,...bank[i].map(q=>q[0])].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
const profile=()=>M('profile')
return <>
<header><div className="wrap bar">
<button className="brand" onClick={()=>go(0)}><GraduationCap size={39} strokeWidth={2.5}/>Билим</button>
<nav className={menu?'open':''}>{nav.map((label,i)=>{const Icon=[House,LibraryBig,ChartNoAxesColumn,Trophy,BookOpen][i];return <button key={i} className={tab===i?'active':''} onClick={()=>go(i)}><Icon size={19}/>{t(label)}</button>})}</nav>
<button className="lang" onClick={()=>{L('');localStorage.lang=k?'ru':'ky';K(!k)}}><Globe2 size={18}/>{k?'КЫР':'РУС'}</button>
<button className="primary account" onClick={profile}><UserRound size={18}/>{p.nick||t(p.signed?'Регистрация|Катталуу':'Войти|Кирүү')}</button>
<button className="mobile" onClick={()=>U(!menu)} aria-label="Меню"><Menu/></button>
</div></header>
<main className="wrap">
{error&&!modal&&<button onClick={()=>sync()}>{t(error)}</button>}
{tab===0&&<section className="hero">
<div className="badge"><GraduationCap size={18}/>{t('Бесплатно для школьников Кыргызстана|Кыргызстандын окуучулары үчүн акысыз')}</div>
<h1>{t('Подготовка к |ЖРТга ')}<em>{k?'даярдык':'ОРТ'}</em></h1>
<p>{t('Решай задания, разбирай ошибки и следи за своим прогрессом.|Тапшырмаларды аткар, каталарыңды талда жана жетишкендиктериңе көз сал.')}</p>
<button className="primary big" onClick={()=>start(list.find(x=>best(x.i)!==bank[x.i].length)?.i??0)}><Play fill="currentColor" size={17}/>{t('Начать тренировку|Машыгууну баштоо')}</button>
</section>}
{(tab===0||tab===2||tab===4)&&(loaded?<Exam key={p.nick||'guest'} account={p.nick?'nick-'+p.nick:'guest'} k={k} open={tab===4} show={()=>go(4)}/>:<p>…</p>)}
{tab===4?null:tab===1?<section className="catalog">
<h2>{t('Тесты по предметам|Предметтер боюнча тесттер')}</h2>
<div className="filters">
<input placeholder={t('Найти тему или задание|Теманы же тапшырманы издөө')} aria-label={t('Поиск|Издөө')} value={query} onChange={e=>Q(e.target.value)}/>
<select aria-label={t('Предмет|Предмет')} value={sub} onChange={e=>D(+e.target.value)}><option value={-1}>{t('Все предметы|Бардык предметтер')}</option>{subjects.map((v,i)=><option key={i} value={i}>{t(v)}</option>)}</select>
<select aria-label={t('Язык теста|Тесттин тили')} value={lang} onChange={e=>{L(e.target.value);if(e.target.value)K(e.target.value==='KY')}}><option value="">{t('Все языки|Бардык тилдер')}</option><option value="RU">Русский</option><option value="KY">Кыргызча</option></select>
<select aria-label={t('Источник|Булак')} value={src} onChange={e=>R(e.target.value)}><option value="">{t('Все сборники|Бардык жыйнактар')}</option>{Array.from(new Set(meta.map(m=>m.source))).sort((a,b)=>a.localeCompare(b,'ru',{numeric:true})).map(v=><option key={v}>{v}</option>)}</select>
<select aria-label={t('Статус|Абал')} value={status} onChange={e=>H(e.target.value)}><option value="">{t('Все статусы|Баары')}</option><option value="new">{t('Не пройдены|Өтүлө элек')}</option><option value="retry">{t('С ошибками|Каталары бар')}</option><option value="ok">{t('Без ошибок|Катасыз')}</option></select></div>
<div className="section"><strong>{t('Тестов|Тесттер')} · {list.length} &nbsp; {t('Заданий|Тапшырмалар')} · {list.reduce((n,m)=>n+bank[m.i].length,0)}</strong><button className="link" onClick={reset}>{t('Сбросить фильтры|Чыпкаларды тазалоо')}</button></div>
{!list.length&&<p>{t('По этим условиям тестов нет. Измени фильтры.|Тест табылган жок. Чыпкаларды өзгөрт.')}</p>}
{subjects.map((v,j)=>{const items=list.filter(m=>m.subject===j),Icon=icons[j];return items.length>0&&<section key={j}><h3><Icon color={colors[j]}/> {t(v)}</h3><div className="grid">{items.map(({i,title,source,lang:l})=><button className="card quiz" key={i} onClick={()=>start(i)}><small>{source} · {l}</small><strong>{t(title)}</strong><small>{t('Заданий|Тапшырмалар')} · {bank[i].length} {best(i)!=null&&(' · '+t('Рекорд|Мыктысы')+' '+best(i)+'/'+bank[i].length)}</small></button>)}</div></section>})}
<p className="note">{t('Авторские тренировки по мотивам пособий. Номера сборников обозначают источник темы.|Жыйнактардын негизинде түзүлгөн машыгуулар. Номерлер теманын булагын көрсөтөт.')}</p></section>:tab===0?<><div className="section"><h2>{t('Предметы|Предметтер')}</h2>
<div className="tabs">{['Все|Баары','Основной тест|Негизги тест','Предметные тесты|Предметтик тесттер'].map((f,i)=><button className={filter===i?'selected':''} key={i} onClick={()=>F(i)}>{t(f)}</button>)}</div></div>
<div className="grid">{subjects.map((name,i)=>{const Icon=icons[i],items=meta.filter(m=>m.subject===i);return (!filter||filter===(i<4?1:2))&&<button className="card" key={i} onClick={()=>selectSubject(i)}>
<span className="tile" style={{background:colors[i]+'17',color:colors[i]}}><Icon size={30}/></span>
<span><strong>{t(name)}</strong><small>{t('Тестов|Тесттер')} · {items.length} &nbsp; {t('Заданий|Тапшырмалар')} · {bank.reduce((n,b,j)=>n+(meta[j].subject===i?b.length:0),0)}</small></span><ChevronRight size={18}/></button>})}</div>
<p className="note">{t('Тренировочные задания по темам ОРТ|Машыгуу үчүн үлгүлөр • ЖРТнын расмий тапшырмалары эмес')}</p></>:<section className="panel">
<h2>{t(nav[tab])}</h2>
{tab===2?<><h3>{points} {t('очков|упай')} · {rows.length}/{bank.length} {t('тестов|тест')}</h3><progress value={points} max={bank.flat().length*10}/>
{rows.length===0&&<p>{t('Пройди первую тренировку, чтобы увидеть результаты.|Жыйынтыгыңды көрүү үчүн биринчи машыгууну бүтүр.')}</p>}
{rows.map(r=><button key={r.topic} className="row" onClick={()=>start(r.topic)}>{t(subjects[meta[r.topic].subject])} · {t(meta[r.topic].title)} · {meta[r.topic].source}<span>{t('Лучший результат|Мыкты жыйынтык')} {r.best}/{bank[r.topic].length}</span></button>)}
<button className="primary" onClick={()=>go(1)}>{t('Выбрать предмет|Предметти тандоо')}</button></>:<>
<p>{t('Топ-100 участников. За каждый верный ответ даётся 10 очков. Засчитывается лучший результат по каждому тесту. Это не баллы ОРТ.|Алдыңкы 100 катышуучу. Ар бир туура жоопко 10 упай берилет. Ар бир бөлүмдүн эң жакшы жыйынтыгы эсептелет. Бул ЖРТнын упайлары эмес.')}</p>
{!p.top.length&&<h3>{t('Пока нет результатов|Азырынча жыйынтык жок')}</h3>}
{p.top.map((r,i)=><div className="row" key={i}><strong>{i+1}. {r.nick}</strong><span>{r.score} {t('очков|упай')}</span></div>)}</>}
{!p.nick&&<p><button className="link" onClick={profile}>{t('Создать профиль|Профиль түзүү')}</button> · {t('Гостевые результаты хранятся до перезагрузки страницы.|Коноктун жыйынтыктары барак жаңырганга чейин сакталат.')}</p>}
</section>}
</main>
<dialog ref={dialog} onCancel={()=>M('')}><button aria-label="Закрыть" className="close" onClick={()=>M('')}><X/></button>
{modal==='external'?<><h2>{t('Другой аккаунт|Башка аккаунт')}</h2><p>{t('У нового аккаунта будет отдельный прогресс.|Жаңы аккаунттун жетишкендиктери өзүнчө сакталат.')}</p><Access t={t} login={login} recovery={false} done={async body=>{const ok=await sync(body);if(ok&&!body)location.replace('/?join=1');return ok}}/></>:modal==='recovery'?<Access t={t} login={login} recovery done={sync}/>:modal==='profile'?(p.nick?<><h2>{p.nick}</h2><p>{points} {t('очков|упай')}</p><form className="accountEdit" onSubmit={e=>{e.preventDefault();const grade=Number(new FormData(e.currentTarget).get('grade'));sync({grade:grade||null})}}><Grade t={t} grade={p.grade}/><button disabled={busy} className="primary">{t('Сохранить класс|Классты сактоо')}</button></form>{p.external?<button className="link" onClick={async()=>{await auth?.signOut({scope:'local'});location.replace('/')}}>{t('Выйти|Чыгуу')}</button>:<form method="post" action={logout}><button name="action" value="logout">{t('Выйти из демо|Демодон чыгуу')}</button></form>}</>:<>
<h2>{t('Профиль ученика|Окуучунун профили')}</h2>
<p>{t('Профиль сохраняет прогресс. В рейтинге видны псевдоним и очки.|Профиль жыйынтыктарды сактайт. Рейтингде лакап ат жана упайлар көрүнөт.')}</p>
{p.signed?<form onSubmit={e=>{e.preventDefault();sync({name:new FormData(e.currentTarget).get('nick'),grade:Number(new FormData(e.currentTarget).get('grade'))||undefined})}}><label>{t('Псевдоним без настоящего имени|Чыныгы ысымсыз лакап ат')}<input required name="nick" minLength={3} maxLength={20} pattern="[а-яА-ЯёЁҮүӨөҢңa-zA-Z0-9_]{3,20}" placeholder="Bars_2027"/></label><Grade t={t}/><button disabled={busy} className="primary">{t('Зарегистрироваться|Катталуу')}</button></form>:<Access t={t} login={login} recovery={false} done={async body=>{const ok=await sync(body);if(ok&&!body){const next=await (await api('/api')).json() as Profile;if(next.nick){M('');go(2)}else M('profile')}return ok}}/>}</>):modal==='test'?<>
<strong>{t(meta[topic].title)} · {idx+1}/{size}</strong><progress value={idx+1} max={size}/>
<h3>{t(String(q[0]))}</h3>
{q.slice(1,5).map((a,j)=><button className={'option '+(ans[idx]==null?'':j===q[5]?'yes':j===ans[idx]?'no':'')} key={j} disabled={ans[idx]!=null} onClick={()=>A([...ans,j])}>{t(String(a))}{ans[idx]!=null&&(j===q[5]?<Check/>:ans[idx]===j?<CircleX/>:null)}</button>)}
{ans[idx]!=null&&<><p>{t(ans[idx]===q[5]?'Верно!|Туура!':'Ошибка.|Ката.')} {t(String(q[6]))}</p><button className="primary" disabled={busy} onClick={()=>idx<size-1?I(idx+1):finish()}>{t(idx<size-1?'Далее|Кийинки':'Завершить|Аяктоо')}</button></>}</>:modal==='done'?<>
<Trophy color="#ed9916" size={44}/><h2>{t('Результат|Жыйынтык')} {score(topic,ans)}/{size}</h2>
<p>{t(meta[topic].title)} · {score(topic,ans)*10} {t('очков|упай')}</p>
<button className="primary" onClick={()=>{M('');if(tab!==1)selectSubject(meta[topic].subject)}}>{t('К тестам|Тесттерге')}</button> <button className="link" onClick={()=>start(topic)}>{t('Повторить|Кайталоо')}</button>
{!p.nick&&<p><button className="link" onClick={profile}>{t('Создать профиль для сохранения|Сактоо үчүн профиль түзүү')}</button></p>}</>:null}
{modal==='profile'&&p.signed&&!p.external&&auth&&<p><button className="link" onClick={()=>M('external')}>{t('Другие способы входа|Башка кирүү жолдору')}</button></p>}
{modal==='profile'&&p.external&&!p.nick&&<button className="link" onClick={async()=>{await auth?.signOut({scope:'local'});location.replace('/')}}>{t('Выйти|Чыгуу')}</button>}
{error&&<p>{t(error)}</p>}</dialog></>}
