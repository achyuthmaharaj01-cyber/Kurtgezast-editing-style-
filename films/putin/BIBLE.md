# Vladimir Putin: The Entire History. Visual bible

Companion to `STORYBOARD.md` (294 timed beats) and `color_script.png`. Nothing gets built until the
client approves these three files.

- **Voiceover:** 13:46.89 (826.89 s), complete: the last word ends 0.08 s before the audio ends.
- **Alignment:** all 174 sentences aligned, with 76% of words anchored by speech recognition.
- **Film:** 1920x1080 at 60 fps, 49,723 frames (voiceover plus a 1.8 s tail).

## 0. What this brief changes from the house style

The brief asks for some things the studio's earlier films did not do. They apply to this film only.
The director's checks change to match.

| House rule (earlier films) | This film | How the director checks it |
|---|---|---|
| Zero hard cuts; every change is an animated transition | Hard cuts are the default: 84% pure cuts, plus 6% match cuts, 6% dissolves, 3% globe flights and 1% punch-ins | The planned cut list is exported from the storyboard. `director.py` flags only cuts that are **not** on the list (an accidental pop is still a blocker). |
| On-screen text: names only | Name callouts, plus diegetic text on props (years, signs, stamps, map pins). Never subtitles. | Every word on screen is in the text ledger at the end of `STORYBOARD.md` and must match the script's claim ledger. |
| Name labels in sentence case | Callouts in **lowercase** bold sans (Poppins 700), with a curved arrow: white on dark scenes, charcoal on light scenes | The overlap audit still runs on every callout. |
| Mouths flap on dialogue | **No lip-sync.** Mouths hold an expression shape; acting is brows, lids, tilts, breathing and gestures on stressed words. | A still review checks no mouth animates in sync with the narration. |
| Current rig (tall body, large apart eyes) | New **pill rig**: rounded-rectangle head and torso, stubby legs, 2-part arms with mitten hands, close-set white oval eyes with flat lids, floating brows | Cast sheet at gate 2. The eyes are close-set but never overlap. |

## 1. Character and era bible

### Rig (all characters)

- **Body:** pill head and pill torso (rounded rectangles) with a short neck, stubby 2-segment legs and flat
  feet. Arms have an upper arm, an elbow joint and a forearm, ending in a mitten hand (thumb plus mitt).
  A 4-finger hand is used only for pointing and counting.
- **Eyes:** oversized, close-set white ovals with small pupils, and a flat horizontal upper lid.
  Lid presets:
  - stern half-lid (0.45);
  - suspicious squint (0.6, with the lower lid at 0.2);
  - wide shock (0);
  - sad (lid tilted up at the inner corner);
  - closed.
- **Brows:** bold and floating, 8 to 20 px above the eye line. They lift away from the eyes for
  emphasis and rotate up to ±25°.
- **Mouths:** minimal shapes (a line, a small arc, a tight press, an "o" only for shock). No lip-sync.
- **Idle:** a 2.6 s breathing cycle (chest and shoulders); blinks every 3 to 6 s according to personality;
  a head tilt of 3 to 8° on a key word; shoulder slumps for defeat.
- **Silhouettes** must read in front, three-quarter and back views: hair shape, shoulder line, head:body
  ratio and costume edge.
- **Contact shadows:** a soft oval under every character and prop. No outlines anywhere.

### Vladimir Putin: eight era variants

Constant landmarks across all eras:
- compact height, the shortest adult in most group shots;
- narrow, sloping shoulders;
- pale blue-grey pupils;
- a thin straight mouth with a faint asymmetric smirk;
- sandy hair that recedes from P4 on;
- from P6 on, he walks with the right arm held still (the much-described "gunslinger" gait).

