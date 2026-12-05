# Trafikkotten – säker i trafiken

A learning app for **förskolan** (children aged 3–5) on [Skolappar](https://www.skolappar.org): Kotten
takes the child out into traffic – always together with an adult. Nothing needs reading: every question
is spoken (recorded lines) and answered with pictures.

## What the child does

A round is five small tasks and ends with Kotten cheering and "en gång till?":

- **The crossing with lamps** – press the button, wait while the red man stands still, then the green
  man walks and you cross together (and still look both ways).
- **The crossing without lamps** – stop at the kerb holding an adult's hand, look left, right (a car
  goes by – we wait) and left again, then cross together.
- **Picture tasks** (tap a picture, or drag it to Kotten): the green or red man (told apart by shape
  and place too: the walking man is at the bottom, the standing man at the top), which child is seen in
  the dark (reflex), what you wear on your head on a bike (helmet), what you sit in in a car (child car
  seat, belt on), where we walk (the pavement), where we play with the ball, the safe choice at the
  street (holding an adult's hand).

A wrong try gets a gentle spoken hint and the picture wiggles; after two tries Kotten shows the safe
choice. No losing, no timer, no score. Level 1 offers two pictures, level 2 three where there are three
(up after three right on the first try in a row, down after a task that needed help). No accidents are
shown.

## Lpfö 18 (in plain words)

The app supports the goals that each child develops

- the ability to take responsibility for their own actions and for their surroundings (*att ta ansvar
  för sig själv*),
- an understanding of their own part in society and of how choices in everyday life affect health and
  safety (*samhälle*),
- the ability to listen, express themselves and talk about what they see.

Lpfö 18 has no centralt innehåll, so `curriculum.json` is `[]`.

## Files

- `index.html`, `style.css` – the page; the top-left 80 × 80 px stay empty for Skolappar's Kotten button
- `app.js` – the engine (rounds, picture tasks with tap and drag, the two street scenes, speech, levels)
- `tasks.js` – the content: questions, pictures, hints, the scenes' lines
- `art.js` – the signal (red standing man at the top, green walking man at the bottom) and the street, drawn in code
- `bilder/` – pictures drawn with Shipholm's `draw`; `kotten/` – the official Kotten pictures from skolappar.org
- `ljud/` – recorded lines (Shipholm `speak`, voice `omni`), texts in `ljud/lines.json`

Plain HTML, CSS and JavaScript – no build step. Serve the folder with any static server.
Play data goes to Skolappar's snippet through `window.skolappar?.event(...)` (`round_start`, `level`,
`hint`, `round_done`, `sound_off`). Only the sound setting, the level and the number of rounds are kept,
in `localStorage` on the device.

Voice: OmniVoice (k2-fsa, CC BY-NC). Built with Higgs Materials licensed from Boson AI USA, Inc.,
Copyright Boson AI USA, Inc., All Rights Reserved and Meta Llama 3 licensed under the Meta Llama 3
Community License, Copyright Meta Platforms, Inc., All Rights Reserved.

## License

MIT for the code. Kotten belongs to Skolappar (free to use in school apps).
