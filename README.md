# FieldNav

Project page for *From One Point to a Field: Dense Goal-Action Prediction for Continuous Vision-and-Language Navigation*. The [FieldNav website](https://fieldnav-vln.github.io/) uses static HTML, CSS and JavaScript. The interactive demo plays back recorded navigation decisions in the browser.

## Preview and deployment

Open `index.html` directly, or start a local preview with `python3 -m http.server 8000 --bind 127.0.0.1` in this directory and open http://127.0.0.1:8000/.

GitHub Pages serves the root of the `main` branch in `fieldnav-vln/fieldnav-vln.github.io`. Keep `.nojekyll` at the root. All assets load from relative paths. The canonical URL, social preview and citation point to `https://fieldnav-vln.github.io/`.

## Val-Unseen results

| Dataset | NE (m) | OS (%) | SR (%) | SPL (%) | nDTW (%) |
| --- | ---: | ---: | ---: | ---: | ---: |
| R2R-CE | 4.5 | 64.2 | 59.9 | 56.1 | — |
| RxR-CE | 4.9 | — | 60.6 | 51.7 | 69.7 |

The site and Table 1 display one decimal place. The FieldNav row in `app.js` retains the reported precision for computing differences.

## Files and evidence

- `index.html`, `styles.css`, and `app.js` implement the page. `fieldnav.bib` matches the visible citation. Update both copies after publication. The preprint has no supplied venue, date, DOI, public code repository or arXiv identifier.
- `assets/paper.pdf` and `assets/architecture.pdf` are the supplied manuscript and its v6 framework diagram. The comparative table in `app.js` transcribes the monocular RGB, R2R-CE and RxR-CE only group of Table 1. RxR-CE covers the English Val-Unseen split.
- The kitchen is an original Blender illustration inspired by Figure 1. Its three SVG paths are illustrative. All decisions in the replay section come from recorded evaluation outputs.
- `assets/data/replay.js` stores the active polar indices, instructions, step numbers, 512 scores per decision (in thousandths), selected queries and per-query chunks. Each four-character slice [4q,4q+4) gives the best legal chunk for query q from the conditional action logits. Legal chunks use F/L/R with an optional suffix of S. Only the first stop executes. The displayed score is sigmoid(1.5 Hc − 0.5 Hu). Dots have a small radial offset for visibility. Their numerical readouts use the true cell coordinates.
- R2R-CE Val-Unseen, update-10400. Episode 1341 compares greedy decoding with joint reranking (λ = 0.1). The alternate run differs from greedy on its own inputs at step 16 only. Episodes 767 and 709 share all observations through step 20, with different instructions. Supporting figures are included in `assets/two-peaks.pdf` and `assets/opposite-turns.pdf`. These selected rollouts illustrate behavior independently of the main paper’s metrics.
- The original affiliations and logos follow the manuscript. Logo sources include [HKU](https://www.hku.hk/etc.clientlibs/hkucms/clientlib-site/resources/icon-310x310.png), [SEU](https://github.com/seumxc/SEU-Logo), [SJTU](https://vi.sjtu.edu.cn/index.php/downloads/attachments/133), and [LiU](https://liu.se/en/organisation/liu/uf/kom/download-logotype). The included DM Sans and Instrument Serif fonts carry their respective licenses in `assets/fonts/`.
