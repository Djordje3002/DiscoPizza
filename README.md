# Disco Pizza

**[Spin the menu](https://djordje3002.github.io/DiscoPizza/)** · **[Make a four-way pizza](https://djordje3002.github.io/DiscoPizza/#mixer)** · **[Visit the club](https://djordje3002.github.io/DiscoPizza/#club)**

Disco Pizza is a fictional pizzeria and vinyl listening bar. Each recipe is a record on a turntable. Scroll down and the pizza separates into four pieces, then lands on a second platter where you can build a custom pie.

[![A turntable and a pepperoni pizza on the counter at Disco Pizza](assets/club.webp)](https://djordje3002.github.io/DiscoPizza/)

## Side A · The menu

| ![Hot Honey](assets/honey.webp) | ![Queen Marge](assets/margherita.webp) | ![Wild Funghi](assets/funghi.webp) | ![Pesto Pop](assets/pistacchio.webp) |
|:--:|:--:|:--:|:--:|
| **01 · Hot Honey** | **02 · Queen Marge** | **03 · Wild Funghi** | **04 · Pesto Pop** |
| Pepperoni & hot honey | Tomato & basil | Mushrooms & thyme | Pistachio & mortadella |
| €16 | €12 | €15 | €17 |

- Drag around the rim to turn the pizza. Release to let it coast. Swipe horizontally to change the recipe.
- Click a thumbnail, use the previous and next buttons, or press the left and right arrow keys.
- Use the header control to pause the rotation and the scrolling banner. The turntable is visual and runs silently.

## Side B · The Slice Mixer

Each quarter can hold any of the four recipes. Tap directly on the pizza to cycle a quarter or use the four selectors. The **Shuffle** button puts one of each recipe in a new arrangement.

The four positions are independent, giving **256 arrangements**. The price is the average of the four whole-pizza prices. One quarter of each costs **€15**. Change Hot Honey to Queen Marge and it drops to **€14**.

The bag keeps an exact copy of each arrangement, so editing the mixer leaves previous orders intact. Matching pizzas share a quantity control. Local storage keeps the bag across reloads when available. Checkout is a local demonstration that clears the bag without collecting personal details, charging money or sending an order.

## How the animation works

1. The turntable measures the pointer angle relative to the disc centre. Release velocity decays over time. The tonearm pivots around its mount when the record changes.
2. The page measures the two platters after fonts load and on resize. Scroll position controls the translation, scale, rotation and separation of four clipped images between them. Scrolling back reverses the transition.
3. The same image coordinates render the mixer, flying pizza and miniature bag previews. The browser reuses the four WebP files.
4. Continuous rotation stops while the bag is open or the menu is out of view. The reduced motion preference disables the automatic spin and animated handoff on first load.

## Run locally

Open `index.html` directly or start a static server.

```sh
git clone https://github.com/Djordje3002/DiscoPizza.git
cd DiscoPizza
python3 -m http.server 8080
```

Visit [localhost:8080](http://localhost:8080). The site has no build step, third-party runtime or external font requests. GitHub Pages serves the repository root from `main`.

## Tests

Run `node --test` with Node.js 20 or later. The tests cover all 256 arrangements, pricing, saved-bag validation, changes to quantities, shuffle behaviour and menu image paths.

## Project files

| Path | Contents |
|---|---|
| [index.html](index.html) | Menu, mixer, club, bag dialog and vector illustrations |
| [style.css](style.css) | Responsive layout, vinyl grooves, type, colour and motion |
| [player.js](player.js) | Pointer gestures, scroll choreography, quarter editing and bag interactions |
| [menu.js](menu.js) | Recipes, integer-cent pricing, shuffle and bag operations |
| [assets](assets) | Generated food and club photography, tonearm SVG, record icon and local fonts |
| [tests/menu.test.js](tests/menu.test.js) | Dependency-free tests for the menu and ordering model |

Anton, Shrikhand, Caveat and Manrope are bundled with their respective font licences in [assets](assets).
