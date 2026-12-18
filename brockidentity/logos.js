/* Brock Institute identity presentation: THE LIST.
 *
 * One entry per mark, in the order they appear on the page. To add a mark:
 *   1. scripts/brockidentity-import.sh "<export folder>" 16
 *      (makes img/16-a.jpg, img/16-b.png, img/16-c.png and prints a starter line)
 *   2. paste that line below and fill in name and text.
 * That is all: the page, the index at the top, the counter and the animation follow.
 *
 *   no    the mark's number. The letters are fixed: A primary tile, B inspiration, C on the hex.
 *   name  a short working name.
 *   size  the A image's pixel size, as the import script prints it (keeps the page from jumping).
 *   text  the description under the tile. Blank lines are fine; keep it to a few sentences.
 *   tag   optional: a small label beside the number, e.g. "Recommended" or "New".
 */
window.BROCK_LOGOS = [
  { no: "01", name: "Capital B embodies human spirit", size: [2000, 1500],
    text: "A capital B whose spine is carved by a human profile, facing forward. One letter, one person." },
  { no: "02", name: "Lowercase b iconic", size: [2000, 1500],
    text: "A free-standing bar beside a lowercase b whose bowl is opened by a notch. Plain strokes, soft ends." },
  { no: "03", name: "Lowercase b, lowercase i, symbolic human", size: [2000, 1500],
    text: "A deep, glassy bowl with a tall stem on the left and a dot riding the right: a b and an i in a single form." },
  { no: "04", name: "Lowercase b on angle", size: [2000, 1500],
    text: "Two angled blocks stepping upward inside a beveled hexagon." },
  { no: "05", name: "Geometric puzzle, uppercase B", size: [1993, 1500],
    text: "A B drawn as one continuous hexagonal ribbon, folding back on itself in three dimensions." },
  { no: "06", name: "Circles of thought with simple typography", size: [1993, 1500],
    text: "The full name as a glassy wordmark, with a cluster of bubbles rising off the B. It grew from a capital B with bubbles climbing its stem." },
  { no: "07", name: "Lowercase b with backhanded lowercase i", size: [2000, 1500],
    text: "A lowercase b in soft, glassy chrome, its stem cut by a short diagonal." },
  { no: "08", name: "Lowercase b baked into hexagon", size: [2000, 1500],
    text: "A lowercase b inside a heavy hexagonal frame, set like a badge or a seal." },
  { no: "09", name: "Lazy B turned up mountains", size: [2000, 1500],
    text: "Two peaked outlines linked side by side, rising together." },
  { no: "10", name: "The B within B", size: [2000, 1500],
    text: "Two capital Bs overlapping, offset in depth, the back one stepping out of the shadow." },
  { no: "11", name: "B I geometrically", size: [2000, 1500],
    text: "A capital B and a lowercase i cut from brushed steel: the initials of Brock Institute in one block." },
  { no: "12", name: "B in a hex", size: [2000, 1500],
    text: "A capital B built from three horizontal bars set against a solid, curved back." },
  { no: "13", name: "Simple B dot, lowercase", size: [2000, 1500],
    text: "A lowercase b in even, square strokes with a small square in its bowl. The plainest mark in the set." },
  { no: "14", name: "The hidden capital B", size: [2000, 1500],
    text: "Two brushed-steel blocks set on a diagonal, the gap between them doing the drawing." },
  { no: "15", name: "Lowercase and edgy", size: [2000, 1500],
    text: "A tall and a short column of glowing squares, each tapering to a point at the base." },
  { no: "16", name: "Simple typography", size: [1993, 1500],
    text: "The full name as a flat silver wordmark, with INSTITUTE set small under a rule that runs out from the K." },
];
