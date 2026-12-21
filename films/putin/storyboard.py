"""Putin film storyboard source.

Run:  python3 -I films/putin/storyboard.py
It reads src/films/putin/timing.json and writes films/putin/STORYBOARD.md with exact timecodes
taken from the word alignment, and checks the director's storyboard rules:
  - every beat 1.0-5.0 s (holds up to 7 s only when marked HOLD);
  - never the same shot-scale family twice in a row;
  - the share of hard cuts;
  - every on-screen word (in `backticks`) is listed in the text ledger.

Beat fields: (sentence[, first word], scale, set, staging, acting, camera, transition_in, fx)
  scale: GLB globe | EWS establishing wide | WS wide | GT group tableau | MS medium | 2S two-shot |
         CU close-up | ECU extreme close-up | INS overhead/tactile insert
  transition_in: "" = hard cut; GLOBE, DISSOLVE, FADE, MATCH (composition match), SNAP (punch-in)
"""
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
TIMING = os.path.join(ROOT, "src/films/putin/timing.json")
OUT = os.path.join(HERE, "STORYBOARD.md")

FAMILY = {"GLB": "globe", "EWS": "wide", "WS": "wide", "GT": "wide", "MS": "medium", "2S": "medium",
          "CU": "close", "ECU": "close", "INS": "insert"}

# ---------------------------------------------------------------- sets (4 depth planes)
# id: (name, foreground, midground, background, distant)
SETS = {
    "globe": ("Vector Earth", "drifting cloud wisps (depth 1.4)", "pins, flight arc, flags",
              "faceted Earth: land in flat tones, terminator shading", "starfield, atmosphere rim glow"),
    "kremlin_ext": ("Kremlin walls", "bare birch branches, snow (1.35)", "crenellated red wall, tower gate, lit window",
                    "cathedral domes, more towers", "sky gradient, slow cloud bank, crows"),
    "kremlin_office": ("Kremlin office", "desk-lamp edge, chair back (1.3)", "big desk, phone, flag, characters",
                       "panelled wall, tall window, portrait frames", "window: Kremlin towers, sky"),
    "kremlin_corridor": ("Kremlin corridor", "column edge, velvet rope (1.3)", "character on carpet runner",
                         "gilded doors in perspective, chandeliers", "far window glow"),
    "kommunalka": ("Communal apartment (cutaway)", "coat hooks, laundry line (1.35)",
                   "6 rooms in cross-section, shared kitchen, neighbours", "wallpaper, stove pipes, a single bulb",
                   "courtyard window: snow, chimneys"),
    "window": ("Frosted window", "window frame and frost ferns (1.3)", "face at the glass",
               "room behind, lamp glow", "courtyard / city through the glass, falling snow"),
    "leningrad": ("Leningrad embankment, 1950s", "iron railing, lamp post (1.35)", "tram, people, boy with sled",
                  "neoclassical facades, river ice", "Admiralty-style spire, chimney smoke, winter sky"),
    "factory": ("Factory floor", "hanging chain, crate (1.3)", "lathes, workers", "brick wall, gantry crane",
                "sawtooth roof windows, light shafts"),
    "flashback": ("Flashback stage", "torn paper edge vignette (1.4)", "figures in muted sepia-slate",
                  "layered paper clouds", "pale sunburst"),
    "dojo": ("Sports hall", "rolled mats, bench (1.3)", "tatami, fighters, coach", "wall bars, rope, banner pennants",
             "high windows, light shafts, dust motes"),
    "cinema": ("Cinema hall", "seat backs in silhouette (1.4)", "boy in a row, rapt", "projected screen with spy silhouette",
               "projector beam through smoke"),
    "classroom": ("School classroom", "desk edges (1.3)", "chalkboard, teacher's hand", "maps, window", "winter light"),
    "university": ("University facade", "tree branches (1.35)", "students on steps, graduate",
                   "long red-and-white collegiate facade", "Neva-side sky, gulls"),
    "lgd_office": ("Leningrad KGB office", "filing cabinet edge (1.3)", "rows of desks, officers",
                   "grey walls, wall clock, map", "window: grey courtyard"),
    "desk": ("Tabletop insert", "hands, pen, stamp (1.2)", "the hero paper or object", "desk surface texture",
             "soft out-of-focus room"),
    "map_table": ("Map table insert", "hand, tokens (1.2)", "map with pins and moving tokens",
                  "table edge, papers", "lamp falloff"),
    "dresden": ("Dresden at night", "street lamp, hedge (1.35)", "villa behind iron fence, crowd",
                "baroque roofline, river", "low clouds, moon"),
    "berlin_split": ("Berlin vs Dresden diorama", "two plinths (1.3)", "Berlin: bright towers; Dresden: one lamp",
                     "flat land between", "split sky: glow vs dark"),
    "dresden_office": ("KGB office, Dresden", "chair back (1.3)", "small desk, black phone, officers",
                       "grey wallpaper, safe, portrait hook", "barred window, grey sky"),
    "monument": ("Concrete monument", "concrete steps (1.35)", "giant worker statue", "slab housing blocks",
                 "steel sky, slow clouds"),
    "wall": ("Berlin Wall, night", "crowd heads in silhouette (1.4)", "people on the wall, hammers",
             "wall and watchtower", "fireworks, searchlights"),
    "garrison": ("Soviet garrison office", "map pins (1.3)", "commander at desk, shrugging", "map with line to Moscow",
                 "window: idle tanks in a yard"),
    "basement": ("Basement furnace", "coal shovel, file boxes (1.3)", "furnace mouth, officers feeding files",
                 "pipes, brick vault", "grate light, sparks"),
    "map_wall": ("The map (motif B)", "desk lamp (1.3)", "wall map of the USSR/Russia with cracks", "wood panelling",
                 "dark room"),
    "facade": ("Monumental facade", "rubble (1.35)", "columned Soviet facade", "hollow interior collapsing",
               "dust sky, dimming red star"),
    "station": ("Railway platform", "luggage trolley (1.35)", "train, traveller with suitcase", "station hall, sign",
                "steam, snow"),
    "moscow_street": ("Moscow street", "kiosk awning (1.35)", "tanks / crowds / cars", "boulevard facades",
                      "dusk sky, smoke"),
    "square": ("Empty square", "flagpole base (1.3)", "lone figure", "public buildings", "flat winter sky"),
    "smolny": ("Mayor's office", "flag stand (1.3)", "big desk, mayor, aide", "columned hall, tall windows",
               "window: city and Neva"),
    "hall": ("Reception / commission hall", "table edge, water carafe (1.3)", "people at a long table",
             "panelled wall, flags", "high windows"),
    "shop": ("Grocery shop", "basket, counter edge (1.35)", "shelves, shoppers", "tiled wall, price boards (blank)",
             "shop window: street"),
    "stage": ("Metaphor stage", "floor-edge props (1.3)", "the metaphor object and characters",
              "layered card cut-outs in chapter colours", "soft cyclorama gradient"),
    "stair": ("Ministry stairwell", "banister (1.35)", "figure climbing, door plates", "stair flights in perspective",
              "high window: chaos outside"),
    "press": ("Press room", "camera heads and booms (1.4)", "podium with microphone forest", "backdrop curtain, flags",
              "flash bursts"),
    "living": ("Living room, New Year's Eve", "family silhouettes on a sofa (1.4)", "TV set, New Year tree",
               "wallpaper, clock", "window: snow, fireworks"),
    "polling": ("Polling hall", "ballot booth curtain (1.35)", "ballot boxes, voters", "posters, flags",
                "tall windows"),
    "chess": ("Chessboard", "fingers, captured pieces (1.25)", "board and pieces", "table, cognac glass", "dark study"),
    "oilfield": ("Oil plain", "pipeline valve (1.35)", "pump jacks, tanker trucks", "derricks, storage tanks",
                 "golden sky with wind streaks"),
    "skyline": ("Moscow skyline", "rooftops (1.35)", "towers, cranes", "river, bridges", "sky, contrails"),
    "banquet": ("Banquet hall (long table)", "chair backs (1.35)", "long table, oligarchs, host at head",
                "chandeliers, tall mirrors", "gilded ceiling haze"),
    "runway": ("Siberian runway, night", "runway lights (1.4)", "private jet, agents, vehicles", "hangar, taiga edge",
               "snowing night sky"),
    "cell": ("Prison cell", "bars (1.4)", "bunk, man, tally marks", "concrete wall", "high window: snow light"),
    "barents": ("Barents Sea cross-section", "ice floes (1.35)", "submarine, bubbles", "seabed, water layers",
                "grey surface sky"),
    "dacha": ("Seaside terrace", "parasol, railing (1.35)", "deck chair, phone", "sea, pines", "bright summer sky"),
    "tvwall": ("Wall of TV sets", "control desk (1.3)", "grid of TVs", "dark studio", "red tally lights"),
    "theater": ("Theatre exterior, night", "police tape (1.4)", "facade, police vehicles", "apartment blocks",
                "night sky, blue strobes"),
    "school": ("Town school", "flowers, fence (1.35)", "school building, bell", "houses, hills", "pale morning sky"),
    "parliament": ("Parliament hall", "desk rows (1.35)", "podium, speaker", "tiered seats, emblem-less backdrop",
                   "ceiling lights"),
    "conference": ("Conference hall", "audience heads (1.4)", "lectern, speaker", "screen (blank), flags",
                   "ceiling rig"),
    "road": ("Open road", "verge grass (1.35)", "tandem bicycle / convoy", "fields, poles", "big sky"),
    "caucasus": ("Caucasus valley", "rocks (1.35)", "tanks, checkpoint", "green ridges", "snow peaks, smoke"),
    "congress": ("Party congress stage", "front-row heads (1.4)", "podium, speakers", "giant flag drape, tiers",
                 "stage lights"),
    "library": ("History library", "reading lamp (1.3)", "shelves, globe on stand", "more shelves in depth",
                "window light"),
    "snow_square": ("Snowy protest square", "placards (1.4)", "crowd with white ribbons", "river, bridge",
                    "Kremlin silhouette, snow"),
    "sochi": ("Seaside winter games", "pine branches (1.35)", "stadium bowl, torch", "snow mountains", "fireworks"),
    "maidan": ("Kyiv square, night", "barricade tyres (1.4)", "tents, crowd, flags", "city facades",
               "smoke, braziers glow"),
    "crimea": ("Crimean port city", "bollards (1.35)", "unmarked troops, trucks / warships", "white city on hills",
               "sea haze"),
    "steppe": ("Eastern steppe", "burnt grass (1.35)", "trenches, smoke", "slag-heap hills", "ash sky"),
    "trenches": ("Front line", "sandbags (1.4)", "trench zigzag, splintered trees", "mud plain", "low ash clouds"),
    "rostov": ("Rostov HQ", "barrier (1.35)", "armoured vehicles, fighters", "HQ building", "summer haze"),
    "field": ("Summer field", "wheat (1.4)", "jet silhouette, smoke trail", "tree line, village", "pale summer sky"),
    "colony": ("Arctic prison colony", "fence wire (1.4)", "barracks, watchtower", "tundra", "polar night, aurora-free"),
    "hague": ("International court", "flag poles (1.35)", "glass court building", "dunes, city", "North Sea sky"),
    "platform": ("Empty train platform", "bench (1.3)", "small suitcase, toy bear", "train doors", "grey dawn"),
    "memory": ("Memory stage (pastel)", "paper sunburst rays (1.35)", "replayed motif composition",
               "stacked era cut-outs", "pastel sunburst"),
    "tv": ("TV set insert", "TV bezel (1.2)", "screen image", "living-room wall", "glow falloff"),
}

