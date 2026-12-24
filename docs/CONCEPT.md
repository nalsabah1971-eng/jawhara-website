# The direction: Silver and sand

Seven real towers, printed like one photographer's work: black and white, a deep sky, each filling the screen. Colour is kept for
the rooms a tenant will work in. The pages stand on two beiges, limestone and sand, with black for words and buttons.

## Why this one
The company's photographs come from phones, drones and brochures, and they disagree about every colour. Printed in black and white they become one body of work.
Then a building can be shown at the full size of the screen, which no arrangement of small windows can do.

## Leasing first
The first screen has to say what this is without anyone scrolling: "Offices to lease in Kuwait City", what is let and by whom, and a property search (`Finder.tsx`).
The second screen shows the kinds of space with photographs of real rooms (`Spaces.tsx`; the line under each says exactly what is pictured, and the number counts towers, not free units).
The opening is not written over a photograph: words and search stand on limestone, a whole tower and a real room beside them.
Every tower says what is to lease there and has a "Request a viewing" button.

## The rules of the picture
* The towers are photographs. Black and white changes tone only (`tools/silver.py`). Nothing on a building is painted, extended or added.
* The `riwaq/*` photographs have plain sky added above the roof where the original was too short. Never building.
* The top of a tower stays in the picture, and a name never stands on a tower's sign. Silk touches the top of every photograph we have; it stays so until the company supplies one with the whole crown.
* Rooms have no black-and-white print: they are always in colour.

## How the seven change
* Each tower opens inside the one before it, through a window cut to its own footprint (`src/lib/aperture.ts`, from the city map).
* Scrolling chooses the tower, the clock runs the change: 0.56 s, always finished, never half open. Closing is a little quicker.
* One change at a time. A fast flick finishes the one under way at double speed and goes straight to where the page stopped.
* A tower opens only when its photographs are ready, so the frame is never empty.
* The page itself always scrolls freely. With reduced motion the seven are simply seven full screens, one under another.

## Before this
"The Pearl" is on the branch `backup/pearl`, "Riwaq" (seven windows side by side, in colour) on `backup/riwaq`.
