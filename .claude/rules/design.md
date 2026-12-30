---
paths:
  - "floc/apps/web/src/components/**"
  - "floc/apps/web/src/app/**/*.tsx"
  - "floc/apps/web/src/app/**/*.css"
  - "floc/apps/mobile/src/components/**"
  - "floc/apps/mobile/app/**"
  - "floc/packages/floc-editor/src/**"
  - "floc/packages/floc-globe/src/**"
  - "floc/wireframe/**"
  - "scripts/wireframe/**"
  - "floc/marketing/**"
---
# Floc — design card

The rules a screen must pass before you call it done, on web, phone and in a mockup. The reasons live in the docs: [approach](../../docs/design/index.html) and [visual language](../../docs/design/visual-language.html). Where they disagree, the visual language wins. `pnpm design:check` enforces the rules marked ✓; `floc:design-review` checks the rest.

**A correction Aidan makes that is not here goes here** (or into `scripts/design/rules.mjs` if a machine can see it), in the same change. Never only in memory.

## The look

- White surfaces (`--sheet`) on an off-white ground (`--paper`), split by hairlines (`--rule`). Depth comes from that, not elevation.
- One blue, `--pen`, means "yours to do". Never spend it on decoration.
- Four pastels mark feature areas: blue Where and Packing, yellow When and Notes, green Days and Tickets, red Money. A pastel is a wash, never a stripe down a card's edge.
- Colour follows meaning and stays the same everywhere: an event's colour is its type (food, activity, transport, and grey for other); an Explore listing's colour is its region; a trip keeps one colour.
- Pro is ink — weight, not a hue. No gold, no Pro star on items or on the account pill.
- Three faces, one family: display (Red Hat Display, at 800 only) for headings, sans (Red Hat Text) for prose and controls, mono (Red Hat Mono) for every figure, date and label. The web declares the display face at 800 alone, so a heading never needs a weight class. Mock-ups try other type in the `type-fonts` playground, kept open (pick W4). Never money or dates in the display face.
- On Dates, your own marks are ink and never pen, a pastel, a star or a solid black disc, so they never clash with the group's red (Aidan, `dates-marks` A): a day you can do is a thin grey ring, one you prefer is a white disc with a dark ring and a bold number. A length is on or off, never preferred. The group's colours stay as they are. On a trip day, which is solid green, the ring and the disc take the sheet colour. The key reads Can do, Prefer, Some free, Everyone free, The trip. The group's shading weighs a preferred day twice and a day someone can only do once, so the red deepens where people prefer; no counts are drawn on the days (Aidan). Best dates live only in The trip's side panel, never on the calendar (Aidan, ADR-068).
- The Dates rail names each tab in its heading weight; the tab's value and note sit under it, quieter (Aidan). Every part of the Dates side panel (How long, In the trip, Who has answered, The trip, Best dates, the forecast) heads with `panelTitleClass` through `AsideHead`, never a mono kicker (Aidan).
- A file's colour is its category — travel blue, hotel green, tickets yellow, admin red, other grey — the same on Files, the Overview and Dates. `DOC_CATEGORY_SKINS` and `DOC_CATEGORY_CHIPS` in `@floc/core` are the only source.
- A person's face is their initials in their seat colour, in a rounded square — never a picture or icon. The seat colour alone, with no grey border (Aidan). Two or more names give the first letter of the first two (AI); one name gives its first two letters (Ai).
- A busy button keeps its own words and adds an ellipsis (`busyMark` in `ui.tsx`), the one status mark that is not a word. It does not swap to "Saving…": the action must stay named, and a disabled button shows no cursor (#632 converts the rest).
- Status always has a word. Never colour or an icon alone. The word may live only in the label (title, `aria-label`, `aria-pressed`) when the mark sits where its meaning is plain:
  - A stop's hotel ribbon on the Overview: the file chip beside it names the booking, and its title and label say Booked.
  - The save heart on Explore fills red when saved; its label says Save or Saved with `aria-pressed` (ADR-042).
  - A nudged person's chip on a nudge line greys out with a tick; its hidden text and label say "nudged today". The line's Nudge all turns to the word Nudged once nobody is left (#705).
  - Your match on an Explore listing: a small ink dial that fills, and the percentage, in the bottom right corner of a web tile and beside the chevron on a phone row. Ink only, never a pastel, a bar or a bookmark, so a tile's one colour stays its region (Aidan, #177, pick of G). Its title and label say "86% match" and give no reason. With no travel style there is no dial, and one quiet line opens Travel style on the web and Settings on the phone.
  - A top pick on Explore has no mark on a tile or a phone row (Aidan, #177). The sort that brings the picks first is still the sun (#624), shown only to someone with no match; with a match, best match first (the dial) takes its place (Aidan, #177).
- Light and dark use the same token names. No `dark:` variant, no hex literal ✓. Values live in `@floc/core/design/tokens`. The theme choice lives in `localStorage`, never in a column.
- The wordmark is **floc.** with a pen-blue dot, drawn only by `components/system/wordmark.tsx` and, for share cards, `components/system/og-card.tsx`. Share cards use the image renderer's default face: it cannot read our `.woff2` files, and a card must always render (rule 11).
- 3D on the home page is Floc's own flat things turned in space: cards, maps, tiles, phones. Exact token colours, unlit. Never lit models, figurines or clay shapes. Only the hero is a 3D scene; the sections below it keep their layout and move a little more (Aidan, `landing-fun`).
- An outside UI library only where building it would take months, and only if it takes our tokens, type and no-emoji rules.

## Shape, depth and motion

- ✓ Three radii, nothing between: `rounded-sm` / `radius.sm` / `var(--radius-sm)` (8px) for controls, tiles, avatars and rows inside a surface; `rounded-md` (12px) for cards, panels, popovers and dialogs; `rounded-full` / `radius.pill` for chips, badges and dots. A 12px surface holding an 8px row 4px in keeps corners concentric.
- ✓ One type scale, nothing between: 11, 13, 15, 17, 20, 25, 31, 39px (`text-xs` to `text-3xl`, `--text-*` in `globals.css`). A page's sections head at 25px (`SectionHeading`); a card or group inside one heads at 20px. An email is not a screen and keeps its own sizes. Never a size such as 12.5px or 1.05rem to make something fit.
- ✓ Controls in one row share one height. A text button is 31px. An icon on its own takes its box from `ui.tsx`, never a hand-sized square: `iconFrameClass()` (31px, framed, lifts) for an action beside text buttons; `iconFrameClass("row")` (26px, framed) for an action in a list row; `iconButtonClass` (26px, bare) for a `…` menu, a toggle, a pencil and a chevron that opens or closes something, wherever they sit. Below sm all three keep their drawn size and grow their press area. On a coloured head the bare one takes the head's ink (`iconInkClass`).
  - One exception: the cookie banner's three answers are taller (about 40px), and Reject all and Accept all are both primary, so a no is as easy and as plain as a yes (Aidan, #368). Its Save preferences stays secondary, so the banner has no third blue.
  - One exception: the pause button on the home page's Borrow a trip globe takes the 44px of the actions beside it ([ADR-078](../../docs/foundation/decisions.html#adr-078)).
  - One exception: the animations switch on Explore sits in a row of 31px framed controls (the globe’s zoom or Every trip, a trip page’s Every trip), so it takes `iconFrameClass()` and shows "off" as the pen wash through `data-open`. Its glyph is pause while things move and play once they are off, so it reads as a media control (Aidan, #177). It is the one setting outside Profile ([ADR-071](../../docs/foundation/decisions.html#adr-071)).
- One add field per kind of list: both packing lists use `PackingAddField`. A field's visible label is the mono `typed` label. Its text, category and Add are three parts of one box, split by hairlines, with Floc's own chevron on the category (Aidan).
- A packing head carries no privacy label and no count of things (Aidan).
- On Dates below sm, the three actions hold one line: Change the dates and Reset dates show as Change and Reset, and keep their full names for screen readers (Aidan).
- Buttons, switches, segments and vote controls are rounded squares (`rounded-sm`), never circles. A chip you press to pick or tick, such as a vibe tag or a part of your profile, is a button too: `rounded-sm`, never a pill.
- A selected thing is never a solid block. The phone's bottom tab bar says the open tab in colour and weight only, with no tile behind it; a selected day or stub is a `pen-2` wash with `pen-deep` ink. ✓ On the web that is `bg-pen-soft text-pen-deep`: `--pen-2` is the variable, and a `bg-pen-2` class draws nothing. Inactive marks stay `ink-2`, not dimmed further, or they read as disabled.
  - One exception: a row of segments in a grey track (`SegmentTrack`, `PillToggle`, `ChoiceSegments`) marks the chosen one with a white tile and ink words, never a blue wash (Aidan, ADR-061). The theme switch draws the same tile with its own CSS, so it is right before the page hydrates.
  - One exception: an open day in a stop on the web Overview is a grey rail down the day's full height with its date in ink, never a blue wash or a solid block. Its link to Days is a small framed button with the Days glyph at the panel's bottom right (Aidan, `overview-open-day` F5).  - A mode switch, such as Dates' Can do / Prefer, is a group of pressed buttons (`aria-pressed`), never tabs: it has no panel of its own.
  - A picked colour, mark or face in a grid wears a thin, soft pen ring (`PickOption`): 1.5px at 60%, not a solid 2px (Aidan).
- ✓ Depth comes only from `--shadow-sm`, `--shadow`, `--shadow-lift`. An inset or unblurred shadow may draw a line. If you notice the shadow first, it is wrong.
  - A card that opens something takes `lift-card` (`globals.css`): the raised shadow at rest and the 1.5px lift on hover — Explore, Saved and wish list tiles, My trips bars and the archived trips (Aidan). The homepage hero cards take the same raised shadow; the deck's 10px lift is the landing page's own.
- Every interactive surface shows a hover: a card lifts 1.5px (never more than 2px), a chip takes a border, a link turns blue. ✓ Never a grey fill; a button hovers to a pen wash, a destructive secondary one to a red wash.
  - One exception: a closed settings row on Profile hovers to the `sheet-2` grey, never the pen wash (Aidan).
- Motion: 0.22s on `--ease`, colour and lift only in the workspace. Nothing under reduced motion. Never hijack the scroll. In the homepage feature tour, the feature icon takes the new slide's ink as its copy appears; the trip tab's icon and tile change colour together.
- Longer or larger motion is allowed only where it shows a change the person just made or where they are going, and each case has its own ADR. The cases:
  - A booking site you just added washes pen on its new buttons for about a second (0.22s in, a hold, 0.22s out), so you see every row change ([ADR-037](../../docs/foundation/decisions.html#adr-037)). Colour only.
  - Opening a trip from a My trips bar. The list sinks back and fades (0.3s) while the trip loads and the top bar’s beads join; then the Overview pours out of the bar onto the trip’s card on the beads’ skin, with their give and squash (about 1s; 1.3s in all). Nothing under reduced motion; a new tab or window opens plainly ([ADR-038](../../docs/foundation/decisions.html#adr-038), `lib/trip-open/`).
  - On Days on the web, going to another day: the columns trade places, the new day widening into the middle, 0.65s on an even ease (`--ease-even`); the hours stay still. A jump of more than one day trades in one move, the old day and its neighbours closing as the new ones open ([ADR-051](../../docs/foundation/decisions.html#adr-051)). In the wide week (1024px and up), a day in the same week widens in place on the same clock; a new week changes plainly ([ADR-066](../../docs/foundation/decisions.html#adr-066)).
  - The trip tab bar: one tile slides from the open tab to the one you press and takes its colour, 0.26s; the page changes at once ([ADR-052](../../docs/foundation/decisions.html#adr-052)).
  - A stop on the Overview grows to its height as it opens and its chevron turns, 0.22s. The Ideas box does the same ([ADR-080](../../docs/foundation/decisions.html#adr-080)). A packed thing’s box turns green in 0.22s while its tick draws over 0.5s on `--ease-even`, slow enough to see it written (Aidan); a drawn stroke's dash matches its path length; a copy button keeps its words, holds a pen wash for about a second and shows a tick, the mark hover never shows; a primary keeps its fill and shows the tick alone, and a button with no icon holds the tick in its left padding so its width stays ([ADR-053](../../docs/foundation/decisions.html#adr-053)). One exception: a copy button for a value the page does not print — your friend tag, your bookings address — shows that value in its own words from the first press on (`CopyLink reveal`, Aidan).
  - A toggle's white tile slides to the new choice, 0.22s; a day on an Explore trip grows to its height as it opens, as a stop does ([ADR-061](../../docs/foundation/decisions.html#adr-061)).
  - The welcome and Start a trip modals ease their height to each step, 0.28s, slide the step and tick a choice ([ADR-067](../../docs/foundation/decisions.html#adr-067)).
  - After Trip ideas is pressed on a group, one dial fills for about two seconds over the words "Finding trips for" and the group's name; then the trips appear. It is the one staged wait: it shows no change and no destination, only that Floc worked something out for this group. It plays once, after a press, on `--ease-even`, and moves nothing else ([ADR-075](../../docs/foundation/decisions.html#adr-075)).
  - The top bar’s beads fuse as the page scrolls ([visual language](../../docs/design/visual-language.html#navigation-and-chrome)). Scroll sets how far the words have folded; the join plays once. No other workspace surface moves on scroll.
  - On the home page, the Borrow a trip globe tours its six tiles without end, resting 2s after each flight. A pause button sits beside Spin for me and is not a stored setting. It waits on hover, focus, drag, an open route, off screen and a hidden tab. Nothing moves on its own under reduced motion or with animations off (Aidan, [ADR-078](../../docs/foundation/decisions.html#adr-078)).

## Words

- ✓ No emoji. Icons are line art: 14×14 `viewBox`, `fill="none"`, `currentColor`. ✓ An icon draws at 13px with a stroke of 1.15–1.25; one that must be another size gets it from its caller, not a new default. Web icons live in `components/system/icons/`.
- A flight is an aeroplane, never a paper plane. Upload is the upload glyph, never a plus.
- No small picture that needs a key to read (dots and hatched squares standing for days): it reads as noise. A glyph and words do the job.
- Never ask what the data already answers. A question about a trip starts from what the trip holds (dates set, places on the route), and a preview of a page shows that trip's own content, or says what is missing.
- A dialog in two steps shows no step count (Aidan, New group).
- An inbox notice you have already acted on stays as a plain row with no link; a waiting booking's notice goes once nothing waits (Aidan).
- The footer ends with the UK flag and UK, not the country's full name (Aidan).
- If the drawing is clear, say nothing. No heading above a heading, no caption that decodes the design, no instruction, no text that repeats a control. Exceptions: what is missing, and status.
- The trip tab bar on the web is seven tabs in four clusters split by hairlines, as the account bar is — Overview | Dates, Days | Money, Packing | Notes, Files (Aidan). The homepage tour draws the same row.
- The account bar is the same seven tabs on every account page, in four clusters split by hairlines — Profile | Friends, Groups | Saved, Wish lists, Packing | Bookings — so nothing hides in a segment inside a tab (#637). Settings are rows on Profile, under your face (ADR-054). Below sm it shows glyphs only, with the open page named under it. The open Saved tab is a filled red heart on the red wash; the open Wish lists tab is a filled pen bookmark, and the bookmark fills on hover too (Aidan).
- The top bar is three beads: the wordmark, Explore and Trips, and you — the inbox bell beside your face. Your face opens a small card: you, which opens Profile; Friends, Lists (the bookmark, for the whole lists group) and Bookings as three small tiles, the open one washed and no counts, which stay on the bell and the account bar; the theme as Light, Dark and Auto in words, and Sign out (ADR-055, mock-up `theme-switch` B). Every glyph sits in a 26px tile 8px from the next, so a fused bar spaces them alike across a join; only the tile shows hover, open and here, never the bead. A count sits on its glyph's tile and never widens the bar.
- Friends and Groups draw one shape, full or empty: a head with its count and any action, then ruled rows or the empty card.
- A page its tab bar already names (a trip tab, My trips, Friends, Groups, Profile, Saved, Wish lists, Packing, Bookings) shows no visible page title; the `h1` stays for screen readers (`sr-only`).
- No tiny all-caps kicker above a heading. The mono label names a value; it never introduces a section.
- Sentence case. British English. Real content, never lorem ipsum.
  - The cost estimate's status marks (Fits, Tight, In range, Not started) are sentence case: `Badge sentence` on the web, `Pill sentence` on the phone. Other badges keep the house capitals for now (Aidan, #574).
  - One exception: an Ideas category a member names starts each word with a capital (Aidan).
- ✓ A field starts empty: no placeholder, no example, nothing pre-filled the person did not choose. A visible label or an `aria-label` names it.
  - One exception: *Plan the next one* on a finished trip's recap starts with the trip's other members ticked; the name field stays empty (#443).
  - One exception: *Add to Days* on a booking file starts with what Floc read from that booking — the flight, its day and its times — and the member saves it (#559).
- ✓ Money is exact. No `≈` or `~`. A money figure anywhere matches the Money tab, which is the source of truth.

## Layout

- On desktop web, New group and Edit group use the centred dialog. In the trip picker, each group shows its faces first. A separate chevron reveals the members without changing who is ticked.

- One main action per screen. One visible action per row; more verbs go behind a `…` menu. A row may also show the one or two things a person checks or flips at a glance; every other verb stays in the menu:
  - On the Overview, Invite shares the going roster's line and is primary, web and phone (Aidan).
  - The Overview's budget row shows the figure, or "Add a place to start a budget", and no fit mark; Fits and Tight live on Money (Aidan).
  - A Budget line edits its figure in its own row, never in a side panel. Add back sits in the figure column, so the row keeps its edges (Aidan, `budget-lines` E).
  - A Saved tile on Lists shows Start trip beside its heart (#467). It is a quiet pen word with an arrow at the right end of the tile's last line, sharing that line with the figures (nights and price, or Explore trips); below sm only the arrow shows, and a trip's nights sit over its price. A compact country tile keeps the house heart size, larger than the mockup's, so its press target stays full size.
  - A group's row on Groups shows Trip ideas, with the match dial as its glyph, beside its `…`; below sm only the dial shows. Its modal lists up to ten trips as ruled rows, each with the group's match, and its one main action is Ask the group to vote (Aidan, #177, pick of E; ADR-074).
  - A thing on a wish list shows a vote beside its `…`: an up arrow and the count, 26px high in a row, green when it is yours; the same mark as an idea's vote on a trip, drawn smaller.
  - An idea on a trip shows its vote, its category tile and name, a quiet Add to Days with an arrow, and a framed `…` box holding Edit name and Remove. On a phone it takes two short lines, with the vote and Add to Days on the second (Aidan, #576, pick of L). Adding an idea to a closed box opens it, with no separate Added line (Aidan).
  - The Ideas category bar on the web holds one line. When the categories do not fit it slides, with a left and a right arrow beside it. The new category field takes the bar's place while it is open (Aidan).
  - A My trips card shows two toggles beside its `…`, star and mute (a bell, slashed when muted). Each says its state in its label (`aria-pressed`, Mute/Unmute).
- A setting is never a tick beside a link in a row: your booking sites are ticked in one Booking sites dialog, and rows show only the buttons (ADR-065).
- On Notes, New page heads the page rail, where a Pages label would sit (Aidan).
- Rows on one surface beat cards for everything. No borders around borders, no boxes inside boxes.
- A row of cards whose last line is short stretches that line's cards to the full width, so it leaves no hole (Aidan).
- The Pro band's Coming soon is plain rows like In Pro now, under the band as wide as In Pro now's column, two across, with a dashed tile: no boxes, so the two lists read as one. On a phone the price card sits between them (Aidan, `landing-pro-soon` A).
- Below a panel's coloured head, every part — a field or a section — takes one title style and is ruled off edge to edge from the part above (`panelTitleClass`, `panelBandClass` in `ui.tsx`). A part whose controls name themselves (the event type tiles) needs no title. An empty part shows its button, not a sentence about being empty.
- A field draws one focus ring: the outline sits on the border, never a blue border plus an outline outside it.
- A date is picked on Floc's own month calendar (the Dates grid), never the browser's or the phone's native date picker.
- A text field is the house field (`Input`, `Textarea`): mono, hover to a darker border. Inside a panel, a field that holds prose — a place name, a note — is the same field in sans (`panelFieldClass`). No third field style.
  - One exception: the top of My trips joins a house field, its mono label inside in `ink-2`, to New trip. The pair is one control: the button turns pen once a name is typed and shows hover in colour only, never a lift (`new-trip-field.tsx`). Archived sits at the foot of the page, on the Past trips line at its right end, at every width (Aidan).
- Text never overlaps or clips. Test long names (South Africa, Bosnia and Herzegovina), many items and empty states. A chip fits its slot unless the name is long, then it wraps cleanly.
- The page holds still. Switching a tab, day or filter never jumps the scroll or shifts the content above.
- A card that opens something opens from anywhere on it, not only its title.
- An Explore trip's page has a quiet way back to every trip above its card, top left (Aidan).
- An Explore tile reads in one order: map, country tag, trip name, tag chips, then one last line with nights and price on the left and your match on the right. Below sm the nights sit over the price. A tile has no More like this (Aidan, #177).
- An Explore tile frames enough land to tell the country by: a short trip zooms in no further than four tenths of the land's frame, even where its stops then touch (Aidan). Every edge on an outline map, coast or land border, is one hairline: 0.75, `rule-strong`, drawn over all the land (`LandPaths`), so the trip's country never has a heavier coast (Aidan).
- Alignment is exact: rows, counts and controls in a group share edges and heights.
- Pictures: one consistent treatment. Image controls sit in one bar under the image, never arrows on top. In a trip's photo gallery that bar sits above the picture, with close at its top right (Aidan, #167). An open picture fills the screen as far as its shape allows, in a card cut to that shape, on a blurred backdrop (Aidan). Map pins stay plain numbers. Explore's globe marks each trip with a pin shape, not a dot; trips that start in one town sit side by side. It zooms by its two buttons, never by the scroll wheel (Aidan). Your own trip shows no stock photos — photos there are the person's choice.
- The Overview's Google map (ADR-076) carries Floc's own marks only: a plain numbered pin, with the stop's name beside it from 640px up and the number alone below, one pin with both numbers for a place the trip visits twice; an ink line on a sheet casing for each hop, broken where Google gives no road or rail route; a 20px chip in `ink-2` with the travel glyph and the length, an estimate starting *About*. Google's labels give way to a pin, and a chip gives way to a pin. Google's zoom buttons, logo and credits stay as Google draws them and nothing of Floc's covers them.
- Explore filters sit in a left rail, never along the top.
- Say a thing once. On Days, web and phone, stops sit on the day strip and pressing one edits where you sleep — no separate overnight band, and the top of a screen stacks no bands. In the web's wide week the stops sit in a row over the week's columns instead, and the strip goes; the week takes the screen's width up to 160rem while the trip tab bar and the other tabs stay 84rem (Aidan, ADR-066).
- A list of ways to start never repeats the control above it. On an empty My trips the Name field above already creates the trip, so the rows are only Borrow one from Explore and Got a link? (Aidan, #707).

## Surfaces

- Every screen reads at 1280 and 375, in light and dark, with no sideways scroll. Plan the narrow layout; do not just shrink.
- Phone: same tokens, glyphs and words, drawn tighter. A row per question is a budget. Two short controls share a line. Cut furniture, never information. Press targets stay full size.
- Phone corrections from Aidan:
  - A colour key fits one line: small marks, the web's words.
  - A lone share button, or a card of link buttons, sits centred. No heading or sentence above it that says what the button does.
  - The section tabs mark the open one with a soft rounded wash, as on the web — never a hard block.
- House components first: web `components/system/ui.tsx` and `client-ui.tsx`; phone `src/components/system/ui.tsx` and `glyphs.tsx`.

## Mockups and builds

- Start a round close to the current design, cleaner and simpler. Show neighbouring sections as ghosts so a variant is never judged alone.
- Mockups open in light with a light/dark switch, and use the kit's real tokens (`/_house/`).
- `frontend-design` helps with craft; this card and the visual language win over its defaults. No gradients, glow or novelty.
- A mockup copies the live site's type: sheet title, part titles, row labels and hints at the web's sizes and weights, so a round is judged on structure, not on drifted type.
- A build matches the chosen mockup. Put them side by side at 1280 and 375 before calling it done.

## Before you say done

Walk the whole task with real content, first use, empty and failure states, on web and phone, light and dark. Run `pnpm design:check`. Ask `floc:design-review` for a fresh look. Report any surface or state you could not check.
