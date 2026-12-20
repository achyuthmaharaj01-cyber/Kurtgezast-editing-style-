"""MrBeast film storyboard source.

Run:  python3 -I films/mrbeast/storyboard.py
It reads src/films/mrbeast/timing.json and writes films/mrbeast/STORYBOARD.md with exact timecodes
taken from the word alignment, and checks the director's storyboard rules:
  - every beat 1.0-5.2 s (holds up to 7 s only when marked HOLD);
  - never the same shot-scale family twice in a row;
  - the share of hard cuts;
  - every on-screen word (in `backticks`) is listed in the text ledger.
It also writes src/films/mrbeast/beats.json for the film compositor.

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
TIMING = os.path.join(ROOT, "src/films/mrbeast/timing.json")
OUT = os.path.join(HERE, "STORYBOARD.md")
BEATS_JSON = os.path.join(ROOT, "src/films/mrbeast/beats.json")

FAMILY = {"GLB": "globe", "EWS": "wide", "WS": "wide", "GT": "wide", "MS": "medium", "2S": "medium",
          "CU": "close", "ECU": "close", "INS": "insert"}

# ---------------------------------------------------------------- sets (4 depth planes)
# id: (name, foreground, midground, background, distant)
SETS = {
    "globe": ("Vector Earth", "drifting cloud wisps (depth 1.4)", "pins, flight arcs, small flags",
              "faceted Earth: flat land tones, terminator shading", "starfield, atmosphere rim glow"),
    "bedroom": ("Jimmy's bedroom (motif A)", "bed corner, game controller on the duvet (1.35)",
                "desk with the secondhand laptop, swivel chair, the boy", "posters (generic shapes), shelf, lamp",
                "window: Greenville night, pine silhouettes, porch light across the street"),
    "counter": ("The counter stage (motif C)", "stage-edge footlights (1.35)", "giant mechanical odometer counter",
                "layered card cut-outs in chapter colours", "soft cyclorama gradient"),
    "greenville": ("Greenville street", "mailbox, picket fence (1.35)", "small brick house, bike in the drive",
                   "oak trees, water tower without lettering", "warm sky, cicada haze"),
    "ballfield": ("Little League field", "chain-link fence (1.4)", "pitcher's mound, batter, catcher",
                  "dugout, bleachers, scoreboard (numbers only)", "floodlights, golden sky"),
    "hospital": ("Exam room", "curtain edge, IV pole (1.35)", "exam bed, the teen, doctor",
                 "cabinet, chart on the wall (no text), scale", "window: overcast car park"),
    "kitchen": ("Family kitchen", "fruit bowl, chair back (1.3)", "table, mother and son", "cabinets, fridge with drawings",
                "window: back yard, swing set"),
    "porch": ("Front porch at dusk", "porch rail, potted plant (1.35)", "front door, the teen with a duffel bag",
              "house facade, porch light", "street, dusk sky"),
    "school": ("Graduation lawn", "folding chairs in rows (1.4)", "graduates tossing caps", "brick school front, banner",
               "blue sky, balloons"),
    "campus": ("University quad", "lamp post, bench (1.35)", "students with backpacks, the freshman",
               "lecture hall facade, clock tower", "pale sky, birds"),
    "callgrid": ("Video-call grid", "headset cable (1.25)", "4 to 6 call tiles with friends' faces",
                 "dark desktop wallpaper", "monitor glow falloff"),
    "lab": ("The thumbnail lab (metaphor)", "beakers, pinned printouts (1.35)",
            "whiteboard of thumbnails with red-marker circles, the teen in safety goggles",
            "pegboard of sticky notes, graphs", "lab lamp haze"),
    "screen": ("Monitor insert", "keyboard edge (1.2)", "screen content: graph, counter, upload bar", "desk surface",
               "room glow falloff"),
    "desk": ("Tabletop insert", "hands, pen, phone (1.2)", "the hero paper or object", "desk surface texture",
             "soft out-of-focus room"),
    "stage": ("Metaphor stage", "floor-edge props (1.3)", "the metaphor object and characters",
              "layered card cut-outs in chapter colours", "soft cyclorama gradient"),
    "street": ("Small-town street corner", "bus-stop bench, planter (1.35)", "two people, a camera operator",
               "shopfronts (blank signs), awnings", "golden-hour sky, power lines"),
    "flywheel": ("The flywheel machine (metaphor)", "gear teeth (1.35)", "a giant flywheel with buckets: deal, stunt, views, bigger deal",
                 "pipes and belts", "warm workshop haze"),
    "island": ("Private island", "palm fronds (1.4)", "island with one house, a dock, a boat",
               "turquoise lagoon", "big sky, gulls"),
    "office": ("Early office", "water cooler (1.3)", "two desks, whiteboard of video ideas, manager and creator",
               "glass wall, plants", "window: small-town rooftops"),
    "warehouse": ("Production warehouse", "flight cases, cables (1.4)", "set pieces under construction, crew",
                  "steel trusses, lighting rigs", "high skylights, light shafts"),
    "forest": ("Hillside planting", "sapling crates (1.4)", "volunteers planting rows of saplings",
               "terraced slope, young trees", "mountain ridge, sun"),
    "ocean": ("Beach and sea cleanup", "nets, buoys (1.4)", "volunteers with sacks, a boat with a net",
              "waves, rocks", "horizon, gulls"),
    "foodbank": ("Food bank", "pallet of boxes (1.35)", "volunteers passing boxes down a line",
                 "shelves of tins, roll-up door", "sunlit loading bay"),
    "arena": ("Game-show arena", "barrier rail (1.4)", "hundreds of contestants in plain numbered bibs",
              "giant LED wall (generic shapes), stands", "rig lights, haze"),
    "booth": ("Dubbing booth", "mic pop filter (1.3)", "voice actor at a mic, script stand",
              "foam panels, window to the desk", "control-room glow"),
    "billboard": ("Billboard street at night", "traffic lights (1.35)", "billboards with plain lettering, cars",
                  "tall buildings", "night sky, clouds"),
    "summit": ("The crown hill (metaphor)", "rocks (1.35)", "a summit with a crown on a plinth, climbers",
               "lower peaks of subscriber counters", "dawn sky"),
    "tower": ("Corporate tower", "lamp post (1.35)", "a huge glass headquarters with a music-note crest (generic)",
              "skyline", "dusk sky"),
    "livestream": ("Milestone studio", "camera on a jib (1.4)", "giant counter wall, crew, the creator",
                   "studio trusses, confetti cannons", "LED haze"),
    "ghostkitchen": ("Ghost kitchen (cutaway)", "delivery bags (1.35)", "cooks at grills, order tickets, delivery riders",
                     "stainless walls, hoods", "back-door alley, scooters"),
    "mall": ("Mall atrium", "planters, railing (1.4)", "restaurant front, a sea of fans", "atrium balconies, skylight",
             "glass roof, sky"),
    "phone": ("Phone insert", "thumb (1.2)", "phone screen: posts and photos", "table surface", "soft room"),
    "court": ("Courtroom", "bench rail (1.35)", "two lawyer tables, files", "judge's bench (no seals), wood panels",
              "tall windows"),
    "factory": ("Chocolate line", "conveyor guard (1.35)", "bars on the conveyor, wrappers folding",
                "mixers, pipes", "factory windows, steam"),
    "store": ("Supermarket aisle", "trolley handle (1.4)", "a shelf of chocolate bars, shoppers",
              "aisles in perspective", "ceiling lights"),
    "storm": ("The storm (metaphor)", "wind-bent grass (1.4)", "a bright studio tent on a hill", "dark rolling clouds",
              "lightning flashes far away"),
    "lawoffice": ("Law-firm review room", "document boxes (1.35)", "reviewers at long tables, a document counter",
                  "glass walls, filing shelves", "city at night"),
    "vegas": ("Desert soundstage", "cable ramps (1.4)", "contestants in bibs on a huge stage, cots",
              "soundstage walls, lights", "desert heat shimmer through the open door"),
    "boardroom": ("Boardroom", "glass of water, laptop lid (1.3)", "long table, executives, the CEO at a screen",
                  "glass wall, chart screen", "skyline window"),
    "studiolot": ("Studio lot", "lamp post, golf cart (1.35)", "sound stages, a central star on a plinth",
                  "water tower without lettering, palms", "sunset sky"),
    "living": ("Living room TV", "sofa back with family heads (1.4)", "TV showing a game show", "shelves, lamp",
               "window: night street"),
    "lunch": ("School lunch table", "trays (1.35)", "lunch kits, a parent and kids' empty seats", "cafeteria wall",
              "high windows"),
    "village": ("Ghana village", "cocoa pods on a branch (1.4)", "new school building, well, kids' backpacks on hooks",
                "cocoa trees, houses", "warm sky"),
    "memory": ("Memory stage (pastel)", "paper sunburst rays (1.35)", "replayed motif composition",
               "stacked era cut-outs", "pastel sunburst"),
}

# ---------------------------------------------------------------- chapters
CHAPTERS = [
    (0, "1. Hook", "Cosmic, then a lonely bedroom", ["#0D1230", "#26346B", "#5B6BB0", "#36C2F0", "#FFD23F", "#F4EBD9"]),
    (6, "2. Origin: Greenville", "Childhood amber, then hospital slate", ["#F6E7C8", "#E8A85B", "#7BA05B", "#6F7F95", "#C9D3DE", "#3C6FB4"]),
    (15, "3. The product takes shape", "Night bedroom: monitor cyan and lamp amber", ["#141A33", "#2C3E66", "#36C2F0", "#F2B33D", "#E9E2D0", "#E2574C"]),
    (31, "4. Struggle and breakthrough", "The grind in the dark, then gold", ["#121522", "#2A2F45", "#8A93A8", "#FFD23F", "#F7F1E3", "#3FA34D"]),
    (41, "5. The one who understood", "Golden hour and money green", ["#F7E9C7", "#F2B33D", "#3FA34D", "#2E5E4E", "#C96A3B", "#FFFFFF"]),
    (51, "6. The business-model turn", "Bright primaries, workshop warmth", ["#2F80ED", "#FFD23F", "#E2574C", "#3FA34D", "#F7F1E3", "#1D2333"]),
    (61, "7. Defending the moat", "Forest green, ocean teal, arena crimson, globe indigo", ["#2E7D4F", "#1FA2A6", "#C7353A", "#26346B", "#F2C14E", "#F4EBD9"]),
    (74, "Mid-roll", "Warm bedroom", ["#3B2F2A", "#8C5A3C", "#E7CFA0", "#F6EEDC", "#2F80ED", "#C0504D"]),
    (75, "8. Rival and counterpunch", "Night arena: crown gold, red against blue", ["#0F1426", "#C7353A", "#2F80ED", "#F2C14E", "#E9E2D0", "#6B4FA0"]),
    (88, "9. The first big mistake", "Diner neon, soggy grey, then chocolate and retail bright", ["#F25C54", "#F7B267", "#7A7F87", "#5B3A29", "#2F80ED", "#FFF4E0"]),
    (104, "10. The crisis", "Storm slate and crimson, desert heat", ["#1E2230", "#3C4256", "#9AA3B5", "#B23A48", "#E8A33D", "#F1EFEA"]),
    (117, "11. Modern leader and scale", "Corporate navy and gold, chocolate brown", ["#14213D", "#2F4B7C", "#F2C14E", "#5B3A29", "#E5E5E5", "#3FA34D"]),
    (132, "12. Controversies and responses", "Split: cool critics against warm responses", ["#3B5B7A", "#D5DEE7", "#2B2B2B", "#F1EFEA", "#E8A33D", "#3FA34D"]),
    (139, "13. Reflection", "Pastel memories, then the bedroom at night", ["#FBE3C3", "#F6C6C7", "#CBB7E4", "#A9D6E5", "#FFD23F", "#141A33"]),
]

# ---------------------------------------------------------------- beats
# J-variants: J1 ballplayer 8-14 | J2 teen gamer / sick teen 13-17 | J3 grinder 18-19 (2016-17) |
# J4 rising creator 19-22 (2017-20) | J5 peak 23-26 (2021-24) | J6 mogul 26-28 (2024-26)
B = [
    # 1 HOOK
    (0, "GLB", "globe", "Night Earth turning; thousands of tiny screen-lights spark on across every continent", "none", "slow orbital dolly-in", "FADE", "stars twinkle; low pad swells"),
    ((0, "watch"), "EWS", "stage", "A sea of glowing phones and TVs as a city of light; all the beams converge on one point", "none", "slow crane up", "", "soft rising shimmer"),
    (1, "INS", "counter", "Motif C planted: the giant odometer rolls up and settles on `525,000,000`", "none", "micro push", "", "mechanical ticking, settle clunk"),
    (2, "MS", "bedroom", "Motif A planted: a small bedroom at night; a chunky secondhand laptop glows on the desk", "J2 hunched in the chair, face lit cyan", "slow dolly-in", "", "laptop fan hum, crickets"),
    ((2, "run"), "CU", "screen", "Webcam view of the 13-year-old in a small window; the view counter beside it is empty", "J2 waves at the camera, then waits", "micro push", "", "keyboard tap"),
    (3, "INS", "counter", "Calendar pages `2012` `2013` `2014` `2015` flip past while the counter barely moves", "none", "slow lateral pan", "DISSOLVE", "pages flap; one lonely tick"),
    (4, "EWS", "warehouse", "A huge production warehouse with sets and crew, lit like a cathedral", "crew busy, small", "slow push-in", "", "industrial hum, distant drills"),
    ((4, "videos"), "INS", "desk", "A stack of cash slides off a ledger page marked `media` into a red arrow", "none", "top-down drift", "", "paper slide"),
    ((4, "lose"), "CU", "stage", "Money bills fly out of a film camera's lens like confetti and vanish", "none", "micro push", "", "flutter, low thump"),
    (5, "MS", "warehouse", "The present-day creator stands in the warehouse doorway, backlit, turning to camera", "J6 confident half-smile, hands in hoodie pocket", "slow dolly-in", "", "callout `mrbeast`; music swell, then drop"),
    # 2 ORIGIN
    (6, "GLB", "globe", "Fly-in to a pin `greenville` with a small United States flag", "none", "orbital flight, settle on pin", "GLOBE", "whoosh; soft acoustic theme"),
    ((6, "named"), "MS", "greenville", "A quiet teenager on a front step tying his shoes, a baseball glove beside him", "J2 shy, looks up from under his cap", "slow push", "", "callout `jimmy donaldson`; cicadas"),
    (7, "INS", "desk", "A birth certificate on a table stamped `may 7, 1998` and `wichita, kansas`; tiny baseball socks beside it", "a mother's hand smooths it", "top-down push", "", "stamp thud, paper rustle"),
    ((7, "and"), "EWS", "greenville", "A moving truck arrives at the small brick house; oak trees, water tower", "tiny figures unloading", "slow crane down", "", "truck brakes, birds"),
    ((7, "Susan"), "2S", "kitchen", "The mother at the kitchen table with her young son; a second chair stands empty", "mother: warm, tired smile; J1 swings his legs", "slow push", "", "callout `susan parisher`; a single calendar page `2007`"),
    (8, "WS", "ballfield", "Little League field in golden light; the kid crouches at the plate", "J1 determined, wiggles the bat", "slow lateral pan", "", "crowd chatter, bat tap"),
    (9, "CU", "ballfield", "His eyes under the cap brim, a college pennant reflected in them", "J1 eyes narrow, focused", "micro push", "", "glove pop"),
    (10, "INS", "stage", "A baseball rolls slowly off a table edge into shadow", "none", "top-down drift", "", "music thins to one note"),
    (11, "MS", "hospital", "Exam room: the teen on the bed, the doctor holding a tablet", "J2 shoulders up, worried brows", "slow push", "DISSOLVE", "slate light; monitor beeps"),
    ((11, "chronic"), "CU", "hospital", "A simple glowing diagram of the digestive tract, red inflamed sections pulsing", "none", "micro push", "", "low pulse"),
    (12, "WS", "ballfield", "The teen jogs behind teammates; his jersey hangs loose; he stops, hands on knees", "J2 thinner, winded, head down", "slow lateral track", "", "coach whistle, wind"),
    (13, "INS", "stage", "A bottle of fizzing energy (a glowing orb) leaves the glove and floats away", "none", "top-down drift", "", "fizz, soft whoosh"),
    (14, "CU", "bedroom", "The orb flies into the laptop screen; the boy's face lights up", "J2 eyes widen, slow smile", "snap punch-in", "SNAP", "zap, music returns"),
    # 3 PRODUCT TAKES SHAPE
    (15, "WS", "bedroom", "Motif A: the bedroom at night, a calendar `february 2012` on the wall", "J2 13 years old, swivel chair, big headset", "slow dolly-in", "DISSOLVE", "upload chime"),
    (16, "INS", "screen", "A generic console screen generating a gamertag: letters spin and stop", "thumb on a controller", "top-down drift", "", "controller clicks"),
    ((16, "Xbox"), "ECU", "screen", "The name card lands: `mrbeast6000`", "none", "micro push", "", "ding"),
    (17, "MS", "bedroom", "Years later, the name tag on the door: the `6000` peels off, leaving `mrbeast`", "J3 peels it with a grin", "slow push", "MATCH", "sticker peel"),
    (18, "WS", "store", "A supermarket aisle where every chocolate wrapper reads `mrbeast`", "shoppers reach for bars", "slow lateral pan", "", "store ambience"),
    (19, "CU", "screen", "A thumbnail grid of plain early videos, all with tiny view counts", "none", "micro push", "", "sad click"),
    (20, "MS", "bedroom", "Playing a block-building game and a shooter on the monitor (generic shapes)", "J2 leaning in, tongue out, mashing keys", "slow push", "", "game blips"),
    (21, "INS", "desk", "A notebook with guessed earnings beside cartoon heads of bigger creators", "pencil writes question marks", "top-down", "", "pencil scratch"),
    (22, "ECU", "screen", "A tumbleweed rolls across an empty comment section", "none", "imperceptible push", "", "silence; one cricket"),
    (23, "GT", "school", "Graduation lawn: caps fly; a banner `class of 2016`", "J3 tosses his cap", "slow crane", "", "cheering, applause"),
    ((23, "enrolled"), "MS", "campus", "The freshman on the quad with a backpack, looking at a map", "J3 lost, eyes darting", "slow push", "", "campus bell"),
    (24, "INS", "desk", "A class schedule; a calendar tears off 14 days; the backpack drops", "hand drops a pen", "top-down drift", "", "page rips, thud"),
    (25, "ECU", "desk", "A sticky note `2 weeks` on the dorm door", "none", "snap punch-in", "SNAP", "single low hit"),
    (26, "WS", "porch", "Dusk: the front door closes; the teen stands on the porch with a duffel bag", "J3 slumped, looks back at the door", "slow pull-back", "", "door click, crickets"),
    (27, "MS", "lab", "Motif: the thumbnail lab. The teen in safety goggles in front of a whiteboard of thumbnails", "J3 pushes up the goggles, determined", "slow push", "", "fluorescent buzz"),
    (28, "GT", "callgrid", "A grid of video-call tiles: friends with headsets, all talking at once", "friends gesture, nod, argue", "slow pull-back", "", "overlapping muffled chatter"),
    ((28, "studying"), "INS", "lab", "Red marker circles faces, arrows and bright colours on printed thumbnails", "hand circles", "top-down", "", "marker squeak"),
    ((28, "why"), "CU", "screen", "A retention graph drops off a cliff at `0:10`", "none", "micro push", "", "descending tone"),
    (29, "WS", "stage", "Most creators roll dice at a table", "creators shrug and throw", "slow lateral pan", "", "dice rattle"),
    (30, "INS", "lab", "The chalkboard fills with formulas around a thumbnail", "chalk writes fast", "top-down drift", "", "chalk scratch"),
    # 4 STRUGGLE AND BREAKTHROUGH
    (31, "MS", "bedroom", "Motif A at 3 a.m.: empty cans, the teen editing with tired eyes", "J3 droopy half-lids, slow blinks", "slow push", "DISSOLVE", "clock ticks"),
    (32, "INS", "counter", "Motif C: the counter crawls to `100,000` after years of calendar pages", "none", "top-down drift", "", "slow ticks"),
    ((32, "which"), "CU", "desk", "A calendar page `july 2016` with a small sticker star", "none", "micro push", "", "small ding"),
    (33, "WS", "kitchen", "A near-empty fridge; a jar with a few coins", "J3 checks the jar, sighs", "slow lateral pan", "", "fridge hum"),
    (34, "INS", "desk", "A calendar page lands: `january 9, 2017`", "none", "top-down push", "", "thud; music pulses"),
    (35, "MS", "bedroom", "The teen faces a camera on a tripod and starts counting on his fingers", "J3 earnest, upright", "slow dolly-in", "", "counting murmur (non-sync)"),
    (36, "CU", "bedroom", "A wall clock spins through 40 hours; the window cycles day, night, day", "J3 hair messier each cycle", "micro push", "DISSOLVE", "clock whirr"),
    (37, "INS", "screen", "The timeline on an editor speeds up: fast-forward arrows race along it", "mouse drags", "top-down drift", "", "fast-forward chirps"),
    ((37, "just"), "ECU", "screen", "An upload bar fills to the top of a `24:00:00` limit with a sliver to spare", "none", "imperceptible push", "", "upload whoosh"),
    (38, "MS", "bedroom", "The view counter climbs; the teen sits upright, blinking", "J3 eyebrows climb", "slow push", "", "ticks accelerate"),
    ((38, "and"), "EWS", "counter", "Motif C: the counter roars past `30,000,000` in a burst of gold", "none", "slow crane up", "", "ratchet whirr, swell"),
    (39, "INS", "stage", "A lucky four-leaf clover is struck through and replaced by a magnet", "none", "top-down", "", "pop"),
    (40, "MS", "stage", "A giant magnet pulls glowing eyes (attention icons) from across a crowd of tiny people", "crowd heads turn", "slow pull-back", "", "magnet hum"),
    # 5 THE ONE WHO UNDERSTOOD
    (41, "EWS", "greenville", "Golden-hour Greenville; a calendar `june 2017` in a shop window", "none", "slow crane down", "DISSOLVE", "warm theme returns"),
    ((41, "came"), "MS", "bedroom", "The creator opens an email on the laptop, face lit gold", "J4 jaw drops", "slow push", "", "notification ping"),
    (42, "INS", "desk", "A sponsorship check slides into frame: `quidd` and `$10,000`", "hand slides it", "top-down push", "", "paper slide"),
    ((42, "offered"), "CU", "desk", "The check's edge glints; the numbers shine", "none", "micro push", "", "shimmer"),
    (43, "WS", "stage", "Motif B planted: the $10,000 check on a pedestal under a spotlight", "J4 circles it, hands on head", "slow lateral pan", "", "awed hum"),
    (44, "INS", "desk", "Three thought bubbles: rent, a car, a piggy bank", "none", "top-down drift", "", "three soft pops"),
    (45, "CU", "street", "The creator turns away from the bubbles, a spark in his eyes", "J4 sly grin, brow lift", "micro push", "", "whoosh"),
    (46, "2S", "street", "On a street corner, the creator hands the check-envelope to a man sitting on a bench; a friend films", "J4 kneels to eye level; the man looks up, hands to his mouth", "slow push", "", "street ambience, music swells"),
    (47, "INS", "phone", "A phone screen: the view count spins up, hearts float", "thumb scrolls", "top-down", "", "notification cascade"),
    (48, "MS", "stage", "Other creators look at the pedestal, puzzled, scratching heads", "creators frown", "slow push", "", "single string pluck"),
    (49, "INS", "desk", "The check: the word `paycheck` crossed out", "red pen", "top-down", "", "pen scratch"),
    (50, "ECU", "desk", "Replaced by `budget`", "red pen", "imperceptible push", "", "stamp thud"),
    # 6 BUSINESS-MODEL TURN
    (51, "WS", "flywheel", "Motif: the flywheel machine starts turning in a warm workshop", "J4 cranks the handle", "slow lateral pan", "", "machine starts, ratchet"),
    (52, "INS", "flywheel", "Bucket 1: a brand-deal envelope drops in; bucket 2: the money pours into a stunt prop", "none", "top-down drift", "", "clank, pour"),
    ((52, "pull"), "CU", "flywheel", "Bucket 3 fills with glowing view icons", "none", "micro push", "", "fizz"),
    ((52, "charge"), "MS", "flywheel", "Bucket 4 hands back a bigger envelope stamped `2x`", "J4 catches it, nods", "slow push", "", "stamp"),
    (53, "INS", "desk", "A check `$10,000`", "none", "top-down", "", "tick"),
    (54, "ECU", "desk", "A bigger check `$100,000` slams down on top", "none", "snap punch-in", "SNAP", "thump"),
    (55, "EWS", "island", "A private island with one house and a dock, a bow on top", "none", "slow crane", "", "gulls, waves, fanfare sting"),
    (56, "2S", "office", "Two childhood friends arrive with cameras", "Chandler towers, grinning; the creator hugs him", "slow push", "", "callout `chandler hallow`"),
    ((56, "and"), "CU", "office", "A third friend joins, holding a boom mic", "Ava waves, laughs", "slow push", "", "callout `ava kris tyson`"),
    (57, "INS", "desk", "A calendar `2018` and a contract with two signature lines", "pen signs", "top-down", "", "pen scratch"),
    ((57, "Reed"), "2S", "office", "A manager in a navy blazer spreads charts while the creator scribbles on a whiteboard", "manager points at a spreadsheet; creator ignores it, drawing", "slow lateral pan", "", "callout `reed duchscher`; office hum"),
    ((57, "while"), "CU", "screen", "A retention line held perfectly flat, the creator's finger tracing it", "J4 squints", "micro push", "", "tone holds"),
    (58, "WS", "stage", "Onlookers with clipboards shake their heads at the spinning flywheel", "onlookers frown", "slow pull-back", "", "murmur"),
    (59, "MS", "flywheel", "Motif: the flywheel today, much bigger, spinning fast", "J6 at the crank", "slow push", "MATCH", "deep whirr"),
    (60, "INS", "desk", "A price tag on a string", "none", "top-down", "", "tag flip"),
    ((60, "which"), "CU", "stage", "The tag's number climbs from `$10,000` to `$3,000,000 - $4,000,000`", "none", "micro push", "", "rapid ticks"),
    ((60, "for"), "WS", "warehouse", "A single huge set: a full-size build under lights", "crew tiny", "slow crane", "", "construction hum"),
    # 7 DEFENDING THE MOAT
    (61, "MS", "stage", "Dozens of copycat creators in identical bright hoodies line up", "copycats mimic one pose", "slow lateral pan", "", "copy-machine clunks"),
    (62, "INS", "screen", "A thumbnail grid: every thumbnail the same shocked face and arrow", "none", "top-down drift", "", "clicks"),
    ((62, "frantic"), "CU", "screen", "Fast jump-cut frames flicker; stacks of fake cash", "none", "micro push", "", "rapid swishes"),
    (63, "WS", "warehouse", "The production grows: cranes, a full-size build, crowds of crew", "J5 in the middle, small", "slow crane up", "", "build sounds"),
    (64, "INS", "desk", "A calendar `october 2019`", "none", "top-down", "", "page flip"),
    ((64, "Mark"), "2S", "forest", "Two creators on a hillside with a sapling crate", "Mark Rober grins, hands a shovel; J5 takes it", "slow push", "", "callout `mark rober`"),
    ((64, "raising"), "INS", "counter", "Motif C: the counter reads `$20,000,000`; a sapling icon sprouts beside it", "none", "top-down drift", "", "ticks"),
    ((64, "plant"), "EWS", "forest", "Hills fill with rows of planted saplings", "volunteers tiny", "slow crane", "", "birdsong"),
    (65, "MS", "ocean", "A beach cleanup at dawn; a calendar `october 2021` on a lifeguard tower", "volunteers fill sacks", "slow lateral pan", "DISSOLVE", "waves"),
    ((65, "raised"), "INS", "counter", "The counter reads `$30,000,000`; a net lifts trash from the water", "none", "top-down drift", "", "net lift, splash"),
    (66, "MS", "foodbank", "A food bank: the creator passes boxes down a line of volunteers; a sign `beast philanthropy`", "J5 sleeves up, laughing", "slow push", "", "boxes thud"),
    ((66, "dedicated"), "WS", "foodbank", "The loading bay: a truck being filled, a calendar `september 2020`", "volunteers busy", "slow pull-back", "", "truck beep"),
    (67, "INS", "desk", "A calendar `november 2021`", "none", "top-down", "", "page flip"),
    ((67, "recreated"), "EWS", "arena", "A vast arena with 456 contestants in plain numbered bibs on a giant playing field", "contestants tiny, waiting", "slow crane down", "", "crowd murmur, arena hum"),
    (68, "CU", "stage", "A cost counter spins to `$3,500,000`", "none", "micro push", "", "ticks"),
    ((68, "backed"), "INS", "desk", "A sponsor card `brawl stars` paper-clipped to the budget", "clip snaps", "top-down", "", "clip snap"),
    ((68, "with"), "MS", "arena", "A glass vault filling with cash: `$456,000`", "contestants look up", "slow push", "", "cash pour"),
    (69, "EWS", "counter", "Motif C: the counter rolls past `700,000,000` views", "none", "slow crane up", "", "ratchet roar"),
    (70, "CU", "booth", "A microphone and a pop filter; a speech bubble splits into many languages", "none", "micro push", "", "airy whoosh"),
    (71, "INS", "desk", "A calendar `july 2021` and a script page", "none", "top-down", "", "page flip"),
    ((71, "Spanish"), "GT", "booth", "A row of booths: voice actors dub the same scene", "actors in headphones, expressive", "slow lateral pan", "", "muffled voices"),
    ((71, "using"), "CU", "booth", "A voice actor's lips near the mic (no sync to narration)", "actor nods, smiles", "micro push", "", "mic thump"),
    (72, "INS", "screen", "A generic player with an audio-track menu listing languages; calendar `february 2023`", "cursor clicks", "top-down", "", "click"),
    ((72, "MrBeast"), "MS", "livestream", "The creator on a showcase stage, spotlight", "J5 waves", "slow push", "", "applause"),
    (73, "GLB", "globe", "Viewer dots light across the globe outside the US", "none", "orbital pull-back", "GLOBE", "whoosh"),
    ((73, "80"), "INS", "globe", "An `80%` ring fills around the globe", "none", "slow drift", "", "chime"),
    # MID-ROLL
    (74, "MS", "bedroom", "Motif A by day: a generic bell button on the laptop glows", "a hand taps the bell", "slow push", "DISSOLVE", "bell ding"),
    # 8 RIVAL AND COUNTERPUNCH
    (75, "EWS", "summit", "A summit with a crown on a plinth in dawn light", "none", "slow crane", "", "fanfare (low)"),
    ((75, "where"), "CU", "summit", "The crown glints", "none", "micro push", "", "shimmer"),
    (76, "INS", "desk", "A calendar `2018`; two banners pinned: red against blue", "none", "top-down", "", "pins"),
    ((76, "Swedish"), "MS", "summit", "A blond creator with a gaming headset on one side of the summit", "PewDiePie grins, arms crossed", "slow push", "", "callout `pewdiepie`; flag `sweden` pin"),
    ((76, "Indian"), "WS", "tower", "A huge corporate music-label headquarters on the other side", "none", "slow crane", "", "label `t-series`; flag `india` pin"),
    ((76, "for"), "MS", "summit", "Both sides climb toward the crown with ropes", "climbers pull", "slow pull-back", "", "rope creaks"),
    (77, "CU", "billboard", "The creator runs in with a banner on a pole", "J4 determined, sprinting", "slow push", "", "footsteps"),
    (78, "WS", "billboard", "Billboards light up reading `subscribe to pewdiepie`", "cars pass", "slow lateral pan", "", "neon buzz"),
    (79, "INS", "counter", "Motif C: the label's counter clicks to `100,000,000`; calendar `april 2019`", "none", "top-down drift", "", "clunk"),
    ((79, "becoming"), "EWS", "tower", "The tower raises the crown on its roof", "none", "slow crane up", "", "brass sting"),
    (80, "MS", "summit", "The crown sits behind glass in the tower; calendars flip", "none", "slow push", "DISSOLVE", "clock ticks"),
    (81, "WS", "summit", "The creator keeps climbing the subscriber mountain, pack on his back", "J5 steady, eyes up", "slow crane", "", "boots on rock"),
    (82, "INS", "desk", "A calendar `november 2022`", "none", "top-down", "", "page flip"),
    ((82, "passed"), "2S", "summit", "He passes PewDiePie on the rope and they bump fists", "PewDiePie nods, J5 grins", "slow push", "", "fist bump"),
    (83, "INS", "desk", "A calendar `june 1, 2024`", "none", "top-down", "", "page flip"),
    ((83, "MrBeast"), "WS", "tower", "The creator's flag rises above the tower", "none", "slow crane up", "", "flag snap"),
    ((83, "claim"), "MS", "summit", "He lifts the crown", "J5 lifts, awed", "slow push", "", "choir swell"),
    (84, "INS", "phone", "A phone post: `we have finally avenged pewdiepie`", "thumb taps post", "top-down", "", "post whoosh"),
    (85, "WS", "summit", "He sets the crown down and keeps climbing a taller peak", "J6 strides on", "slow lateral pan", "", "wind"),
    (86, "INS", "desk", "A calendar `june 12, 2026`", "none", "top-down", "", "page flip"),
    ((86, "became"), "EWS", "livestream", "Motif C: the giant counter wall rolls to `500,000,000`; confetti", "crew cheers", "slow crane up", "", "confetti cannons, cheering"),
    (87, "CU", "screen", "A livestream viewer badge `600,000+ watching`", "none", "micro push", "", "chat pings"),
    # 9 FIRST BIG MISTAKE
    (88, "MS", "boardroom", "Night: the creator alone with a chart of ad revenue, a ceiling line above it", "J5 rubs his beard, frowns", "slow push", "DISSOLVE", "music lowers"),
    (89, "INS", "screen", "A bar chart hits a glass ceiling", "none", "top-down drift", "", "glass tink"),
    (90, "CU", "stage", "A cardboard box: `products`", "hands lift the lid", "micro push", "", "box creak"),
    (91, "INS", "desk", "A calendar `december 2020`; a contract `virtual dining concepts`", "pen signs", "top-down", "", "pen scratch"),
    ((91, "MrBeast"), "WS", "ghostkitchen", "Cutaway of a ghost kitchen: cooks at grills under a sign `mrbeast burger`", "cooks hustle", "slow lateral pan", "", "sizzle"),
    ((91, "operating"), "GLB", "globe", "300 pins light up across the US", "none", "orbital drift", "GLOBE", "pin ticks"),
    (92, "MS", "ghostkitchen", "Delivery riders stream out the back door with bags", "riders zoom", "slow push", "", "scooters"),
    ((92, "and"), "INS", "counter", "The counter: `1,000,000` burgers, then `1,000` locations", "none", "top-down drift", "", "ticks"),
    (93, "CU", "desk", "A calendar `september 2022`", "none", "top-down", "", "page flip"),
    ((93, "American"), "EWS", "mall", "A huge mall atrium under a glass roof; a sign `american dream`", "none", "slow crane down", "", "atrium echo"),
    ((93, "thousands"), "MS", "mall", "Thousands of fans flood toward the restaurant front", "fans surge, phones up", "slow pull-back", "", "crowd roar"),
    (94, "CU", "mall", "A hairline crack appears in the restaurant sign", "none", "snap punch-in", "SNAP", "crack"),
    (95, "WS", "ghostkitchen", "In a far-away kitchen the cooks ignore the recipe card", "cooks shrug", "slow lateral pan", "", "grill hiss"),
    (96, "INS", "phone", "Phone posts: a pink patty, limp fries (cartoon icons)", "thumb scrolls", "top-down", "", "notification thuds"),
    (97, "MS", "office", "The creator pushes back from a desk covered in complaint printouts", "J5 jaw set, arms crossed", "slow push", "", "chair creak"),
    (98, "WS", "court", "A courtroom: his lawyer files a thick folder", "lawyers stand", "slow lateral pan", "", "file thud"),
    (99, "INS", "desk", "A countersuit folder `$100,000,000` slams down", "none", "top-down push", "", "slam"),
    ((99, "accusing"), "2S", "court", "The two lawyer tables glare across the aisle", "both sides point", "slow push", "", "gavel tap"),
    (100, "CU", "stage", "A burger with the creator's name tag melts away", "none", "micro push", "", "sizzle out"),
    (101, "INS", "desk", "A note: `never lend your name to a product you do not control`", "pen underlines", "top-down", "", "pen scratch"),
    (102, "WS", "factory", "A bright chocolate line; wrappers read `feastables`; calendar `january 2022`", "workers in hairnets", "slow lateral pan", "", "conveyor hum"),
    (103, "MS", "store", "The creator places a bar on a supermarket shelf", "J5 proud, adjusts the bar", "slow push", "", "shelf clink"),
    ((103, "eventually"), "GLB", "globe", "Store pins bloom across the map: `30,000` stores", "none", "orbital drift", "GLOBE", "pin cascade"),
    # 10 THE CRISIS
    (104, "EWS", "storm", "The bright studio tent on a hill; a black storm rolls in; calendar `summer 2024`", "none", "slow crane", "DISSOLVE", "thunder far"),
    ((104, "cracked"), "CU", "stage", "Motif A's laptop screen cracks", "none", "snap punch-in", "SNAP", "glass crack, music stops"),
    (105, "MS", "office", "An empty co-host chair with a folded hoodie; a calendar `july 2024`", "none", "slow push", "", "wind outside"),
    ((105, "stepped"), "WS", "office", "A hallway: a figure seen from behind walks away with a box; a door closes", "none", "slow pull-back", "", "door click"),
    ((105, "over"), "INS", "desk", "A sealed folder `allegations` beside a phone (no message text shown)", "none", "top-down drift", "", "paper slide"),
    (106, "WS", "lawoffice", "A law-firm review room; door lettering `quinn emanuel`", "reviewers enter with boxes", "slow lateral pan", "", "boxes set down"),
    (107, "INS", "desk", "A calendar `november 2024`", "none", "top-down", "", "page flip"),
    ((107, "after"), "GT", "lawoffice", "Reviewers at long tables; a counter `4,500,000` documents", "reviewers read, stack", "slow pull-back", "", "paper rustle"),
    ((107, "grooming"), "CU", "desk", "A report page with a stamp `without basis`", "none", "micro push", "", "stamp thud"),
    ((107, "though"), "INS", "desk", "A second stamp `isolated workplace misconduct`", "none", "top-down", "", "stamp thud"),
    (108, "MS", "phone", "A video card from `dogpack404` with a blank silhouette avatar goes viral", "none", "slow push", "", "notification surge"),
    ((108, "posted"), "WS", "stage", "Accusation arrows `staged?` fly toward the studio tent", "none", "slow lateral pan", "", "whooshes"),
    (109, "2S", "stage", "Other creators hold magnifying glasses and poke holes in the arrows", "creators squint", "slow push", "", "pops"),
    ((109, "yet"), "INS", "phone", "The arrows still multiply across phone screens", "none", "top-down drift", "", "rapid pings"),
    (110, "EWS", "storm", "Lightning strikes near the tent", "none", "short decaying shake", "", "thunder crack"),
    (111, "INS", "desk", "A contract `$100,000,000+` and the title `beast games`", "pen signs", "top-down", "", "pen scratch"),
    ((111, "film"), "WS", "vegas", "A desert soundstage: 2,000 contestants in bibs on a giant stage", "contestants small, waiting", "slow crane", "", "arena hum, heat"),
    (112, "CU", "desk", "A lawsuit folder stamped `filed` with `california` and `september 2024`", "none", "micro push", "", "stamp"),
    (113, "WS", "vegas", "Rows of cots in a hot hall, a heat shimmer", "contestants fan themselves", "slow lateral pan", "", "fans whirr"),
    ((113, "inadequate"), "INS", "desk", "A small paper plate with a single sandwich, a first-aid kit", "none", "top-down", "", "plate set down"),
    ((113, "unpaid"), "CU", "desk", "An unpaid-wage slip with an empty amount", "none", "micro push", "", "paper flick"),
    ((113, "during"), "EWS", "vegas", "Wide: the 2,000-person stage under harsh lights", "contestants tiny", "slow pull-back", "", "low drone"),
    (114, "INS", "screen", "A wall of computer screens turning blue with error faces", "none", "top-down drift", "", "error beeps"),
    ((114, "extreme"), "WS", "vegas", "Heat waves outside and stacked unopened supply crates", "crew rush", "slow lateral pan", "", "wind, forklift"),
    ((114, "said"), "MS", "boardroom", "The team at a table with a folder `review`", "executives nod, serious", "slow push", "", "folder set down"),
    (115, "CU", "stage", "A golden statue of the creator with a crack across it", "none", "micro push", "", "crack"),
    (116, "WS", "stage", "A small fast race car (the crew) crashes into a stone wall of rulebooks", "none", "slow push", "", "crash thud"),
    ((116, "had"), "INS", "desk", "A thick studio rulebook, pages flipping", "none", "top-down", "", "pages flutter"),
    # 11 MODERN LEADER
    (117, "MS", "boardroom", "The creator rolls up blueprints in an emptying office", "J6 calm, decisive", "slow push", "DISSOLVE", "music: steady pulse"),
    (118, "INS", "desk", "A desk plate `night media` lifted off; a calendar `may 2024`", "hand lifts", "top-down", "", "lift"),
    (119, "2S", "boardroom", "A grey-haired executive in a dark suit shakes the creator's hand", "Housenbold composed; J6 smiles", "slow push", "", "callout `jeffrey housenbold`"),
    ((119, "the"), "CU", "desk", "His briefcase with two tags: `shutterfly` and `softbank`", "none", "micro push", "", "latch click"),
    ((119, "and"), "INS", "desk", "A calendar `september 2024`", "none", "top-down", "", "page flip"),
    ((119, "naming"), "MS", "boardroom", "A door plate `ceo, beast industries` is screwed on", "Housenbold adjusts his cuffs", "slow push", "", "screw squeak"),
    (120, "CU", "warehouse", "A cash cannon fires inside a chaotic playground set of slides and foam pits", "crew bounce", "slow lateral pan", "", "fun chaos"),
    ((120, "into"), "EWS", "studiolot", "The same set in tidy rows like a studio lot", "none", "slow crane", "MATCH", "music lifts"),
    (121, "INS", "desk", "An investor folder (no logos) with a calendar `2025`", "hand opens it", "top-down", "", "page turn"),
    (122, "MS", "boardroom", "A chart screen glows: revenue bar grows", "executives lean in", "slow push", "", "chime"),
    ((122, "roughly"), "CU", "screen", "The bar settles at `$473,000,000`", "none", "micro push", "", "settle"),
    (123, "INS", "screen", "A media bar sinks below zero, labelled `nearly -$80,000,000`", "none", "top-down drift", "", "descending tone"),
    (124, "MS", "factory", "The chocolate line running full speed", "workers smile", "slow push", "", "conveyor hum"),
    ((124, "pulled"), "INS", "counter", "The counter `$250,000,000` sales", "none", "top-down drift", "", "ticks"),
    ((124, "and"), "CU", "counter", "A smaller gold counter `$20,000,000+` profit", "none", "micro push", "", "ding"),
    (125, "WS", "stage", "A chocolate bar on a pulley lifts a giant film camera into the air", "none", "slow crane", "", "pulley creak"),
    (126, "MS", "living", "A family on a sofa watches a game show on TV; a calendar `december 2024`", "family leans in", "slow push", "", "TV glow"),
    ((126, "and"), "INS", "counter", "Motif C: `50,000,000` viewers in `25` days", "none", "top-down drift", "", "ticks"),
    ((126, "becoming"), "EWS", "stage", "A trophy podium: the show at the top step", "none", "slow crane up", "", "fanfare sting"),
    (127, "INS", "desk", "Season clapperboards `2` and `3` snap; calendar `december 2026`", "none", "top-down", "", "clapper snaps"),
    ((127, "into"), "WS", "studiolot", "Sound stages lit up across the lot", "crew bustle", "slow lateral pan", "", "lot ambience"),
    (128, "MS", "boardroom", "Investors pour coins into a big jar labelled `$5,000,000,000`", "investors smile", "slow push", "", "coin pour"),
    ((128, "including"), "INS", "desk", "A check `bitmine` `$200,000,000`, calendar `january 2026`", "none", "top-down", "", "slide"),
    (129, "WS", "stage", "A giant phone docks into the company building like a puzzle piece; calendar `february 2026`", "none", "slow lateral pan", "", "click-lock"),
    ((129, "teen"), "CU", "phone", "A phone screen: `step` and `7,000,000+ users`", "thumb taps", "micro push", "", "tap"),
    (130, "EWS", "studiolot", "Gate sign `watchtime studios`; calendar `december 2026`", "none", "slow crane down", "", "gate opens"),
    ((130, "build"), "MS", "studiolot", "New young creators walk onto sound stages", "creators wave", "slow pull-back", "", "footsteps"),
    (131, "CU", "boardroom", "The CEO sketches a studio plan around a star", "Housenbold draws, calm", "slow push", "", "marker squeak"),
    ((131, "Walt"), "EWS", "studiolot", "A studio lot built around a central star on a plinth (no cartoon mascot)", "none", "slow crane up", "", "orchestral swell"),
    # 12 CONTROVERSIES AND RESPONSES
    (132, "MS", "stage", "Split stage: cool blue critics left, warm responses right; the counter in the middle", "none", "slow push", "DISSOLVE", "music drops"),
    (133, "CU", "stage", "A thumbnail on a fishing hook dangles in front of critics with pictogram placards", "critics frown", "slow push", "", "murmur"),
    ((133, "pushed"), "GT", "stage", "A wall of thumbnails gets louder and faster, a volume knob turning up", "none", "slow pull-back", "", "rising noise"),
    (134, "INS", "lunch", "A lunch-kit box `lunchly`, calendar `late 2024`", "none", "top-down", "", "box set down"),
    ((134, "launched"), "WS", "lunch", "Three silhouettes hold up the box like a trophy", "silhouettes pose", "slow push", "", "camera flash"),
    ((134, "drew"), "2S", "lunch", "Parents read the label with concern", "parents frown, shake heads", "slow push", "", "label crinkle"),
    ((134, "about"), "INS", "phone", "A phone post with a cartoon cheese icon with green spots", "thumb scrolls", "top-down", "", "ping"),
    (135, "WS", "vegas", "The empty Vegas stage, cots folded", "none", "slow lateral pan", "", "wind"),
    ((135, "human"), "CU", "desk", "The lawsuit folder, still open, a calendar flips", "none", "micro push", "", "page flip"),
    ((135, "and"), "INS", "desk", "The investigation report with a price tag tied to it and a question mark", "none", "top-down drift", "", "tag flip"),
    (136, "MS", "stage", "Executives step forward on the warm side, palms up", "executives earnest", "slow push", "", "music warms"),
    (137, "INS", "counter", "The counter `$40,000,000+` with a water drop, `team water`", "none", "top-down drift", "", "water drip"),
    ((137, "raised"), "EWS", "village", "A new well; a calendar `2025`", "villagers fill jugs", "slow crane", "", "water pour"),
    (138, "GLB", "globe", "Fly-in to a pin `ghana` with its flag", "none", "orbital flight", "GLOBE", "whoosh"),
    ((138, "aimed"), "WS", "village", "A new school among cocoa trees; small backpacks hang on hooks (no children drawn)", "none", "slow lateral pan", "", "birds"),
    ((138, "plus"), "MS", "boardroom", "A standards team pins a checklist to the wall", "team nods", "slow push", "", "pin push"),
    # 13 REFLECTION
    (139, "EWS", "memory", "Pastel sunburst; the era cut-outs stand in a row", "none", "slow push", "DISSOLVE", "music: the acoustic theme returns"),
    (140, "MS", "memory", "Motif A in pastel: the sick teen at the secondhand laptop studying thumbnails", "J2 focused", "slow push", "MATCH", "fan hum"),
    (141, "INS", "memory", "Motif C in pastel: the counter rolls to `100,000`", "none", "top-down drift", "MATCH", "ticks"),
    (142, "CU", "memory", "Motif B in pastel: the check handed over", "hands", "micro push", "MATCH", "paper"),
    (143, "WS", "memory", "The fast race car hits the rulebook wall in pastel", "none", "slow lateral pan", "", "soft thud"),
    ((143, "collided"), "INS", "memory", "The cracked statue in pastel, now taped", "none", "top-down drift", "", "tape rip"),
    (144, "EWS", "globe", "The bedroom window light becomes one point on the glowing globe", "none", "slow pull-back", "MATCH", "swell"),
    (145, "MS", "bedroom", "Motif A mirrored: the grown creator sits at the same small desk in the same chair; the warehouse lights glow behind the window", "J6 quiet, half-smile", "slow push", "DISSOLVE", "music thins"),
    (146, "CU", "bedroom", "The laptop screen reflects a crowd; a chocolate bar sits beside it", "J6 eyes flick to the bar, slow blink", "micro push", "", "soft tick"),
    (147, "GLB", "globe", "Pull out from the bedroom window to the night Earth glowing with screens", "none", "slow orbital pull-back, HOLD", "", "final chord, fade"),
]

CALLOUTS = ["mrbeast", "jimmy donaldson", "susan parisher", "chandler hallow", "ava kris tyson", "reed duchscher",
            "mark rober", "pewdiepie", "jeffrey housenbold"]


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
    beats[0]["t"] = 0.0
    for i, b in enumerate(beats):
        b["end"] = beats[i + 1]["t"] if i + 1 < len(beats) else total + 110 / 60
        b["dur"] = b["end"] - b["t"]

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
    L.append("# MrBeast: The Entire History. Shot-by-shot storyboard\n")
    L.append("Generated by `films/mrbeast/storyboard.py` from the word alignment (`src/films/mrbeast/timing.json`). "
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
    L.append("- J1 to J6 are Jimmy's era variants (see `BIBLE.md`). Characters never lip-sync; acting is brows, lids, tilts, breathing and gestures on the stressed words.")
    L.append("- Text in `backticks` is diegetic (on a prop, sign, map pin, counter or callout). There are no subtitles.\n")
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
    J = [dict(id=b["id"], k=b["k"], t0=round(b["t"] * 60), t1=round(b["end"] * 60), scale=b["scale"], set=b["set"],
              trans=b["trans"] or "CUT", vo=b["vo"]) for b in beats]
    json.dump(J, open(BEATS_JSON, "w"), indent=0)
    print(f"{n} beats, avg {sum(durs)/len(durs):.2f}s; transitions {count}")
    for p in problems:
        print("PROBLEM", p)


if __name__ == "__main__":
    main()
