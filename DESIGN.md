---
name: Parth Bhuskade
description: A game menu portfolio with Night City and Afterlife scenes.
colors:
  yellow: "#fff500"
  red: "#ff6668"
  cyan: "#74f2fc"
  ice: "#c6fdff"
  text: "#f6f3f3"
  secondary: "#cbbbc3"
  paper: "#100e16"
  black: "#09090e"
  selected: "rgb(12 40 49 / 86%)"
typography:
  menu:
    fontFamily: 'Rajdhani, "Arial Narrow", sans-serif'
    fontSize: "clamp(1.19rem,1.56vw,2rem)"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "0.01em"
  project:
    fontFamily: 'Rajdhani, "Arial Narrow", sans-serif'
    fontSize: "clamp(2.1rem,3.5vw,4.4rem)"
    fontWeight: 600
    lineHeight: 1
  body:
    fontFamily: 'Barlow, "Segoe UI", sans-serif'
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.5
  counter:
    fontFamily: "Tech, Consolas, monospace"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.35
rounded:
  field: "0px"
spacing:
  gutter: "clamp(20px,5.5vw,120px)"
  record: "clamp(24px,3.2vw,56px)"
components:
  city-option:
    textColor: "{colors.text}"
    typography: "{typography.menu}"
    padding: "0 5%"
  city-option-active:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.black}"
  bar-option:
    textColor: "{colors.red}"
    padding: "0 5%"
  bar-option-active:
    textColor: "{colors.cyan}"
  action:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.black}"
    padding: "8px 20px"
  action-bar:
    backgroundColor: "{colors.cyan}"
    textColor: "{colors.black}"
  action-hover:
    backgroundColor: "{colors.ice}"
    textColor: "{colors.black}"
  dialog-action:
    backgroundColor: "{colors.selected}"
    textColor: "{colors.cyan}"
    padding: "8px 20px"
  field:
    rounded: "{rounded.field}"
    textColor: "{colors.text}"
    padding: "8px 12px"
  project-index:
    padding: "8px 16px"
    textColor: "{colors.text}"
---
# Design System: Parth Bhuskade

## Overview

**Creative North Star: "The game menu"**

Night City opens on a rain scene. The Parth wordmark hangs over a tilted menu on the left. The scene stays visible between the menu and the controls at the right edge.

Afterlife brings the rows closer together and levels the menu. A serial strip, a GitHub link and a return arrow frame the selection when space allows.

**Key Characteristics**
- One highlighted destination at a time.
- A full-screen scene behind a narrow menu.
- Level text and scrollable records inside the portfolio.

## Colors

Night City pairs white lettering with a yellow selection. Afterlife pairs red labels with a cyan selection over dark blue. Interior headings follow the scene in yellow or red. Primary actions use yellow or cyan with dark lettering. Ice marks hover and focus on those actions.

## Typography

Use the image for Parth and live Rajdhani for Bhuskade. Night City switches from mixed case to bold capitals on selection. Afterlife uses uppercase Rajdhani throughout the menu. Barlow Semi Condensed carries descriptions. Share Tech Mono sets counters, serials and terminal previews.

## Layout

The desktop Night City rail starts 2.8% from the left. Its menu fills 89% of the rail with 3.8svh gaps. Afterlife starts at 6.8% and fills 80% of its rail. Place scene and sound controls at the upper right and the résumé at the lower right.

On portrait screens and narrow screens at least 540px tall, place the scene above the menu and center the résumé below it. Keep a compact side rail in short landscape windows.

Interior pages cap content at 1560px beneath sticky navigation. The journal pairs a scrollable directory with a single project preview. At 820px and below, tapping an entry opens its details in place of the directory. About and Contact stack at 930px.

## Elevation & Depth

Blur the backdrop behind the menu by 10px in Night City and 9px in Afterlife. Use a 12px blur under interior content and 6px behind Settings. Shadows separate the wordmark and menu labels from the scenery.

## Shapes

Tilt the Night City menu by −6° on desktop and −4° in the stacked layout. Cut the lower right corner of its rows by 20px in that layout. Afterlife selections, records and actions use a 10px cut. Fields stay square.

## Components

- **Main menu** starts on Selected work. Pointer entry and keyboard focus move the highlight. Up and Down wrap, Home and End jump, and Enter opens the selection. Press 3 to switch scenes or R to open the résumé.
- **Settings** uses labeled switches and a native dialog. Sound starts off. Honor system motion preferences, pause rain while the dialog is open and remove scan lines in high contrast.
- **Project rows** use a distinct outline icon, name and technology summary. A cyan outline marks a preview. A solid diamond marks the selected project while other rows are previewed. Each selection is addressable from its URL fragment.
- **Contact** uses persistent labels and a cyan focus border. While sending, disable the action. Show confirmation in cyan or a failure alert in light red.

## Do's and Don'ts

### Do
- **Do** keep the scene controls separate from the five menu choices.
- **Do** preserve visible focus and usable project links without JavaScript.

### Don't
- **Don't** tilt the project records or contact form.
- **Don't** show keyboard hints on coarse pointers.