| Code | Era (age) | Used | Costume and hair | Silhouette landmark | Accent | Personality / acting |
|---|---|---|---|---|---|---|
| P1 | Boy, 1952–64 (5–11) | 00:16, 00:37–01:09 | Grey wool coat and ushanka outdoors; grey school jacket and red pioneer neckerchief indoors; sandy cowlick | Big head, 1:1.1 head:body; ears stick out | Pioneer red `#A33B33` | Restless: bouncy springs, quick saccades, knee bounce |
| P2 | Judo teen, 1964–70 (12–17) | 01:03–01:16 | White wrap jacket, plain blue belt (no rank shown), bare feet, short sandy hair | Lean, low stance | Belt blue | Focused, explosive on the throw, still otherwise |
| P3 | Student and young officer, 1970–85 (18–32) | 01:16–01:36 | Brown suit, narrow dark tie, side-parted sandy hair, full hairline | Slim, upright | Steel-blue tie | Patient, watchful, low blink rate |
| P4 | Dresden major, 1985–90 (33–37) | 00:18, 01:36–02:39 | Grey suit, grey trench coat; hair starting to thin at the temples | Coat flare | Steel blue `#6B7A8F` | Controlled: half-lids, slow nods |
| P5 | City hall, 1990–96 (38–44) | 00:22, 02:39–03:42 | Navy suit, white shirt, maroon tie, always holds a leather folder; receding hair | Folder under the arm | Maroon | Quiet fixer: eyes down, stands outside the light |
| P6 | FSB, prime minister, young president, 1996–2004 (44–52) | 00:25, 03:42–08:09 | Charcoal suit, pale blue shirt, sandy hair swept back from a high hairline | Straight back, right arm still | Pale blue | Decisive: finger jab, flat chop, cool stare |
| P7 | Statesman, 2005–19 (52–67) | 08:09–10:20 | Dark navy suit, burgundy tie; thinner, greyer hair; slight jowls | Chin up, hands behind the back | Burgundy | Confident, measured, faint smile |
| P8 | Late president, 2020–26 (67–74) | 00:33, 10:20–end | Near-black suit, cold steel-blue tie; fuller face, puffier cheeks, very thin grey-sandy hair, heavy lower lids | Heavier, more still | Steel blue `#4C566A` | Stillness, long holds, slow blinks, small gestures |

### Supporting cast

Every one is an original caricature with one signature trait. Callouts are given on the first major appearance.

| Character | Callout (time) | Design | Era variants |
|---|---|---|---|
| Father | none (unnamed in the script) | Tall, lean; flat cap, worker jacket, cane, stiff left leg | Wounded soldier (flashback, olive uniform, bandage); factory worker |
| Mother | none | Small; headscarf, wool coat | Siege flashback (thinner, darker coat); 1950s kitchen |
| Joseph Stalin | `joseph stalin` (00:09) | **Portrait only**: moustache, swept-back hair, high-collar tunic, in a muted frame | none |
| Anatoly Sobchak | `anatoly sobchak` (02:51) | Tall; grey swept-back hair; light grey suit with wide lapels; big open-handed gestures | 1991 confident; 1996 defeated (slumped) |
| Boris Yeltsin | `boris yeltsin` (03:44) | Very large frame, broad face, white swept hair, big hands, navy suit | Robust (1996–98); frail (1999: paler, slumped, slow) |
| Mikhail Khodorkovsky | `mikhail khodorkovsky` (06:37) | Rimless glasses, very short grey hair, stubble, black polo neck | Prison (grey jacket, cropped hair) |
| Dmitry Medvedev | `dmitry medvedev` (08:51) | Shorter than Putin, neat dark side-parted hair, round friendly face, light-blue tie | none |
| Viktor Yanukovych | `viktor yanukovych` (09:54) | Tall and broad, swept-back greying hair, heavy brow, dark suit | none |
| Yevgeny Prigozhin | `yevgeny prigozhin` (11:14) | Bald, heavy brow, deep-set eyes, stocky; tan combat vest over a black T-shirt | none |
| Alexei Navalny | `alexei navalny` (12:06) | Tall, short brown hair, blue eyes. **Shown only as a memorial portrait**, with flowers and candles | none |
| Generic cast | none | East German secret-police officer (grey uniform); recruiter (grey coat and hat, face in shadow); commanders; three oligarch designs (gold tie, pink shirt, fur collar); officials, journalists, critics, supporters, voters, delegates; soldiers (helmeted or masked, no insignia, no faces); crowds | Era-correct clothes per chapter |

## 2. Chapter colour script

Each chapter has a locked palette of 6 colours (see `color_script.png`). Light follows the brief's mood mapping:
- amber and golden-hour shafts for memory and triumph;
- slate and steel with cold rim light for oppression and winter;
- crimson, ember and charcoal for conflict;
- indigo with glows for the cosmic hook and the globe;
- a pastel sunburst for the reflection's memories.

