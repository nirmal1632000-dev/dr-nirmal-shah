---
title: Source Extraction Notes
aliases: ["Extraction notes", "Provenance"]
tags: [meta, provenance]
---

# Source extraction notes

What was actually readable in the five PDFs, and why.

## Summary

| File | Size | Text layer | Recovered |
|---|---|---|---|
| `Karnanuyog-Parichay-GUJ.pdf` | 20 MB | clean Unicode Gujarati | **letters 1–8** (~123,000 chars) |
| `jain-bhoogol-guj.pdf` | 16 MB | legacy 8-bit font encoding | **chapters 1–5** (~113,000 chars, decoded) |
| `Jain-Tattva-Parichay-GUJ.pdf` | 34 MB | failed OCR | none |
| `Panchlabdhi-GUJ.pdf` | 30 MB | failed OCR | none |
| `Kaaran-Kaarya-Rahasya-GUJ.pdf` | 36 MB | failed OCR | none |

## The three unrecoverable files

These are scans. Their text layers were produced by running a **Latin-script OCR
model over Gujarati pages**, apparently rotated. The output is ASCII noise —
sequences like `\~ 1?11\~1-9 (t'P` — with under 1% non-ASCII characters and no
recoverable signal. There is nothing to decode: the information was destroyed at
OCR time, not merely encoded.

Recovering them would need re-OCR of the original page images with a Gujarati model
(`tesseract -l guj` or equivalent). That was not possible here — the files exceed
the 10 MB limit of the Drive download API and are owner-private, so the page images
could not be obtained.

## The cosmology file: a decoding problem, solved

`jain-bhoogol-guj.pdf` had a real text layer, but in a **legacy pre-Unicode Gujarati
font encoding** — the bytes render correctly only in the original DTP font. Raw, it
looks like this:

> `ZqtZkhe ¼k»kk{kt rºk÷kufMkkh økútÚkLke h[Lkk fhe.`

which is **ઢૂંઢારી ભાષામાં ત્રિલોકસાર ગ્રંથની રચના કરી** — *"composed the
Trilokasāra in the Ḍhūṇḍhārī language."*

The encoding has three features that a naive byte-mapping misses:

1. Many consonants are **two characters** — a body glyph plus a stem: `Mk`=સ,
   `Lk`=ન, `ík`=ત, `øk`=ગ, `çk`=બ, `Ãk`=પ, `»k`=ષ, `Úk`=થ.
2. The **i-mātrā is pre-posed** — `r` and `Â` appear *before* the consonant cluster
   they attach to and must be moved after it (`rð»kÞ` → વિષય).
3. The **reph** (`o`) is written *after* the cluster and represents ર્ *before* it
   (`fkÞo` → કાર્ય).

Additionally the file mixes **two fonts from the same family**: one where stemmed
consonants are split as above, and one where they are single glyphs (`™`=ન, `…`=પ,
`‚`=સ, `Œ`=ત, `„`=ગ, `ƒ`=બ). The two code sets do not collide, so a single
longest-match table handles both.

A decoder implementing this was written and iterated against passages until output
was consistently readable Gujarati. Result: **73.5% of characters are Gujarati
Unicode**; the ~2.3% residue is a **third** encoding used only for the book's
chart and diagram labels, which was left undecoded — those are figure captions, and
the prose covers the same material with explanation.

The decoder and the decoded text are working artefacts, not part of the vault.

## The karma file

Extracted cleanly with no intervention — 79% Gujarati Unicode. Its text layer simply
stops after letter 8, at *કર્મપુરાણ અહીં જ થોભાવું છું*. The book's own
**અનુક્રમણિકા** is intact, which is how this vault knows exactly what letters 9–19
contain even though it cannot read them.

## Consequence for the vault

The provenance rule in [[About This Vault]] follows directly: notes state doctrine
only from recovered text, and everything else is marked as a gap.

---
**See also:** [[About This Vault]] · [[MOC - Sources]]
