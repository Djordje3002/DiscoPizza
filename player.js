'use strict'
const { menu, drinks, isDrink, nameOf, image, money, unit, total, change, restore, shuffle } = Disco
const $ = (selector, node = document) => node.querySelector(selector)
const all = (selector, node = document) => [...node.querySelectorAll(selector)]
const el = (tag, className, text) => {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text) node.textContent = text
  return node
}
const button = (cls, label, run, text) => {
  const b = el('button', cls, text)
  b.setAttribute('aria-label', label)
  b.addEventListener('click', run)
  return b
}
const picture = id => {
  const img = el('img')
  img.alt = ''
  img.src = image(id)
  img.draggable = false
  return img
}
const clamp = (n, low = 0, high = 1) => Math.min(high, Math.max(low, n))
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const compact = matchMedia('(max-width: 800px)')
const easing = 'cubic-bezier(.2,.78,.18,1)'
function animate(node, frames, ms, wait = 0) {
  if (reduce.matches) return
  return node.animate(frames, {duration:ms, easing, delay:wait, fill:'backwards'})
}
const record = $('#record'), spin = $('#spin'), track = $('#track'), arm = $('.arm')
const motion = $('#motion'), catalog = $('.catalog'), cart = $('#cart')
let current = 0, paused = reduce.matches, angle = 0, dragging = null, velocity = 0
let mix = [0,1,2,3], bag = [], tick = 0, last = 0
const memory = 'disco-pizza.bag.v1'
try { bag = restore(localStorage.getItem(memory)) } catch { /* Private browsing can disable storage. */ }

// Measure actual glyph widths so the loudest words still fit the sleeve.
function typeFit() {
  const title = $('h1'), [a,b] = all('span',title)
  const max = $('.hero').clientWidth * (compact.matches ? .82 : .35)
  title.style.fontSize = ''
  if (compact.matches) {
    if (title.offsetWidth > max) title.style.fontSize = (max / title.offsetWidth) + 'em'
    return
  }
  const factor = Math.min(1.14, max / Math.max(a.offsetWidth, b.offsetWidth))
  title.style.setProperty('--width', factor)
  $('.sleeve').style.setProperty('--rays', (a.offsetWidth * factor + .05 * title.offsetHeight) + 'px')
}
function updateTitle() {
  const item = menu[current]
  const parts = item.title.split(' ')
  const title = $('h1')
  title.replaceChildren(...parts.map(part => el('span','',part)))
  title.setAttribute('aria-label',item.title)
  $('#price').textContent = money(item.price)
  $('#number').textContent = '0' + (current + 1)
  $('#description').textContent = item.description
  $('#type').textContent = item.label
  catalog.style.setProperty('--accent',item.color)
  catalog.style.setProperty('--sheet',item.paper)
  all('.pick').forEach((node,i) => node.setAttribute('aria-pressed',i === current))
  typeFit()
}
let swapCount = 0
function choose(next, dir = Math.sign(next - current)) {
  next = (next + menu.length) % menu.length
  if (next === current) return
  const request = ++swapCount
  current = next
  updateTitle()
  const incoming = picture(current)
  incoming.alt = menu[current].title + ' pizza'
  incoming.className = 'pizza'
  const outgoing = track.lastElementChild
  // Only the last requested pie stays mounted after a fast series of skips.
  track.replaceChildren(outgoing, incoming)
  if (reduce.matches) { outgoing.remove(); layout(); return }
  outgoing.getAnimations().forEach(a => a.cancel())
  const exit = animate(outgoing,[
    {opacity:1,transform:'scale(1)'},
    {opacity:0,transform:'rotate('+(dir*120)+'deg) scale(.52)'}
  ],440)
  if (exit) exit.onfinish = () => { if (swapCount === request) outgoing.remove() }
  animate(incoming,[
    {opacity:0,transform:'rotate('+(-dir*125)+'deg) scale(.38)'},
    {opacity:1,transform:'rotate('+(dir*3)+'deg) scale(1.035)',offset:.78},
    {opacity:1,transform:'rotate(0) scale(1)'}
  ],840,65)
  animate(arm,[{},{transform:'rotate(-19deg)',offset:.31},{transform:'rotate(-17deg)',offset:.56},{}],800)
  all('h1 span').forEach((word,i) => animate(word,[
    {opacity:0,translate:(-dir*42)+'px 24px',rotate:(-dir*7)+'deg'},
    {opacity:1,translate:'0px 0px',rotate:'0deg'}
  ],570,60*i))
  animate($('#description'),[{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],430,80)
  animate($('.sticker'),[{rotate:'0deg'},{rotate:'24deg',scale:1.09},{rotate:'0deg'}],780)
  layout()
}
menu.forEach(({title},i) => {
  const pick = button('pick',title,() => choose(i))
  pick.title = title
  pick.append(picture(i))
  $('#tracks').append(pick)
})
$('.prev').onclick = () => choose(current-1,-1)
$('.next').onclick = () => choose(current+1,1)
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') setNav(false)
  if ($('dialog[open]') || e.target.matches('select, input') || window.scrollY > catalog.offsetHeight*.5 || e.altKey || e.metaKey || e.ctrlKey) return
  if (['ArrowLeft','ArrowRight'].includes(e.key)) {
    e.preventDefault()
    const step = e.key === 'ArrowRight' ? 1 : -1
    choose(current + step, step)
  }
})
function setNav(active) {
  $('#nav').classList.toggle('open',active)
  $('#hamburger').setAttribute('aria-expanded',active)
}
$('#hamburger').onclick = () => setNav(!$('#nav').classList.contains('open'))
document.addEventListener('click', e => { if (!e.target.closest('#hamburger')) setNav(false) })
const ribbon = $('.band')
ribbon.replaceChildren()
const repeat = el('div')
repeat.setAttribute('aria-hidden','true')
for (const text of ['Wood fired','Hand stretched','48 hour dough','Mix your slices','Pizza & vinyl']) {
  repeat.append(el('span','',text))
  repeat.insertAdjacentHTML('beforeend','<svg><use href="#spark"/></svg>')
}
for (let i=0; i<5; i++) ribbon.append(repeat.cloneNode(true))