| Chapter | Time | Mood and light | Palette |
|---|---|---|---|
| 1. Hook | 00:00 | Cosmic and epic: indigo night, gold rim on Russia | `#0E1430` `#26346B` `#5B6BB0` `#E9C46A` `#F4EBD9` `#B0413E` |
| 2. Origin | 00:37 | Warm amber interiors against winter-slate exteriors; sepia-slate flashbacks | `#F2E3C6` `#E0A458` `#9C6B3E` `#6F7F95` `#C9D3DE` `#A33B33` |
| 3. Dresden | 01:36 | Steel-blue oppression that turns to furnace crimson | `#3E4A5C` `#6B7A8F` `#A9B4C2` `#1E2330` `#D9572B` `#8E1E1E` |
| 4. Identity | 02:36 | Overcast Petersburg pastels (ochre and mint facades) | `#8A939E` `#E6C97A` `#9EC5B8` `#3D5A80` `#F1E9DA` `#C0504D` |
| 5. Setback and climb | 03:29 | 1990s chaos: asphalt, sodium-lamp orange | `#5A5550` `#C8763B` `#E2B04A` `#2F3A4A` `#A8A29A` `#8F2D2D` |
| 6. The one who understood | 04:33 | Charcoal and crimson conflict, then TV blue, then Kremlin gold | `#1C1A22` `#9E2A2B` `#E07A3F` `#2B3E6B` `#D9B45A` `#EDE6DA` |
| 7. Business model | 05:47 | Oil-boom gold and money green | `#1F1B16` `#D9A441` `#F0D58C` `#2E5E4E` `#7A4E2D` `#F7F1E3` |
| 8. The moat | 07:11 | Cold sea, TV static, candlelight | `#22313F` `#4F6D7A` `#A7B8C4` `#D6D2C4` `#C24B3A` `#F2C14E` |
| 9. Global turn | 08:09 | Diplomatic navy and marble; Caucasus green | `#1D2D50` `#4A6FA5` `#E8E4DA` `#B23A48` `#6B8F71` `#C9A227` |
| Mid-roll | 09:15 | Warm library | `#3B2F2A` `#8C5A3C` `#E7CFA0` `#F6EEDC` `#4A6FA5` `#C0504D` |
| 10. Return and rupture | 09:23 | Snow-protest white and blue, Sochi gold, then Crimean crimson | `#F4F6F8` `#B9C6D3` `#3C4F76` `#F2D16B` `#2F6FB0` `#9B2226` |
| 11. The crisis | 10:20 | War: charcoal, ash, ember | `#1B1B1F` `#3A3A40` `#C1440E` `#F28C28` `#7D8471` `#9E1B1B` |
| 12. Today | 11:50 | Winter slate, lamp-lit | `#2E3440` `#4C566A` `#D8DEE9` `#88A0B8` `#BF616A` `#EBCB8B` |
| 13. Competing legacies | 12:28 | Split frame: cold court blue against warm Kremlin red | `#3B5B7A` `#D5DEE7` `#2B2B2B` `#F1EFEA` `#A4161A` `#E9C46A` |
| 14. Reflection | 13:04 | Pastel sunburst memories, then the cold window | `#FBE3C3` `#F6C6C7` `#CBB7E4` `#A9D6E5` `#F4D35E` `#2E3B55` |

## 3. Recurring motifs

Three main motifs are planted early and paid off with the same composition later, under changed light.

### A. The silent telephone
Moscow's silence in 1989 is the film's turning point.

| Time | Shot | Light |
|---|---|---|
| 00:18 | Planted on the Dresden desk | Cold desk lamp |
| 02:09 | Dialled | Cold desk lamp |
| 02:14 | ECU: "Moscow was silent". The music drops to nothing. | Cold desk lamp |
| 07:25 | On the Kursk-holiday terrace table | Sun |
| 11:29 | **Mirror:** the same phone on the Kremlin desk. Now *he* is Moscow, and he hangs up on the mutiny deal. | Gold |
| 13:12 | Pastel echo, dust on the receiver | Pastel |

### B. The cracked map (the thesis: "a state that never breaks apart again")

| Time | What happens | Light |
|---|---|---|
| 02:26 | A hairline crack appears | Lamp-lit |
| 02:39 | The pieces drift apart (1990) | |
| 05:45 | He clamps the crack shut (2000) | Gold |
| 08:19 | The USSR splits into 15 pieces (2005 speech) | |
| 11:44 | The crack reappears in the Kremlin wall, and he tightens the clamp (2023) | Charcoal |
| 13:31 | The rift with Europe glows | Ember |
| 13:37 | His hands hold the map together | |
| 13:40 | The map stands clamped behind him at the window | |

### C. The window

| Time | Shot | Light |
|---|---|---|
| 00:16 | The boy's breath fogs a frosted communal-flat window | Warm room, cold courtyard |
| 12:13 | **Mirror:** the 74-year-old at a tall Kremlin window | Cold blue |
| 13:07 | Pastel echo | Pastel |
| 13:40 | **Final shot:** the window with the clamped map, before the pull-out to the globe | Cold |

