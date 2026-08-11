# Trash-ICRA19 GitHub Storage and Redistribution Audit

## Decision

**Raw Trash-ICRA19 and the derived `data/course_subset/` fixture are not included in this repository.**

This is a licensing decision, not a storage workaround. Public availability does not establish permission to redistribute the archive, its images, labels, videos, or a derived image subset on a public GitHub repository.

## Evidence inspected on 2026-08-11

The local downloaded package at `trash_ICRA19/` contains only:

- `dataset/`
- `videos_for_testing/`
- `config.yaml`

It contains no file named `LICENSE`, `LICENCE`, `README`, `README.md`, `terms`, `citation`, `metadata`, or equivalent dataset documentation. The only top-level configuration file declares the three class names: `plastic`, `bio`, and `rov`.

The project research notes independently record the same uncertainty:

- [TRASH_ICRA19_NOTES.md](../reference/research/TRASH_ICRA19_NOTES.md) says that the publicly visible University of Minnesota repository page did not expose an explicit licence term and that archive terms must be inspected before classroom redistribution.
- [LICENSE_NOTES.md](../reference/research/LICENSE_NOTES.md) says that no licence text was shown in the public metadata reviewed on 2026-08-11 and that Marine AI Lab does not bundle the data.

The official provenance to retain with any local copy is:

- Dataset: *Trash-ICRA19: A Bounding Box Labeled Dataset of Underwater Trash*
- Creators: Michael S. Fulton, Jungseok Hong, and Junaed Sattar
- DOI: <https://doi.org/10.13020/x0qn-y082>
- Official landing page: <https://conservancy.umn.edu/handle/11299/214366>
- Related paper DOI: <https://doi.org/10.1109/ICRA.2019.8793975>

No affirmative public-redistribution permission was found. The safe conclusion is that redistribution is **unestablished** until the dataset owner or repository supplies explicit terms that allow it.

## Local storage reference

The following measurements are recorded for operational planning only. They do not authorize upload.

| Measure | Result |
| --- | ---: |
| Total files | 23,057 |
| Total size | 230,328,234 bytes (219.66 MiB) |
| Files over 25 MiB | 1 |
| Files over 50 MiB | 0 |
| Files over 100 MiB | 0 |
| Largest file | `videos_for_testing/bali.mp4`, 37,516,877 bytes (35.78 MiB) |

| Extension group | Files | Bytes | MiB |
| --- | ---: | ---: | ---: |
| JPG | 7,684 | 176,674,178 | 168.49 |
| XML | 7,685 | 8,225,758 | 7.84 |
| TXT | 7,684 | 613,209 | 0.58 |
| YAML | 1 | 213 | 0.00 |
| MP4 | 3 | 44,814,876 | 42.74 |
| Other | 0 | 0 | 0.00 |

## Git LFS assessment

Git LFS is available locally (`git-lfs/3.7.1`). It was intentionally **not initialized** for this handoff, and no `.gitattributes` file or LFS patterns were added, because the underlying redistribution permission is not established.

If written permission is obtained later, perform a fresh storage and licensing review before adding data. At minimum, review LFS handling for `*.jpg`, `*.jpeg`, `*.png`, and `*.mp4`; do not use LFS for normal application source files. Reassess whether the 100-image course subset creates unnecessary duplication with the raw archive before deciding to publish it.

## Reproducible local acquisition

1. Download the official archive manually from the University of Minnesota landing page above.
2. Read any terms supplied by the archive and obtain the necessary redistribution approval before copying data to others or publishing it.
3. Extract the archive locally as `trash_ICRA19/` (or provide its path explicitly).
4. Use the existing verified deterministic smoke-test command:

   ```powershell
   .\backend\venv\Scripts\python.exe .\scripts\prepare_trash_icra19.py --source .\trash_ICRA19 --output .\data\course_subset --max-images 100 --seed 42
   .\backend\venv\Scripts\python.exe .\scripts\validate_course_subset.py --subset .\data\course_subset
   ```

The preparation script writes a 70/15/15 split, YOLO labels, `dataset.yaml`, and `dataset_manifest.json`. The raw archive and generated subset remain ignored by Git in this handoff.