# ---------------------------------------------------------------- chapters
CHAPTERS = [
    (0, "1. Hook", "Cosmic / epic", ["#0E1430", "#26346B", "#5B6BB0", "#E9C46A", "#F4EBD9", "#B0413E"]),
    (8, "2. Origin: Leningrad", "Memory / childhood amber + winter slate", ["#F2E3C6", "#E0A458", "#9C6B3E", "#6F7F95", "#C9D3DE", "#A33B33"]),
    (23, "3. The forced pivot: Dresden", "Oppression, then fire", ["#3E4A5C", "#6B7A8F", "#A9B4C2", "#1E2330", "#D9572B", "#8E1E1E"]),
    (39, "4. Identity and early political rise", "Overcast Petersburg pastels", ["#8A939E", "#E6C97A", "#9EC5B8", "#3D5A80", "#F1E9DA", "#C0504D"]),
    (51, "5. The setback and the unexpected climb", "1990s Moscow chaos", ["#5A5550", "#C8763B", "#E2B04A", "#2F3A4A", "#A8A29A", "#8F2D2D"]),
    (66, "6. The one who understood", "Conflict, then Kremlin gold", ["#1C1A22", "#9E2A2B", "#E07A3F", "#2B3E6B", "#D9B45A", "#EDE6DA"]),
    (82, "7. The business model of power", "Oil boom gold", ["#1F1B16", "#D9A441", "#F0D58C", "#2E5E4E", "#7A4E2D", "#F7F1E3"]),
    (100, "8. Consolidating the moat", "Cold sea, TV static, candlelight", ["#22313F", "#4F6D7A", "#A7B8C4", "#D6D2C4", "#C24B3A", "#F2C14E"]),
    (111, "9. The global turn and the tandem", "Diplomatic navy and marble", ["#1D2D50", "#4A6FA5", "#E8E4DA", "#B23A48", "#6B8F71", "#C9A227"]),
    (123, "Mid-roll", "Warm library", ["#3B2F2A", "#8C5A3C", "#E7CFA0", "#F6EEDC", "#4A6FA5", "#C0504D"]),
    (124, "10. The return and the rupture", "Snow protest, then crimson", ["#F4F6F8", "#B9C6D3", "#3C4F76", "#F2D16B", "#2F6FB0", "#9B2226"]),
    (136, "11. The crisis", "War: charcoal and ember", ["#1B1B1F", "#3A3A40", "#C1440E", "#F28C28", "#7D8471", "#9E1B1B"]),
    (153, "12. Today", "Winter slate", ["#2E3440", "#4C566A", "#D8DEE9", "#88A0B8", "#BF616A", "#EBCB8B"]),
    (159, "13. Controversies and competing legacies", "Split: cold court blue vs warm Kremlin red", ["#3B5B7A", "#D5DEE7", "#2B2B2B", "#F1EFEA", "#A4161A", "#E9C46A"]),
    (165, "14. Reflection", "Pastel memory, then the cold window", ["#FBE3C3", "#F6C6C7", "#CBB7E4", "#A9D6E5", "#F4D35E", "#2E3B55"]),
]

