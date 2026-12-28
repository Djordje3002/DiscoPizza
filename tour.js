'use strict'
;(() => {
  const {desserts,dolciStart} = Disco
  const toc = $('#track-list'), jump = $('.jump-list'), dial = $('circle',jump)
  const links = all('a',toc), tracks = links.map(a => $(a.hash))
  const ride = $('#ride'), coast = $('.coast'), street = $('.riviera'), lamps = $('.lamps')
  const bike = $('.rider'), stripe = $('.boulevard div'), sun = $('.sunset')
  const wheels = all('.wheel'), route = $('.route i'), delivery = $('#ride-title')
  const stretch = $('#stretch'), stage = $('.stretch-stage'), slice = $('#slice')
  const pie = $('.pull-pie'), pull = $('#pull'), reading = $('.pull-controls output')
  const counter = $('.dessert-menu'), sweet = $('#dolci'), garnish = all('.garnish')
  const posters = $('#posters'), rack = $('.rack'), save = $('#save-print')
  const ease = p => { const t = clamp(p); return t*t*(3-2*t) }
  const px = n => n.toFixed(2)+'px'
  const move = n => 'translate3d('+px(n)+',0,0)'

  // Give the turntable its own small light show on each track change.
  const deck = $('.deck')
  const burst = new MutationObserver(() => {
    if (reduce.matches || paused || scrollY > innerHeight*.6) return
    for (let i=0;i<10;i++) {
      const spark = el('span','track-flare','✦')
      spark.style.color = i%2 ? 'var(--accent)':'var(--ink)'
      deck.append(spark)
      const angle = Math.PI*(2*i/10+.04)
      const offset = r => 'translate('+Math.cos(angle)*r+'px,'+Math.sin(angle)*r+'px)'
      const radius = deck.offsetWidth*.5
      const path = animate(spark,[
        {transform:offset(radius*.75)+' scale(.1)',opacity:0},
        {transform:offset(radius)+' rotate(50deg) scale(1)',opacity:1,offset:.34},
        {transform:offset(radius*1.18)+' rotate(115deg) scale(.25)',opacity:0}
      ],830,23*i)
      path.onfinish = () => spark.remove()
    }
  })
  burst.observe($('#number'),{childList:true,characterData:true,subtree:true})

  // Native dialog focus handling keeps keyboard navigation within the list.
  function openTracks() {
    let active = 0
    tracks.forEach((s,i) => { if (s.getBoundingClientRect().top < innerHeight*.38) active = i })
    links.forEach((link,i) => {
      if (active === i) link.setAttribute('aria-current','location')
      else link.removeAttribute('aria-current')
    })
    toc.showModal()
    links[active].focus({preventScroll:true})
    toc.scrollTop = links[active].offsetTop - toc.clientHeight/2
  }
  jump.onclick = $('.all-sections').onclick = openTracks
  $('button',toc).onclick = () => toc.close()
  links.forEach(link => link.onclick = () => toc.close())
  toc.addEventListener('click',e => {
    if (e.target !== toc) return
    const b = toc.getBoundingClientRect()
    if (e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) toc.close()
  })

  // Background, lamp posts, tyre rotation and markings cover different distances.
  for (let i=0;i<7;i++) lamps.append(el('b'))
  const posts = all('b',lamps)
  function drive(p,enter) {
    const travel = street.offsetWidth - coast.clientWidth
    const room = coast.clientWidth - bike.offsetWidth
    const distance = (travel + innerWidth*.88)*p
    const offset = (compact.matches ? .12 : .075) + p*(compact.matches ? .76 : .85)
    street.style.transform = move(-travel*p)
    bike.style.transform = move(room*offset)
    stripe.style.transform = move(-(distance*1.45%180))+' skewX(-28deg)'
    lamps.style.transform = move(-distance)
    const gap = (travel+innerWidth*1.88)/6
    posts.forEach((post,i) => post.style.left = px(gap*(i+.28)))
    wheels.forEach(w => w.setAttribute('transform','rotate('+(distance*520/bike.offsetWidth)+')'))
    sun.style.opacity = .67*ease((p-.37)/.63)
    lamps.style.setProperty('--sun',p)
    route.style.width = 100*p+'%'
    delivery.style.transform = 'scale('+(.68+.32*enter-.12*p)+') translateY('+((1-enter)*45-p*8)+'%)'
    delivery.style.rotate = (-6+5*p)+'deg'
  }
  let jumping, resetLabel
  $('#scooter').onclick = e => {
    if (jumping?.playState === 'running') return
    const label = $('span',bike)
    label.textContent = 'Andiamo!'
    clearTimeout(resetLabel)
    if (!reduce.matches) jumping = e.currentTarget.animate([
      {transform:'none'},
      {transform:'translateY(-55%) rotate(-15deg)',offset:.42,easing:'ease-in'},
      {transform:'translateY(0) rotate(5deg)',offset:.83},
      {transform:'scale(1.06,.91)',offset:.89},
      {transform:'none'}
    ],{duration:780,easing:'ease-out'})
    resetLabel = setTimeout(() => label.textContent = 'Tap to jump!',1250)
  }

  // Per-item controls use the same validated product IDs and bag animation as the menu.
  const cards = desserts.map((item,i) => {
    const card = el('article','dessert dolce-'+i)
    const action = button('buy','Add '+item.title+' to bag for '+money(item.price),
      e => add([dolciStart+i],e.currentTarget),'Add · '+money(item.price))
    action.insertAdjacentHTML('beforeend','<svg class="icon" aria-hidden="true"><use href="#plus"/></svg>')
    card.append(el('figure'),el('h3','',item.title),el('p','',item.note),action)
    counter.append(card)
    return card
  })
  const increment = () => cards[1].offsetLeft-cards[0].offsetLeft
  const sweetIndex = () => clamp(Math.round(counter.scrollLeft/increment()),0,cards.length-1)
  const counterLabel = $('.sweet-controls span')
  counter.addEventListener('scroll',() => {
    const label = '0'+(sweetIndex()+1)+' / 0'+cards.length
    if (counterLabel.textContent !== label) counterLabel.textContent = label
  },{passive:true})
  all('.sweet-controls button').forEach((b,i) => {
    b.onclick = () => {
      const next = (sweetIndex()+(i ? 1:-1)+cards.length)%cards.length
      counter.scrollTo({left:increment()*next,behavior:reduce.matches?'instant':'smooth'})
    }
  })
  function fanCards(progress) {
    cards.forEach((card,i) => {
      const remaining = 1-ease(progress*1.25-.1*i)
      const tilt = (i-1)*(compact.matches ? 0:2)
      const dx = compact.matches ? 0 : (1-i)*80*remaining
      card.style.transform = 'translate('+dx+'%,'+remaining*27+'%) rotate('+(tilt-remaining*(tilt*6+6))+'deg)'
      card.style.opacity = 1-remaining*.9
    })
  }

  // Each ribbon bridges two points on the radial cuts. Its waist narrows as the
  // distance grows. The wedge and the rest of the pie share one unscaled photo.
  const threads = [-120,-105,-97,-80,-63,-53,-39,-22,-13,0,12,24,39,49,69,78,99,115].map((x,i) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg','path')
    path.setAttribute('fill',i%3 === 0 ? '#ffe394':'url(#mozzarella)')
    $('#strands').append(path)
    return {x,path,width:[4,12,6,2,10,4,15][i%7],sway:Math.cos(i*12.7)*7}
  })
  let manual = null, drag = null, previousLift = -1
  function pullSlice(t) {
    const lift = Math.round(238*t)
    if (previousLift === lift) return
    previousLift = lift
    pull.value = Math.round(t*100)
    reading.textContent = pull.value+'%'
    const shift = -17*t + 10*Math.sin(t*Math.PI)
    slice.setAttribute('transform','translate('+shift+' '+(-lift)+')')
    for (const {x,path,width,sway} of threads) {
      const b = x+320, y = 560-Math.abs(x)/.6
      const a = b+shift, top = y-lift-3, foot = y+7
      const w = width*(1-.37*t), mid = (a+b)/2+sway*t, m = (top+foot)/2
      const neck = w*(.46-.37*t)
      path.setAttribute('d',
        'M'+(a-w)+' '+(top-6)+
        ' Q'+(mid-neck)+' '+(top+lift*.065)+' '+(mid-neck)+' '+m+
        ' Q'+(mid-neck)+' '+(foot-lift*.05)+' '+(b-w)+' '+(foot+5)+
        ' Q'+b+' '+(foot+11)+' '+(b+w)+' '+(foot+5)+
        ' Q'+(mid+neck)+' '+(foot-lift*.05)+' '+(mid+neck)+' '+m+
        ' Q'+(mid+neck)+' '+(top+lift*.065)+' '+(a+w)+' '+(top-6)+'Z')
      path.style.opacity = clamp(lift/18)
    }
    garnish.forEach((node,i) => {
      node.style.translate = '0 '+((i-1.3)*t*46)+'%'
      node.style.transform = 'rotate('+(t*(i%2 ? -64:55))+'deg)'
    })
  }
  function manualPull(t) {
    manual = clamp(t)
    pullSlice(manual)
  }
  pull.oninput = () => manualPull(pull.valueAsNumber/100)
  slice.addEventListener('pointerdown',e => {
    if (!e.isPrimary || e.button !== 0) return
    e.preventDefault()
    slice.setPointerCapture(e.pointerId)
    drag = {y:e.clientY,t:pull.valueAsNumber/100,id:e.pointerId,range:pie.getBoundingClientRect().height*238/880}
  })
  slice.addEventListener('pointermove',e => {
    if (drag?.id === e.pointerId) manualPull(drag.t+(drag.y-e.clientY)/drag.range)
  })
  slice.addEventListener('lostpointercapture',() => {drag=null})

  // Only the sleeves move. Render one enlarged print on demand for export.
  const editions = [
    {name:'Italo Disco',paper:'#f33b21',ink:'#181a19',wall:'#abc3fd'},
    {name:'Jazz Club',paper:'#153ba0',ink:'#ffe9b0',wall:'#ffbdcc'},
    {name:'Sunset Soul',paper:'#ffb5bf',ink:'#78213f',wall:'#f6ca5c'}
  ]
  function printPoster(canvas,i) {
    const c = canvas.getContext('2d')
    const {ink,paper} = editions[i]
    const cream = '#fff1d0', black = '#161812', gold = '#ffcf2d'
    const rect = (x,y,w,h,color) => { c.fillStyle=color; c.fillRect(x,y,w,h) }
    function disc(x,y,r,color) {
      c.beginPath()
      c.arc(x,y,r,0,2*Math.PI)
      c.fillStyle=color
      c.fill()
    }
    function type(s,y,size,color,font='Anton',width=796) {
      c.fillStyle = color
      c.font = size+'px '+font
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(s,450,y,width)
    }
    function twinkle(x,y,r,color) {
      c.save()
      c.translate(x,y)
      c.beginPath()
      c.moveTo(0,-r)
      for (let k=0;k<4;k++) {
        c.quadraticCurveTo(r*.08,-r*.08,r,0)
        c.rotate(Math.PI/2)
      }
      c.fillStyle=color
      c.fill()
      c.restore()
    }
    // Work on a 900 x 1200 grid and export twice that resolution.
    c.save()
    c.scale(canvas.width/900,canvas.height/1200)
    rect(0,0,900,1200,paper)
    if (i===0) {
      type('ITALO',245,335,cream)
      type('DISCO',950,310,black)
      // A mirrored globe of curved latitude and longitude tiles.
      const point = (lat,lon) => {
        const y = 251*Math.sin(lat), radius = 251*Math.cos(lat)
        return [radius*Math.sin(lon),y+.25*radius*Math.cos(lon)]
      }
      disc(450,580,267,black)
      c.save()
      c.translate(450,580)
      c.rotate(-.36)
      for (let a=-7;a<7;a++) for(let b=-8;b<8;b++) {
        c.beginPath()
        for (const [u,v] of [[.045,.045],[.955,.045],[.955,.955],[.045,.955]]) {
          c.lineTo(...point((a+u)*Math.PI/14,(b+v)*Math.PI/16))
        }
        c.closePath()
        c.fillStyle = [cream,paper,gold,cream,'#ff9baf',black,cream][(a*a+b*b+5*b+28)%7]
        c.fill()
      }
      c.restore()
      twinkle(148,483,93,cream)
      twinkle(755,693,112,cream)
      twinkle(592,400,76,'#fff')
      twinkle(156,725,40,black)
    } else if (i===1) {
      type('JAZZ',255,364,ink)
      type('Club',968,329,ink,'Shrikhand')
      for (let k=0;k<3;k++) {
        c.save()
        c.translate(227+223*k,692-k*92)
        c.rotate(-.62)
        c.scale(.68,1)
        disc(0,0,243,cream)
        disc(0,0,233,black)
        for (let r=89;r<227;r+=15) {
          c.beginPath()
          c.arc(0,0,r,0,Math.PI*2)
          c.strokeStyle='#484941'
          c.lineWidth=2
          c.stroke()
        }
        disc(0,0,78,['#ff4a2c',gold,'#88baff'][k])
        disc(0,0,13,black)
        c.restore()
      }
      twinkle(148,435,85,gold)
      twinkle(737,796,68,gold)
      twinkle(782,726,29,gold)
    } else {
      type('SUNSET',232,294,ink)
      disc(450,574,245,'#ff522a')
      disc(450,574,192,'#ff8827')
      disc(450,574,137,gold)
      for (let k=0;k<7;k++) {
        const y = 578+40*k
        c.beginPath()
        c.moveTo(44,y)
        c.bezierCurveTo(257,y-132,564,y+132,856,y)
        c.lineTo(856,y+90)
        c.bezierCurveTo(564,y+222,257,y-42,44,y+90)
        c.fillStyle=[ink,paper,'#ff522a',gold,ink,paper,paper][k]
        c.fill()
      }
      twinkle(154,391,80,cream)
      twinkle(741,495,52,cream)
      type('Soul',955,335,ink,'Shrikhand')
    }
    for (const y of [82,1103]) rect(34,y,832,4,ink)
    type('DISCO  PIZZA      ✦      LISTENING  BAR      ✦      VOL. 0'+(i+1),49,32,ink)
    type(['FUNK  •  SYNTH  •  VINYL','BRASS  •  BASS  •  BLUE NOTES','SOUL  •  GROOVE  •  SUNSHINE'][i],1149,35,ink)
    // Speckles give the ink a screen-printed texture. Fixed seed for consistent reprints.
    let seed = 76
    const random = () => (seed=seed*16807%2147483647)/2147483647
    c.globalAlpha = .14
    for (let j=0;j<15500;j++) rect(random()*900,random()*1200,1+random()*3,1.5,j%2 ? cream:black)
    c.restore()
  }
  const prints = editions.map(({name},i) => {
    const sleeve = button('print','Show '+name,() => select(i))
    const canvas = el('canvas')
    canvas.width = 900
    canvas.height = 1200
    sleeve.append(canvas)
    rack.append(sleeve)
    return sleeve
  })
  const printName = $('.print-selector span')
  let chosen = 0
  function select(n) {
    chosen = (n+editions.length)%editions.length
    const edition = editions[chosen]
    posters.style.backgroundColor = edition.wall
    printName.textContent = '0'+(chosen+1)+' / '+edition.name
    save.setAttribute('aria-label','Save '+edition.name+' poster as PNG')
    prints.forEach((node,i) => {
      const side = (i-chosen+4)%3-1
      node.style.setProperty('--shift',side*36+'%')
      node.style.setProperty('--tilt',(side*14-2)+'deg')
      node.style.setProperty('--scale',side===0 ? 1:.86)
      node.setAttribute('aria-pressed',side===0)
    })
  }
  select(0)
  const prepare = new IntersectionObserver(entries => {
    if (!entries.some(e => e.isIntersecting)) return
    prepare.disconnect()
    Promise.allSettled([document.fonts.load('28px Anton'),document.fonts.load('28px Shrikhand')]).then(() => {
      prints.forEach((sleeve,i) => printPoster(sleeve.firstChild,i))
      save.disabled=false
    })
  },{rootMargin:'100% 0px'})
  prepare.observe(posters)
  all('.print-selector button').forEach((b,i) => b.onclick = () => select(chosen+(i ? 1:-1)))
  posters.addEventListener('keydown',e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      select(chosen+(e.key === 'ArrowRight' ? 1:-1))
      if (rack.contains(e.target)) prints[chosen].focus({preventScroll:true})
    }
  })
  let finger
  rack.onpointerdown = e => {
    if (!e.isPrimary) return
    finger = e.clientX
    e.target.setPointerCapture(e.pointerId)
  }
  rack.onpointercancel = () => {finger=null}
  rack.onpointerup = e => {
    if (!e.isPrimary || finger==null) return
    const delta = e.clientX-finger
    finger=null
    if (Math.abs(delta)<38) return
    select(chosen+(delta>0 ? -1:1))
    const suppress = event => event.stopPropagation()
    rack.addEventListener('click',suppress,{capture:true,once:true})
    setTimeout(() => rack.removeEventListener('click',suppress,true),400)
  }
  save.onclick = () => {
    const name = editions[chosen].name.replace(' ','-')
    const sheet = el('canvas')
    sheet.width = 1800
    sheet.height = 2400
    printPoster(sheet,chosen)
    sheet.toBlob(blob => {
      if (!blob) return
      const link = el('a')
      link.href = URL.createObjectURL(blob)
      link.download = 'Disco-Pizza-'+name+'.png'
      document.body.append(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(link.href),60000)
    },'image/png')
  }

  // Scroll position is the clock. No always-running animation loop is needed.
  function update() {
    const h = innerHeight
    const r = ride.getBoundingClientRect(), d = sweet.getBoundingClientRect()
    const s = stretch.getBoundingClientRect(), p = posters.getBoundingClientRect()
    const quiet = reduce.matches
    const visible = rect => rect.top<h && rect.bottom>0
    jump.classList.toggle('in-view',scrollY > h*.58)
    dial.style.strokeDashoffset = 100*(1-clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-h)))
    if (visible(r)) {
      const t = clamp(-r.top/Math.max(1,r.height-coast.offsetHeight))
      drive(quiet ? .55:t,quiet ? 1:ease((h-r.top)/(.8*h)))
    }
    if (visible(d)) fanCards(quiet ? 1:(h-d.top)/Math.min(h*.78,d.height*.78))
    if (visible(s)) {
      const range = s.height-stage.offsetHeight
      const amount = quiet || range<1 ? .67:ease(.2-clamp(s.top/range,-1,0)*.8)
      pullSlice(manual ?? amount)
    } else if (!drag) manual = null
    if (visible(p)) {
      const t = quiet ? 1:ease((h-p.top)/Math.min(p.height*.85,h*.85))
      rack.style.transform = 'translateY('+(1-t)*38+'%) rotate('+(-24*(1-t))+'deg) scale('+(.6+.4*t)+')'
      prints.forEach((print,i) => {
        print.style.rotate = (chosen-i)*42*(1-t)+'deg'
      })
    }
  }
  let scheduled = false
  function schedule() {
    if (scheduled) return
    scheduled = true
    requestAnimationFrame(() => { scheduled=false; update() })
  }
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('resize',schedule)
  window.addEventListener('pageshow',schedule)
  reduce.addEventListener('change',schedule)
  document.fonts.ready.then(schedule)
  update()
})()
