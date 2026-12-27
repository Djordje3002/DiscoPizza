'use strict'
;(() => {
  const lerp = (a,b,t) => a+(b-a)*t
  function ease(p) {
    const t = clamp(p)
    return t*t*(3-2*t)
  }
  const short = matchMedia('(max-height:545px)')
  const simple = () => short.matches || reduce.matches
  const box = $('#box'), stage = $('.packing-stage'), pack = $('.package')
  const lid = $('.hinge'), pie = $('#packed-pie'), seal = $('.seal'), fold = $('#fold')
  const kitchen = $('#kitchen'), film = $('.film'), keys = all('.chapters button')
  const stills = all('.still'), photos = all('.still img'), captions = all('.captions article')
  const meter = $('.film-meter'), paper = $('.receipt')
  const soda = $('#drinks'), cans = $('.can-row'), night = $('.encore'), ball = $('.mirror')
  let closed = false, currentStep = -1, sodaIndex = 0, manualStep = 0

  function jump(section,inner,p) {
    const y = section.getBoundingClientRect().top+window.scrollY
    window.scrollTo({top:y+(section.offsetHeight-inner.offsetHeight)*p,behavior:reduce.matches?'instant':'smooth'})
  }
  fold.onclick = () => jump(box,stage,closed ? 0:1)
  $('#add-box').onclick = e => add(mix,e.currentTarget)
  function foldBox(p) {
    const turn = ease(p/.92), close = ease((p-.09)/.62), land = ease((p-.7)/.27)
    // Scale the depth too, so the upright lid and the floor remain the same size.
    const zoom = lerp(compact.matches ? .72:.69,1,turn)+.035*Math.sin(land*Math.PI)
    pack.style.transform = 'translateY('+lerp(34,0,close)+'%) rotateX('+lerp(47,21,turn)+'deg) rotateZ('+lerp(-14,12,turn)+'deg) scale3d('+[zoom,zoom,zoom].join(',')+')'
    lid.style.transform = 'translateZ(var(--depth)) rotateX('+lerp(109,0,close)+'deg)'
    pie.style.filter = 'brightness('+(1-close*.42)+')'
    seal.style.opacity = clamp(land*4)
    seal.style.transform = 'translateZ(calc(var(--depth) + 2px)) rotate('+lerp(-24,11,land)+'deg) scale('+(1.6-.6*land)+')'
    paper.style.rotate = (land*-3)+'deg'
    if (closed !== (p>.48)) {
      closed = p>.48
      fold.firstChild.textContent = closed ? 'Open box ' : 'Close box '
      fold.classList.toggle('open',closed)
    }
  }

  // Tabs also work when reduced motion or a short screen disables pinning.
  keys.forEach((key,i) => {
    key.onclick = () => {
      manualStep = i
      if (simple()) showChapter(i/2)
      else jump(kitchen,film,i/2)
    }
  })
  function showChapter(p) {
    const pos = p*2, next = Math.round(pos)
    if (next !== currentStep) {
      currentStep = next
      captions.forEach((panel,i) => {
        panel.setAttribute('aria-hidden',i!==next)
        if (i === next) keys[i].setAttribute('aria-current','step')
        else keys[i].removeAttribute('aria-current')
      })
    }
    stills.forEach((print,i) => {
      const delta = pos-i, leave = ease((delta-.15)/.68), waiting = clamp(-delta,0,2)
      const spin = [-6,6,-4][i]+24*leave
      const rise = waiting*-2-leave*135
      const shift = (i%2 ? -1:1)*leave*56
      print.style.transform = 'translate('+shift+'%,'+rise+'%) rotate('+spin+'deg) scale('+(1-.05*waiting)+')'
      print.style.opacity = 1-ease((leave-.57)/.4)
      photos[i].style.scale = 1+.055*clamp(1+delta,0,2)
      const shiftText = ease((Math.abs(delta)-.28)/.44)
      captions[i].style.opacity = 1-ease((shiftText-.6)/.4)
      captions[i].style.transform = 'translateY('+(-Math.sign(delta)*shiftText*106)+'%)'
    })
    meter.style.transform = 'scaleX('+((1+pos)/3)+')'
  }

  // Reassign the three carousel positions without replacing the can images.
  const labels = drinks.map((item,i) => {
    const b = button('bottle','Select '+item.title,() => switchSoda(i))
    b.append(el('span','can can-'+i))
    cans.append(b)
    const dot = button('',item.title,() => switchSoda(i))
    dot.style.setProperty('--dot',item.paper)
    $('#can-dots').append(dot)
    return {b,dot}
  })
  function switchSoda(n,opening = false) {
    sodaIndex = (n+drinks.length)%drinks.length
    const item = drinks[sodaIndex]
    labels.forEach(({b,dot},i) => {
      b.style.setProperty('--slot',(i-sodaIndex+4)%3-1)
      b.setAttribute('aria-pressed',i===sodaIndex)
      dot.setAttribute('aria-pressed',i===sodaIndex)
    })
    soda.style.setProperty('--wash',item.paper)
    soda.style.setProperty('--tint',item.ink)
    $('#drinks-title').textContent = item.title
    $('.soda-copy h3').textContent = item.label
    $('.soda-copy p').textContent = item.note
    $('#can-price').textContent = money(item.price)
    if (!opening) {
      animate($('#drinks-title'),[{opacity:.1,translate:'0 22px',rotate:'5deg'},{opacity:1,translate:'0 0',rotate:'0deg'}],520)
      animate($('.soda-copy'),[{opacity:.1,translate:'0 15px'},{opacity:1,translate:'0 0'}],410,80)
      animate(labels[sodaIndex].b.firstChild,[{scale:1},{scale:1.06},{scale:1}],660)
    }
  }
  switchSoda(0,true)
  $('#drinks .prev').onclick = () => switchSoda(sodaIndex-1)
  $('#drinks .next').onclick = () => switchSoda(sodaIndex+1)
  $('#add-can').onclick = e => add([menu.length+sodaIndex],e.currentTarget)
  let gesture
  cans.addEventListener('pointerdown',e => {
    if (!e.isPrimary) return
    gesture = {x:e.clientX,y:e.clientY,id:e.pointerId}
    e.target.closest('button')?.setPointerCapture(e.pointerId)
  })
  cans.addEventListener('pointercancel',() => { gesture = null })
  cans.addEventListener('pointerup',e => {
    if (e.pointerId !== gesture?.id) return
    const dx = e.clientX-gesture.x
    if (Math.abs(dx)>40 && Math.abs(dx)>Math.abs(e.clientY-gesture.y)) {
      switchSoda(sodaIndex+(dx<0 ? 1:-1))
      const block = event => event.stopImmediatePropagation()
      cans.addEventListener('click',block,{capture:true,once:true})
      setTimeout(() => cans.removeEventListener('click',block,true),350)
    }
    gesture = null
  })
  for (const [area,number] of [[$('.fizz'),28],[$('.light-show'),54]]) {
    for (let i=0;i<number;i++) {
      const dot = el('i')
      dot.style.left = (Math.random()*105-5)+'%'
      if (area.className === 'light-show') dot.style.top = Math.random()*100+'%'
      dot.style.setProperty('--diameter', (5+Math.random()*21)+'px')
      dot.style.setProperty('--time',(5+Math.random()*10)+'s')
      dot.style.setProperty('--offset',(-Math.random()*15)+'s')
      area.append(dot)
    }
  }
  // Orthographic projection of mirrored tiles with three reflected lights.
  const canvas = $('canvas',ball), ctx = canvas.getContext('2d')
  const PI = Math.PI, size = canvas.width, r = size*.493
  const rings = Array.from({length:34},(_,row) => {
    const latitude = (row+.5)/34*PI-PI/2
    const count = Math.max(8,Math.round(68*Math.cos(latitude)))
    return {
      y:Math.sin(latitude), width:Math.cos(latitude),
      cells:Array.from({length:count},(_,i) => ({
        u:2*PI*i/count, tilt:Math.random()*.065-.032, shade:Math.random()*.21,
        glint:Math.random()>.94
      }))
    }
  })
  let ice = false, pointer = 0, offset = 0, phase = 0, lit = false, raf = 0, lastTime = 0
  function drawGlobe() {
    if (!ctx) return
    ctx.setTransform(1,0,0,1,size/2,size/2)
    ctx.fillStyle = ice ? '#090e27' : '#260e1d'
    ctx.beginPath()
    ctx.arc(0,0,r+3,0,PI*2)
    ctx.fill()
    const tint = ice ? 200 : 350
    for (const ring of rings) {
      const y = ring.y
      for (const cell of ring.cells) {
        const a = cell.u+phase
        const cos = Math.cos(a)
        if (cos<=0) continue
        const x = ring.width*Math.sin(a)
        const nx = x+cell.tilt, ny = y-cell.tilt, z = ring.width*cos
        const key = Math.max(0,-nx*.53-ny*.53+z*.66)
        const edge = Math.max(0,nx*.79+ny*.13+z*.6)
        const rim = Math.max(0,-nx*.3+ny*.9+z*.32)
        const highlight = key**20 + edge**28 + rim**32*.6
        const stripe = Math.sin(4*a+ny*4)>.1 ? 8 : 0
        const light = clamp(11+stripe+cell.shade*120+highlight*74+(cell.glint ? 25:0),5,100)
        const shade = tint+Math.round(32*Math.sin(a*3+y*4))
        ctx.fillStyle = 'hsl('+shade+' '+(58-highlight*29)+'% '+Math.floor(light)+'%)'
        const width = 2*PI*ring.width*r/ring.cells.length*.925*cos
        const height = PI/34*r*ring.width*.91
        ctx.setTransform(1,0,-Math.sin(a)*y/ring.width,1,size/2+x*r,size/2+y*r)
        ctx.fillRect(-width/2,-height/2,width,height)
      }
    }
    ctx.resetTransform()
  }
  function glow(now) {
    raf = 0
    if (document.hidden || !lit || paused || reduce.matches || cart.open) {
      lastTime = 0
      return
    }
    if (now-lastTime>=32) {
      const diff = pointer-offset
      offset += diff*.07
      phase += Math.min(50,now-lastTime)*.00034 + diff*.07
      lastTime = now
      drawGlobe()
    }
    raf = requestAnimationFrame(glow)
  }
  function wake() {
    if (!raf && lit) raf = requestAnimationFrame(glow)
  }
  night.addEventListener('pointermove',e => { pointer = (e.clientX/window.innerWidth-.5)*.86 })
  night.addEventListener('pointerleave',() => { pointer = 0 })
  $('#lights').onclick = e => {
    ice = !ice
    night.classList.toggle('ice',ice)
    e.currentTarget.setAttribute('aria-pressed',ice)
    drawGlobe()
    animate(canvas,[{scale:1},{scale:1.06},{scale:1}],550)
  }
  motion.addEventListener('click',wake)
  cart.addEventListener('close',wake)
  document.addEventListener('visibilitychange',wake)
  const watch = new IntersectionObserver(([entry]) => {
    lit = entry.isIntersecting
    if (lit) { drawGlobe(); wake() }
  })
  watch.observe(night)

  function updateScenes() {
    const b = box.getBoundingClientRect(), k = kitchen.getBoundingClientRect()
    const s = soda.getBoundingClientRect(), n = night.getBoundingClientRect()
    const boxTravel = b.height-stage.offsetHeight, filmTravel = k.height-film.offsetHeight
    const h = window.innerHeight
    if (b.top<h && b.bottom>0) foldBox(simple() ? 0 : clamp(-b.top/Math.max(1,boxTravel)))
    if (k.top<h && k.bottom>0) showChapter(simple() ? manualStep/2 : clamp(-k.top/Math.max(1,filmTravel)))
    if (s.top<h && s.bottom>0) {
      const emerge = reduce.matches ? 1 : ease((h-s.top)/(h*.65))
      cans.style.transform = 'translateY('+(32*(1-emerge))+'%) rotate('+(-14*(1-emerge))+'deg) scale('+lerp(.7,1,emerge)+')'
    }
    if (n.top<h && n.bottom>0) {
      const fall = reduce.matches ? 1 : ease((h-n.top)/(h*.7))
      ball.style.translate = '0 '+(-95*(1-fall))+'%'
      ball.style.rotate = (16*(1-fall))+'deg'
    }
  }
  let scheduled = false
  function schedule() {
    if (scheduled) return
    scheduled = true
    requestAnimationFrame(() => { scheduled=false; updateScenes() })
  }
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('resize',schedule)
  window.addEventListener('pageshow',schedule)
  reduce.addEventListener('change',() => { schedule(); wake() })
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      reveal.unobserve(entry.target)
      animate(entry.target,[{translate:'0 32px',opacity:0},{translate:'0 0',opacity:1}],710)
    }
  },{threshold:.18})
  all('.controls h2, .pack-intro h2, .soda-info h2, .liner h2, .liner p, .encore h2').forEach(item => reveal.observe(item))
  foldBox(0)
  showChapter(0)
  updateScenes()
})()
