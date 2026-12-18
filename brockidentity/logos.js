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
  { no: "01", name: "Profile B", size: [2000, 1500],
    text: "A capital B whose spine is carved by a human profile, facing forward. One letter, one person." },
  { no: "02", name: "Bar and b", size: [2000, 1500],
    text: "A free-standing bar beside a lowercase b whose bowl is opened by a notch. Plain strokes, soft ends." },
  { no: "03", name: "Stem and dot", size: [2000, 1500],
    text: "A deep, glassy bowl with a tall stem on the left and a dot riding the right: a b and an i in a single form." },
  { no: "04", name: "Hex with slashes", size: [2000, 1500],
    text: "Two angled blocks stepping upward inside a beveled hexagon." },
  { no: "05", name: "Hex ribbon B", size: [1993, 1500],
    text: "A B drawn as one continuous hexagonal ribbon, folding back on itself in three dimensions." },
  { no: "06", name: "Wordmark with bubbles", size: [1993, 1500],
    text: "The full name as a glassy wordmark, with a cluster of bubbles rising off the B. It grew from a capital B with bubbles climbing its stem." },
  { no: "07", name: "b with slash", size: [2000, 1500],
    text: "A lowercase b in soft, glassy chrome, its stem cut by a short diagonal." },
  { no: "08", name: "Hex b", size: [2000, 1500],
    text: "A lowercase b inside a heavy hexagonal frame, set like a badge or a seal." },
  { no: "09", name: "Interlocking peaks", size: [2000, 1500],
    text: "Two peaked outlines linked side by side, rising together." },
  { no: "10", name: "BB", size: [2000, 1500],
    text: "Two capital Bs overlapping, offset in depth, the back one stepping out of the shadow." },
  { no: "11", name: "Bi", size: [2000, 1500],
    text: "A capital B and a lowercase i cut from brushed steel: the initials of Brock Institute in one block." },
  { no: "12", name: "Three-bar B", size: [2000, 1500],
    text: "A capital B built from three horizontal bars set against a solid, curved back." },
  { no: "13", name: "Square b", size: [2000, 1500],
    text: "A lowercase b in even, square strokes with a small square in its bowl. The plainest mark in the set." },
  { no: "14", name: "Diagonal blocks", size: [2000, 1500],
    text: "Two brushed-steel blocks set on a diagonal, the gap between them doing the drawing." },
  { no: "15", name: "Pixel columns", size: [2000, 1500],
    text: "A tall and a short column of glowing squares, each tapering to a point at the base." },
  { no: "16", name: "Silver wordmark", size: [1993, 1500],
    text: "The full name as a flat silver wordmark, with INSTITUTE set small under a rule that runs out from the K." },
];
