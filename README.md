# Litar Biru: Malaysian driving test simulator

Practise the Malaysian car licence test (class D manual, DA auto) in the browser, from the driver's seat of a Perodua Axia-size car. It covers the checks before driving, the litar, a real road test with traffic, and the routine after driving.

Plain HTML and JavaScript with [three.js](https://threejs.org). No build step, no server, no account. Results are saved in `localStorage`.

![Driving on the real road](docs/jalan-raya.jpg)

| Menu | Cabin |
|---|---|
| ![Menu](docs/menu.jpg) | ![Cabin](docs/kabin.jpg) |

## Play

After GitHub Pages is turned on: https://amarkamal.github.io/litar-biru/

On your own computer:

```bash
git clone https://github.com/AmarKamal/litar-biru.git
cd litar-biru
python3 -m http.server
```

Then open http://localhost:8000. An internet connection is needed for three.js and the fonts.

## What you practise

| Part | Contents |
|---|---|
| RPK | 22 vehicle checks around the car, boot and engine bay, in 7 minutes |
| RSM | 20 steps in the driver's seat before moving off |
| Litar | Bukit, parking sisi, tiga penjuru, selekoh S, selekoh Z, each with a time limit |
| Jalan raya | STOP and give-way junctions, traffic lights, school crossing, roundabout, traffic. Starts at 20 marks, pass at 16 |
| After driving | Handbrake, neutral, engine off, belt, look before opening the door |

- Manual has a real clutch: it can stall, creep and hold on the hill at the biting point.
- Practice mode coaches you. **Take the full test** runs every part and ends with a result slip.
- **Skip step** and **Skip part** move on, but skipped parts never count as passed.
- Day, evening and rain. Bahasa Melayu and English.

## Controls

| Key | Action | Key | Action |
|---|---|---|---|
| ← → | Steer | Q / E | Left / right signal |
| ↑ | Accelerator | F / T / G | Left / centre / right mirror |
| ↓ | Brake | H | Horn |
| Shift | Clutch (manual) | L / O / J | Lights / wipers / hazards |
| C | Hold half clutch (manual) | K | Key and start engine |
| 1 to 5, N, R | Gears (manual) | B | Seat belt |
| P, R, N, D | Gears (auto) | V / M | Practice camera / large mirrors |
| Space | Handbrake | Esc | Pause |

On a phone, use the on-screen steering wheel, pedals and buttons. Landscape works best.

## Malay voice

The game uses a Malay (`ms-MY`) voice if the device has one, and stays silent if not. Microsoft Edge on a computer should offer Yasmin or Osman. You can also add your own recordings: see [`voice/README.md`](voice/README.md).

## Files

| File | Contents |
|---|---|
| `index.html` | Page and styles |
| `data.js` | Test content, steps, marks and sources. Edit this to change what the game teaches |
| `core.js` | Car physics, litar layout, road paths |
| `world.js` | 3D world, car and cabin |
| `game.js` | Controls, traffic, examiner, scoring, menus |
| `voice/` | Optional voice recordings |

## Accuracy

This is a practice tool, not an official one. Litar sizes, manual gear ratios and most road-fault marks are estimates; the in-game Handbook lists them with the sources. Rules differ slightly between institutes, so follow your instructor and the JPJ officer.

The car is an original design at Axia size. This project is not affiliated with JPJ or Perodua.
