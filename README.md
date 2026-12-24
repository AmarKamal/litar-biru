# Litar Biru: Malaysian driving test simulator

Practise the Malaysian car licence test (class D manual, DA auto) in the browser, from the driver's seat of a Perodua Axia-size car. It covers the checks before driving, the litar, a real road test with traffic, and the routine after driving.

**Cikgu Aini**, your driving teacher, sits beside you. She explains each step, points at what to look for, watches your speed, gear, lane and signals, and has her own brake.

Plain HTML and JavaScript with [three.js](https://threejs.org). No build step, no server, no account. Results are saved in `localStorage`.

![Driving on the real road](docs/jalan-raya.jpg)

![The training car](docs/kereta.jpg)

![Town traffic with motorbikes and people](docs/bandar.jpg)

![Inside the car, with the digital meter and reverse camera](docs/dalam.jpg)

The centre screen shows the time and trip. In Free drive and Street drive it becomes a reverse camera when you select R. Lessons keep the camera off, so you practise with the mirrors.

![The litar from above](docs/litar.jpg)

| Hill start | On a phone |
|---|---|
| ![Hill start](docs/bukit.jpg) | ![Phone layout](docs/telefon.jpg) |
| **Evening** | **Rain** |
| ![Evening](docs/petang.jpg) | ![Rain](docs/hujan.jpg) |

## Play

**https://amarkamal.github.io/litar-biru/**

New here? Press **Learn to drive** in the menu: 15 short steps with Cikgu Aini, with an arrow on the control to use.

Android app: download `litar-biru.apk` from [Releases](https://github.com/AmarKamal/litar-biru/releases/tag/apk). It is built from [app/](app/README.md).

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
- Practice mode coaches you. Tap Cikgu Aini's picture to hear her again, or turn her off in Settings. She stays quiet in the full test.
- **Take the full test** runs every part and ends with a result slip.
- **Skip step** and **Skip part** move on, but skipped parts never count as passed.
- Six car colours. Day, evening and rain. Bahasa Melayu and English.

## Free drive

No test and no marks. Explore the town, beach, bridge, night market, paddy fields, village and petrol station, with traffic on the road. There are 11 places to find. Open the map to jump to any place or road, and press **Reset** if you get stuck. Buildings, trees and other cars are solid.

![Free drive at the beach](docs/pantai.jpg)

**Street drive** is a fast arcade mode, separate from the lessons: W gas, S brake and reverse, A D steer, Space drift, Shift nitro.

![Street drive](docs/laju.jpg)

In Free drive and Street drive the car can be damaged. Press Backspace or **Repair** to fix it.

![Crash damage](docs/langgar.jpg)

## Controls

**Gear stick and pedals.** Drag the gear stick through its gate: 1 to 5 and R in the manual, P R N D in the auto. A manual gear only goes in with the clutch down. Press a pedal on screen and slide up to press harder, or use the keys.

**Only what you need.** The button you need next appears under the instruction. Lights, wipers, hazards, camera and the rest are behind the **•••** button.

### Phone

| Thumb | Does |
|---|---|
| Left | Turn the steering wheel, tap its centre for the horn, signals above it |
| Right | Pedals, gear stick and handbrake |
| Tap the left edge, top or right edge of the view | Check the left, centre or right mirror |

Sideways works best. **Clutch help** is on by default: the clutch goes down by itself when you change gear or stop. Turn it off in the menu for full manual control.

### Keyboard

| Key | Action | Key | Action |
|---|---|---|---|
| A D or ← → | Steer | Q / E | Left / right signal |
| W or ↑ | Accelerator | F / T / G | Left / centre / right mirror |
| X / Z | Next gear / gear before | Enter | Press the yellow button |
| S or ↓ | Brake | H | Horn |
| Shift | Clutch (manual) | L / O / J | Lights / wipers / hazards |
| C | Hold half clutch (manual) | K | Key and start engine |
| 1 to 5, N, R | Gears (manual) | B | Seat belt |
| P, R, N, 1 | Gears (auto), 1 is D | V / M | Practice camera / large mirrors |
| Space | Handbrake | Esc | Pause |

## Malay voice

The game uses a Malay (`ms-MY`) voice if the device has one, and stays silent if not. Microsoft Edge on a computer should offer Yasmin or Osman. You can also add your own recordings: see [`voice/README.md`](voice/README.md).

## Files

| File | Contents |
|---|---|
| `index.html` | Page and styles |
| `data.js` | Test content, steps, marks and sources. Edit this to change what the game teaches |
| `core.js` | Car physics, litar layout, road paths |
| `look.js` | The look: baked sunlight and soil, materials, trees, grass, far traffic. Also what keeps drawing light |
| `teacher.js` | Cikgu Aini: what she sees, says and points at, and her brake |
| `crash.js` | Crash physics and damage: dents, glass, loose parts, wheels, airbag |
| `mod.js` | "Use your own car": shows a .kn5 model from the player's own computer |
| `life.js` | People around town and drivers who honk |
| `play.js` | Stars, progress, goals, checkpoints and drift points |
| `race.js` | Street drive: arcade handling, drifts, nitro, chase camera |
| `sound.js` | Engine, gears, tyres, wind and every other car sound, made in code |
| `world.js` | 3D world, car and cabin |
| `game.js` | Controls, traffic, examiner, scoring, menus |
| `voice/` | Optional voice recordings |

## Use your own car

On a computer, the menu has **Use your own car (.kn5)**. Choose a car model file you already have. It is read in your browser and kept there; it is never uploaded and is not part of this repo. Check the maker's rules before sharing any model.

## Accuracy

This is a practice tool, not an official one. Litar sizes, manual gear ratios and most road-fault marks are estimates; the in-game Handbook lists them with the sources. Rules differ slightly between institutes, so follow your instructor and the JPJ officer.

The car is an original design at Axia size, not a copy of the real model. This project is not affiliated with JPJ or Perodua.
