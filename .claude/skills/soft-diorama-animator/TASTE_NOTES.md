# Client taste notes

These rules come from the client's revision of the Buffett film: about 80 timestamped notes plus
follow-ups. The film was built the old way, sent back, and fixed by these rules. Apply them from the
first draft of every new film, and check every contact sheet against them before showing anything.

## 1. Fewer captions: only facts the picture needs

The client removed about 45 captions. Almost every one was a **joke, aside, restatement or
rhetorical question**. Examples that were cut:

- "same house"
- "x5 a day"
- "one of the biggest empires in history"
- "great timing, Warren"
- "other kids"
- "6 bottles = 25¢"
- "lesson from loss"
- "~10 minutes"
- "hooked"
- "terrified of public speaking"
- "second try passed"
- "cigar butts"
- "he never moved out"
- "no deal? do nothing"
- "quick pause"
- "okay"
- "a shopping cart"
- "the secret behind the money bag"
- "a free loan every year"
- "boring business"
- "brain upgrade"
- "pop"
- "old man stays winning"
- "the hedge fund?"
- "the real secret?"
- "that was the whole point"

Keep a caption only when it is one of these:
- **a name**, as a `Tag` label on the person ("Howard", not "Dad: Howard");
- **a date or year**, on a calendar or as a short title ("1962");
- **an amount or number** the narration stresses ("$105,100", "$36.1 billion"), ideally on the
  object itself (cheque, jar, board, bar);
- **the name of a thing**: a company, building or book, written on it ("Berkshire Hathaway" on the
  mill, "Senator" on the house).

Never use rhetorical questions, punchlines, emoji-style reactions, age call-outs the picture
already shows, or labels for obvious objects. **When in doubt, leave it out.**

## 2. Words go on objects, inside their containers

- Write titles on the thing: "Senator" and "Supreme Court Justice" go on the houses, in the gap
  between roof and door. They don't float above in a caption.
- **Text must sit fully inside its container**, with padding, and be centred in it. This covers:
  - calendar dates;
  - partnership names on frames;
  - cart labels;
  - cheque amounts;
  - "what's wrong, Warren?" cards;
  - "Closed 1985" signs.

  Size it with `FitText` and `w` = the container's inner width. A page, form or tax return must be
  big enough to hold all its lines.
- When a label vanishes, everything that belonged to it (a sub-label, its arrow) vanishes with it.

## 3. Grammar and type

- Use Poppins everywhere.
- Use sentence case: capital first letter on every line, and names, places, companies and titles
  capitalised ("Columbia", "Benjamin Graham", "New England Textiles"). `caseText` does it; add new
  names to `PROPER`.
- Spell correctly. Check every word on screen against the script.
- Centre a key word on screen when it is the subject of the moment ("Columbia" centred, flat, not on a curve).

## 4. Colour and contrast

- Title and caption text is **white** with the soft drop shadow. The client asked to change
  mustard and green title text to white ("1954: Hired", "1969: Markets booming", "Peak Buffett",
  "It worked", "BNSF Railroad").
- Coloured text only appears on a dark plate or board, where it has strong contrast.
- Stamps, props and their words must not blend into the background. Give a stamp a light paper
  body on dark scenes. A bike or a "Deducted" stamp gets a value contrast against the wall behind it.

## 5. Name labels and arrows

- **Only name labels have arrows.** Delete decorative curved arrows beside captions.
- The arrow is a **round, smooth curve** that points at the subject's **head** and stops short of
  it. It never crosses the face or its own word, and never points at the wrong person.
- Jensen revision note: "the curved arrow below the names are not curved and also not pointing
  towards the subject". The reference hook, which `NameLabel` + `Tag` now draw:
  - the word sits **beside** the head, not above it;
  - a thick, round-capped stroke drops **straight down from under the head-side part of the word**;
  - it turns **one tight quarter circle** (radius about 5 strokes);
  - it runs **level into the side of the face at cheek height**;
  - it ends in a **solid filled triangle** a little short of the face;
  - it is short and compact: never a long thin line with a small flick at the end.
  The arrowhead must point *into* the face. If the word would leave the frame, the tag moves it to
  the other side. With several names in one frame, stagger the words with `drop` (the vertical run)
  and keep each on its side with `lock`.
- Put the label beside or below the head, in clear space. Never put it over another character, a
  prop or a sign.

## 6. Nothing overlaps (follow-up note: "the texts or any elements should not overlap on each other")

- No caption over a face or another caption. No stamp over words or hands. No counter over a sign.
  No card over a head. No prop through a jar.
- Frames, signs and side panels must not overlap each other. Text in one panel must not overlap a
  neighbouring panel ("location 1/2/3" vs the containers).
- An object that crowds the subject moves aside: the "dying textile co." moved right of Warren.
- Run `scripts/audit.mjs` after every round of changes.

## 7. Staging and readability

- Show whole faces. A driver must fit inside the car window with the whole face visible; scale the
  character down.
- Props held in the right hand stay beside the face, not over it. The umbrella is held in the
  right hand, beside the head.
- Objects fit their containers: the money bag sits inside the cart, above its label.
- **Give key objects time.** When the narration names something the viewer should read (a book
  title, a document), zoom out or hold for about 2 s so it can be read.
- Small objects need care: papers, pages and post forms get ruled lines, headings, stamps and margins,
  and every element stays inside the page.
- Every object must make sense. A "congressman's house" needs a flag, columns, steps and a
  nameplate, not a plain box.

## 8. Backgrounds are never plain

The client's global note was: "The backgrounds are plain. Add more micro detailing, more
structures like the reference videos." Every set needs:
- several depth layers;
- wall dressing (wallpaper, cornice, wainscot, skirting, frames, shelves);
- street furniture (kerbs, drains, lamps);
- a skyline with roof details;
- ambient life (birds, smoke, motes).

Keep the space where captions will land quiet, so detail never competes with words.

### Altman revision (client, verbatim): "the name and arrow below are changing when the camera moves, Make them lock in when camera moves. Also you are building vague world, make them more detailed, put in the real effort."
- **Name tags are locked to the world.** `Tag` (buffett/sets) now defaults to `follow="world"`:
  the word and hook are laid out once, on the frame the tag appears, then ride rigidly with the
  subject (translate + zoom) through every camera move. They never re-shape, re-space or flip
  sides mid-shot. Plan the camera so the tag stays in frame while it holds.
- **No vague worlds.** A wall plus a floor is not a set. Every interior gets furniture, wall
  dressing, ceiling fixtures, floor props and a foreground element; every exterior gets layered
  skylines or countryside with street furniture, vegetation and life. Use the dressing kit in
  `src/films/altman/dress.tsx`.
