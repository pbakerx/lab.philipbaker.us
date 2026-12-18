/* Shared by the presentation, the tallies and the contact sheet: where the images live, and the thumbs and star icons. */
(function () {
  'use strict';
  // the thumbs, drawn once; down is the same hand flipped in CSS
  var THUMB = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="2.8" y="10" width="4.2" height="10.4" rx="1.2"/>' +
    '<path d="M7 11.2 10.4 4.7c.5-1 1.7-1.4 2.6-.8.8.5 1.1 1.5.8 2.4L12.9 9.6h5.6c1.3 0 2.3 1.2 2 2.5l-1.4 6.5c-.2.9-1 1.6-2 1.6H7"/>' +
    '</svg>';
  // a star: outlined or filled by the page's CSS (stars came with round 2 of the votes, Dec 18 2026)
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.9l2.8 5.7 6.3.9-4.55 4.45 1.07 6.27L12 17.26l-5.62 2.96 1.07-6.27L2.9 9.5l6.3-.9z"/></svg>';
  // root-absolute, because Vercel also serves these pages at /brockidentity with no trailing slash
  // a single letter stays on the line with the word before it: "Lowercase b" never breaks between the two
  function glue(s) { return String(s).replace(/ (?=[A-Za-z](?:[^A-Za-z]|$))/g, '\u00a0'); }
  window.BrockTile = { THUMB: THUMB, STAR: STAR, BASE: '/brockidentity/', glue: glue };
})();
