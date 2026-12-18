/* Brock Institute identity presentation: THE LIST.
 *
 * One entry per mark, in the order they appear on the page. To add a mark (the next new number is 20):
 *   1. scripts/brockidentity-import.sh "<export folder>" 16
 *      (makes img/16-a.jpg, img/16-b.png, img/16-c.png and prints a starter line)
 *   2. paste that line below and fill in the name.
 * That is all: the page, the index at the top, the counter and the animation follow.
 *
 *   no    the mark's number. The letters are fixed: A primary tile, B inspiration, C on the hex.
 *   name  the line under the number (Philip's words, sentence case). Blank leaves the line off.
 *   size  the A image's pixel size, as the import script prints it (keeps the page from jumping).
 *   tag   optional: a small label beside the number, e.g. "Recommended" or "New".
 */
window.BROCK_LOGOS = [
  { no: "01", name: "Capital B embodies human spirit", size: [2000, 1500] },
  { no: "02", name: "Lowercase b iconic", size: [2000, 1500] },
  { no: "03", name: "Lowercase b, lowercase i, symbolic human", size: [2000, 1500] },
  { no: "07", name: "Lowercase b with backhanded lowercase i", size: [2000, 1500] },
  { no: "13", name: "Simple B dot, lowercase", size: [2000, 1500] },
  { no: "14", name: "The hidden capital B", size: [2000, 1500] },
];

/* Out of the show since Dec 18 2026, after the presentation (Philip: "we're only keeping in the show
 * these versions: 1, 2, 3, 7, 13, 14"). Their images are still in img/; to bring one back, move its
 * line up into the list above, in number order. 17 and 19 were never marks: they are 01's and 18's tiles.
 *
 *   { no: "04", name: "Lowercase b on angle", size: [2000, 1500] },
 *   { no: "05", name: "Geometric puzzle, uppercase B", size: [1993, 1500] },
 *   { no: "06", name: "Circles of thought with simple typography", size: [1993, 1500] },
 *   { no: "08", name: "Lowercase b baked into hexagon", size: [2000, 1500] },
 *   { no: "09", name: "Lazy B turned up mountains", size: [2000, 1500] },
 *   { no: "10", name: "The B within B", size: [2000, 1500] },
 *   { no: "11", name: "B I geometrically", size: [2000, 1500] },
 *   { no: "12", name: "B in a hex", size: [2000, 1500] },
 *   { no: "15", name: "Lowercase and edgy", size: [2000, 1500] },
 *   { no: "16", name: "Simple typography", size: [1993, 1500] },
 *   { no: "18", name: "Mentor with book", size: [2000, 1500] },
 */