# ---------------------------------------------------------------- beats
# P-variants: P1 boy 8 | P2 judo teen 12-14 | P3 student/young officer 22-32 | P4 Dresden major 33-37 |
# P5 city hall 38-44 | P6 FSB/PM/young president 45-52 | P7 statesman 53-62 | P8 late 67-74
B = [
    # 1 HOOK
    (0, "GLB", "globe", "Night Earth turning; Russia's landmass lit with a thin gold edge", "none", "slow orbital dolly-in over the pole", "FADE", "stars twinkle; low drone and wind swell"),
    ((0, "stood"), "EWS", "kremlin_ext", "Kremlin wall at night in snow; one lit window high in a tower, a tiny silhouette inside", "P8 silhouette, still", "slow push-in on the window", "", "snowfall, crows lift; bell toll (soft)"),
    (1, "INS", "map_table", "Russia map from above: 11 small clock faces light up west to east", "hand-free", "lateral pan east following the lights", "", "11 soft ticks, one per clock"),
    ((1, "and"), "MS", "kremlin_corridor", "Corridor of framed leaders' portraits; camera passes them to `joseph stalin`'s portrait, then an empty frame beside it", "Stalin portrait (caricature: moustache, tunic)", "lateral dolly along the wall", "", "callout `joseph stalin`; footsteps echo"),
    (2, "WS", "kommunalka", "Cutaway of a crowded communal flat: 6 rooms, one shared kitchen, queues, laundry lines", "neighbours bustle; P1 squeezes through", "slow lateral pan", "", "warm amber; kettle whistle, muffled radio"),
    ((2, "postwar"), "CU", "window", "Motif C introduced: the boy's face at a frosted window, breath fogging, snowy courtyard", "P1 wide eyes, slow blink, head tilt up", "micro push-in", "", "frost sparkle; hush"),
    (3, "MS", "dresden_office", "Small grey office: a man stamps papers beside a black rotary phone (motif A)", "P4 stern half-lids, methodical stamping", "slow dolly-in", "", "stamp thuds, clock tick"),
    (4, "WS", "kremlin_corridor", "Two doors marked `1991` and `1996`; a man walks out of each carrying a cardboard box", "P5 shoulders slumped, box held low", "slow lateral pan door to door", "", "door shuts x2"),
    (5, "INS", "desk", "A brass nameplate `prime minister` slides onto a desk; a calendar reads `1999`", "hands of P6", "top-down drift", "", "slide and tap"),
    ((5, "just"), "GT", "stage", "Poll grid: 100 tiny citizens in rows; only 2 light gold, the rest stay grey; `2%` card", "citizens blink, idle", "slow pull-back to reveal the grid", "", "soft click per lit figure"),
    (6, "ECU", "stage", "Punch-in on the two gold figures and the `2%` card (motif: the 2% card)", "the 2 figures shrug", "snap punch-in (reveal)", "SNAP", "single low hit"),
    (7, "MS", "kremlin_corridor", "Gilded corridor: the present-day man turns to camera", "P8 turns, cool half-lids, faint smirk, hands behind back", "slow dolly-in", "", "callout `vladimir putin`; music swell, then drop"),
    # 2 ORIGIN
    (8, "GLB", "globe", "Fly-in from orbit to a pin `leningrad` with a small Soviet flag; a second line `saint petersburg` fades in under it", "none", "orbital flight, settle on pin", "DISSOLVE", "whoosh; music: soft celesta theme"),
    ((8, "with"), "EWS", "leningrad", "1950s Leningrad embankment in winter: tram, chimney smoke, a small boy pulling a sled", "P1 tiny, trudging", "slow crane down", "", "tram bell, wind"),
    (9, "INS", "desk", "Birth certificate on a wooden table, stamped `7 october 1952`; knitted baby cap beside it", "a mother's hand smooths it", "top-down push", "", "stamp thud, paper rustle"),
    ((9, "seven"), "WS", "flashback", "Wall calendar peels `1945` to `1952` over a rebuilt window; faded victory fireworks behind", "none", "slow drift", "", "paper peel; distant fireworks"),
    (10, "MS", "kommunalka", "Family at the kitchen table; a long shadow of a tank falls across the wall behind them", "father and mother look down, brows upturned", "slow push", "", "slate light creeps in; low string"),
    (11, "WS", "factory", "Factory floor: the father works a lathe, leaning on a cane, stiff leg", "father: grim focus, shifts weight off the leg", "lateral pan with sparks", "", "lathe hum, sparks"),
    (12, "MS", "flashback", "Siege flashback: the mother pulls a sled with a water bucket across a frozen river, searchlights", "mother: head bowed, steady steps", "slow lateral track", "", "cold slate; wind, searchlight hum"),
    ((12, "two"), "CU", "desk", "Two small photo frames (no faces, soft silhouettes) with a candle and a wilting flower", "none", "micro push-in", "DISSOLVE", "candle flicker; music thins"),
    (13, "WS", "kommunalka", "Communal corridor again: neighbours queue for the kitchen, bicycles on the wall; the boy weaves between legs", "P1 darting, quick saccades", "lateral pan following P1", "", "chatter, kettle"),
    ((13, "small"), "MS", "kommunalka", "The boy perched on a stool, knee bouncing", "P1 restless: knee bounce, quick looks left-right, fidgeting hands", "slow push", "", "creak of stool"),
    (14, "WS", "dojo", "Sports hall with mats; a coach watches as the boy bows on the tatami", "P2 bows, serious brows", "slow crane", "", "echoing hall, bare feet"),
    (15, "CU", "dojo", "Hands tying a belt knot, tightening", "P2 hands", "micro push", "", "fabric snap"),
    ((15, "and"), "2S", "dojo", "Motif: the throw. The boy flips a much bigger opponent over his hip", "P2 low stance, then explosive turn; opponent surprised", "hold, then short decaying shake on landing", "", "mat slam (impact), coach whistle"),
    (16, "WS", "cinema", "Dark cinema: projector beam, the boy in a row; on screen a spy silhouette in hat and coat", "P1/P2 leaning forward, mouth slightly open", "slow push past seat backs", "", "projector whirr, spy-film brass (muffled)"),
    (17, "CU", "cinema", "The boy's face lit by the screen; a shield emblem glints in his eyes", "eyebrows lift, slow nod", "micro push", "", "shimmer sting"),
    (18, "INS", "classroom", "Chalkboard of German articles `der die das` with red-chalk corrections", "teacher's hand corrects", "top-down drift", "", "chalk scratch"),
    ((18, "and"), "WS", "university", "Long red-and-white university facade; students on the steps; a graduate in a new suit", "P3 walks up the steps", "lateral pan along the facade", "", "gulls, bustle"),
    ((18, "in#2"), "CU", "university", "The graduate raises a diploma marked `1975`", "P3 proud half-smile", "micro push", "", "paper flap"),
    (19, "2S", "university", "A man in a grey coat and hat taps the graduate's shoulder (face in shadow)", "P3 turns, eyebrows rise; recruiter's slight nod", "slow push", "", "music: low clarinet motif"),
    (20, "WS", "lgd_office", "Grey office of identical desks; the young officer at a window with binoculars; calendar pages flip", "P3 patient, still", "lateral pan", "", "typewriters, clock"),
    ((20, "monitoring"), "INS", "desk", "Pinned photos of tourists, a magnifier, a reel-to-reel tape spinning", "hand moves the magnifier", "top-down slide", "", "tape whirr"),
    (21, "MS", "lgd_office", "The officer stamps and stacks folders", "P3 stifled yawn, half-lids, blink", "slow push", "", "stamp, stamp, stamp"),
    (22, "GT", "lgd_office", "Twenty identical grey officers at identical desks; one chair has the faintest gold glint", "all blink in unison except one", "slow pull-back", "", "music cuts to a single held note"),
    # 3 DRESDEN
    (23, "INS", "desk", "Sealed orders slid across a desk; a stamp reads `dresden`", "hand slides the envelope", "top-down push", "DISSOLVE", "steel-blue grade begins; stamp thud"),
    (24, "GLB", "globe", "Flight arc from `leningrad` west to a pin `dresden` with a small East German flag", "none", "orbital flight", "GLOBE", "whoosh"),
    (25, "WS", "berlin_split", "Diorama split: Berlin's glowing towers on the left, sleepy Dresden with one lamp and a duck pond on the right", "none", "lateral pan from Berlin to Dresden", "", "city hum fades to crickets"),
    (26, "2S", "dresden_office", "The officer and an East German secret-police officer pass folders across a small desk; the black phone sits between them", "P4 polite nod; counterpart stiff", "slow push", "", "paper shuffle"),
    (27, "EWS", "monument", "Giant concrete worker statue; a building calendar flips `1985` `1986` `1987` `1988`", "none", "slow crane up", "", "wind, steady march drum"),
    (28, "CU", "dresden_office", "Desk lamp flickers; the officer looks up", "P4 brows snap up, eyes shift to the window", "micro push", "", "distant rumble; march drum stops"),
    (29, "MS", "wall", "Night: two people on the Berlin Wall with hammers, fireworks; a banner `november 1989`", "crowd cheering", "slow push", "", "hammer clinks, cheering, fireworks"),
    (30, "EWS", "dresden", "Night: a crowd with candles and torches approaches a villa behind an iron fence", "crowd moves as a mass", "slow push toward the gate", "", "crowd murmur rising"),
    ((30, "on"), "CU", "dresden", "Street sign `angelikastraße` in torchlight", "none", "micro tilt", "", "torch crackle"),
    (31, "INS", "desk", "A memoir opens on a desk (blank cover), pages flutter", "hand opens the book", "top-down", "", "page flutter (flashback cue)"),
    ((31, "stepping"), "MS", "dresden", "The officer steps outside the gate, palms out, calming the crowd", "P4 calm half-lids, palms down-out, slow head nods", "slow push", "", "crowd quiets"),
    ((31, "calling"), "CU", "dresden", "His face in flashlight beams, a thin forced smile: 'translator'", "P4 eyes flick sideways, eyebrow lifts", "micro push", "", "flashlight clicks"),
    (32, "INS", "desk", "Motif A: the black rotary phone dialled, finger in the dial", "finger turns the dial", "top-down", "", "rotary clicks"),
    (33, "WS", "garrison", "Soviet garrison office: a commander shrugs, points upward; tanks idle outside", "commander: shrug, palms up", "slow lateral pan", "", "engines idle"),
    ((33, "and"), "ECU", "dresden_office", "The receiver at his ear; the cord trails into darkness", "P4 eyes still, slow blink", "imperceptible push", "", "music drops to silence; faint dial-tone hum"),
    (34, "MS", "basement", "Basement: he and a colleague feed files stamped `classified` into the furnace", "P4 sleeves rolled, sweating, mechanical", "slow push", "DISSOLVE", "crimson-ember grade; fire roar"),
    ((34, "day#1"), "INS", "basement", "Files curling in flame; a high window behind cycles day and night", "none", "top-down drift", "", "crackle, paper rustle"),
    (35, "WS", "basement", "The overfilled furnace glows hotter, its metal straining", "officers step back", "slow push", "", "metal groan"),
    ((35, "that#2"), "CU", "basement", "The furnace door bursts; embers spray toward camera; his face recoils in the glow", "P4 recoil, eyes wide", "short decaying shake (impact)", "", "burst bang, ember hiss"),
    (36, "INS", "map_wall", "Motif B introduced: a hairline crack runs out from Moscow across the USSR wall map", "none", "slow push along the crack", "", "ice-crack sound"),
    ((36, "paralysis"), "EWS", "monument", "The giant statue frozen mid-gesture, rimed with frost, strings slack", "none", "slow crane", "DISSOLVE", "wind; low cello"),
    (37, "MS", "dresden", "At the villa window he watches far-off fireworks over Berlin", "P4 still, slow blink, jaw set", "slow push", "", "distant fireworks pops"),
    (38, "EWS", "facade", "A monumental Soviet facade stands while its interior collapses inward in dust; a red star dims", "none", "slow pull-back", "", "deep rumble"),
    # 4 IDENTITY
    (39, "GLB", "globe", "Flight arc from `dresden` back to `leningrad`", "none", "orbital flight", "GLOBE", "whoosh"),
    (40, "INS", "map_table", "Motif B: map pieces pull apart along the cracks, drifting", "none", "top-down drift", "DISSOLVE", "grind of pieces"),
    ((40, "and"), "MS", "station", "Rainy platform: he stands with a suitcase; a thread unravels from his sleeve", "P4/P5 looks down at the sleeve, brows upturned", "slow push", "", "train hiss, rain"),
    (41, "EWS", "moscow_street", "August 1991: tanks on a Moscow boulevard, crowds climbing them, tricolour flags", "crowd", "slow lateral pan", "", "engines, crowd"),
    ((41, "Putin"), "INS", "desk", "A resignation letter signed; pen lifted", "hand signs", "top-down", "", "pen scratch"),
    (42, "WS", "square", "He stands alone on a snowy square as a red flag lowers behind him", "P5 hands in pockets, small", "slow pull-back", "DISSOLVE", "flag rope squeak, wind"),
    (43, "2S", "smolny", "Mayor's office: a tall reformist mayor with swept grey hair shakes his hand", "Sobchak big open gestures; P5 small nod", "slow push", "DISSOLVE", "callout `anatoly sobchak`"),
    ((43, "newly"), "CU", "station", "A worker repaints a station sign from `leningrad` to `saint petersburg`", "brush strokes", "micro push", "", "brush swish"),
    (44, "GT", "hall", "Foreign delegation line: handshakes, small desk flags, cranes in the port window", "P5 shaking hands down the line", "lateral pan", "", "camera clicks"),
    ((44, "became"), "INS", "desk", "Brass door plate `first deputy mayor` screwed on; calendar `1994`", "screwdriver", "top-down", "", "screw squeak"),
    (45, "WS", "smolny", "Press event: the mayor in a bright spotlight; the aide stands just outside the light with the folder", "P5 eyes down, still", "slow lateral pan", "", "flashbulbs"),
    (46, "CU", "smolny", "An ink stain spreads on a white shirt cuff", "P5's wrist", "micro push", "", "drip"),
    (47, "GT", "hall", "City commission at a long table, dossiers with red tabs, pointing fingers", "deputies frown, point", "slow push", "", "murmur, papers"),
    ((47, "over"), "INS", "desk", "Ledger `$122 million`: crates of metal and timber leave, dashed arrows for food that never return", "none", "top-down drift", "", "ledger page turn"),
    ((47, "where"), "WS", "shop", "Empty grocery shelves, one tin can, a queue", "shoppers sag", "lateral pan", "", "wind through the door"),
    (48, "MS", "hall", "He faces the commission, palms flat on the table", "P5 flat calm eyes, slight head shake", "slow push", "", "quiet room"),
    ((48, "and"), "INS", "desk", "A file drawer slides shut", "hand", "top-down", "", "drawer clunk"),
    (49, "GT", "stage", "A ring of colleagues (grey suits and navy suits) joins hands around him; the ring tightens", "colleagues nod; P5 at centre", "slow crane down", "", "music: low pulse"),
    (50, "INS", "map_table", "Eight small tokens slide along the rail line from `saint petersburg` to the Kremlin on the map", "none", "top-down follow", "", "token slides"),
    ((50, "still"), "WS", "kremlin_corridor", "Present day: the same eight, older, stand at senior doors along the corridor", "slight nods", "lateral pan", "", "echo steps"),
    # 5 SETBACK
    (51, "CU", "desk", "His hand closes on the edge of a cardboard box (callback)", "P5 hand", "micro push", "", "cardboard creak"),
    (52, "WS", "square", "Election night: a `sobchak` poster flaps torn on a wall; the mayor slumps", "Sobchak sags, head down", "slow push", "", "wind, tearing paper"),
    (53, "2S", "smolny", "A new mayor (back three-quarter) offers a hand; he does not take it and turns", "P5 cool, turns away", "slow push", "", "chair scrape"),
    ((53, "found"), "WS", "kremlin_corridor", "Mirror of the hook: he walks out with the box; the door plate unscrews and falls", "P5 steady, unbowed", "lateral track", "MATCH", "door shut"),
    (54, "GLB", "globe", "Short flight arc `saint petersburg` to `moscow` (Russian tricolour pin)", "none", "low-orbit flight", "GLOBE", "whoosh"),
    (55, "EWS", "kremlin_ext", "Day: the Kremlin wall; a tiny figure at a huge gate", "P5/P6 small", "slow crane down", "", "crows, traffic"),
    ((55, "President"), "MS", "kremlin_office", "A big man with white swept hair behind a vast desk", "Yeltsin expansive gesture, broad grin", "slow push", "", "callout `boris yeltsin`"),
    (56, "WS", "moscow_street", "1990s Moscow: kiosks, queues, flapping posters, potholes, a dented car", "passers-by hunched", "lateral pan", "", "traffic, chatter, burnt-orange grade"),
    (57, "INS", "desk", "A wallet shrinking in someone's hands", "hands", "top-down", "", "coin clink"),
    ((57, "crime"), "CU", "moscow_street", "A car window cracked, a shadow with a crowbar slips away", "none", "micro push", "", "glass crack"),
    ((57, "and"), "MS", "kremlin_office", "The president sways at his desk, hand to chest, pill bottles", "Yeltsin pale, eyes heavy", "slow push", "", "heartbeat thud (subtle)"),
    (58, "WS", "moscow_street", "A bank's doors shut on a crowd; calendar `august 1998`", "crowd presses", "slow push", "", "crowd, shutter"),
    ((58, "wiped"), "INS", "desk", "Savings-book pages blow away; a newspaper chart line crashes down", "none", "top-down", "", "paper flurry"),
    (59, "EWS", "stair", "A tall ministry stairwell; chaos outside the windows; he climbs steadily", "P6 steady climb, the 'gunslinger' walk (right arm still)", "slow crane up", "", "footsteps"),
    (60, "INS", "desk", "Door plate `director · fsb`, calendar `july 1998`", "screwdriver", "top-down", "", "screw squeak"),
    ((60, "the#2"), "MS", "kremlin_office", "At a new desk; behind him a shield emblem's sign is repainted `fsb`", "P6 sits, squares papers", "slow push", "", "brush swish"),
    (61, "WS", "stair", "Higher up the stairwell: door plate `security council`, `march 1999`", "P6 enters the door", "slow crane up", "", "door"),
    (62, "CU", "desk", "Calendar page `9 august 1999` torn off", "hand", "micro push", "", "paper tear"),
    ((62, "fired"), "WS", "kremlin_office", "The prime minister's chair is pulled away; a faceless figure walks out", "Yeltsin waves a hand", "slow lateral", "", "chair scrape"),
    ((62, "named"), "2S", "kremlin_office", "The president's big hand on his shoulder under TV lights", "Yeltsin beaming; P6 stiff, small nod", "slow push", "", "camera shutters"),
    ((62, "calling"), "CU", "kremlin_office", "The president points at him, grinning; his eyes stay flat", "P6 neutral half-lids", "micro push", "", "applause (thin)"),
    (63, "GT", "press", "A press room laughs; notebooks closed", "journalists chuckle, shrug", "slow pull-back", "", "laughter"),
    (64, "INS", "desk", "Motif: the poll newspaper; tall rival bars and one tiny bar `2%`", "none", "top-down push to the tiny bar", "", "paper rustle"),
    (65, "MS", "stage", "He sits on a chair with a pencilled name card `putin`; his outline fades like an eraser", "P6 blinks, unmoved", "slow push", "", "eraser squeak"),
    # 6 THE ONE WHO UNDERSTOOD
    (66, "GLB", "globe", "Russia from orbit at night; a thin gold trajectory arc bends sharply", "none", "slow orbit", "DISSOLVE", "ominous low drone"),
    (67, "WS", "skyline", "Apartment block at night; a stylised crimson flash and a column of smoke", "none", "short decaying shake (explosion)", "", "low rumble, no gore"),
    ((67, "Buynaksk"), "INS", "map_table", "Map pins appear one by one: `buynaksk`, `moscow`, `volgodonsk`", "none", "top-down", "", "pin taps"),
    ((67, "killing"), "CU", "stage", "Rows of candles and flowers on rubble", "none", "micro push", "DISSOLVE", "candle flicker; low strings"),
    (68, "MS", "press", "Officials at a podium point to a map of the North Caucasus", "official stern", "slow push", "", "murmur"),
    ((68, "launched"), "EWS", "caucasus", "Mountains in smoke, helicopter silhouettes, an armoured column", "none", "slow lateral", "", "rotor thump"),
    (69, "MS", "stage", "A journalist at a desk with a corkboard of photos, red string and a question mark", "journalist frowns, chin in hand", "slow push", "", "typewriter"),
    ((69, "official"), "INS", "desk", "A dossier with a large question mark beside a shadowy building photo", "hand taps it", "top-down", "", "tap"),
    (70, "CU", "desk", "An official's hand slaps the dossier and pushes it away", "hand", "micro push", "", "slap"),
    (71, "GT", "skyline", "A night courtyard of residents lit by TV glow, faces fearful and angry", "brows down, clenched hands", "slow pull-back", "", "TV murmur"),
    (72, "MS", "press", "He steps up to a forest of microphones under flashbulbs", "P6 squares shoulders", "slow push", "", "flash pops"),
    ((72, "vowing"), "CU", "press", "His face: stern half-lids, brows down, index finger jabs", "P6 jab on 'hunt'", "micro push", "", "single drum hit"),
    (73, "2S", "stage", "Split diorama: the old president slumped under a dim lamp; the younger man upright in cool light", "Yeltsin sags; P6 still", "slow lateral", "", "music turns"),
    (74, "INS", "desk", "The same poll newspaper: the bar rises `2%` to `42%` with month labels `august` `november`", "none", "top-down", "", "rising whoosh"),
    ((74, "and"), "WS", "stage", "Crowd of citizens turns toward him; half the frame lights gold (`50%`, `december`)", "citizens turn heads in a wave", "slow crane", "", "swell"),
    (75, "MS", "living", "New Year's Eve: family silhouettes, a decorated tree, the TV shows the old president; clock near midnight", "family still", "slow push into the TV", "", "TV speech murmur, clock tick"),
    ((75, "resigned"), "CU", "tv", "The TV screen: the old president bows his head", "Yeltsin slow nod", "micro push", "", "TV hum"),
    (76, "MS", "kremlin_office", "He sits into the big chair; it is slightly too big", "P6 adjusts, flat face", "slow push", "", "leather creak"),
    (77, "INS", "desk", "A decree signed and sealed", "hand signs", "top-down", "", "seal thud"),
    ((77, "immunity"), "CU", "desk", "A glass shield rises over the old president's family photo", "none", "micro push", "", "glass chime"),
    (78, "MS", "polling", "A voter drops a ballot under his posters; wall calendar `march 2000`", "voter smiles", "slow push", "", "ballot slots"),
    (79, "GT", "chess", "The old court around a chessboard places a small pawn with his face", "courtiers smug, nodding", "slow push", "", "chess click"),
    ((79, "to"), "INS", "chess", "Top-down: the small pawn surrounded by fat gold pieces", "none", "top-down", "", "music: sly bassoon"),
    (80, "CU", "chess", "The pawn's shadow on the board grows into a king's shape", "none", "micro push", "", "low swell"),
    (81, "WS", "map_wall", "Motif B: he tightens a big bolt clamp that pulls a crack in the map closed", "P6 two-handed turn, jaw set", "slow push", "", "ratchet clicks"),
    # 7 BUSINESS MODEL
    (82, "MS", "kremlin_office", "He reads a report at his desk", "P6 frowns slightly", "slow push", "", "page turn; gold grade begins"),
    ((82, "about"), "INS", "stage", "Paper chart: ten citizens on a line; three stand below a drawn poverty line, greyed (`30%`)", "the three hunch", "slow pull-back", "", "chalk line draw"),
    (83, "EWS", "skyline", "A tiny Kremlin on a hill dwarfed by glass towers and regional palaces casting shadows over it", "none", "slow crane", "", "wind"),
    ((83, "billionaire"), "MS", "banquet", "Three oligarchs lounge at a gold table with yacht models", "smug, feet up", "slow push", "", "ice clink"),
    (84, "CU", "kremlin_office", "He rolls up a sleeve", "P6 narrow eyes", "micro push", "", "fabric"),
    ((84, "and"), "WS", "oilfield", "Pump jacks across a plain under golden wind streaks; tanker trucks roll", "none", "lateral pan", "", "pump creak, wind"),
    (85, "INS", "desk", "A dented oil barrel with a tag `$12` and `1998`", "none", "top-down", "", "hollow thunk"),
    (86, "MS", "oilfield", "A big gauge needle swings to `$100+`; he watches, arms crossed", "P6/P7 small satisfied nod", "slow push", "", "needle whir"),
    (87, "INS", "desk", "Coins pour from an oil pipe into a state chest; a ledger fills", "none", "top-down", "", "coin cascade"),
    ((87, "paid"), "CU", "desk", "A debt paper torn in two", "hands", "micro push", "", "rip"),
    (88, "WS", "skyline", "Moscow skyline rising: cranes, new towers; a chart line drawn like a contrail (`7%`)", "none", "slow crane up", "", "construction rhythm"),
    ((88, "grew"), "MS", "shop", "Mirror of the 1990s shop: full shelves, a family shopping", "family smiling", "slow push", "MATCH", "till ding"),
    (89, "INS", "stage", "Mirror of the paper poverty chart: figures step up above it (`30%` to `14%`)", "the figures smile and step up", "slow pull-back", "MATCH", "soft chimes"),
    (90, "WS", "banquet", "Long banquet table (motif): oligarchs seated, he sits at the head", "oligarchs fawning", "slow push down the table", "", "cutlery"),
    (91, "INS", "banquet", "Top-down: gold coin stacks pushed back to each guest", "hands push stacks", "top-down", "", "coin slides"),
    ((91, "but"), "MS", "banquet", "The guests' mouths zip shut as he raises one finger", "P6 finger up; oligarchs zip", "slow push", "", "zips x3"),
    (92, "WS", "banquet", "One chair scrapes back; a man stands", "Khodorkovsky stands, defiant", "slow push", "", "chair scrape"),
    (93, "MS", "oilfield", "A man in glasses and a polo neck in front of an oil tower signed `yukos`", "Khodorkovsky arms folded, confident", "slow push", "", "callout `mikhail khodorkovsky`"),
    ((93, "richest"), "EWS", "oilfield", "A skyline of oil towers; the `yukos` tower is tallest, crowned with light", "none", "slow crane", "", "rising tone"),
    ((93, "began"), "2S", "stage", "He hands envelopes to people with megaphones and points at a corruption chart", "Khodorkovsky earnest gestures", "slow lateral", "", "megaphone feedback"),
    (94, "EWS", "runway", "Night snowy runway: a private jet, headlights converging", "none", "slow push", "", "wind, engines"),
    ((94, "arrested"), "MS", "runway", "Masked agents at the jet steps; he raises his hands", "Khodorkovsky calm, hands up", "slow push", "", "boots on metal"),
    (95, "CU", "hall", "Behind a courtroom glass cage, stern", "Khodorkovsky still, blink", "micro push", "", "gavel"),
    ((95, "spent"), "MS", "cell", "Prison cell: tally marks multiply; light cycles; finally the door opens (`2013`)", "Khodorkovsky ages slightly", "slow push", "", "door unlock"),
    (96, "EWS", "oilfield", "The `yukos` tower dismantled by cranes", "none", "slow pull-back", "", "metal clank"),
    ((96, "moved"), "INS", "map_table", "Derrick tokens slide into a tower signed `rosneft` with a Russian flag", "hand slides them", "top-down", "", "slides"),
    (97, "GT", "banquet", "The remaining oligarchs freeze, staring at the empty chair", "eyes wide, still", "slow push", "", "silence"),
    (98, "CU", "stage", "A gilded birdcage full of gold coins held by a hand with a red cuff", "hand", "micro push", "", "cage creak"),
    (99, "WS", "banquet", "Mirror: the same banquet table today; older guests, the host older, colder light", "P8 at head", "slow push down the table", "MATCH", "music: cold reprise"),
    ((99, "still"), "CU", "banquet", "The host's hand rests flat at the head of the table; candles gutter", "P8 hand", "micro push", "", "low cello"),
    # 8 MOAT
    (100, "MS", "tvwall", "He watches a wall of TV monitors", "P6 arms folded", "slow push", "DISSOLVE", "steel grade; TV hum"),
    (101, "GLB", "globe", "Flight north to a pin `barents sea`", "none", "orbital flight", "GLOBE", "whoosh, wind"),
    ((101, "the#2"), "EWS", "barents", "Grey sea cross-section: a submarine (`kursk` on the sail) sinks; a burst of bubbles", "none", "slow tilt down", "", "muffled underwater boom"),
    ((101, "killing"), "CU", "barents", "Sailor caps afloat on dark water among candle lights", "none", "micro push", "DISSOLVE", "water lap; silence"),
    (102, "WS", "dacha", "Sunny seaside terrace: deck chair, phone on the table; calendar days flip", "P6 relaxed on a call", "slow lateral", "", "gulls"),
    ((102, "meeting"), "MS", "hall", "He faces grieving families in a grey hall (backs to camera)", "P6 stiff, hands clasped", "slow push", "", "murmur"),
    (103, "CU", "tv", "An old TV set shows the families and him; static bursts", "none", "micro push", "", "static"),
    (104, "EWS", "skyline", "A needle TV tower; its cables are pulled across the city to the Kremlin", "none", "slow pull-back", "", "cable twang"),
    ((104, "took"), "INS", "desk", "Hands with red cuffs unplug channel cables and plug them all into one socket", "hands", "top-down", "", "plug clicks"),
    (105, "WS", "tvwall", "Twelve TV sets all show the same calm face", "screens identical", "slow pull-back", "", "unified hum"),
    (106, "INS", "map_table", "A magnet over Moscow pulls iron filings from every region", "none", "top-down", "", "magnet hum"),
    (107, "EWS", "theater", "Theatre facade at night, police lights, a cordon", "none", "slow push", "", "sirens far"),
    ((107, "and"), "MS", "theater", "A row of empty seats in grey-green mist", "none", "slow lateral", "", "hiss"),
    ((107, "left"), "CU", "theater", "Candles and flowers along the theatre fence", "none", "micro push", "DISSOLVE", "candle flicker"),
    (108, "EWS", "school", "A small-town school with a bell, first-day flowers and balloons; smoke rises", "none", "slow push", "", "school bell, then silence"),
    ((108, "where"), "CU", "school", "A school bell lying on a gym floor among flowers", "none", "slow push", "", "wind"),
    (109, "MS", "hall", "He chops a flat hand at a meeting table", "P6 firm", "slow push", "", "table thud"),
    ((109, "ended"), "INS", "map_table", "Regional ballot boxes lifted off the map, replaced by sealed appointment letters", "hands", "top-down", "", "lifts and stamps"),
    ((109, "making"), "GT", "hall", "Governors in a line bow to receive letters", "bows", "slow lateral", "", "shuffle"),
    (110, "GLB", "globe", "Russia from orbit: luminous threads from every region pulled tight into Moscow", "none", "slow orbit", "", "string tension"),
    # 9 GLOBAL TURN
    (111, "MS", "kremlin_office", "He stands at a tall window beside a globe on a stand", "P7 hands behind back", "slow push", "DISSOLVE", "navy grade"),
    (112, "EWS", "parliament", "Parliament hall; he speaks at the podium", "P7 speaking gestures (no lip-sync, mouth still)", "slow push", "", "hall reverb"),
    ((112, "the#2"), "CU", "parliament", "Grave look at the podium", "P7 head tilt down, half-lids", "micro push", "", "low strings"),
    ((112, "catastrophe"), "INS", "map_wall", "Motif B: the USSR outline breaks into 15 pieces", "none", "top-down", "", "crack"),
    ((112, "leaving"), "GT", "stage", "Groups of people stand on map pieces outside new borders, looking back", "people look back, brows upturned", "slow crane", "", "wind"),
    (113, "GLB", "globe", "Flight to a pin `munich` with a small German flag", "none", "orbital flight", "GLOBE", "whoosh"),
    ((113, "he"), "WS", "conference", "Conference hall: Western leaders in rows, he at the lectern", "P7 grips lectern", "slow push", "", "hall hush"),
    (114, "CU", "conference", "His finger taps the lectern", "P7 brows down", "micro push", "", "taps"),
    ((114, "called"), "INS", "map_table", "Map of Europe: blue arrows advance east toward Russia's border (`nato`); red warning glow", "none", "top-down", "", "alarm pulse"),
    (115, "GT", "conference", "The audience shrugs; one yawns, one brushes lint off a sleeve", "bored faces", "slow pull-back", "", "cough"),
    (116, "INS", "library", "History book pages flip and stop at a page with a fork in the road (`2007`)", "none", "top-down", "", "page flutter"),
    (117, "MS", "kremlin_corridor", "He reaches a door `president` with a red barrier across it", "P7 stops, eyes flick down", "slow push", "", "barrier clack"),
    (118, "WS", "kremlin_office", "Two chairs; the nameplates swap; he moves to `prime minister`", "P7 sits", "slow lateral", "", "plate slides"),
    ((118, "Dmitry"), "MS", "kremlin_office", "A neat, shorter man with dark hair sits in the president's chair", "Medvedev polite smile", "slow push", "", "callout `dmitry medvedev`"),
    (119, "WS", "road", "A tandem bicycle: he steers and pedals at the front; the other man sits behind with a `president` pennant", "P7 steers; Medvedev holds on", "lateral track", "", "chain whirr, playful"),
    (120, "GLB", "globe", "Flight to the Caucasus: pins `south ossetia` and `abkhazia`", "none", "orbital flight", "GLOBE", "whoosh"),
    ((120, "between"), "EWS", "caucasus", "Green valley: tanks and smoke below snow peaks", "none", "slow push", "", "rumble"),
    (121, "MS", "caucasus", "A tank column halts at a striped barrier", "soldier raises hand", "slow push", "", "brakes"),
    ((121, "and"), "INS", "map_table", "Two regions outlined, stamped `recognized`", "stamp hand", "top-down", "", "stamp thud"),
    (122, "WS", "parliament", "Deputies raise hands in a vote", "hands up in a wave", "slow lateral", "", "rustle"),
    ((122, "from"), "INS", "desk", "Constitution page: `4` crossed out in red ink, `6` written beside it", "pen hand", "top-down", "", "pen scratch"),
    # MID-ROLL
    (123, "WS", "library", "A warm library of history; a globe spins on its stand", "none", "slow push", "", "music: warm interlude"),
    ((123, "subscribe"), "CU", "library", "A hand presses a soft round bell button; the bell rings (no text, no logos)", "hand", "micro push", "", "bell ding"),
    # 10 RETURN AND RUPTURE
    (124, "WS", "road", "Mirror: the tandem wobbles; he climbs off the front", "P7 dismounts, Medvedev steadies", "lateral track", "MATCH", "wobble squeak"),
    (125, "MS", "congress", "Party congress stage: he at the podium, the other man clapping beside", "P7 raised hand; Medvedev polite clap", "slow push", "", "applause"),
    (126, "INS", "desk", "A ballot under a magnifying glass (disputed)", "hand holds the magnifier", "top-down", "", "rustle"),
    ((126, "tens"), "EWS", "snow_square", "Snowy square, tens of thousands with white ribbons and balloons", "crowd sways", "slow crane", "", "chants (wordless), crowd roar"),
    (127, "MS", "kremlin_corridor", "Inauguration: he walks the gilded corridor (`2012`)", "P7 measured walk", "slow push", "", "fanfare (soft)"),
    ((127, "and"), "INS", "desk", "A bench vise tightens on a megaphone", "vise handle turns", "top-down", "", "ratchet"),
    ((127, "foreign-funded"), "CU", "desk", "The vise crushes a newspaper and a folder with a foreign stamp", "none", "micro push", "", "crunch"),
    (128, "GLB", "globe", "Flight to a pin `sochi` on the Black Sea", "none", "orbital flight", "GLOBE", "whoosh"),
    ((128, "Olympics"), "EWS", "sochi", "Seaside stadium bowl, a torch, snow mountains, fireworks (no rings, no logos)", "none", "slow crane", "", "fireworks, cheers"),
    (129, "GLB", "globe", "The globe drifts west from `sochi` to a pin `kyiv`", "none", "orbital flight", "GLOBE", "whoosh, cheers fade"),
    ((129, "protests"), "EWS", "maidan", "Kyiv square at night: tents, barricade smoke, blue-and-yellow flags", "crowd", "slow push", "", "braziers, drums"),
    ((129, "Viktor"), "MS", "maidan", "A tall man with swept-back hair hurries from a palace door toward a helicopter", "Yanukovych glances back, anxious", "slow lateral", "", "callout `viktor yanukovych`; rotor"),
    (130, "ECU", "chess", "His eyes snap open; a chess piece slides hard", "P7 half-lids to wide", "snap punch-in", "SNAP", "single hit"),
    (131, "MS", "crimea", "Two soldiers in green with no insignia at a parliament door; a truck without plates behind", "faceless, still", "slow push", "", "boots, engines"),
    ((131, "home"), "EWS", "crimea", "A bay of grey warships under a white city on hills", "none", "slow pan", "", "gulls, ship horn"),
    (132, "INS", "desk", "A referendum ballot box under a magnifying glass", "hand", "top-down", "", "rustle"),
    ((132, "rejected"), "GT", "conference", "A world assembly (no emblems) raises red voting cards", "cards up", "slow pull-back", "", "murmur"),
    ((132, "Putin"), "MS", "kremlin_office", "He signs in a gold hall; a `crimea` map piece slides onto Russia behind him", "P7 signs, faint smile", "slow push", "", "pen, map click"),
    (133, "EWS", "steppe", "Eastern steppe with slag-heap hills; smoke plumes and embers", "none", "slow lateral", "", "distant booms"),
    (134, "INS", "desk", "Padlocks and chains snap onto trade crates", "none", "top-down", "", "lock snaps"),
    ((134, "falling"), "CU", "oilfield", "The oil gauge needle falls; a coin rolls into a crack", "none", "micro push", "", "descending whir"),
    (135, "WS", "polling", "Stadium rally with flags; an approval meter swings past `80%`", "crowd cheering", "slow crane", "", "cheer swell"),
    # 11 THE CRISIS
    (136, "MS", "polling", "Outdoor ballot box (2020): a voter in a face mask drops a ballot", "voter neutral", "slow push", "DISSOLVE", "charcoal grade begins; birds"),
    ((136, "constitutional"), "INS", "desk", "A thick constitution bristling with amendment tabs", "none", "top-down", "", "tabs flutter"),
    ((136, "by"), "WS", "polling", "A tally board meter swings to `78%`", "officials watch", "slow push", "", "tick"),
    (137, "CU", "desk", "A mechanical term counter rolls back from `4` to `0`", "none", "micro push", "", "odometer roll"),
    ((137, "letting"), "WS", "kremlin_corridor", "A corridor of wall calendars stretches away to `2036` at the far end; he walks it", "P8 measured walk", "slow push", "", "footsteps"),
    (138, "MS", "kremlin_office", "He sits alone at the end of a very long white table, one hand on a chess king", "P8 still, cold half-lids", "slow push", "DISSOLVE", "clock tick"),
    (139, "INS", "desk", "Calendar `24 february 2022` in cold dawn light", "none", "top-down", "", "single low hit"),
    ((139, "ordered"), "GLB", "globe", "Red arrows surge into Ukraine from the north, east and south", "none", "slow orbit", "", "rumble"),
    (140, "MS", "press", "A Kremlin spokesman at a podium, his screen behind", "spokesman stern", "slow push", "", "room tone"),
    ((140, "block"), "INS", "map_table", "The Kremlin's framing: a red wall built along Ukraine against blue arrows", "none", "top-down", "", "bricks"),
    (141, "GT", "conference", "Delegates stand in condemnation; Ukrainian blue-and-yellow flags", "stern faces", "slow pull-back", "", "gavel"),
    (142, "INS", "desk", "An hourglass flipped; the sand stalls", "none", "top-down", "", "tick stops"),
    ((142, "the"), "EWS", "trenches", "A long armoured column stuck in mud between sunflower fields", "none", "slow lateral", "", "engines bogged"),
    ((142, "Western"), "MS", "trenches", "Volunteers unload plain aid crates; blue-and-yellow ribbons", "volunteers determined", "slow push", "", "crate thuds"),
    (143, "WS", "trenches", "Trench lines on a burnt plain, splintered trees", "none", "slow lateral", "", "distant shelling"),
    ((143, "grinding"), "CU", "stage", "Two giant gears grind against each other, sparks", "none", "micro push", "", "grinding"),
    (144, "INS", "desk", "Shop shutters slam down; padlock", "none", "top-down", "", "shutter crash"),
    ((144, "NATO"), "GLB", "globe", "Northern Europe: `finland` and `sweden` light up with small flag pins", "none", "orbital flight", "", "two chimes"),
    (145, "CU", "kremlin_office", "A teacup on the Kremlin desk ripples; calendar `23 june 2023`", "none", "micro push", "", "tremor"),
    (146, "MS", "rostov", "A bald, heavy-browed man in a combat vest shouts into a phone camera", "Prigozhin furious brows, finger jab", "slow push", "", "callout `yevgeny prigozhin`"),
    ((146, "accused"), "CU", "rostov", "His jabbing finger and furrowed brows", "Prigozhin snarls (mouth shape still, no lip-sync)", "micro push", "", "drum"),
    ((146, "launched"), "MS", "road", "Night: a driver revs an armoured vehicle; convoy lights behind", "fighter grim", "slow push", "", "engines"),
    (147, "EWS", "rostov", "Armoured vehicles in front of a military HQ, road sign `rostov-on-don`; the column pulls out toward `moscow`", "fighters lounge on vehicles", "slow push", "", "radio chatter"),
    (148, "MS", "tv", "He addresses the nation on TV, flag behind", "P8 grim, furrowed brows", "slow push", "", "TV hum"),
    (149, "CU", "kremlin_office", "Motif A mirrored: the black phone on the Kremlin desk; a hand hangs up the receiver", "hand", "micro push", "MATCH", "receiver clack; pulse stops"),
    (150, "INS", "desk", "Calendar `23 august 2023`", "none", "top-down", "", "page"),
    ((150, "Prigozhin"), "EWS", "field", "Summer field: a smoke trail from a falling jet into a tree line (no bodies)", "none", "slow push", "", "distant boom"),
    (151, "MS", "stage", "Analysts at a desk with satellite photos and a magnifier", "analysts point, frown", "slow push", "", "photo shuffle"),
    ((151, "while"), "CU", "desk", "An official's hand raised in denial (mirror of the 1999 denial shot)", "hand", "micro push", "MATCH", "slap-free hold"),
    (152, "WS", "kremlin_ext", "Motif B: a crack runs through the Kremlin wall", "none", "slow lateral", "", "crack"),
    ((152, "yet"), "CU", "map_wall", "His hand closes the clamp tighter on the cracked map", "P8 knuckles whiten", "micro push", "", "ratchet"),
    # 12 TODAY
    (153, "WS", "polling", "2024 polling station: glass ballot boxes, his posters", "voters", "slow lateral", "DISSOLVE", "slate grade"),
    ((153, "official"), "INS", "desk", "Result board meter `87%`", "none", "top-down", "", "tick"),
    ((153, "the#2"), "MS", "snow_square", "Victory stage: he waves to a flag crowd", "P8 restrained wave", "slow push", "", "crowd"),
    (154, "GT", "stage", "Observers with clipboards shake their heads; blinds pulled down", "head shakes", "slow pull-back", "", "pen clicks"),
    (155, "INS", "desk", "A ballot with one candidate slot taped over", "hand presses tape", "top-down", "", "tape"),
    ((155, "opposition"), "MS", "stage", "Memorial: portrait of a tall man with short hair and blue eyes, flowers and candles", "portrait of Navalny", "slow push", "", "callout `alexei navalny`; candle flicker"),
    ((155, "died"), "EWS", "colony", "Arctic prison colony in snow, watchtower, polar night", "none", "slow push", "DISSOLVE", "wind, silence"),
    ((155, "weeks"), "CU", "colony", "Flowers laid on snow by the fence", "none", "micro push", "", "soft piano note"),
    (156, "MS", "window", "Motif C mirrored: the old man at a tall Kremlin window, mirroring the boy's window composition (wider); calendar `2026`", "P8 still, slow blink", "slow push", "MATCH", "frost; clock tick"),
    (157, "WS", "factory", "Mirror of the father's factory: shells and vehicles on a production line, sparks", "workers in rows", "lateral pan", "MATCH", "machine rhythm"),
    (158, "INS", "map_table", "Calendar pages `2022` to `2026` pinned along a trench map", "none", "top-down pan", "", "pins"),
    ((158, "straining"), "CU", "desk", "A ledger's binding splits, coins spill", "none", "micro push", "", "split"),
    ((158, "Moscow"), "GLB", "globe", "The globe turns east: a rail-and-pipeline line from `moscow` to a `china` pin", "none", "orbital flight", "", "whoosh"),
    # 13 CONTROVERSIES
    (159, "CU", "kremlin_ext", "A festive Kremlin tower star; a shadow slides over half of it", "none", "slow push", "", "music darkens"),
    (160, "GT", "stage", "Left half, cold blue: critics with blank placards, rights workers, diplomats", "stern faces", "slow lateral", "", "murmur"),
    ((160, "dismantling"), "INS", "desk", "Hands disassemble a ballot box", "hands", "top-down", "", "screws"),
    ((160, "silencing"), "CU", "desk", "A hand covers a microphone", "hand", "micro push", "", "muffle"),
    ((160, "unleashing"), "EWS", "steppe", "A burnt city skyline, smoke and embers", "none", "slow pull-back", "", "distant rumble"),
    (161, "MS", "hague", "The glass doors of an international court, flag poles (no emblems)", "none", "slow push", "", "wind"),
    ((161, "issued"), "INS", "desk", "A document `arrest warrant` dated `march 2023`, sealed", "seal hand", "top-down", "", "seal thud"),
    ((161, "alleged"), "MS", "platform", "An empty platform: a small suitcase and a toy bear on a bench", "none", "slow push", "", "distant train"),
    (162, "WS", "stage", "Right half, warm red: supporters with Russian flags (mirror composition of the critics)", "supporters cheer", "slow lateral", "MATCH", "music warms"),
    (163, "INS", "map_table", "A hand fits the cracked 1990s map pieces back together", "hand", "top-down", "", "pieces click"),
    ((163, "restored"), "MS", "shop", "Callback: the 1990s empty shelves refill; flags in the window", "shopkeeper smiles", "slow push", "MATCH", "till ding"),
    ((163, "defended"), "CU", "stage", "A shield takes blue arrows that bounce off", "none", "micro push", "", "clangs"),
    (164, "INS", "desk", "An official's hand pushes the warrant back across the table", "hand", "top-down", "", "paper slide"),
    # 14 REFLECTION
    (165, "EWS", "memory", "Pastel sunburst: every era's set stacked like cut-out pages", "none", "slow pull-back", "DISSOLVE", "music: theme returns, gentle"),
    (166, "CU", "memory", "Match: the boy at the frosted window, in pastel", "P1 slow blink", "micro push", "MATCH", "frost chime"),
    ((166, "judo"), "MS", "memory", "Match: the throw, in pastel silhouette", "P2 throw", "hold", "MATCH", "soft thud"),
    (167, "INS", "memory", "Match: the silent black phone, dust on the receiver", "none", "top-down", "MATCH", "dial-tone hum"),
    ((167, "weak"), "WS", "memory", "Match: the hollow facade collapsing, in pastel", "none", "slow pull-back", "MATCH", "low rumble"),
    (168, "INS", "memory", "Match: the `2%` card grows to fill the frame", "none", "slow push", "MATCH", "rising swell"),
    ((168, "into"), "CU", "memory", "Match: the pawn becomes a king; he sits in the big chair", "P6 settles", "slow push", "MATCH", "swell peak"),
    (169, "MS", "memory", "Match: the banquet table with the wall of TVs behind it", "oligarchs still", "slow push", "MATCH", "cutlery, TV hum"),
    ((169, "built"), "EWS", "memory", "The table, TVs and governors stack into a vertical tower topped by the Kremlin star", "none", "slow crane up", "", "build-up"),
    (170, "GLB", "globe", "Europe at night: a glowing rift cracks open along Russia's western border", "none", "slow orbit", "", "deep crack"),
    ((170, "deepest"), "CU", "map_wall", "Motif B: the map crack widens, embers in it", "none", "micro push", "", "ember hiss"),
    (171, "MS", "kremlin_corridor", "He walks a long empty corridor; banners of old slogans (blank) fall away behind him", "P8 gunslinger walk", "slow push", "", "footsteps"),
    (172, "CU", "map_wall", "His hands hold the cracked map together with clamps", "P8 hands", "micro push", "", "ratchet"),
    ((172, "a"), "WS", "window", "Motif C finale: he stands at the Kremlin window, clamped map behind, snow falling", "P8 still, cold light", "slow pull-back", "MATCH", "frost; theme resolves"),
    (173, "GLB", "globe", "Pull out from the Kremlin through the clouds to the night Earth (bookend of the opening)", "none", "pull-back to orbit", "", "music final chord; fade to black"),
]

