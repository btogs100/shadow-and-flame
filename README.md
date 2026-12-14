# Shadow & Flame: War in the Third Age

A free 16-bit real-time strategy game set in the Third Age, in the spirit of C&C Generals: Zero Hour. Eight peoples, one war, and it all runs in your browser.

**[Play it now](https://btogs100.github.io/shadow-and-flame/play/)** · [Project site](https://btogs100.github.io/shadow-and-flame/)

![Gondor's trebuchets trade fire with Mordor during a thunderstorm on the plains of Rohan](assets/shots/battle.png)

## The eight peoples

Every people has its own buildings, units, economy, music, voices and computer playstyle.

| People | Plays like |
|---|---|
| Gondor | Stone walls, shield walls, masons who repair, trebuchets that outrange everything |
| Rohan | Fast riders, horse archers that shoot on the gallop, raids that steal gold |
| Imladris | Few, costly, heavily warded elves; healers and self-repairing buildings |
| Wood-elves | Forage from trees, camouflage, the longest bows |
| Erebor | Armoured dwarves, interest on hoarded gold, runestones |
| Mordor | Slave mines, orc pits that spawn three at a time, war drums |
| Goblins | Tunnels between holes, scavenging, spike traps, everything cheap |
| Trolls | A handful of huge units that heal and earn gold as they kill |

## Features

- Skirmish against up to three computer generals across ten regions, on maps up to 256 tiles wide
- A campaign, plus online battles for up to four players with a shared room code (no account needed)
- Isometric pixel art, fog of war, cliffs, ramps and high ground
- Regional weather that changes how battles play
- Garrisons, creep camps and capture points, and researchable units built to clear garrisons
- Commander tech tree, unit veterancy and renaming, buildings that crumble when they fall
- Live-composed chiptune music for each people, and voices with subtitles
- Saves in your browser, with an autosave every minute

## Controls

| Key | Action |
|---|---|
| Left click / drag | Select |
| Right click | Move, attack, gather, garrison |
| A | Attack-move |
| S / X / R | Stop / hold position / patrol |
| Shift + order | Queue orders and waypoints |
| V | Evacuate a garrison |
| Tab | War map |
| F2 | Select your whole army |
| Key left of 1 | Cycle unit types in the selection |
| Mouse wheel, + / -, 0 | Zoom |
| Ctrl + 1–9 | Control groups |
| Space | Jump to the last alert |
| Esc | Menu, save game |

The in-game field manual covers the rest.

## Multiplayer

Online battles use the browser's own WebRTC, with no outside library. To find each other, players' browsers exchange a few
setup messages through a signaling server: by default the free public PeerJS server. After that handshake, all game traffic
goes directly between the players. If the player relaying the battle leaves, the others pick a new relay and carry on.

To use your own signaling server instead, run `python3 tools/signal_server.py --port 9000` (needs `pip install websockets`)
and have every player open the game with `?signal=wss://your-host/peerjs` added to the link.

## Project layout

```
index.html        the project site
play/index.html   the game itself, built from src/ (commit it after every build)
src/*.js          game source, in plain JavaScript with no dependencies
tools/build.py    joins src/ into play/index.html
tools/signal_server.py   optional signaling server for multiplayer
tools/icons/      favicon data used by the build; make_icon.py regenerates it
assets/           site screenshots, faction sprites, favicons and fonts
test/             Playwright scripts that drive the real game
```

## Building

Python 3 is all you need:

```
python3 tools/build.py
```

This writes `play/index.html`. Open it directly in a browser, or serve the folder with `python3 -m http.server` and visit `http://localhost:8000/play/`.

Source files are joined in the order listed in `tools/build.py`. If you add a file, add its name to that list.

## Tests

The scripts in `test/` start the built game in a headless browser and play it: battles, saves, garrisons, multiplayer sync checks, and balance tournaments between the computer generals.

```
pip install playwright
playwright install chromium
python3 test/play.py        # smoke test
python3 test/mp.py          # two simulated players stay in sync
python3 test/mp_rtc.py      # three real browsers over WebRTC, including the host leaving (needs websockets)
python3 test/savetest.py    # a reloaded save plays out identically
python3 test/tourney.py shire 12   # round-robin between all eight peoples
```

Set `CHROME=/path/to/chrome` to use an installed Chrome instead of Playwright's Chromium.

## Credits

Shadow & Flame is an unofficial fan project. All art, names, music and sounds are original. It is not affiliated with the Tolkien Estate, Middle-earth Enterprises or any game studio.

The site uses [Pixelify Sans](https://github.com/eifetx/Pixelify-Sans) and [Alegreya](https://github.com/huertatipografica/Alegreya), both under the SIL Open Font License (see `assets/fonts/`).
