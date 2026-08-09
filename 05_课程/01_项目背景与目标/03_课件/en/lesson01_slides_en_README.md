# Lesson 1 Classroom Slides (English)

`lesson01_slides_en.pdf` is the 16:9 Beamer classroom deck, with 49 slides. Slides 1--46 support an approximately 120-minute lesson; slides 47--49 are reference slides. Use `lesson01_en.pdf` in this folder for the detailed teaching report.

## Files

- `lesson01_slides_en.tex`: English Beamer source, including per-slide teacher comments.
- `lesson01_slides_en.pdf`: final two-pass compiled classroom PDF.
- `lesson01_slides_en_references.bib`: standalone, real BibTeX references.
- `lesson01_slides_en_compile.log`: two XeLaTeX passes and validation counters.
- `lesson01_slides_en_teacher_notes.md`: page-by-page purpose, questions, misconceptions, and transitions.

## Before class

1. Open `../../02_素材/manual_download_list.md`. Slide 12 deliberately retains a precise UNEP source placeholder; Slide 16 now uses the user-provided Figure 2 image. If replacing Slide 12, follow the listed report page, figure number, crop, and caption instructions, and retain axes, legend, and source.
2. Seven directly usable local images/figures are registered with source, licence, crop, and slide number in `../../02_素材/assets_manifest.csv`; the Slide 16 asset is `fig_02_unep_direct_impacts.png`.
3. The deck uses the project-bundled open Noto Sans SC font through a relative path. It covers extended CJK glyphs, including `珺`, that are absent from the tested Fandol font. See `../../../../02_公共素材库/字体/README.md`; no private local font is required.

## Compile

Recommended command:

```powershell
latexmk -xelatex lesson01_slides_en.tex
```

The current MiKTeX `latexmk` wrapper has no Perl, so the delivered PDF was built with the equivalent two XeLaTeX passes:

```powershell
xelatex -interaction=nonstopmode -halt-on-error lesson01_slides_en.tex
xelatex -interaction=nonstopmode -halt-on-error lesson01_slides_en.tex
```

Run commands from this folder so that every image and font uses a relative path. Final checks: 49 pages, two successful compilation passes, 0 missing characters, 0 overfull boxes, and 0 LaTeX errors.
