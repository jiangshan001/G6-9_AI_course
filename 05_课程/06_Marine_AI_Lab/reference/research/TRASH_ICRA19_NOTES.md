# Trash-ICRA19 Research Notes

## Official source

- Dataset: **[Trash-ICRA19] A Bounding Box Labeled Dataset of Underwater Trash**
- Creators: Michael S. Fulton, Jungseok Hong, Junaed Sattar
- Official repository: University of Minnesota Data Repository
- DOI: <https://doi.org/10.13020/x0qn-y082>
- Official landing page: <https://conservancy.umn.edu/handle/11299/214366>
- Related ICRA 2019 paper: *Robotic detection of marine litter using deep visual detection models*, DOI <https://doi.org/10.1109/ICRA.2019.8793975>

Use the official archive (`Trash_ICRA19.zip`) only. Do not use unverified mirrors or automatically download the dataset from this project.

## What is currently verified

The official repository description says the source video came from J-EDI marine-debris material and describes real underwater variability: depth, lighting, water clarity, object occlusion/overgrowth, camera differences, and varied debris. It describes 5,700 extracted, bounding-box-labelled images containing trash, biological objects, and ROVs.

Independent published conversions/catalogues commonly report an archive split of **5,720 train + 820 validation + 1,144 test = 7,684 images**, **11,061 labelled objects**, **480 × 320 pixels**, and three labels: **plastic**, **bio**, and **rov**. One catalogue reports object counts of plastic 6,370; bio 2,417; rov 2,274. These figures are useful orientation only; they have not been inferred by Marine AI Lab and must be recalculated from the official local archive during preparation. The apparent 5,700/7,684 discrepancy is preserved here rather than silently choosing one number.

Published descriptions indicate PASCAL VOC XML bounding-box annotations. `prepare_trash_icra19.py` therefore reads VOC XML and writes standard Ultralytics YOLO text labels, but validates the actual local folder/layout and labels before copying anything.

## Licence and educational use

The publicly visible repository page did not expose an explicit licence term during this review. The archive itself may contain additional conditions. The teacher must inspect those terms and obtain any necessary permission before copying an archive or a derived subset to student devices. This repository includes no Trash-ICRA19 image or label data.

## Expected local preparation flow

1. Download the archive manually from the official University of Minnesota link.
2. Extract it outside this repository or in `data/raw/` if local policy allows.
3. Inspect the top-level README and licence/terms that ship with the archive.
4. Run the deterministic preparation command:

```powershell
python scripts/prepare_trash_icra19.py --source <official_dataset_path> --output data/course_subset --max-images 300 --seed 42
```

5. Inspect `data/course_subset/dataset_manifest.json` and `dataset.yaml`; the UI reads those real files.

## Recommended course subset strategy

- Select image/XML pairs with a seeded deterministic shuffle (`seed=42` by default).
- Preserve the chosen image ID, source path, class counts, and seed in a manifest.
- Split selected images deterministically into 70% train, 15% validation, and 15% test.
- Use a small, teacher-reviewed subset (for example 300 images) for classroom CPU work.
- Keep validation/test partitions fixed. Dataset-size choices in the UI alter only the deterministic training list (25%, 50%, 100% of the prepared course subset) so comparisons remain fair.
- Do not recreate labels, rebalance by inventing samples, or claim a class distribution before the preparation script counts the archive.
