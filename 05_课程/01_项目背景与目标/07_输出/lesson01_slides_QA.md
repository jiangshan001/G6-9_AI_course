# Lesson 1 Classroom Slide Deck: Page-by-Page QA Record

Date: 2026-08-02  
Scope: `lesson01_slides_zh.pdf` and `lesson01_slides_en.pdf`, 49 pages each.

## Method and compile result

- XeLaTeX was run twice for each language. Both final PDFs are 49 pages.
- Final logs: `PASS1=0`, `PASS2=0`, `MISSING_CHARACTERS=0`, `OVERFULL_BOXES=0`, `LATEX_ERRORS=0` for both editions.
- Every page was raster-rendered with Poppler for visual review. The English species-table pages 25--26 and both page-49 reference pages were additionally reviewed at enlarged size after their final edits.
- The source includes a hidden glyph check for `珺`. Fandol alone did not cover that glyph on this system, so the deck uses the project-bundled SIL OFL Noto Sans SC at a relative path; final logs show no missing glyphs.
- Slide 12 is the only intentional, precise source placeholder, not a missing-image error. Slide 16 uses the user-provided Figure 2 image; its source and rights note are recorded in `02_素材/assets_manifest.csv` and `02_素材/manual_download_list.md`.

Legend: **Pass** means title/content/source placement is readable at review resolution, no meaningful crop or distortion was found, and the Chinese/English slide follows the same teaching logic.

| Slide | Main QA focus | Chinese | English | Result / note |
|---|---|---|---|---|
| 1 | Cover, title hierarchy, project line | Pass | Pass | Clear 16:9 cover; project main line retained. |
| 2 | Turtle photo and observation prompt | Pass | Pass | Local photo undistorted; source caption visible. |
| 3 | Investigation route diagram | Pass | Pass | Four steps legible; arrows not clipped. |
| 4 | Mission and project boundary | Pass | Pass | Text and boundary box readable. |
| 5 | Activity 1 and photo | Pass | Pass | Question sequence, answer prompt, and photo source visible. |
| 6 | Definition box | Pass | Pass | Definition and contrasts fit without crowding. |
| 7 | Object/material categories | Pass | Pass | Two-column comparison readable. |
| 8 | Macro/micro scale | Pass | Pass | Tick labels and 5 mm marker readable. |
| 9 | Land/sea source comparison | Pass | Pass | Source categories fit within frame. |
| 10 | Pathway diagram | Pass | Pass | Arrow order and caveat visible. |
| 11 | Activity 2 | Pass | Pass | Scenario, answer questions, and follow-up fit clearly. |
| 12 | Global-scale evidence | Pass | Pass | Intentional UNEP placeholder is precise and legible; manual replacement needed. |
| 13 | At least 85% claim | Pass | Pass | The large middle number was removed; title and qualification remain visible. |
| 14 | Why numbers differ table | Pass | Pass | Table headings and boundary questions readable. |
| 15 | Activity 3 | Pass | Pass | Source/year/scope/method/uncertainty questions are readable. |
| 16 | Ecosystem-impact evidence | Pass | Pass | User-provided UNEP Figure 2 image is inserted without distortion; source caption is visible. Rights should be rechecked before external redistribution. |
| 17 | Ingestion explanation | Pass | Pass | Main conditions and source fit. |
| 18 | Entanglement case | Pass | Pass | NOAA image undistorted; prompts and caution fit. |
| 19 | Habitat/community effects | Pass | Pass | Two columns remain balanced. |
| 20 | Turtle focus | Pass | Pass | Biology points and qualification readable. |
| 21 | Plastic-bag mechanism | Pass | Pass | Flow diagram and caveat fit. |
| 22 | Gear entanglement mechanism | Pass | Pass | Arrow sequence and surfacing point readable. |
| 23 | Activity 4 | Pass | Pass | Risk scenario, evidence question, and uncertainty follow-up are readable. |
| 24 | Seven species framing | Pass | Pass | Species-level distinction readable. |
| 25 | IUCN status table 1 | Pass | Pass | English table enlarged/rechecked after final edit; all rows readable. |
| 26 | IUCN status table 2 | Pass | Pass | English table enlarged/rechecked after final edit; Data Deficient clarification visible. |
| 27 | Risk-model limits | Pass | Pass | “Can help/cannot say” columns are distinct. |
| 28 | Annotated underwater image | Pass | Pass | SeaClear crop clear; caption gives figure/page/licence. |
| 29 | Label taxonomy | Pass | Pass | SeaClear hierarchy readable; image aspect ratio preserved. |
| 30 | Dataset distribution chart | Pass | Pass | Chart, legend, and interpretation remain readable. |
| 31 | Activity 5 | Pass | Pass | Scenario, four steps, and consistency question are complete. |
| 32 | Management network | Pass | Pass | Four linked stages and project location legible. |
| 33 | Source reduction | Pass | Pass | Action prompt and limitations fit. |
| 34 | Recycling/incineration/landfill | Pass | Pass | Table is readable and not cropped. |
| 35 | Coast/river interventions | Pass | Pass | Two method columns balance. |
| 36 | Surface/underwater removal | Pass | Pass | Accessibility/safety comparisons readable. |
| 37 | Activity 6 | Pass | Pass | Treatment-choice scenario and evidence questions are complete. |
| 38 | Human monitoring limits | Pass | Pass | Bullets and method source readable. |
| 39 | Where/what/how-many difficulty | Pass | Pass | Two-part reasoning and project question visible. |
| 40 | Underwater image difficulty | Pass | Pass | Four cause boxes and domain-shift point readable. |
| 41 | Computer-vision workflow | Pass | Pass | Workflow arrows, human review, and limits fit. |
| 42 | Core project question | Pass | Pass | Three research dimensions prominent; no overflow. |
| 43 | Final prototype workflow | Pass | Pass | Four prototype stages fit and remain legible. |
| 44 | Eight-week path | Pass | Pass | All eight weeks visible and aligned to project. |
| 45 | Final work evidence | Pass | Pass | Interface/evidence columns clear. |
| 46 | Exit ticket | Pass | Pass | Four prompts and the Lesson 2 handoff are readable. |
| 47 | Official references | Pass | Pass | URLs and official-source entries render correctly. |
| 48 | Research references | Pass | Pass | DOI entries render correctly; no unresolved citations. |
| 49 | Asset/reference notes | Pass | Pass | Enlarged final check; corrected SeaClear slide range is 28--30. |

## Remaining manual action

Before a live class, the teacher may replace the deliberately retained UNEP placeholder on Slide 12 using the exact official figure specified in `02_素材/manual_download_list.md`. Slide 16 is already populated with the user-provided Figure 2 image; verify its redistribution rights before publishing outside the classroom. These are presentation-preparation/rights checks, not layout or compilation defects.
