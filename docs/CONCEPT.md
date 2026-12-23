# The direction: Riwaq

A *riwaq* is an arcade: one wall, a row of equal openings. The company has seven towers. They stand side by side in seven tall windows,
each a whole photograph of one real building, all under one sky. Touch a window and it widens until the photograph is seen; the words under it change to that tower.

## Why this one
What the photographs can carry decided it. Seven of them show a tower whole, sharp, in sunlight, from the street looking up. Side by side
they become one picture, and it can belong to no other company. It needs no 3D, no cut-outs and no scrolling: the seven towers, their names and the way to leasing are there in the first second.

## The rules of the picture
* The towers are photographs. Nothing on a building is painted, extended or added.
* The sky is graded to one common blue (`tools/riwaq.py`), and where a photograph is too short plain sky is added above the roof. Never building.
* No text over buildings. Words stand on the limestone.
* A tower is centred in its window by its own axis (`src/data/riwaq.ts`), so a narrow window still shows it whole.
* Silk touches the top of every photograph we have. It stays so until the company supplies one with the whole crown.
* Motion shows something or it goes. Scrolling is never held. Reduced motion shows the same picture at rest.

## Where it is used
Home: the opening is the explorer. Portfolio: the windows as a table, with a shortlist. Leasing and the search pages: towers that suit the brief stay, the others fade.
Towers: seven different arrangements of the same windows (`hero.kind` in `src/data/stages.ts`). Brochures and link previews use the same pictures.

## Before this
The skyline in the bay ("The Pearl") is kept on the branch `backup/pearl`.