// Rotate about the centre of the record, taking the shorter arc at the ±180° seam.
function bearing(e, d) { return Math.atan2(e.clientY-d.cy, e.clientX-d.cx) * 180 / Math.PI }
record.addEventListener('pointerdown',e => {
  if (!e.isPrimary || e.button !== 0) return
  const rect = record.getBoundingClientRect()
  dragging = {id:e.pointerId, x:e.clientX, y:e.clientY, cx:rect.left + rect.width/2, cy:rect.top + rect.height/2, time:e.timeStamp, arc:0}
  dragging.last = bearing(e,dragging)
  velocity = 0
  record.setPointerCapture(e.pointerId)
})
record.addEventListener('pointermove',e => {
  const d = dragging
  if (e.pointerId !== d?.id) return
  const now = bearing(e,d)
  const diff = (now - d.last + 540) % 360 - 180
  if (Math.abs(diff)<70) {
    d.arc += diff
    angle += diff
    velocity = clamp(diff / Math.max(8,e.timeStamp-d.time),-1.2,1.2)
  }
  d.last = now
  d.time = e.timeStamp
  paint()
})
function drop(e) {
  const d = dragging
  if (e.pointerId !== d?.id) return
  dragging = null
  const dx = e.clientX - d.x, dy = e.clientY - d.y
  if (e.type === 'pointerup' && Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.5 && Math.abs(d.arc)<150) {
    const step = dx<0 ? 1 : -1
    choose(current+step,step)
    velocity = 0
  } else if (e.type !== 'pointerup' || e.timeStamp - d.time > 80 || paused) {
    velocity = 0
  } else if (Math.hypot(dx,dy)<6 && Math.abs(d.arc)<5) {
    velocity = .58
  }
  requestTick()
}
for (const type of ['pointerup','pointercancel','lostpointercapture']) record.addEventListener(type,drop)

