'use client'
import {api} from './client'
import {useEffect,useMemo,useState,useRef} from 'react'
import {Clock3,Target,Flag} from 'lucide-react'
import {mins,labels,paper} from './examData'
import {pick} from './questions'
type Attempt={seed:number,ky:boolean,part:number,index:number,end:number,answers:Record<number,number>,marks:Record<number,boolean>}
type State={target:number,points?:number,run?:Attempt,last?:Attempt,best?:number}
export function advance(run:Attempt,now:number){
 let r=run
 while(r.part<5&&r.end<=now){const part=r.part+1;r={...r,part,index:0,end:r.end+(mins[part]||0)*60000}}
 return r
}
export default function Exam({k,account,open,show}:{k:boolean,account:string,open:boolean,show:()=>void}){
 const key='bilim-ort-v1:'+account
 const [abort,J]=useState(false)
 const [s,S]=useState<State>({target:140}),[ready,B]=useState(false),[now,N]=useState(Date.now),[ask,A]=useState(false),[edit,E]=useState(false),[result,R]=useState(false),[warning,W]=useState(false)
 const r=s.run,last=s.last,current=r||last,ky=current?.ky??k,t=(x:string)=>pick(x,open&&r?ky:k)
 const parts=useMemo(()=>paper(ky,current?.seed||1),[ky,current?.seed])
 const score=(a:Attempt)=>parts.flat().filter((q,i)=>q.correct===a.answers[i]).length
 const cloud=account!=='guest',revision=useRef<number|undefined>(undefined),pending=useRef(Promise.resolve())
 const [failed,fail]=useState(false)
 function persist(value:State){try{localStorage.setItem(key,JSON.stringify(value))}catch{W(true)}}
 function upload(value:State){
 if(!cloud||value.run)return
 pending.current=pending.current.then(async()=>{
 if(revision.current===undefined){fail(true);return}
 try{
 const res=await api('/api/exam',{...value,revision:revision.current})
 if(!res.ok)throw Error()
 const server=await res.json() as {revision:number}
 revision.current=server.revision;fail(false)
 }catch{fail(true)}
 })
 }
 function save(value:State){S(value);persist(value);upload(value)}
 useEffect(()=>{
 let active=true
 async function init(){
 let local:State={target:140}
 try{const data=localStorage.getItem(key);if(data)local=JSON.parse(data)}catch{W(true)}
 if(cloud)try{
 const response=await api('/api/exam');if(!response.ok)throw Error()
 const remote=await response.json() as {exam:State|null,revision:number}
 if(!active)return
 revision.current=remote.revision
 if(remote.exam){local={...remote.exam,run:local.run};persist(local)}
 else if(local.last||local.points!=null||local.target!==140)upload(local)
 }catch{if(active)fail(true)}
 if(active){S(local);B(true)}
 }
 init();return ()=>{active=false}
 },[key])
 useEffect(()=>{if(!r)return
 function watch(e:StorageEvent){if(e.key===key&&e.newValue)S(JSON.parse(e.newValue))}
 const tick=()=>N(Date.now())
 const timer=setInterval(tick,500);window.addEventListener('storage',watch);document.addEventListener('visibilitychange',tick)
 return ()=>{clearInterval(timer);window.removeEventListener('storage',watch);document.removeEventListener('visibilitychange',tick)}},[!!r,key])
 function update(a:Attempt){
 const next=advance(a,Date.now())
 if(next.part!==r?.part){A(false);J(false);if(open)window.scrollTo(0,0)}
 if(next.part===5){save({...s,run:undefined,last:next,best:Math.max(s.best||0,score(next))});R(true)}
 else save({...s,run:next})
 }
 useEffect(()=>{if(r&&r.end<=now)update(r)},[r,now])
 function start(){const time=Date.now();N(time);R(false);A(false);J(false);E(false);save({...s,run:{part:0,index:0,seed:1+Math.floor(Math.random()*2000000000),ky:k,end:time+1800000,answers:{},marks:{}}});window.scrollTo(0,0)}
 useEffect(()=>{if(r&&!open)show()},[!!r,open])
 if(!ready)return null
 const warn=failed?<p role="alert">{t('Синхронизация не удалась. Проверь подключение и войди снова.|Шайкештештирүү ишке ашкан жок. Байланышты текшерип, кайра кир.')}</p>:warning&&<p role="alert">{t('Браузер не сохраняет данные. Не обновляй страницу.|Маалымат сакталбай жатат. Баракты жаңыртпа.')}</p>
 const goal=<div className="goal"><div><strong><Target size={21}/>{t('Цель ОРТ|ЖРТ максаты')} · {s.target} {t('баллов|упай')}</strong><p>{s.points==null?t('Внеси балл с пробного или основного ОРТ.|Сыноо же негизги ЖРТ упайыңды киргиз.'):s.points+' / '+s.target+' · '+(s.points>=s.target?t('Цель достигнута!|Максатка жеттиң!'):t('Осталось|Калды')+' '+(s.target-s.points))}</p><progress value={s.points||0} max={s.target}/></div>
<button className="link" onClick={()=>E(!edit)}>{t(edit?'Закрыть|Жабуу':'Изменить цель и балл|Максат жана упай')}</button>
{edit&&<form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);save({...s,target:Number(f.get('goal')),points:f.get('points')?Number(f.get('points')):undefined});E(false)}}>
<label>{t('Цель в баллах|Максат')}<input type="number" required name="goal" min={1} max={245} defaultValue={s.target}/></label>
<label>{t('Полученный балл ОРТ|Алган упайың')}<input name="points" type="number" min={0} max={245} defaultValue={s.points}/></label><button className="primary">{t('Сохранить|Сактоо')}</button></form>}</div>
 const sec=Math.max(0,Math.ceil(((r?.end||0)-now)/1000))
 const clock=<strong className={'count '+(sec<=300?'red':'')}><Clock3 size={20}/>{String(Math.floor(sec/60)).padStart(2,'0')}:{String(sec%60).padStart(2,'0')}</strong>
 if(!open)return <div className="examStrip">{goal}<button className="primary" onClick={show}>{r?<>{t('Продолжить|Улантуу')} {clock}</>:t('Пробный ОРТ · 3 ч 35 мин|Сыноо ЖРТ · 3 с 35 мүн')}</button>{warn}</div>
 if(!r)return <section className="exam"><h2>{t('Пробный ОРТ|Сыноо ЖРТ')}</h2>{goal}{warn}
 {last&&<article><h3>{t('Последняя попытка|Акыркы аракет')} · {score(last)} / 150</h3>
 <p>{t('Лучший результат|Мыкты жыйынтык')} · {s.best} / 150</p>
 {parts.map((p,i)=><div className="row" key={i}>{t(labels[i])}<b>{p.filter((q,j)=>q.correct===last.answers[30*i+j]).length} / 30</b></div>)}
 <button className="link" onClick={()=>R(!result)}>{t(result?'Скрыть ошибки|Каталарды жашыруу':'Разбор ошибок|Каталарды талдоо')}</button>
 {result&&parts.map((p,i)=><details key={i}><summary>{t(labels[i])} · {30-p.filter((q,j)=>q.correct===last.answers[30*i+j]).length}</summary>{p.map((q,j)=>{const a=last.answers[30*i+j];return a!==q.correct&&<div className="mistake" key={j}><b>{j+1}. {q.title}</b>{q.passage&&<p>{q.passage}</p>}<p>{t('Твой ответ|Сенин жообуң')} · {q.choices[a]??t('Пропуск|Жооп жок')}</p><strong>{t('Верно|Туура')} · {q.choices[q.correct]}</strong></div>})}</details>)}</article>}
 <article><h3>150 {t('заданий|тапшырма')} · 215 {t('минут|мүнөт')} · {k?'Кыргызча':'Русский'}</h3>
 {labels.map((l,i)=><div key={l} className="row">{i+1}. {t(l)}<b>{mins[i]} {t('мин|мүн')}</b></div>)}
 <p>{t('По 30 заданий на этап. Без пауз, подсказок и калькулятора. Время идёт даже при закрытой вкладке. Когда оно истечёт, начнётся следующий этап. Вернуться назад можно только внутри текущего этапа.|Ар бир бөлүктө 30 тапшырма. Тыным, жардам жана калькулятор жок. Барак жабылса да убакыт өтөт. Убакыт бүткөндө кийинки бөлүк башталат. Учурдагы бөлүктүн ичинде гана артка кайтууга болот.')}</p>
 <p>{t('Результат тренировки — число верных ответов. Балл по шкале ОРТ вводится отдельно. Завершённые результаты сохраняются в профиле. Текущая попытка и гостевые данные остаются в браузере. Проходи тест в одной вкладке.|Машыгуунун жыйынтыгы туура жооптордун саны менен көрсөтүлөт. ЖРТ упайы өзүнчө киргизилет. Жыйынтык профилде сакталат. Учурдагы аракет жана коноктун маалыматы браузерде калат. Бир гана баракты колдон.')}</p>
 <button className="primary big" onClick={start}>{t(last?'Начать новую попытку|Кайра баштоо':'Начать экзамен|Сынакты баштоо')}</button></article></section>
 const {part,index,answers,marks}=r,offset=part*30,n=offset+index,items=parts[part],q=items[index],count=items.filter((_,i)=>answers[offset+i]!=null).length
 function change(v:Partial<Attempt>){if(!r)return;if(Date.now()>=r.end){update(r);return}update({...r,...v});if(v.index!=null)window.scrollTo(0,0)}
 function finish(){if(!r)return;if(abort){A(false);J(false);update({...r,part:5});return}update({...r,end:Math.min(r.end,Date.now())})}
 return <section className="exam run" data-live-exam="">{warn}<div className="watch"><div><small>{t('Этап|Бөлүк')} {part+1}/5 · {count}/30 {t('ответов|жооп')}</small><strong>{t(labels[part])}</strong></div>{clock}</div>
 {sec<=300&&<p className="red" role="alert">{t('Осталось не больше пяти минут. Проверь пропуски.|Беш мүнөт же андан аз калды. Жоопторду текшер.')}</p>}
 <div className="examBody"><article><div className="controls"><strong>№ {index+1} / 30</strong><button className="link" aria-pressed={!!marks[n]} onClick={()=>change({marks:{...marks,[n]:!marks[n]}})}><Flag size={18} fill={marks[n]?'orange':'none'}/>{t(marks[n]?'Снять метку|Белгини алуу':'Отметить|Белгилөө')}</button></div>
 {q.passage&&<p className="passage">{q.passage}</p>}
 {part===0&&<p>{t('Сравни величины A и B.|A жана B чоңдуктарын салыштыр.')}</p>}
 <h3>{q.title}</h3>
 {q.choices.map((v,i)=><button key={i} className="option" aria-pressed={answers[n]===i} onClick={()=>change({answers:{...answers,[n]:i}})}><b>{'АБВГД'[i]}</b>{v}</button>)}
 <div className="controls"><button disabled={!index} onClick={()=>change({index:index-1})}>{t('Назад|Артка')}</button><button className="primary" onClick={()=>index===29?A(true):change({index:index+1})}>{t(index===29?'Сдать этап|Бөлүктү бүтүрүү':'Далее|Кийинки')}</button></div>
 </article><article><strong>{t('Лист ответов|Жооп барагы')}</strong><div className="numbers">{items.map((_,i)=><button key={i} onClick={()=>change({index:i})} className={(answers[offset+i]!=null?'filled ':'')+(marks[offset+i]?'flagged ':'')+(i===index?'here':'')}>{i+1}</button>)}</div><p>{t('Пропущено|Жооп жок')} · {30-count}</p><button className="link" onClick={()=>A(true)}>{t(part===4?'Сдать экзамен|Сынакты бүтүрүү':'Сдать этап досрочно|Эрте бүтүрүү')}</button>{part<4&&<div><button className="red" onClick={()=>{J(true);A(true)}}>{t('Завершить весь экзамен|Сынакты толук бүтүрүү')}</button></div>}</article></div>
 {ask&&<div className="shade"><article role="dialog" aria-modal="true"><h3>{t(abort?'Завершить весь экзамен? Все оставшиеся задания будут пропущены.|Сынакты толук бүтүрөсүңбү? Калган тапшырмалар жоопсуз калат.':part===4?'Сдать экзамен?|Сынакты бүтүрөсүңбү?':'Перейти к следующему этапу?|Кийинки бөлүккө өтөсүңбү?')}</h3><p>{t('Без ответа|Жооп жок')} · {abort?150-Object.keys(answers).length:30-count}. {t('Вернуться к этому этапу будет нельзя. Время продолжает идти.|Бул бөлүккө кайтууга болбойт. Убакыт өтүп жатат.')}</p><div className="controls"><button onClick={()=>{A(false);J(false)}}>{t('Вернуться|Кайтуу')}</button><button className="primary" onClick={finish}>{t('Подтвердить|Ырастоо')}</button></div></article></div>}</section>
}
