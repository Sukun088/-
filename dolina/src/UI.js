import { Portrait } from './Portrait.js'
import { skins } from './Skins.js'
import { purchase } from './Profile.js'
import {
  names,
  paths,
  count,
  summits,
  gain,
  baseY,
  top,
  hints,
  challenge,
} from './Course.js'
import { sites, distance, animalsRU } from './FreeMap.js'
import { Atlas } from './Atlas.js'
import { angle } from './math.js'
const el = (id) => document.getElementById(id)
const btn = (id, label, cls = '') =>
  '<button id="' + id + '" class="' + cls + '">' + label + '</button>'
const write = (id, label) => {
  if (el(id).textContent !== String(label)) el(id).textContent = label
}
const format = (n) =>
  [Math.floor(n / 3600), Math.floor(n / 60) % 60, Math.floor(n) % 60]
    .map((k) => String(k).padStart(2, '0'))
    .join(':')
export class UI {
  constructor(g) {
    this.g = g
    this.paper = el('paper')
    el('journal').onclick = () => this.menu()
    el('wallet').onclick = () => this.menu(1)
    el('return').onclick = () => this.retry()
    el('action').onclick = () => g.act()
    for (let i = 0; i < 3; i++) el('lane' + i).onclick = () => this.select(i)
    document.addEventListener('keydown', (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      const k = e.code
      if (g.input.modal) {
        if (['Escape', 'KeyM', 'KeyB', 'KeyJ'].includes(k)) {
          e.stopPropagation()
          this.close()
        }
        return
      }
      if (g.input.paused) return
      if (k === 'KeyM' || k === 'KeyJ') this.menu(g.free ? 2 : 0)
      if (k === 'KeyB') this.menu(1)
      if (k === 'KeyE') g.act()
      if (k === 'KeyR') this.retry()
      if (/^Digit[123]$/.test(k)) this.select(+k.slice(-1) - 1)
    })
  }
  retry() {
    if (this.g.out > 0 || this.g.input.paused || this.g.completed) return
    if (!this.g.free && !this.g.player.grounded)
      return this.toast('Сначала приземлись', 700)
    this.g.respawn()
    this.toast('Возврат на старт участка', 1000)
  }
  select(k) {
    const g = this.g
    if (
      g.free ||
      g.input.paused ||
      g.completed ||
      g.cp === count ||
      !g.player.on?.deck ||
      g.player.on.n !== g.cp
    )
      return
    g.lane = k
    g.respawn()
  }
  toast(label, delay = 2200) {
    clearTimeout(this.clear)
    write('toast', label)
    el('toast').style.opacity = 1
    this.clear = setTimeout(() => (el('toast').style.opacity = 0), delay)
  }
  pop() {
    el('wallet').animate?.(
      [{ transform: 'scale(1.14)' }, { transform: 'scale(1)' }],
      240,
    )
  }
  flash() {
    el('hurt').animate?.([{ opacity: 1 }, { opacity: 0 }], 500)
  }
  open(html) {
    const i = this.g.input
    i.reset()
    i.paused = i.modal = true
    document.exitPointerLock?.()
    el('overlay').hidden = false
    this.paper.className = 'book'
    this.paper.innerHTML = btn('x', '×') + html
    this.paper.scrollTop = 0
    el('x').ariaLabel = 'Закрыть'
    el('x').onclick = () => this.close()
  }
  close() {
    const g = this.g
    g.input.reset()
    g.input.paused = g.input.modal = false
    el('overlay').hidden = true
    this.paper.replaceChildren()
    if (g.completed && g.s.level === 4) {
      g.completed = false
      g.respawn()
    }
    g.save()
  }
  finish() {
    const g = this.g
    if (g.s.level < 4) {
      const next = g.s.level + 1
      this.toast('Портал · ' + names[next], 2350)
      g.switchTo(next)
      return
    }
    this.open(
      '<div class="eyebrow">5 из 5 · Финиш</div><h2>Все трассы пройдены!</h2><p>Ты пересёк пять порталов и получил золотую нашивку. Можно вернуться за пропущенными монетами.</p><div class="strip"><span>' +
        format(g.s.seconds.reduce((a, b) => a + b, 0)) +
        '</span><span>' +
        Object.keys(g.s.taken).length +
        ' монет собрано</span><span>Падений · ' +
        g.s.falls +
        '</span></div>' +
        btn('tracks', 'К трассам', 'primary'),
    )
    el('tracks').onclick = () => {
      g.completed = false
      g.respawn()
      this.menu()
    }
  }
  menu(tab = 0) {
    const g = this.g,
      s = g.s
    if (g.out > 0 || g.completed) return
    const nav = ['Трассы', 'Скины', 'Долина', 'Правила']
    this.open(
      '<div class="tabbar">' +
        nav
          .map((v, i) => btn('tab' + i, v, i === tab ? 'selected' : ''))
          .join('') +
        '</div><div id="content"></div>',
    )
    nav.forEach((_, i) => (el('tab' + i).onclick = () => this.menu(i)))
    const area = el('content')
    if (tab === 0) {
      area.innerHTML =
        '<div class="eyebrow">К вершинам · ' +
        s.bank +
        ' монет</div><div id="levels">' +
        names
          .map((name, i) =>
            btn(
              'course' + i,
              '<strong>0' +
                (i + 1) +
                '　' +
                name +
                ' · ' +
                top(i) +
                ' м' +
                '</strong><span>' +
                (i > s.open
                  ? 'Закрыто'
                  : s.progress[i] +
                    ' / ' +
                    count +
                    '　·　' +
                    format(s.seconds[i])) +
                '</span>',
              !g.free && s.level === i ? 'focus' : '',
            ),
          )
          .join('') +
        '</div><small>' +
        (g.saved
          ? 'Сохраняется последний открытый флаг каждой трассы.'
          : 'Браузер запретил сохранение. Не закрывай вкладку.') +
        ' Следующая трасса открывается через портал.</small>' +
        btn('free', 'Свободная прогулка по долине') +
        (s.progress[s.level]
          ? btn('repeat', 'Пробежать заново · ' + names[s.level])
          : '')
      names.forEach((_, i) => {
        el('course' + i).disabled = i > s.open
        el('course' + i).onclick = () => g.switchTo(i)
      })
      el('free').onclick = () => g.switchTo(-1)
      if (el('repeat')) el('repeat').onclick = () => g.switchTo(s.level, true)
    } else if (tab === 1) {
      let id = s.outfit,
        yaw = 0.46
      area.innerHTML =
        '<div id="wardrobe"><div><canvas id="model"></canvas>' +
        btn('rotate', 'Повернуть') +
        '</div><div><div class="eyebrow" id="balance"></div><div id="skins">' +
        skins
          .map(([name, , color], i) =>
            btn('skin' + i, '<i style="background:' + color + '"></i>' + name),
          )
          .join('') +
        '</div>' +
        btn('buy', '', 'primary') +
        '</div></div><small>Монеты на трассах собираются один раз. Купленный скин остаётся в гардеробе.</small>'
      this.portrait ??= new Portrait(g.renderer, g.world)
      const show = () => {
        this.portrait.paint(
          el('model'),
          'player',
          { outfit: id, done: s.done },
          yaw,
        )
        write('balance', 'Баланс · ' + s.bank + ' монет')
        skins.forEach((_, i) =>
          el('skin' + i).classList.toggle('selected', i === id),
        )
        const owned = s.owned.includes(id),
          price = skins[id][1]
        write(
          'buy',
          id === s.outfit
            ? 'Надето'
            : owned
              ? 'Надеть'
              : id === 3
                ? 'Найди 3 вида животных'
                : s.bank >= price
                  ? 'Купить за ' + price + ' и надеть'
                  : 'Цена ' + price + ' · не хватает ' + (price - s.bank),
        )
        el('buy').disabled =
          id === s.outfit || (!owned && (id === 3 || s.bank < price))
      }
      skins.forEach(
        (_, i) =>
          (el('skin' + i).onclick = () => {
            id = i
            show()
          }),
      )
      el('rotate').onclick = () => {
        yaw += Math.PI / 2
        show()
      }
      el('buy').onclick = () => {
        if (purchase(s, id)) {
          g.save()
          write('money', s.bank)
          show()
        }
      }
      show()
    } else if (tab === 2) {
      area.innerHTML =
        '<div id="mapgrid"><div><canvas id="atlas"></canvas></div><div><div class="eyebrow">Дневник · ' +
        s.seen.length +
        ' / 3</div><small>' +
        Object.keys(animalsRU)
          .map((id) => (s.seen.includes(id) ? '✓ ' : '○ ') + animalsRU[id])
          .join('　') +
        '</small>' +
        (!g.free
          ? '<p>В долине сохранились озеро, перевал, лесники и животные. Отметь все три вида в дневнике и получи скин «Песчаник».</p>' +
            btn('enter', 'Гулять по долине', 'primary')
          : Object.entries(sites)
              .map(([id, o], i) =>
                btn(
                  id,
                  i +
                    1 +
                    ' · ' +
                    o.name +
                    '<strong>' +
                    (s.visited.includes(id) ? 'Перейти' : 'Отметить') +
                    '</strong>',
                  'dest',
                ),
              )
              .join('')) +
        '</div></div>'
      if (g.free) {
        this.atlas ??= new Atlas(g.world)
        this.atlas.draw(
          el('atlas'),
          { ...s, focus: g.focus },
          g.player,
          g.cam.yaw,
        )
        for (const id in sites) el(id).onclick = () => g.travel(id)
      } else {
        el('atlas').hidden = true
        el('mapgrid').style.display = 'block'
        el('enter').onclick = () => g.switchTo(-1)
      }
    } else {
      area.innerHTML =
        '<h2>Как подняться на вершину</h2><p>На каждой развилке выбери дорожку кнопкой или клавишами 1–3. Разгонись и прыгай у края. В воздухе можно менять направление. Двойная стрелка на телефоне переключает бег.</p><small>Крест — опора провалится через секунду. Две черты — подвижная площадка. Жёлтый лифт поймай внизу и прыгай с него наверху. Зелёная пружина усиливает прыжок. Камера поворачивает за маршрутом при посадке. Красная перекладина отнимает 14 HP. Прыгай через неё или приземляйся у края.</small><small>За падение с высоты больше 3 м теряешь 5 HP за метр сверх порога. Новый флаг возвращает до 15 HP. При нуле здоровья возродишься у флага с полным запасом. Монеты сохраняются.</small><small>M — меню · B — скины · R — к флагу · E — наблюдение в долине · H — интерфейс · P — настройки</small>' +
        btn('sound', 'Звуки · ' + (s.sound ? 'вкл.' : 'выкл.'))
      el('sound').onclick = () => {
        s.sound = !s.sound
        g.sound.unlock()
        g.sound.volume()
        g.save()
        this.menu(3)
      }
    }
  }
  refresh() {
    const g = this.g,
      s = g.s,
      p = g.player,
      c = g.cam
    write(
      'location',
      g.free
        ? 'Свободная прогулка'
        : '0' +
            (s.level + 1) +
            ' / 05 · ' +
            (g.cp === count ? 'Финиш' : summits[s.level]),
    )
    write('place', g.free ? g.world.tileAt(p.x, p.z).zone.name : names[s.level])
    write('money', s.bank)
    write('health', s.hp + ' HP')
    el('hpbar').style.width = s.hp + '%'
    el('hpbar').style.background = s.hp < 30 ? '#f29873' : '#ebae87'
    el('altitude').hidden = g.free
    const deck = !g.free && p.on?.deck && p.on.n === g.cp && g.cp !== count
    el('routes').hidden = !deck
    el('action').hidden = !g.free || !g.observe
    if (g.free && g.observe)
      write('action', 'Записать · ' + animalsRU[g.observe])
    let status = ''
    if (g.free) {
      write('stage', 'Наблюдения   ' + s.seen.length + ' / 3')
      write('watch', 'Долина')
      el('progress').style.width = (s.seen.length / 3) * 100 + '%'
      if (g.focus) {
        const o = sites[g.focus],
          a = angle(c.yaw, Math.atan2(o.x - p.x, p.z - o.z))
        status =
          (Math.abs(a) < 0.26 ? '↑ ' : a < 0 ? '← ' : '→ ') +
          o.name +
          ' · ' +
          Math.round(distance(o, p)) +
          ' м'
      }
    } else {
      const altitude = Math.min(
        top(s.level),
        Math.max(0, Math.round(p.y - baseY[s.level])),
      )
      const part = altitude / gain[s.level]
      write('altitude', '▲  ' + altitude + ' / ' + top(s.level) + ' м')
      for (let j = 0; j < 3; j++) write('route' + j, paths[s.level][j])
      write('stage', 'Флаг   ' + g.cp + ' / ' + count)
      write('watch', format(s.seconds[s.level]))
      el('progress').style.width = (part / count) * 100 + '%'
      if (deck) {
        for (let i = 0; i < 3; i++)
          el('lane' + i).classList.toggle('on', g.lane === i)
        const tip = challenge(s.level, g.cp) || hints[s.level]
        write(
          'takeoff',
          g.input.touchRun
            ? tip
            : matchMedia('(pointer:coarse)').matches
              ? 'Включи бег кнопкой »'
              : 'Shift + W   ·   ' + tip,
        )
      } else if (g.cp === count) status = 'Войди в арку в центре'
      else if (p.on?.mode === 'crack') status = 'Прыгай!'
      else if (p.on?.mode === 'spring') status = 'Пружина · прыгни вверх'
      else if (p.on?.mode === 'lift')
        status = p.on.y > p.on.cy + 0.25 ? 'Прыгай!' : 'Дождись подъёма'
      else if (Math.abs(angle(c.yaw, g.world.bearing)) > 1.48)
        status = 'Развернись к следующему флагу'
    }
    el('advice').hidden = !status
    write('advice', status)
  }
}