// Exactly the same quadrant order is used by the editor, flight and small bag previews.
const positions = ['Top left','Top right','Bottom left','Bottom right']
const x = i => i % 2 ? 1 : -1
const y = i => i < 2 ? -1 : 1
const pieces = mix.map((id,i) => {
  const node = button('quarter',positions[i],() => setPart(i,(mix[i]+1)%menu.length))
  node.style.setProperty('--x', x(i))
  node.style.setProperty('--y', y(i))
  const wrapper = el('div')
  wrapper.append(picture(id))
  node.append(wrapper)
  $('#quarters').append(node)
  const label = el('label'), symbol = el('span','quad'), select = el('select')
  select.setAttribute('aria-label',positions[i]+' quarter')
  symbol.style.setProperty('--from',[270,0,180,90][i]+'deg')
  menu.forEach((item,index) => select.add(new Option(item.title,index)))
  select.value = id
  select.onchange = () => setPart(i,Number(select.value))
  label.append(symbol,select)
  $('#selectors').append(label)
  return { node,wrapper,select }
})
function updateMix() {
  pieces.forEach(({node},i) => node.setAttribute('aria-label',positions[i]+', '+menu[mix[i]].title+'. Change flavour'))
  $('#mix-price').textContent = money(unit(mix))
  $('#packed-pie').replaceChildren(preview(mix))
  $('#box-price').textContent = money(unit(mix))
  $('#order-list').replaceChildren(...mix.map(id => el('li','',menu[id].title)))
}
function setPart(i,id,wait=0) {
  const {wrapper, select} = pieces[i]
  mix[i] = id
  select.value = id
  wrapper.replaceChildren(picture(id))
  animate(wrapper,[
    {translate:(x(i)*16)+'% '+(y(i)*16)+'%',opacity:.2,scale:.91},
    {translate:'0 0',opacity:1,scale:1}
  ],490,wait)
  updateMix()
}
$('#shuffle').onclick = () => shuffle(mix).forEach((id,i) => setPart(i,id,i*65))

