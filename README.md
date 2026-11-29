# SecondRead prototype, session 2 build (patient-facing features)

Prototype only. The team confirmed SecondRead on Nov 28, 2026. IBM Bob
access is unconfirmed and Bob was not used for this build (plain HTML/CSS/JS,
solo fallback). Not submitted and not deployed anywhere. Omer handles the
challenge submission (due Dec 2, 2026, 5 PM ET).

Demo video v2, 2 min 19 sec, AI voiceover, with Manim animations.

![SecondRead demo video](https://muse.ai/files/1273765882494389/1431323622549881/fgue3c2j5uxyx1mhpd3oqtwt/secondread-demo-video-v2.mp4)

[Watch the demo video](https://muse.ai/files/1273765882494389/1431323622549881/fgue3c2j5uxyx1mhpd3oqtwt/secondread-demo-video-v2.mp4) (link expires Dec 1, 2026).

## What it does

Built around one synthetic demo case, a chest CT report dated Nov 10, 2026
for "Test Patient (synthetic)" with an incidental 7 mm nodule in the right
lower lobe and a repeat chest CT recommended in 6 months (buried in the
report's last line). Every claim the app shows carries the exact quoted
report line it came from. No source line, no claim. It explains and
organizes only; it never diagnoses, never reads scan images, and never
invents clinical facts.

Session 2 features.

1. **Plain-language explanation**. 8th-grade level English, plus Urdu,
   Hindi, and Spanish renderings of the same five points. Each point shows
   its source line (L1–L7). Translations are labelled prototype renderings
   and need a qualified medical translator's check before any clinical use.
2. **Follow-up tracker**. Parses "in 6 months" from the quoted report line
   (L7) and computes the due date, May 10, 2027. Four-step checklist
   (book the scan, confirm the referral, attend the scan, ask for the
   result), saved in the browser's localStorage, with a progress bar and a
   nag banner until the scan is booked.
3. **Questions for your doctor**. Five questions, each tied to a gap in the
   report itself (no prior scan to compare with, no sooner-scan criteria,
   no symptom guidance, no prep instructions, no results-communication step).
4. **Clinician toggle**. Switches the patient view to an SBAR handoff
   summary (Situation, Background, Assessment, Recommendation) plus a draft
   note skeleton marked DRAFT, with bracketed blanks the clinician must
   complete. Credibility layer, not the lead view.
5. **Safety rails**. An "explains only, does not diagnose" banner, emergency
   symptom box routing to emergency care in plain words, and a Routine
   red-flag tier driven only by the report's own 6-month follow-up wording.

Pasted text. You can paste your own report text into the box, but the
prototype analyses only the sample report and says so, rather than guessing
from pasted text.

## Files

- `index.html`, page structure, all sections and containers
- `styles.css`, styling, responsive, print-friendly
- `app.js`, sample report data, translations, deterministic interval
  parser, tracker (localStorage key `secondread-followup-v1`), questions,
  SBAR toggle
- `README.md`, this file
- `COUNCIL.md`, council review log for this build

## How to run it locally

No build step, no backend, no install. Any static file server works.

```bash
cd secondread-prototype
python3 -m http.server 8137
```

Then open http://localhost:8137/ in a browser. Or open `index.html`
directly from the file system; everything works except nothing is needed
from a server at all (localStorage still works on file:// in most browsers,
but the server route above is the tested one).

## Demo script (about 60 seconds)

1. Read the sample report at the top (lines L1–L7).
2. Read the plain-language version, then switch to اردو to show the Urdu
   rendering of the same points.
3. Scroll to the follow-up tracker. Due May 10, 2027, nag banner visible.
   Tick "Book the repeat chest CT" and watch the nag change to "Booked."
4. Show the five questions for your doctor.
5. Flip the clinician toggle to show the SBAR summary and the DRAFT note.

## Known limits (by design)

- One synthetic case only; no real patient data, no PHI.
- No LLM in the loop. Extraction is a deterministic keyword/regex parser
  over the sample report, so it cannot hallucinate new findings.
- Translations are prototype renderings, not medically verified.
- Checklist state lives in one browser's localStorage; there is no account,
  no sync, and no reminder service yet (the "nag" is an on-page banner).
- IBM Bob was not used for this build (access unconfirmed); the prototype
  is plain HTML/CSS/JS generated with Claude, per the build plan's solo
  fallback.
