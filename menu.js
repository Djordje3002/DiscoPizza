/* Prices are integer cents. Quarter order is top left, top right, bottom left, bottom right. */
const Disco = (() => {
  const menu = [
    { id:'honey', title:'Hot Honey', price:1600, label:'Sweet & spicy', color:'#e9321c', paper:'#fff3db',
      description:'Cup pepperoni, fior di latte, San Marzano tomato, fresh basil and a drizzle of hot honey.' },
    { id:'margherita', title:'Queen Marge', price:1200, label:'The classic', color:'#16704b', paper:'#f2f0cf',
      description:'San Marzano tomato, pools of fior di latte, fresh basil and extra virgin olive oil.' },
    { id:'funghi', title:'Wild Funghi', price:1500, label:'Earthy & rich', color:'#86442e', paper:'#ffe2b9',
      description:'Roasted wild mushrooms, garlic cream, shaved Parmesan, thyme and cracked black pepper.' },
    { id:'pistacchio', title:'Pesto Pop', price:1700, label:'Nutty & creamy', color:'#a32243', paper:'#ffe0d8',
      description:'Pistachio pesto, silky mortadella, torn burrata, crushed pistachios and basil.' },
  ]
  const drinks = [
    { title:'Arancia', price:400, label:'Blood orange', paper:'#ffb346', ink:'#922908', note:'Sicilian blood orange, a twist of bitter peel and plenty of bubbles.' },
    { title:'Limone', price:350, label:'Lemon', paper:'#fbe868', ink:'#144f33', note:'Sharp lemon, a little sweetness and a clean, fizzy finish.' },
    { title:'Ciliegia', price:450, label:'Sour cherry', paper:'#ffbacc', ink:'#991536', note:'Tart cherry and a squeeze of lime, with a deep ruby pour.' },
  ]
  const desserts = [
    { title:'Tiramisù', price:650, note:'Espresso, mascarpone & cocoa' },
    { title:'Cannoli', price:500, note:'Ricotta, pistachio & orange zest' },
    { title:'Gelato', price:450, note:'Pistachio & a cherry on top' },
  ]
  // Append new items without changing the IDs in saved bags.
  const products = [...menu, ...drinks, ...desserts]
  const dolciStart = menu.length + drinks.length
  const isDrink = ids => ids.length === 1 && ids[0] >= menu.length && ids[0] < dolciStart
  const isDessert = ids => ids.length === 1 && ids[0] >= dolciStart && ids[0] < products.length
  const nameOf = ids => ids.length === 1 ? products[ids[0]].title : 'Slice Mixer'
  const image = id => 'assets/' + menu[id].id + '.webp'
  const money = cents => '€' + (cents / 100).toFixed(cents % 100 ? 2 : 0)
  const unit = ids => ids.reduce((value, id) => value + products[id].price, 0) / ids.length
  const total = bag => bag.reduce((sum, row) => sum + row.qty * unit(row.ids), 0)
  const valid = ids => Array.isArray(ids) && [1,4].includes(ids.length) &&
    ids.every(n => Number.isInteger(n) && n >= 0 && n < (ids.length === 1 ? products.length : menu.length))

  function change(bag, ids, by) {
    if (!valid(ids) || !Number.isInteger(by)) return bag
    const row = bag.find(item => item.ids.join() === ids.join())
    if (!row) return by > 0 ? [...bag, { ids:[...ids], qty:Math.min(99,by) }] : bag
    const qty = Math.min(99, row.qty + by)
    return qty <= 0 ? bag.filter(r => r !== row) : bag.map(r => r === row ? { ...r, qty } : r)
  }
  function restore(value) {
    try {
      const rows = JSON.parse(value)
      if (Array.isArray(rows)) return rows.reduce((bag,row) =>
        row && row.qty > 0 ? change(bag,row.ids,row.qty) : bag, [])
    } catch { /* Ignore corrupted storage. */ }
    return []
  }
  function shuffle(previous) {
    const ids = menu.map((_, i) => i)
    for (let i = ids.length - 1; i > 0; --i) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[ids[i], ids[j]] = [ids[j], ids[i]]
    }
    if (ids.join() === previous.join()) ids.push(ids.shift())
    return ids
  }
  return { menu, drinks, desserts, dolciStart, isDrink, isDessert, nameOf, image, money, unit, total, change, restore, shuffle }
})()
if (typeof module === 'object') module.exports = Disco