// A temporary, non-interactive set of four slices moves between the two platters.
// Both endpoints are measured in document space, even if the visitor scrolls backwards.
const flight = el('div','flight')
flight.setAttribute('aria-hidden','true')
const sprites = mix.map(() => {
  const cell = el('div')
  const from = picture(current), to = picture(0)
  cell.append(from,to)
  flight.append(cell)
  return { cell, from, to }
})
document.body.append(flight)
const vinyl = $('.vinyl'), quarters = $('#quarters'), club = $('.club'), clubImg = $('.club img')
const tag = $('.sticker'), note = $('.spin-note'), stars = $('.sparkles')
let start, end, distance, sceneStart, sceneEnd, view, clubTop, active = true
function centre(node) {
  const r = node.getBoundingClientRect()
  return { x:r.left + r.width/2, y:window.scrollY + r.top + r.height/2, size:r.width }
}
function layout() {
  typeFit()
  view = window.innerHeight
  start = centre(record)
  start.size *= .87
  end = centre(quarters)
  distance = end.y - start.y
  sceneStart = Math.max(0,start.y - view*.30)
  sceneEnd = Math.max(sceneStart + 80, end.y - view*.64)
  clubTop = club.offsetTop
  paint()
  requestTick()
}
function paint() {
  if (!start) return
  const scroll = window.scrollY
  const p = clamp((scroll - sceneStart) / (sceneEnd - sceneStart))
  active = scroll <= sceneStart && !document.hidden && !cart.open
  spin.style.transform = 'rotate('+angle+'deg)'
  const fly = !reduce.matches && p>0 && p<1
  if (fly) {
    const t = p*p*(3-2*p), spread = Math.sin(Math.PI*p)
    const size = (start.size + t*(end.size-start.size))*(1-spread*.25)
    const px = start.x + t*(end.x-start.x) - start.size/2
    const py = start.y + t*distance - start.size/2
    // Freeze the starting angle while scrolling. The scrubbing path must be reversible.
    const twist = (angle % 360 + 360) % 360
    const rotation = twist + (twist > 270 ? 720-twist : 360-twist)*t
    const narrow = compact.matches
    const split = narrow ? Math.sin(Math.PI * clamp((p-.02)/.96)) : 0
    flight.style.width = start.size+'px'
    flight.style.transform = 'translate3d('+px+'px,'+py+'px,0) rotate('+rotation+'deg) scale('+size/start.size+')'
    sprites.forEach(({cell,from,to},i) => {
      if (from.getAttribute('src') !== image(current)) from.src = image(current)
      if (to.getAttribute('src') !== image(mix[i])) to.src = image(mix[i])
      to.style.opacity = clamp((p-.33-i*.04)/.24)
      from.style.opacity = 1-clamp((p-.45-i*.04)/.20)
      // On phones the two platters are stacked. Move slices out to the
      // edges of the screen so they leave the menu controls in the clear.
      const dx = narrow ? x(i)*split*window.innerWidth*.68*start.size/size : 0
      const side = narrow ? 'rotate('+(-rotation)+'deg) translateX('+dx+'px) rotate('+rotation+'deg) ' : ''
      cell.style.transform = side+'translate('+(x(i)*spread*33)+'%,'+(y(i)*spread*33)+'%) rotate('+(spread*x(i)*y(i)*14)+'deg)'
    })
  }
  flight.hidden = !fly
  track.style.opacity = fly ? '0' : '1'
  quarters.style.opacity = fly ? '0' : '1'
  const off = reduce.matches ? 0 : clamp(p*3)
  arm.style.rotate = (-24*off)+'deg'
  note.style.opacity = tag.style.opacity = 1-off
  stars.style.translate = '0 '+(-Math.min(80,scroll*.16))+'px'
  vinyl.style.scale = 1 - off*.13
  if (scroll+view>clubTop) {
    const phase = clamp((scroll+view-clubTop)/(view+club.offsetHeight))
    clubImg.style.translate = '0 '+(reduce.matches ? 0 : 11*(phase-.5))+'%'
  }
}
function frame(time) {
  tick = 0
  const dt = Math.min(42,time - (last || time))
  last = time
  if (!dragging && !paused && active) {
    angle = (angle + dt*(.009+velocity) + 360) % 360
    velocity *= Math.exp(-dt/230)
    spin.style.transform = 'rotate('+angle+'deg)'
    requestTick()
  } else last = 0
}
function requestTick() {
  if (!tick && !paused && active && !dragging) tick = requestAnimationFrame(frame)
}
function togglePause(value) {
  paused = value
  document.body.classList.toggle('paused',paused)
  $('#motion-label').textContent = paused ? 'Spin' : 'Pause spin'
  motion.title = paused ? 'Start rotation' : 'Pause rotation'
  motion.setAttribute('aria-label',motion.title)
  if (paused) velocity = 0
  requestTick()
}
motion.onclick = () => togglePause(!paused)
reduce.addEventListener('change',() => { togglePause(reduce.matches); layout() })
let pending = false
function scrollPaint() {
  if (pending) return
  pending = true
  requestAnimationFrame(() => { pending=false; paint(); requestTick() })
}
window.addEventListener('scroll',scrollPaint,{passive:true})
document.addEventListener('visibilitychange',scrollPaint)
window.addEventListener('resize',layout)
window.addEventListener('pageshow',layout)

