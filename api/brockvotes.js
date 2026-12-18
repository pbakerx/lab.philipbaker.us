// /api/brockvotes: the votes on the marks of the Brock Institute identity presentation, round 2:
// a thumbs up or down, one to five stars on a thumbs up, and the voter's name.
// See lib/brockvotes.js for how votes are stored, and why.
//
//   GET                                -> the tally: { round, marks, people, voters, votes, last }
//   POST { voter, no, v, s, name }     -> one browser's vote on one mark. v is "up", "down" or "none"
//                                         (none takes a vote back); s is 0-5 stars and counts only on
//                                         an up; name is required. The newest vote from a browser counts.
//
// Anyone with the link can vote and can read the counts and the names; the page says the names are shown.
// The tally lists the store on every request (a control-plane call, always current), so it is never cached.

import { put, del } from "@vercel/blob";
import { originAllowed, clientIp, rateLimiter } from "../lib/guard.js";
import { ROOT, MARK_RE, VOTER_RE, CODE, voterKey, cleanName, votePath, parse, listAll, tally } from "../lib/brockvotes.js";

const JSON_PUT = { access: "public", contentType: "application/json", addRandomSuffix: false, cacheControlMaxAge: 31536000 };
const limited = rateLimiter({ windowMs: 10 * 60_000, max: 150 });   // a handful of marks, changing your mind a lot, renaming

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!originAllowed(req)) return res.status(403).json({ error: "Not allowed from this origin." });
  if (!process.env.BLOB_READ_WRITE_TOKEN) return res.status(500).json({ error: "No Blob store is connected." });
  try {
    if (req.method === "GET") {
      return res.status(200).json(tally(await listAll(ROOT)));
    }

    if (req.method === "POST") {
      if (limited(clientIp(req))) return res.status(429).json({ error: "Easy. Try again in a few minutes." });
      let b = req.body;
      if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = null; } }
      b = b && typeof b === "object" ? b : {};
      const no = String(b.no || ""), id = String(b.voter || ""), code = CODE[String(b.v || "")];
      const s = b.s == null ? 0 : (Number.isInteger(b.s) && b.s >= 0 && b.s <= 5 ? b.s : -1);
      if (!MARK_RE.test(no) || !VOTER_RE.test(id) || !code || s < 0) return res.status(400).json({ error: "That vote didn't make sense." });
      const name = cleanName(b.name);
      if (!name) return res.status(400).json({ error: "A vote needs a name." });

      const who = voterKey(id), path = votePath(no, who, code, s, name), mine = parse(path);
      await put(path, JSON.stringify({ v: 2 }), JSON_PUT);
      // tidy: this browser's earlier votes on this mark (the tally ignores them anyway)
      try {
        const old = (await listAll(`${ROOT}${no}/${who}.`)).map((x) => x.pathname)
          .filter((p) => { const q = parse(p); return q && q.stamp < mine.stamp; });
        if (old.length) await del(old);
      } catch { /* a failed tidy-up changes nothing */ }
      return res.status(201).json({ ok: true, no, v: b.v, s: code === "u" ? s : 0, name });
    }

    return res.status(405).json({ error: "Not here." });
  } catch (err) {
    return res.status(500).json({ error: "The votes aren't answering right now. Try again in a minute." });
  }
}
