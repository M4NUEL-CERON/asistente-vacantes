---
name: Asistente de vacantes
description: Compara un CV con una oferta y dibuja la constelación entre ambos.
colors:
  cielo: "#0c0e2a"
  cielo-hondo: "#06071a"
  panel: "#161944"
  borde: "rgb(244 241 255 / 0.12)"
  luz: "#f6f4ff"
  tenue: "#c3c0ee"
  apagado: "#9a97d0"
  gemini: "#2f63e0"
  gemini-hover: "#3a6ff0"
  gemini-claro: "#8fb2ff"
  cumple: "#34e5c4"
  parcial: "#ffb84d"
  falta: "#ff6b93"
typography:
  display:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.03em"
  body-lead:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.556
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  field:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.625
  title:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.43
  label:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.33
  numeric:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    fontFeature: "tnum"
rounded:
  md: "6px"
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  full: "9999px"
spacing:
  hair: "2px"
  xs: "8px"
  sm: "12px"
  md: "20px"
  lg: "24px"
  xl: "56px"
components:
  button-primary:
    backgroundColor: "{colors.gemini}"
    textColor: "#ffffff"
    rounded: "{rounded.full}"
    padding: "14px 32px"
  button-primary-hover:
    backgroundColor: "{colors.gemini-hover}"
  panel:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.2xl}"
    padding: "20px"
  input-textarea:
    backgroundColor: "{colors.cielo-hondo}"
    textColor: "{colors.luz}"
    typography: "{typography.field}"
    rounded: "{rounded.xl}"
    padding: "16px"
  segmented-toggle:
    textColor: "{colors.tenue}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "2px"
  segmented-toggle-option-active:
    textColor: "{colors.luz}"
    rounded: "{rounded.md}"
    padding: "6px 12px"
  chip-keyword:
    backgroundColor: "{colors.cielo-hondo}"
    textColor: "{colors.luz}"
    rounded: "{rounded.full}"
    padding: "4px 12px"
---

# Design System: Asistente de vacantes

## Overview

**Creative North Star: "Constelación gemela"**

The CV and the job posting are two star fields on a deep indigo night; the analysis draws the constellation between them. Every surface is a dark panel floating on that sky, edged with a hairline of starlight instead of a shadow, and the only saturated object on screen before results arrive is the single Gemini-blue action.

The system is quiet and dense in the way an instrument panel is: starlight text in three steps of brightness, state colors reserved for the stars that mark a requirement (teal, amber, rose), and diagrams drawn as transit-map lines that bend only at 45° and 90°. Motion happens once, with meaning: the constellation draws itself in, and while Gemini works a looping Castor and Pollux figure is the wait state. Under reduced motion it all resolves at once.

The interface speaks Spanish. Gemini is credited, never imitated: its official sparkle and gradient appear only in the attribution, and the app keeps its own indigo palette.

**Key Characteristics:**
- Dark-only world (`color-scheme: dark`) on an indigo gradient sky with a fixed, seeded star tile.
- Hairline borders and tonal panels for depth; no shadows, no glow halos.
- One primary action, in Gemini blue, as a pill.
- Requirement state is carried by color plus a word plus a shape, never color alone.
- Constellation lines are orthogonal and diagonal only (45° / 90°).

## Colors

A night palette: indigo grounds, lavender-tinted starlight for text, one saturated blue for action and three soft state stars.

### Primary
- **Gemini Blue** (`gemini`): fill of the one primary button. Nothing else is filled with it.
- **Gemini Blue Lift** (`gemini-hover`): the primary button's hover fill only.
- **Pale Gemini** (`gemini-claro`): the accent for everything interactive that is not the primary button: focus rings, text caret, links, the capacity meter, the logo line, the loader lines, the verdict line and the step numbers in "Qué hacer".

### Tertiary (state stars)
- **Cumple Teal** (`cumple`): a requirement with full evidence in the CV.
- **Parcial Amber** (`parcial`): partial evidence.
- **Falta Rose** (`falta`): missing requirement, error messages, and the capacity meter once it passes 95%.

### Neutral
- **Cielo** (`cielo`): top of the sky gradient, the `theme-color`, and the hollow fill of a "falta" star.
- **Cielo Hondo** (`cielo-hondo`): page base and bottom of the sky gradient; at 60% opacity it is the well behind textareas, the PDF drop zone and keyword chips.
- **Panel** (`panel`): panels at 70% opacity over the sky.
- **Borde** (`borde`): every hairline: panel edges, field edges, table row rules, the footer rule, the meter track.
- **Luz** (`luz`): primary text and the CV-side star dots.
- **Tenue** (`tenue`): secondary text: ledes, evidence, summaries, inactive toggle options, diagram labels.
- **Apagado** (`apagado`): tertiary text: placeholders, meter counts, table headers, hints, the "/100".

