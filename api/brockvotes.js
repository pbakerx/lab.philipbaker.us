// /api/brockvotes: thumbs up / thumbs down on the marks of the Brock Institute identity presentation.
// See lib/brockvotes.js for how votes are stored, and why.
//
//   GET                          -> the tally: { marks: { "01": { up, down } }, voters, votes, last }
//   POST { voter, no, v }        -> one browser's vote on one mark; v is "up", "down" or "none"
//                                   (none takes a vote back). The newest vote from a browser counts.
//
// Anyone can vote and anyone can read the counts; there is nothing private here. The tally lists the
// store on every request (a control-plane call, always current), so it is never cached.

import { put, del } from "@vercel/blob";
import { originAllowed, clientIp, rateLimiter } from "../lib/guard.js";
import { ROOT, MARK_RE, VOTER_RE, CODE, voterKey, stamp, parse, listAll, tally } from "../lib/brockvotes.js";

const JSON_PUT = { access: "public", contentType: "application/json", addRandomSuffix: false, cacheControlMaxAge: 31536000 };
const limited = rateLimiter({ windowMs: 10 * 60_000, max: 150 });   // fifteen marks, changing your mind a lot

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
      if (!MARK_RE.test(no) || !VOTER_RE.test(id) || !code) return res.status(400).json({ error: "That vote didn't make sense." });

      const who = voterKey(id), path = `${ROOT}${no}/${who}.${code}.${stamp()}.json`, mine = parse(path);
      await put(path, JSON.stringify({ v: 1 }), JSON_PUT);
      // tidy: this browser's earlier votes on this mark (the tally ignores them anyway)
      try {
        const old = (await listAll(`${ROOT}${no}/${who}.`)).map((x) => x.pathname)
          .filter((p) => { const q = parse(p); return q && q.stamp < mine.stamp; });
        if (old.length) await del(old);
      } catch { /* a failed tidy-up changes nothing */ }
      return res.status(201).json({ ok: true, no, v: b.v });
    }

    return res.status(405).json({ error: "Not here." });
  } catch (err) {
    return res.status(500).json({ error: "The votes aren't answering right now. Try again in a minute." });
  }
}