### Secondary devices
These also mirror across the film:
- **The 2% card:** 00:28, then 04:26, then the 05:14 surge, then 13:17.
- **The cardboard box and the door plate:** 00:22 and 03:36.
- **Shop shelves:** empty at 03:15, full at 06:21, refilled at 12:53.
- **The poverty chart:** 05:50 and 06:24.
- **The long banquet table:** 06:29, 07:06 and 13:22.
- **The throw (leverage):** 01:09, echoed by the pawn that becomes a king at 05:43 and 13:21.
- **The father's factory:** 00:51 and the wartime factory at 12:16.
- **Hands raised in denial:** 04:57 and 11:41.
- **The globe:** the film opens and closes on the night Earth.

## 4. Camera, edit and sound grammar

- **Camera.** Every beat moves: a slow dolly-in, a lateral pan, a crane or a pull-back, with at least a
  micro-drift on inserts. Snap punch-ins are used only at 00:31 ("Just 2 percent.") and 09:55
  ("Putin moved fast."). Short decaying shakes are used only for physical impacts: the throw, the
  furnace bursting, the 1999 explosion.
- **Depth.** Every set has 4 parallax planes:
  - foreground framing (depth about 1.3–1.4, blurred);
  - midground subjects (depth 1);
  - background set (about 0.85);
  - distant sky or horizon (about 0.2–0.45).
- **Edit.** Average beat 2.81 s (median 2.81 s, range 1.0 to 5.1 s), every cut on a clause boundary from the alignment,
  never the same shot-scale family twice in a row. Of 293 transitions:
  - 245 hard cuts;
  - 19 match cuts;
  - 2 punch-ins;
  - 19 dissolves (time skips, chapter mood shifts, memorials);
  - 8 globe flights.
- **Sound.**
  - The voiceover stays dominant, mixed to -14 LUFS with true peaks below -1 dBTP.
  - The underscore ducks about 12 dB under speech, swells in pauses, and drops to silence for
    "Moscow was silent".
  - Diegetic SFX are locked to frames: stamps, paper, chalk, rotary dial, fire, furnace burst, ratchets,
    whooshes on globe flights, and low rumbles. The storyboard's last column is the SFX cue sheet.

## 5. Taste, accuracy and sensitivity rules for this film

- **Tragedies are shown through aftermath only.** This covers the 1999 bombings, the Kursk, the theatre
  siege, Beslan, the war and Navalny's death. The film uses candles, flowers, empty seats, a bell on a
  gym floor, caps on water and smoke on a horizon. It never shows bodies, injuries or violence against
  a person, and soldiers are faceless silhouettes.
- **Disputed claims get equal visual weight, as in the script:**
  - the 1999 inquiry: a dossier with a question mark, then a denial hand;
  - the Prigozhin crash: analysts, then a denial hand;
  - the ICC warrant: the document, then a hand pushing it back.

  Chapter 13 is a symmetrical split frame: critics in cold blue, supporters in warm red, with the
  same composition.
- **The ICC charge** about children is shown as an empty platform with a small suitcase and a toy bear. No children are drawn.
- **No real logos or trade dress.** That rules out the Olympic rings, the NATO emblem, UN or ICC
  emblems, Wagner insignia, KGB or FSB crests, and Yukos or Rosneft logos. Names appear only as plain
  words on generic signs. National flags appear only as simple map-pin flags.
- **Placeholders:** "[CHANNEL NAME]" gets no text; the mid-roll shows a generic bell button.
- **Text accuracy:** every on-screen number and date is in the text ledger and matches the script's claim
  ledger. One detail beyond the script was checked: the term counter rolls from 4 to 0, because
  Putin had served four terms when the 2020 amendments passed.

## 6. Build plan after approval

1. **Engine:**
   - the pill rig and face rig (lids, floating brows);
   - hard-cut mode in `Film`, with the planned-cut list for the director;
   - a vector globe (Natural Earth land via the `world-atlas` npm package, orthographic projection,
     flight arcs, pins with flags);
   - lowercase callouts;
   - diegetic prop kit: calendar, door plate, stamp, ledger, newspaper poll chart, chalkboard,
     dossier, warrant;
   - FX: snow, embers, dust, smoke, candle glow, fireworks.
2. **Cast sheet:** all P1–P8 variants and the supporting cast. Director gate 2.
3. **Sets and beats, chapter by chapter** (about 66 sets): stills at every beat and a director sign-off per chapter (gate 3).
4. **Audio:** the SFX cue sheet, the underscore and the mix.
5. **Overlap audit, test ranges, full render** (49,723 frames), director gate 6, then delivery.