CALLOUTS = ["joseph stalin", "vladimir putin", "anatoly sobchak", "boris yeltsin", "mikhail khodorkovsky",
            "dmitry medvedev", "viktor yanukovych", "yevgeny prigozhin", "alexei navalny"]


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def fmt(t):
    m = int(t // 60)
    return f"{m:02d}:{t - 60 * m:05.2f}"


def main():
    d = json.load(open(TIMING))
    S = d["sentences"]
    total = d["duration"]

    def start_of(ref):
        if isinstance(ref, int):
            return S[ref]["start"], ref
        k, word = ref
        word, _, nth = word.partition("#")
        nth = int(nth or 1)
        seen = 0
        for w in S[k]["words"]:
            if norm(w["w"]) == norm(word):
                seen += 1
                if seen == nth:
                    return w["s"], k
        raise SystemExit(f"word {word!r}#{nth} not in sentence {k}: {S[k]['text']}")

    beats = []
    for b in B:
        t, k = start_of(b[0])
        bid = f"s{k}" if isinstance(b[0], int) else f"s{k}." + re.sub(r"[^a-z0-9]", "", b[0][1].lower().replace("#", "_"))
        beats.append(dict(id=bid, t=t, k=k, scale=b[1], set=b[2], stage=b[3], act=b[4], cam=b[5], trans=b[6], fx=b[7]))
    beats.sort(key=lambda x: x["t"])
    # beats start on the clause, shots run until the next beat; the first beat starts at 0
    beats[0]["t"] = 0.0
    for i, b in enumerate(beats):
        b["end"] = beats[i + 1]["t"] if i + 1 < len(beats) else total + 110 / 60
        b["dur"] = b["end"] - b["t"]

    # VO text spans: words from this beat's start until the next beat's start
    words = [(w["s"], w["w"]) for s in S for w in s["words"]]
    for b in beats:
        b["vo"] = " ".join(w for s, w in words if b["t"] - 1e-6 <= s < b["end"] - 1e-6) if b is not beats[0] else \
            " ".join(w for s, w in words if s < b["end"] - 1e-6)

    problems = []
    for i, b in enumerate(beats):
        if b["scale"] not in FAMILY:
            problems.append(f"beat {i+1}: unknown scale {b['scale']}")
        if i and FAMILY[b["scale"]] == FAMILY[beats[i - 1]["scale"]]:
            problems.append(f"beat {i+1} ({fmt(b['t'])}): same scale family as the previous beat ({b['scale']} after {beats[i-1]['scale']})")
        if b["set"] not in SETS:
            problems.append(f"beat {i+1}: unknown set {b['set']}")
        lim = 7.0 if "HOLD" in b["cam"] else 5.2
        if b["dur"] > lim and i != len(beats) - 1:
            problems.append(f"beat {i+1} ({fmt(b['t'])}): {b['dur']:.2f} s is longer than {lim} s")
        if b["dur"] < 1.0:
            problems.append(f"beat {i+1} ({fmt(b['t'])}): {b['dur']:.2f} s is shorter than 1 s")

    n = len(beats)
    trans = [b["trans"] or "CUT" for b in beats[1:]]
    count = {k: trans.count(k) for k in sorted(set(trans))}
    durs = [b["dur"] for b in beats[:-1]]
    texts = []
    for b in beats:
        for m in re.findall(r"`([^`]+)`", b["stage"] + " " + b["fx"]):
            texts.append((m, b))

    L = []
    L.append("# Vladimir Putin: The Entire History. Shot-by-shot storyboard\n")
    L.append("Generated by `films/putin/storyboard.py` from the word alignment (`src/films/putin/timing.json`). "
             "Timecodes are exact: each beat starts on the first word of its clause and runs to the next beat.\n")
    L.append(f"- Voiceover: {fmt(total)} ({total:.2f} s); film = voiceover + 1.8 s tail, 60 fps, 1920x1080.")
    L.append(f"- Beats: **{n}**, average **{sum(durs)/len(durs):.2f} s** (median {sorted(durs)[len(durs)//2]:.2f} s, "
             f"shortest {min(durs):.2f} s, longest {max(durs):.2f} s).")
    L.append("- Transitions: " + ", ".join(f"{k} {v} ({100*v/len(trans):.0f}%)" for k, v in count.items())
             + ". MATCH and SNAP are hard cuts with a composition match or a punch-in, so clean cuts = "
             f"{100*(count.get('CUT',0)+count.get('MATCH',0)+count.get('SNAP',0))/len(trans):.0f}%.")
    L.append(f"- Shot-scale rule (never the same family twice in a row): "
             + ("**pass**" if not any("scale family" in p for p in problems) else "**FAIL**"))
    L.append("- Scale codes: GLB globe · EWS establishing wide · WS wide · GT group tableau · MS medium · 2S two-shot · "
             "CU close-up · ECU extreme close-up · INS overhead/tactile insert. "
             "Families for the alternation rule: wide (EWS, WS, GT), medium (MS, 2S), close (CU, ECU), insert, globe.")
    L.append("- P1 to P8 are Putin's era variants (see `BIBLE.md`). Characters never lip-sync; acting is brows, lids, tilts, breathing and gestures on the stressed words.")
    L.append("- Text in `backticks` is diegetic (on a prop, sign, map pin or callout). There are no subtitles.\n")
    if problems:
        L.append("## Rule check problems\n")
        L += [f"- {p}" for p in problems]
        L.append("")

    ch_starts = [c[0] for c in CHAPTERS]
    num = 0
    for ci, (k0, title, mood, pal) in enumerate(CHAPTERS):
        k1 = ch_starts[ci + 1] if ci + 1 < len(CHAPTERS) else 10 ** 9
        cb = [b for b in beats if k0 <= b["k"] < k1]
        if not cb:
            continue
        L.append(f"## {title}  ({fmt(cb[0]['t'])} to {fmt(cb[-1]['end'] if ci + 1 < len(CHAPTERS) else total)})\n")
        L.append(f"Mood: {mood}. Palette: " + " ".join(f"`{c}`" for c in pal) + "\n")
        L.append("| # | Time | VO | Shot | Set and 4 depth planes | Staging | Acting | Camera | In | VFX, light, SFX |")
        L.append("|---|---|---|---|---|---|---|---|---|---|")
        for b in cb:
            num += 1
            s = SETS[b["set"]]
            layers = f"**{s[0]}**<br>FG {s[1]}<br>MG {s[2]}<br>BG {s[3]}<br>Far {s[4]}"
            vo = b["vo"].replace("|", "/")
            L.append(f"| {num} | {fmt(b['t'])}<br>{fmt(b['end'])}<br>({b['dur']:.1f} s) | {vo} | {b['scale']} | {layers} | "
                     f"{b['stage']} | {b['act']} | {b['cam']} | {b['trans'] or 'CUT'} | {b['fx']} |")
        L.append("")

    L.append("## Text ledger (every on-screen word)\n")
    L.append("| Text | Time | Kind |")
    L.append("|---|---|---|")
    for m, b in texts:
        kind = "name callout" if m in CALLOUTS else "diegetic"
        L.append(f"| `{m}` | {fmt(b['t'])} | {kind} |")
    L.append("")
    open(OUT, "w").write("\n".join(L) + "\n")
    ids = [b["id"] for b in beats]
    dup = {i for i in ids if ids.count(i) > 1}
    if dup:
        problems.append(f"duplicate beat ids {sorted(dup)}")
    # beats.json for the film compositor (frames at 60 fps)
    J = [dict(id=b["id"], k=b["k"], t0=round(b["t"] * 60), t1=round(b["end"] * 60), scale=b["scale"], set=b["set"],
              trans=b["trans"] or "CUT", vo=b["vo"]) for b in beats]
    json.dump(J, open(os.path.join(ROOT, "src/films/putin/beats.json"), "w"), indent=0)
    print(f"{n} beats, avg {sum(durs)/len(durs):.2f}s; transitions {count}")
    for p in problems:
        print("PROBLEM", p)


if __name__ == "__main__":
    main()
