// Shared helpers for /api/brockvotes: a thumbs up or thumbs down on each mark of the Brock Institute
// identity presentation (/brockidentity), counted on its tallies page (/brockidentity/tallies/).
// Philip, Dec 17 2026: "a thumbs up or thumbs down per logo, per user. It can be a simple cookie."
//
// A "user" is a browser. The page makes a random voter id once and keeps it in localStorage; nothing
// else identifies anybody (no name, no address, and the IP is never stored).
//
// Storage follows `00. Technical Notes/Vercel Blob as a Datastore.md`: every vote is a NEW object and
// the vote itself rides in the PATHNAME, so the whole tally is one list() and nothing is ever
// read-modify-written:
//
//   brockvotes/<mark>/<voter>.<u|d|n>.<stamp>.json
//
// <voter> is an HMAC of the browser's id (16 hex), so no pathname carries the id that would let
// someone else change that vote. u = up, d = down, n = took it back. A voter's NEWEST object for a
// mark is their vote. The older ones are deleted after each write, and ignored if a delete fails.

import { createHash, createHmac, randomBytes } from "node:crypto";
import { list } from "@vercel/blob";

export const ROOT = "brockvotes/";
export const MARK_RE = /^(0[1-9]|[1-9][0-9])$/;          // "01" … "99"
export const VOTER_RE = /^[a-z0-9-]{16,64}$/;            // a UUID, or 32 hex from older browsers
export const CODE = { up: "u", down: "d", none: "n" };
const PATH_RE = /^brockvotes\/(\d{2})\/([a-f0-9]{16})\.([udn])\.([a-z0-9]{13,})\.json$/;

function secretKey() {
  const secret = process.env.BROCKVOTES_SECRET || process.env.WIDGET_MAKER_SECRET || process.env.BLOB_READ_WRITE_TOKEN || "";
  return createHash("sha256").update("brockvotes-v1|" + secret).digest();
}
export const voterKey = (id) => createHmac("sha256", secretKey()).update(String(id)).digest("hex").slice(0, 16);

// Sorts as a string: a fixed-width base-36 millisecond clock, then 4 random hex for the same millisecond.
export const stamp = () => Date.now().toString(36).padStart(9, "0") + randomBytes(2).toString("hex");
const stampTime = (s) => parseInt(s.slice(0, 9), 36) || 0;

export function parse(pathname) {
  const m = PATH_RE.exec(String(pathname));
  return m ? { no: m[1], voter: m[2], v: m[3], stamp: m[4] } : null;
}

export async function listAll(prefix) {
  const out = []; let cursor;
  do { const page = await list({ prefix, cursor, limit: 1000 }); out.push(...page.blobs); cursor = page.hasMore ? page.cursor : undefined; } while (cursor);
  return out;
}

// Every blob under ROOT -> { marks: { "01": { up, down } }, voters, votes, last }
export function tally(blobs) {
  const newest = new Map();                                  // "<mark>/<voter>" -> parsed
  for (const b of blobs) {
    const p = parse(b.pathname);
    if (!p) continue;
    const k = p.no + "/" + p.voter, had = newest.get(k);
    if (!had || p.stamp > had.stamp) newest.set(k, p);
  }
  const marks = {}, voters = new Set();
  let votes = 0, last = 0;
  for (const p of newest.values()) {
    if (p.v === "n") continue;                               // a vote taken back counts for nothing, not even "last"
    last = Math.max(last, stampTime(p.stamp));
    const t = (marks[p.no] ||= { up: 0, down: 0 });
    if (p.v === "u") t.up++; else t.down++;
    votes++; voters.add(p.voter);
  }
  return { marks, voters: voters.size, votes, last: last ? new Date(last).toISOString() : null };
}