### Named Rules
**The One Blue Fill Rule.** Gemini Blue fills exactly one thing per screen: the primary action. Every other interactive accent uses Pale Gemini as a line or text color.

**The State Star Rule.** Teal, amber and rose mean cumple, parcial and falta, and nothing else (rose also covers errors). Each is always paired with its word or its star shape.

**The Borrowed Gradient Rule.** The Gemini gradient (#4796E3 to #9177C7 to #CA6673) lives only inside the official Gemini mark in the attribution. It is Google's color, not a palette color.

## Typography

**Display Font:** Geist (with system-ui)
**Body Font:** Geist (with system-ui)
**Label/Mono Font:** Geist Mono (with ui-monospace), for numbers only

**Character:** A neutral grotesque with a tabular mono for counts. This is the Next.js scaffold default, not a chosen voice; the lettering is an **open decision** (see Do's and Don'ts).

### Hierarchy
- **Display** (600, 4.5rem, tracking -0.04em, tabular): the fit score only.
- **Headline** (600, 2.25rem rising to 3rem at `sm`, tracking -0.03em, balanced): the one-line page question.
- **Body lead** (400, 1.125rem, pretty wrap, max ~42rem): the paragraph under the headline.
- **Body** (400, 1rem, relaxed 1.625): summaries and next steps; section titles inside panels use body size at 600.
- **Field** (400, 15px, relaxed): text typed into textareas.
- **Title** (500, 0.875rem): panel labels ("Tu CV", "La oferta de trabajo"), table cells, footer text.
- **Label** (500, 0.75rem): toggle options, table headers, meter rows.
- **Numeric** (Geist Mono, tabular): character counts, file size, state counts, step numbers.

### Named Rules
**The Tabular Count Rule.** Every number that can change (counts, size, score) uses tabular figures; counts use Geist Mono.

**The Diagram Label Exception.** Uppercase tracked 10px labels ("OFERTA", "TU CV") exist only as axis labels inside the constellation SVG. They are not a general label or eyebrow style.

## Layout

One centered column, `max-width` 72rem, with 20px side gutters that grow to 32px at `sm` (640px). The header holds the wordmark left and the Gemini attribution right. The headline section sits 40px below the header (64px at `sm`) and is followed by the form.

The form is a two-column grid from `md` (768px) with a 20px gap: CV panel left, posting panel right, the primary button centred below both. Below `md` the panels stack and textareas fix at 13rem tall.

Results open 56px below the form. They use a 5:7 grid from `lg` (1024px), score and constellation left and the requirement table right, then a second 5:7 row of keywords and next steps; gaps are 24px. Below `sm` each table row becomes a two-column grid (requirement and state, evidence underneath) and the header row hides.

Rhythm: 12px inside panels between label, field and meter; 20px panel padding on the form; 24px panel padding on results. The footer is full width above a hairline, split in two columns at `md` (privacy left, author credit right-aligned).

## Elevation & Depth

Flat. Depth comes from tone and transparency: the sky gradient, then panels at 70% `panel`, then wells at 60% `cielo-hondo`, each edged by the `borde` hairline. There are no box shadows anywhere in the build.

### Named Rules
**The Hairline-Not-Halo Rule.** Separation is a 1px `borde` line or a tonal step, never a shadow or a glow. Hover brightens a border (to `luz` at 25%) or shifts a color; it does not add elevation.

## Shapes

Soft rectangles that nest: panels 16px, fields and drop zones 12px, the segmented toggle 8px with 6px options inside. Pills (fully round) are for the primary button and keyword chips; small full circles are state dots. The four-point sparkle star is the world's own mark, used for requirement stars and loader stars. Lines in diagrams and in the wordmark glyph run straight and bend only at 45° or 90°. The single exception is the Castor and Pollux loader, which keeps the real constellation's angles.

## Components

### Buttons
Confident and alone.
- **Shape:** full pill (`rounded.full`).
- **Primary:** Gemini Blue fill, white 600 text, 14px by 32px.
- **Hover / Focus:** lifts 2px and shifts to Gemini Blue Lift over 300ms on the `salida` ease; returns on press. Focus uses the global 2px Pale Gemini outline at 3px offset.
- **Busy:** label becomes "Analizando…" and the fill becomes the flowing Gemini gradient (blue, violet, rose; 300% wide, 3s loop): the only place besides the attribution where that gradient appears, and it means "Gemini is working".
- **Secondary pill:** "Probar con un ejemplo" is an outline pill (`luz` 20% hairline, no fill) beside the primary; its border turns Pale Gemini on hover.
- **Text actions:** secondary actions ("Quitar y elegir otro", "Borrar mi CV de este navegador") are underlined Pale Gemini text that turns `luz` on hover. There is no second filled button.

### Segmented Toggle
- **Style:** hairline 8px container with 2px inset; options are 12px medium labels in `tenue`.
- **State:** the pressed option (`aria-pressed`) gets a `luz` 10% fill and `luz` text.

### Chips
- **Style:** keyword chips are pills on a `cielo-hondo` 60% well with a hairline border, 14px text. Display only, not interactive.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** `panel` at 90%, opaque enough that the live sky never crosses the text.
- **Thinking state:** while analyzing, both input panels carry an orbiting arc of the Gemini gradient on their border (`@property --angulo`, conic gradient masked to the 1.5px ring, 2.6s turn).
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** 1px `borde`.
- **Internal Padding:** 20px on the form, 24px on results; tables sit flush and scroll horizontally.

### Inputs / Fields
- **Style:** 12px radius, `borde` hairline, `cielo-hondo` 60% well, 16px padding, `apagado` placeholder, Pale Gemini caret, thin translucent scrollbar.
- **Focus:** border shifts to Pale Gemini at 70%; the outline is suppressed on the field itself. Hover lifts the border to `luz` 25%.
- **Capacity meter:** a 1px hairline track under each field that fills in Pale Gemini (rose past 95%) beside a mono "n / 15.000" count.
- **PDF drop zone:** dashed `luz` 25% border, a 32px line-drawn upload icon in Pale Gemini that rises 4px on hover; once a file is chosen it becomes a solid Pale Gemini 40% border with the file name and size.
- **Error:** rose text with `role="alert"` under the primary button.

### Navigation
None beyond the header: a 24px line-and-two-stars glyph with the semibold wordmark at left, and "Con tecnología de Gemini" with the official mark at right ("Con" alone below `sm`).

### Constellation (signature)
The result diagram. Each requirement is a four-point star on the left (filled in its state color; "falta" is hollow) that runs a transit-map line (horizontal, 45°, vertical, 45°, horizontal) to a `luz` dot on the CV side, where evidence is grouped cumple first, then parcial. A "falta" line is a short dotted rose stub that never reaches the CV. Lines draw in over 0.9s and stars scale in over 0.6s, staggered 110ms per row. Hovering a star or a table row dims all others (stars to 18%, rows to 40%) and thickens the active line to 2px.

### Live sky (signature)
A full-viewport Canvas 2D layer behind everything (`app/cielo.tsx`): up to 280 `luz` stars sized and dimmed by depth, drifting slowly, twinkling, and shifting in parallax with the pointer. Within 150px of the pointer, stars closer than 95px join with Pale Gemini lines, so a constellation forms wherever the visitor looks. While analyzing, comets in the four Gemini colors travel on quadratic curves from the bottom of the CV panel to the bottom of the posting panel (and back), bending through the loader. It pauses when the tab is hidden; under reduced motion it draws once and redraws only on pointer moves.

### Score count
The score counts up from 0 over 1.4s with a quartic ease-out; the visible digits are `aria-hidden` and a screen-reader line states the final value. Result rows, keyword chips and suggestions rise in on the same 110ms stagger as their constellation lines.

### Loader (signature)
Castor and Pollux in Pale Gemini lines with twinkling `luz` sparkle stars: each line draws, holds and fades on a 4.2s loop, staggered 350ms; the stars twinkle on 2.4s. Beside it a status line rotates every 3.5s and a hint gives the expected 10 to 40 seconds.

## Do's and Don'ts

### Do:
- **Do** keep the night ground: `cielo` to `cielo-hondo` gradient on `<html>` with the live canvas sky above it, dark-only.
- **Do** fill only the primary action with Gemini Blue; use Pale Gemini for every other accent.
- **Do** pair every state color with its word or star shape.
- **Do** draw diagram lines straight, bending only at 45° and 90°; reserve real-sky angles for the Castor and Pollux loader.
- **Do** keep one authored motion moment per state (the constellation draw, the loader loop) on `ease-salida` (cubic-bezier(0.16, 1, 0.3, 1)); under `prefers-reduced-motion` zero every duration and delay and leave the loader drawn and still.
- **Do** write all interface copy in Spanish.
- **Do** treat the lettering as open: Geist and Geist Mono are the scaffold default and may be replaced by a deliberate choice.

### Don't:
- **Don't** add box shadows or glow halos; separate with the `borde` hairline or a tonal step.
- **Don't** use the Gemini mark anywhere except the attribution, or its gradient anywhere except the attribution and the thinking state; don't style the app to look like a Google product.
- **Don't** use teal, amber or rose for decoration or for anything other than requirement state (and rose for errors).
- **Don't** add a second filled button; secondary actions are underlined text.
- **Don't** lift the uppercase tracked diagram labels into headings or eyebrows elsewhere.

## Landing (portada y secciones)
- **Display:** Unbounded (`--font-display`) for the h1, section headings, and score digits; Geist stays for UI and body. This settles the open lettering decision for display.
- **Hero:** two columns. Left: the question as a word-by-word entrance (90ms stagger), lede, primary "Analizar mi CV" (anchor to `#analizar`), outline "Ver un ejemplo en vivo", and the truthful line "Gratis · Sin registro · No guarda tus datos". Right: a sample result card labeled "Ejemplo" floating in 3D (perspective 1400px, tilts up to 16°/12° with the pointer, idle float 7s). Its border is the static Gemini gradient (the card is AI output), and three callouts sit at different `translateZ` depths, only over empty zones of the card. The card replays every 8s.
- **Nebula:** three huge radial clouds in Gemini blue (22%), violet (20%) and rose (13%) drift over 38 to 52s behind the canvas sky (`-z-20`, canvas `-z-10`).
- **Cursor light (`.foco`):** every panel gets a soft inner radial light and a brighter 1px border arc that follow the pointer.
- **Sections:** "Tres pasos, menos de un minuto" (three cards with small looping line drawings) and "Cómo está hecho" (a mono stack marquee with masked edges, paused on hover, plus four true engineering facts). Headings and cards reveal with scroll-driven `view()` animations and stay visible where they are unsupported.
- **Shadows:** the floating card and its callouts are the only elements with a shadow (deep navy, large blur, offset down), because they are the only things in 3D space.

## Color with life (v3)
- **Ground** is near-black navy (`cielo-hondo` #06071a). The four nebula clouds are saturated: Gemini blue 42%, violet 38%, rose 30%, teal 14%. Darkness is what lets the color read.
- **Aurora:** a rotating conic of blue, violet, rose and teal, blurred 80px at 70%, sits behind the hero card and spills past its edges. It is the page's single light source.
- **Surfaces:** every `.foco` panel is lighter at the top (white 5% fading by 45%), has a 1px inner top highlight, and casts a soft drop shadow.
- **Primary action:** the Gemini gradient fill (#3566e8 → #7a5cf0 → #b04a7c, each stop at least 4.5:1 with white) on "Analizar mi CV" and "Analizar encaje"; hover brightens it.
- **Title accent:** a hand-drawn underline in teal → violet → rose draws under «encaja» 0.9s after load.
- **Step accents:** blue, violet and teal, each as a halo tile behind its drawing plus a colored numeral. The engineering facts carry sparkle markers in blue, violet, teal and rose.

## Sections that show, not tell (v4)
- **Cómo funciona:** each step holds a live mini interface in the hero card's language, inside a tile tinted with its accent: a PDF uploading with a progress bar, an offer whose keywords light up one by one under a scanning beam, and a score card with three state rows. On desktop a constellation rail joins the three numbered nodes and a light travels along it.
- **Cómo está hecho:** a bento grid. Wide cell: an architecture diagram (browser → Next.js API → Zod → Gemini → Zod → result) with dashed flow and three data pulses; on mobile it becomes a numbered vertical list. Then the model fallback with the real model names, the real test counts, the real Zod schema snippet, and the privacy facts.
- **Stack marquee:** official logos from simple-icons (CC0) in uniform `tenue`; each turns its brand color on hover. Black brand marks (Next.js, Vercel) hover to white.
- **Analiza tu CV:** the form lives in a console with the Gemini gradient border and a faint, wide aurora behind it. A progress row (Tu CV → La oferta → Analizar) turns teal with a check as each part is ready.
- Every loop (upload bar, keyword highlight, beam, rows, rail light, dashed flow, scroll reveal) stops under reduced motion and holds its final state.