// Bag entries store recipe indices only. Prices always come from the menu.
function preview(ids) {
  const node = el('div','preview')
  if (Disco.isDessert(ids)) {
    node.classList.add('sweet-preview','dolce-'+(ids[0]-Disco.dolciStart))
    return node
  }
  if (isDrink(ids)) {
    node.classList.add('drink-preview')
    node.append(el('span','can can-'+(ids[0]-menu.length)))
    return node
  }
  for (let i=0; i<4; i++) {
    const item = el('div')
    item.append(picture(ids[i] ?? ids[0]))
    node.append(item)
  }
  return node
}
function sync() {
  const count = bag.reduce((n,item) => n+item.qty,0)
  all('.count').forEach(b => b.textContent = count)
  try { localStorage.setItem(memory, JSON.stringify(bag)) } catch { /* Keep the in-memory bag. */ }
}
let toastTimer
function add(ids,source) {
  const old = total(bag)
  bag = change(bag,ids,1)
  sync()
  const added = old !== total(bag)
  const toast = $('.toast')
  toast.textContent = added ? nameOf(ids)+' added to bag' : 'Limit of 99 per item'
  toast.classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => toast.classList.remove('show'),2100)
  if (reduce.matches || !added) return
  const target = $('.bag-button',source.closest('section'))
  const start = source.getBoundingClientRect(), end = target.getBoundingClientRect()
  const fly = preview(ids)
  fly.classList.add('fly')
  document.body.append(fly)
  const dx = end.left+end.width/2-36, dy = end.top+end.height/2-36
  const sx = start.left+start.width/2-36, sy = start.top-40
  const path = animate(fly,[
    {transform:'translate('+sx+'px,'+sy+'px) scale(.6)'},
    {transform:'translate('+((sx+dx)*.5)+'px,'+(Math.min(sy,dy)+50)+'px) rotate(150deg) scale(1.4)',offset:.49},
    {transform:'translate('+dx+'px,'+dy+'px) rotate(310deg) scale(.2)'}
  ],680)
  path.onfinish = () => {
    fly.remove()
    animate(target,[{scale:1},{scale:1.13},{scale:1}],360)
  }
}
$('#add').onclick = e => add([current],e.currentTarget)
$('#add-mix').onclick = e => add(mix,e.currentTarget)
function renderBag(done=false) {
  const rows = $('#items')
  rows.replaceChildren()
  $('#bill').hidden = !bag.length
  $('#sum').textContent = money(total(bag))
  if (!bag.length) {
    const empty = el('div','empty')
    empty.innerHTML = '<svg aria-hidden="true"><use href="#flame"/></svg>'
    empty.append(el('h3','',done ? 'That’s a wrap!' : 'Nothing spinning'),
      el('p','',done ? 'Demo complete. No order or payment was sent.' : 'Your bag is empty. Pick a pizza to get started.'),
      button('buy','Back to menu',() => { cart.close(); location.hash = 'menu'; catalog.scrollIntoView() },'Back to menu'))
    rows.append(empty)
    return
  }
  bag.forEach(({ids,qty},index) => {
    const row = el('div','cart-row'), info = el('div','row-info')
    const name = nameOf(ids)
    info.append(el('strong','',name))
    if (isDrink(ids)) info.append(el('small','','House soda · 330 ml'))
    if (Disco.isDessert(ids)) info.append(el('small','','Dolci'))
    if (ids.length === 4) info.append(el('small','',ids.map(id => menu[id].title).join(' / ')))
    const controls = el('div','qty')
    function adjust(by,focusIndex) {
      bag = change(bag,ids,by)
      sync()
      renderBag()
      const next = all('.qty')[Math.min(index,bag.length-1)]
      if (next) (next.children[focusIndex].disabled ? next.children[0] : next.children[focusIndex]).focus()
      else $('.empty button').focus()
    }
    const plus = button('', 'Increase '+name, () => adjust(1,2), '+')
    plus.disabled = qty >= 99
    controls.append(button('','Decrease '+name,() => adjust(-1,0),'−'),el('span','',qty),plus,
      button('remove','Remove '+name,() => adjust(-qty,0),'Remove'))
    info.append(controls)
    row.append(preview(ids),info,el('strong','',money(unit(ids)*qty)))
    rows.append(row)
  })
}
all('.bag-button').forEach(b => b.onclick = () => {
  renderBag()
  cart.showModal()
  paint()
})
cart.onclose = scrollPaint
$('#close').onclick = () => cart.close()
cart.onclick = e => { if (e.clientX < cart.getBoundingClientRect().left) cart.close() }
$('#checkout').onclick = () => {
  bag = []
  sync()
  renderBag(true)
  $('.empty button').focus()
}
sync()
updateTitle()
updateMix()
togglePause(paused)
layout()
document.fonts.ready.then(layout)
if (!reduce.matches && !location.hash) {
  animate($('.details .sleeve'),[{translate:'-6% 0',opacity:.15},{translate:'0 0',opacity:1}],750)
  animate(track,[{transform:'scale(.78) rotate(-66deg)'},{transform:'scale(1) rotate(0deg)'}],1150)
  animate(arm,[{transform:'rotate(-18deg)'},{transform:'rotate(0deg)'}],820,350)
}
