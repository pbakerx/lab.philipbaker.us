// Shared helpers for /api/brockvotes: the votes on each mark of the Brock Institute identity presentation
// (/brockidentity), counted on its tallies page (/brockidentity/tallies/).
//
// Round 1 (Dec 17-18 2026, Philip: "a thumbs up or thumbs down per logo, per user. It can be a simple
// cookie") was a thumb and nothing else. Round 2 began on Dec 18 2026, after the presentation, at zero:
// "Add a star system for each user. so they can weight how much they like it. So if thumbs up, how many
// stars. Ask their name so you can present who did what in the tallies. Wipe the tallies clean."
//
// A voter is still a browser: the page makes a random id once and keeps it in localStorage. Now it also
// keeps the name the person typed, and every vote carries that name, because the tallies show who voted
// for what. The IP is never stored.
//
// Storage follows `00. Technical Notes/Vercel Blob as a Datastore.md`: every vote is a NEW object and the
// vote rides in the PATHNAME, so the whole tally is one list() and nothing is ever read-modify-written:
//
//   brockvotes/round2/<mark>/<voter>.<u|d|n><stars>.<name>.<stamp>.json
//
// <voter> is an HMAC of the browser's id (16 hex), so no pathname carries the id that would let someone
// else change that vote. u = up, d = down, n = took it back. <stars> is 0-5 and only ever above 0 on an up.
// <name> is the person's name, cleaned, as base64url. A voter's NEWEST object for a mark is their vote;
// the older ones are deleted after each write, and ignored if a delete fails.
//
// Round 1's objects are still in the store under brockvotes/<mark>/ (five thumbs up from two browsers).
// Nothing reads them. "Wipe clean" was done by starting a new prefix rather than deleting anything.

import { createHash, createHmac, randomBytes } from "node:crypto";
import { list } from "@vercel/blob";

export const ROOT = "brockvotes/round2/";
export const MARK_RE = /^(0[1-9]|[1-9][0-9])$/;          // "01" … "99"
export const VOTER_RE = /^[a-z0-9-]{16,64}$/;            // a UUID, or 32 hex from older browsers
export const CODE = { up: "u", down: "d", none: "n" };
export const NAME_MAX = 40;
const PATH_RE = /^brockvotes\/round2\/(\d{2})\/([a-f0-9]{16})\.([udn])([0-5])\.([A-Za-z0-9_-]{1,240})\.([a-z0-9]{13,})\.json$/;

function secretKey() {
  const secret = process.env.BROCKVOTES_SECRET || process.env.WIDGET_MAKER_SECRET || process.env.BLOB_READ_WRITE_TOKEN || "";
  return createHash("sha256").update("brockvotes-v1|" + secret).digest();
}
export const voterKey = (id) => createHmac("sha256", secretKey()).update(String(id)).digest("hex").slice(0, 16);

// Sorts as a string: a fixed-width base-36 millisecond clock, then 4 random hex for the same millisecond.
export const stamp = () => Date.now().toString(36).padStart(9, "0") + randomBytes(2).toString("hex");
const stampTime = (s) => parseInt(s.slice(0, 9), 36) || 0;

// A name as the tallies will show it: no control or format characters, no angle brackets, single spaces,
// at most NAME_MAX characters. The page only ever sets it with textContent; this is the second fence.
export function cleanName(s) {
  const t = String(s == null ? "" : s).normalize("NFC")
    .replace(/[\p{Cc}\p{Cf}<>]/gu, "").replace(/\s+/gu, " ").trim();
  return Array.from(t).slice(0, NAME_MAX).join("").trim();
}
export const encodeName = (n) => Buffer.from(n, "utf8").toString("base64url");
function decodeName(b) { try { return cleanName(Buffer.from(b, "base64url").toString("utf8")); } catch { return ""; } }

export function votePath(no, who, code, stars, name, st = stamp()) {
  return `${ROOT}${no}/${who}.${code}${code === "u" ? stars : 0}.${encodeName(name)}.${st}.json`;
}

export function parse(pathname) {
  const m = PATH_RE.exec(String(pathname));
  return m ? { no: m[1], voter: m[2], v: m[3], s: +m[4], name: decodeName(m[5]), stamp: m[6] } : null;
}

export async function listAll(prefix) {
  const out = []; let cursor;
  do { const page = await list({ prefix, cursor, limit: 1000 }); out.push(...page.blobs); cursor = page.hasMore ? page.cursor : undefined; } while (cursor);
  return out;
}

// Every blob under ROOT ->
//   { round: 2,
//     marks:  { "01": { up, down, stars, rated } },     stars = the sum of the stars on its ups; rated = ups that gave stars
//     people: [ { key, name, last, votes: { "01": { v: "u", s: 4 } } } ],   one per browser, by name
//     voters, votes, last }
export function tally(blobs) {
  const newest = new Map();                                  // "<mark>/<voter>" -> parsed
  for (const b of blobs) {
    const p = parse(b.pathname);
    if (!p) continue;
    const k = p.no + "/" + p.voter, had = newest.get(k);
    if (!had || p.stamp > had.stamp) newest.set(k, p);
  }
  const marks = {}, people = new Map();
  let votes = 0, last = 0;
  for (const p of newest.values()) {
    // the name is whatever this browser called itself most recently, on any mark (a taken-back vote included)
    const who = people.get(p.voter) || { key: p.voter.slice(0, 8), name: "", at: "", last: 0, votes: {} };
    if (p.stamp > who.at) { who.at = p.stamp; who.name = p.name; }
    people.set(p.voter, who);
    if (p.v === "n") continue;                               // a vote taken back counts for nothing, not even "last"
    const t = stampTime(p.stamp);
    last = Math.max(last, t); who.last = Math.max(who.last, t);
    const m = (marks[p.no] ||= { up: 0, down: 0, stars: 0, rated: 0 });
    if (p.v === "u") { m.up++; if (p.s > 0) { m.stars += p.s; m.rated++; } } else m.down++;
    who.votes[p.no] = { v: p.v, s: p.v === "u" ? p.s : 0 };
    votes++;
  }
  const people_ = [...people.values()].filter((w) => Object.keys(w.votes).length)
    .map((w) => ({ key: w.key, name: w.name || "Someone", last: new Date(w.last).toISOString(), votes: w.votes }))
    .sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }) || a.key.localeCompare(b.key));
  return { round: 2, marks, people: people_, voters: people_.length, votes, last: last ? new Date(last).toISOString() : null };
}
