# Play Studio 🎨

A drag-and-drop mini-game collection built for a kid's iPad, running entirely
in the browser — no app store, no build step, no install.

## Games

- **🍕 Pizza Maker** — spread sauce and cheese, then drag toppings (mushroom,
  olive, pepper, pineapple, basil, pepperoni, cheese bits) onto the pizza,
  and bake it.
- **👗 Dress Up** — drag hats, tops/dresses, bottoms, shoes, and accessories
  onto a character. Picking a dress automatically hides the pants/skirt slot.
- **💄 Makeup Studio** — pick a skin tone and hairstyle, then drag lipstick,
  eyeshadow, and blush onto the face, plus scatter star/heart/sparkle
  stickers anywhere.
- **🎨 Coloring Book** — drag a color swatch onto any shape in the scene to
  fill it in (or tap a color, then tap a shape). Two pages included: "Sunny
  Sky" and "Happy Cat".

## Running it

It's static HTML/CSS/JS — any static file server works:

```
cd kids-game
python3 -m http.server 8080
```

Then open `http://localhost:8080` in Safari on the iPad (use your computer's
LAN IP instead of `localhost` if opening from the iPad itself).

For real day-to-day use on the iPad, host it somewhere reachable from the
device (e.g. GitHub Pages) and use Safari's **Share → Add to Home Screen** —
it launches full-screen like a native app, no address bar.

## Notes

- All drag-and-drop is built on Pointer Events, so it works the same with a
  finger on the iPad as it does with a mouse.
- No external assets, fonts, or network calls — everything is plain
  CSS/SVG/emoji, so it works offline once loaded.
