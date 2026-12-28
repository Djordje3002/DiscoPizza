const {test} = require('node:test')
const assert = require('node:assert/strict')
const {existsSync} = require('node:fs')
const {resolve} = require('node:path')
const {menu,image,unit,total,money,change,restore,shuffle} = require('../menu')

test('menu items have distinct local images and exact quarter prices', () => {
  assert.equal(new Set(menu.map(item => item.id)).size,4)
  menu.forEach((item,i) => {
    assert.ok(existsSync(resolve(__dirname,'..',image(i))))
    assert.equal(item.price % 4, 0)
    assert.equal(unit([i]),item.price)
  })
})
test('all 256 four-way mixes round-trip with their correct price and position', () => {
  let bag = []
  for (let i=0;i<256;i++) {
    const ids = [...i.toString(4).padStart(4,'0')].map(Number)
    assert.equal(unit(ids),ids.map(id=>menu[id].price/4).reduce((a,b)=>a+b))
    bag = change(bag,ids,1)
  }
  assert.equal(bag.length,256)
  assert.deepEqual(restore(JSON.stringify(bag)),bag)
  assert.equal(money(total(bag)),'€3840')
})
test('editing the mixer cannot change a saved pizza', () => {
  const choice = [1,2,0,0]
  let bag = change([],choice,1)
  choice[0]=3
  bag = change(change(bag,[1,2,0,0],1),[3],1)
  assert.equal(bag[0].qty,2)
  assert.equal(money(total(bag)),'€46.50')
  bag = change(bag,[1,2,0,0],-2)
  assert.deepEqual(bag,[{ids:[3],qty:1}])
})
test('saved entries are validated, quantities are capped, prices come from menu', () => {
  assert.deepEqual(restore('invalid'),[])
  assert.deepEqual(restore('{"qty":1}'),[])
  const invalid=[null,{}, {ids:[0],qty:1.5}, {ids:[10],qty:2}, {ids:[0,1],qty:3},
    {ids:[null],qty:1}, {ids:[0],qty:-1}, {ids:['1'],qty:1}]
  assert.deepEqual(restore(JSON.stringify(invalid)),[])
  const bag = restore('[{"ids":[0],"qty":1000,"price":0}]')
  assert.equal(total(bag),99*menu[0].price)
})
test('DJ shuffles produce a fresh set of all four recipes', () => {
  let last = [2,2,2,2]
  for(let n=0;n<200;n++){
    const mix = shuffle(last)
    assert.notDeepEqual(mix,last)
    assert.deepEqual([...mix].sort(),[0,1,2,3])
    last = mix
  }
})
test('control IDs are unique and SVG symbols resolve', () => {
  const html = require('node:fs').readFileSync(resolve(__dirname,'../index.html'),'utf8')
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1])
  const symbols = [...html.matchAll(/<symbol id="([^"]+)"/g)].map(match => match[1])
  assert.equal(ids.length,new Set(ids).size,'An icon or control has a duplicate ID')
  for (const [,name] of html.matchAll(/<use href="#([^"]+)"/g)) {
    assert.ok(symbols.includes(name),'Missing icon '+name)
  }
  assert.match(html,/<button id="shuffle">/)
})
test('sodas combine with pizzas, but cannot be used as pizza quarters', () => {
  const { drinks, isDrink, nameOf } = require('../menu')
  let cart = change([], [0,1,2,3], 1)
  for (const [n,drink] of drinks.entries()) {
    const id = menu.length+n
    assert.equal(isDrink([id]), true)
    assert.equal(nameOf([id]), drink.title)
    assert.equal(change(cart,[id,0,1,2],1),cart)
    cart = change(cart,[id],2)
  }
  assert.deepEqual(restore(JSON.stringify(cart)),cart)
  assert.equal(total(cart),3900)
  assert.equal(total(change(cart,[5],-1)),3550)
  assert.equal(nameOf([0,1,2,3]),'Slice Mixer')
})
test('internal links, scripts and media refer to existing targets', () => {
  const read = name => require('node:fs').readFileSync(resolve(__dirname,'..', name),'utf8')
  const html = read('index.html')
  const source = html + read('style.css') + read('extras.css') + read('tour.css')
  for (const [,path] of source.matchAll(/(?:src="|href="|url\()(assets\/[\w.\-]+|[\w-]+\.(?:js|css))/g)) {
    assert.ok(existsSync(resolve(__dirname,'..',path)), path)
  }
  for (const [,fragment] of html.matchAll(/href="#([\w-]+)"/g)) {
    assert.ok(html.includes('id="'+fragment+'"'),fragment)
  }
})
test('desserts share the bag, preserve old IDs and stay out of the mixer', () => {
  const { desserts, dolciStart, isDrink, isDessert, nameOf } = require('../menu')
  let saved = restore('[{"ids":[0],"qty":1},{"ids":[6],"qty":2}]')
  assert.equal(nameOf(saved[1].ids),'Ciliegia')
  assert.equal(isDrink(saved[1].ids),true)
  for (const [i,item] of desserts.entries()) {
    const id = dolciStart+i
    assert.equal(isDrink([id]),false)
    assert.equal(isDessert([id]),true)
    assert.equal(nameOf([id]),item.title)
    assert.equal(change(saved,[0,1,2,id],1),saved)
    saved = change(saved,[id],1)
  }
  assert.equal(total(saved),4100)
  assert.deepEqual(restore(JSON.stringify(saved)),saved)
})
test('the track list reaches every scene in scroll order', () => {
  const html = require('node:fs').readFileSync(resolve(__dirname,'../index.html'),'utf8')
  const links = html.split('id="track-list"')[1].split('</dialog>')[0]
  assert.deepEqual([...links.matchAll(/href="#([\w-]+)"/g)].map(m=>m[1]),
    [...html.matchAll(/<section [^>]*id="([\w-]+)"/g)].map(m=>m[1]))
})
