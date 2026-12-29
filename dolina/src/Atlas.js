import { sites } from './FreeMap.js'
// The same terrain samples, actual tree positions and paths drive the field map.
export class Atlas {
  constructor(world) {
    const c = (this.base = document.createElement('canvas'))
    c.width = 960
    c.height = 720
    const g = c.getContext('2d')
    g.fillStyle = '#e0d4b4'
    g.fillRect(0, 0, 960, 720)
    g.save()
    g.scale(3, 3)
    g.translate(120, 120)
    const colors = [
      '#cfd0a3',
      '#c8cb99',
      '#bbc08f',
      '#b6b986',
      '#b6b488',
      '#b6a97e',
      '#af9f78',
      '#ac9575',
      '#a99071',
    ]
    for (let z = -120; z < 120; z++)
      for (let x = -120; x < 200; x++) {
        if (!world.tileAt(x, z)) continue
        const y = world.height(x, z)
        g.fillStyle =
          y < 0
            ? '#709997'
            : colors[Math.min(colors.length - 1, Math.floor(y / 2))]
        g.fillRect(x, z, 1, 1)
        if (
          y > 0 &&
          Math.floor(world.height(x + 1, z) / 3) !== Math.floor(y / 3)
        ) {
          g.fillStyle = '#60493129'
          g.fillRect(x, z, 0.42, 1)
        }
      }
    g.fillStyle = '#38533966'
    for (const o of world.props)
      if (o.crown) {
        g.beginPath()
        g.moveTo(o.x, o.z - 1.6)
        g.lineTo(o.x + 1, o.z + 0.9)
        g.lineTo(o.x - 1, o.z + 0.9)
        g.fill()
      }
    g.strokeStyle = '#79664e'
    g.lineWidth = 0.72
    for (const [a, b] of world.edges) {
      g.beginPath()
      g.moveTo(...a)
      g.lineTo(...b)
      g.stroke()
    }
    g.setLineDash([2, 1])
    g.lineWidth = 1.15
    g.strokeStyle = '#9b623d'
    for (const path of world.trails) {
      g.beginPath()
      for (const v of path) g.lineTo(...v)
      g.stroke()
    }
    g.restore()
    g.fillStyle = '#5c513c'
    g.textAlign = 'center'
    g.font = 'italic 30px Georgia'
    g.fillText('Еловый', 831, 92)
    g.fillText('перевал', 831, 126)
    g.fillText('Тихая долина', 837, 610)
    g.font = 'bold 27px Arial'
    g.fillText('С', 840, 180)
    g.beginPath()
    g.moveTo(840, 192)
    g.lineTo(855, 227)
    g.lineTo(840, 219)
    g.lineTo(825, 227)
    g.fill()
  }
  draw(canvas, s, p, yaw) {
    canvas.width = 960
    canvas.height = 720
    const g = canvas.getContext('2d')
    g.drawImage(this.base, 0, 0)
    g.font = 'bold 26px Arial'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.strokeStyle = '#fff4ce'
    g.lineWidth = 4
    Object.keys(sites).forEach((id, i) => {
      const { x, z } = sites[id],
        u = (x + 120) * 3,
        v = (z + 120) * 3
      g.fillStyle =
        s.focus === id
          ? '#a44120'
          : s.visited.includes(id)
            ? '#335948'
            : '#746650'
      g.beginPath()
      g.arc(u, v, 20, 0, Math.PI * 2)
      g.fill()
      g.stroke()
      g.fillStyle = '#fff7e0'
      g.fillText(i + 1, u, v + 1)
    })
    g.save()
    g.translate((p.x + 120) * 3, (p.z + 120) * 3)
    g.rotate(yaw)
    g.fillStyle = '#233e5c'
    g.beginPath()
    g.moveTo(0, -20)
    g.lineTo(13, 14)
    g.lineTo(0, 9)
    g.lineTo(-13, 14)
    g.closePath()
    g.stroke()
    g.fill()
    g.restore()
  }
}
