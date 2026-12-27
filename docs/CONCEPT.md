# The direction: Silver and sand

Seven real towers, printed like one photographer's work: black and white, a deep sky, each filling the screen. Colour is kept for
the rooms a tenant will work in. The pages stand on two beiges, limestone and sand, with black for words and buttons.

## Why this one
The company's photographs come from phones, drones and brochures, and they disagree about every colour. Printed in black and white they become one body of work: that is how the seven stand together, on the first screen and in every list.
Whoever opens a tower wants to know the real building. There the print turns into the colour photograph, by itself, as the page opens (`.hero-w img`, `styles/riwaq.css`); its gallery, details and film are in colour. The skies are the real ones (`tools/colour.py`).
Then a building can be shown at the full size of the screen, which no arrangement of small windows can do.

## Leasing first
The first screen says what this is without anyone scrolling, and has one button: WhatsApp. It shows all seven towers, each whole, side by side and still (`Opening.tsx`); the words stand below them, never on a building. Each photograph is a real one in its own frame: the seven are never put together into one invented skyline.
Directly below is the finder (`Towers.tsx`): the kind of space, the district and the size as a sentence, what that comes to ("2 towers offer showrooms in Sharq"), and the towers themselves in a row.
Then the kinds of space with photographs of real rooms (`Spaces.tsx`; the line under each says what is pictured and leads to that building; the number counts towers, not free units).
A tower that offers a kind of space has not thereby a free one. Only confirmed units (docs/AVAILABILITY.md) are shown as available, separately. The size is the visitor's request, never a match.
On a telephone a WhatsApp button is on every first screen; when it scrolls away, one bar takes its place (`ContactBar.tsx`), and leaves when a button of the page is in sight.

## The same in every tower
All seven towers offer the same kinds of space and the same services (the company, December 2026). Both lists are written once, at the top of `src/data/properties.ts`; no page ties one to a single tower.

## The rules of the picture
* The towers are photographs. Black and white changes tone only (`tools/silver.py`). Nothing on a building is painted, extended or added.
* The `riwaq/*` photographs have plain sky added above the roof where the original was too short. Never building.
* The top of a tower stays in the picture, and a name never stands on a tower's sign. Silk touches the top of every photograph we have; it stays so until the company supplies one with the whole crown.
* Rooms have no black-and-white print: they are always in colour.

## The seven, one row
* The first screen is the black-and-white wall. The row below the finder is the same towers in the same prints, each on its own card: photograph, name, district, one line, WhatsApp. Nothing has to be opened first.
* The row is swiped, scrolled or moved with two arrows; the next card is always partly in sight. With a choice made, only the towers that offer it stand in the row.
* All its photographs are fetched shortly before the row comes into sight, so a card is never empty.

## Everything there is to see
* A tower's page shows all its photographs in two rows, outside and inside, with nothing hidden behind a thumbnail. The first card outside is its film.
* The towers stand whole and from far away wherever a photograph allows it (Shaikha with its twin, Downtown down to the street, Salwa above the city).
* The homepage film sits below the spaces. The tower on the screen is named beside it, with WhatsApp; a name goes to its part of the film.

## Before this
"The Pearl" is on the branch `backup/pearl`, "Riwaq" (seven windows side by side, in colour) on `backup/riwaq`.
