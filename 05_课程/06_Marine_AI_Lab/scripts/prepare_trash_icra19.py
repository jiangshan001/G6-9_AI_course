#!/usr/bin/env python3
"""Prepare a deterministic, locally stored YOLO course subset from official Trash-ICRA19 files."""

from __future__ import annotations

import argparse
import json
import random
import re
import shutil
import sys
import xml.etree.ElementTree as element_tree
from collections import Counter, defaultdict
from dataclasses import dataclass
from pathlib import Path

import yaml


IMAGE_SUFFIXES = {".jpg", ".jpeg", ".png", ".bmp"}
YOLO_DECIMAL_PLACES = 6
YOLO_SCALE = 10**YOLO_DECIMAL_PLACES
SPLITS = ("train", "val", "test")
SEQUENCE_PATTERN = re.compile(r"(?i)(obj|bio)\d+")


@dataclass(frozen=True)
class Pair:
    image_path: Path
    annotation_path: Path


def main() -> int:
    arguments = parse_arguments()
    source = arguments.source.resolve()
    output = arguments.output.resolve()
    if not source.exists() or not source.is_dir():
        return fail(f"Official dataset directory not found: {source}")
    targets = requested_split_counts(arguments)
    if any(count < 1 for count in targets.values()):
        return fail("Every requested split must contain at least one image.")
    if not output_is_safe(output):
        return fail(f"Output directory is not empty: {output}. Choose an empty directory to avoid overwriting a prepared subset.")

    pairs = discover_pairs(source)
    if not pairs:
        return fail(
            "No image/PASCAL-VOC XML pairs were found. Inspect the official archive README and pass the extracted dataset root."
        )
    class_names = source_class_names(source, pairs)
    if not class_names:
        return fail("No labelled objects were found in the XML files. The archive layout may not be PASCAL VOC.")
    try:
        split_pairs = sequence_aware_split(pairs, targets, class_names, arguments.seed)
    except ValueError as error:
        return fail(str(error))
    write_subset(output, split_pairs, class_names, source, arguments.seed)
    print(f"Prepared {sum(len(items) for items in split_pairs.values())} real image/XML pairs in {output}")
    print("Classes: " + ", ".join(class_names))
    print("Split counts: " + ", ".join(f"{name}={len(items)}" for name, items in split_pairs.items()))
    print("Sequence counts: " + ", ".join(f"{name}={len({sequence_id(pair) for pair in items})}" for name, items in split_pairs.items()))
    return 0


def parse_arguments() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, required=True, help="Extracted official Trash-ICRA19 archive directory.")
    parser.add_argument("--output", type=Path, required=True, help="Empty destination directory for the generated course subset.")
    parser.add_argument("--max-images", type=int, default=300, help="Maximum number of real image/XML pairs to select.")
    parser.add_argument("--train-images", type=int, help="Exact train image target; requires val/test targets too.")
    parser.add_argument("--val-images", type=int, help="Exact validation image target; requires train/test targets too.")
    parser.add_argument("--test-images", type=int, help="Exact test image target; requires train/val targets too.")
    parser.add_argument("--seed", type=int, default=42, help="Deterministic selection and split seed.")
    return parser.parse_args()


def requested_split_counts(arguments: argparse.Namespace) -> dict[str, int]:
    explicit = (arguments.train_images, arguments.val_images, arguments.test_images)
    if any(value is not None for value in explicit):
        if any(value is None for value in explicit):
            raise SystemExit("--train-images, --val-images, and --test-images must be provided together.")
        return {"train": explicit[0], "val": explicit[1], "test": explicit[2]}
    if arguments.max_images < 3:
        raise SystemExit("--max-images must be at least 3 so every split can contain an image.")
    train_count = max(1, round(arguments.max_images * 0.70))
    val_count = max(1, round(arguments.max_images * 0.15))
    return {"train": train_count, "val": val_count, "test": arguments.max_images - train_count - val_count}


def discover_pairs(source: Path) -> list[Pair]:
    images_by_name: dict[str, list[Path]] = {}
    for image_path in source.rglob("*"):
        if image_path.is_file() and image_path.suffix.lower() in IMAGE_SUFFIXES:
            images_by_name.setdefault(image_path.name.lower(), []).append(image_path)
    annotations_by_image: dict[Path, list[Path]] = {}
    for annotation_path in source.rglob("*.xml"):
        image_path = image_for_annotation(annotation_path, images_by_name)
        if image_path:
            annotations_by_image.setdefault(image_path, []).append(annotation_path)
    pairs: list[Pair] = []
    for image_path, annotations in annotations_by_image.items():
        annotation_path = preferred_annotation(annotations, image_path)
        pairs.append(Pair(image_path=image_path, annotation_path=annotation_path))
    return sorted(pairs, key=lambda pair: pair.image_path.as_posix().lower())


def image_for_annotation(annotation_path: Path, images_by_name: dict[str, list[Path]]) -> Path | None:
    try:
        root = element_tree.parse(annotation_path).getroot()
        declared_name = (root.findtext("filename") or f"{annotation_path.stem}.jpg").lower()
    except element_tree.ParseError:
        return None
    declared_sibling = annotation_path.with_name(declared_name)
    if declared_sibling.is_file() and declared_sibling.suffix.lower() in IMAGE_SUFFIXES:
        return declared_sibling
    same_stem_sibling = next(
        (annotation_path.with_suffix(suffix) for suffix in IMAGE_SUFFIXES if annotation_path.with_suffix(suffix).is_file()),
        None,
    )
    if same_stem_sibling:
        return same_stem_sibling
    candidates = images_by_name.get(declared_name, [])
    if not candidates:
        candidates = [path for paths in images_by_name.values() for path in paths if path.stem == annotation_path.stem]
    if not candidates:
        return None
    nearby = [path for path in candidates if path.parent == annotation_path.parent]
    return sorted(nearby or candidates, key=lambda path: len(path.parts))[0]


def preferred_annotation(annotations: list[Path], image_path: Path) -> Path:
    """Prefer the XML whose filename stem matches the image when a raw archive has duplicates."""
    exact_matches = [annotation for annotation in annotations if annotation.stem.lower() == image_path.stem.lower()]
    return sorted(exact_matches or annotations, key=lambda path: path.as_posix().lower())[0]


def sequence_id(pair: Pair) -> str:
    match = SEQUENCE_PATTERN.search(pair.image_path.stem)
    return match.group(0).lower() if match else pair.image_path.stem.lower().split("_frame", maxsplit=1)[0]


def pair_classes(pair: Pair, class_names: list[str]) -> frozenset[str]:
    accepted = set(class_names)
    return frozenset(name.strip() for name, _ in objects(pair.annotation_path) if name.strip() in accepted)


def sequence_aware_split(
    pairs: list[Pair], targets: dict[str, int], class_names: list[str], seed: int
) -> dict[str, list[Pair]]:
    """Assign each source sequence to one split, then sample balanced frames.

    The official archive folders contain frames from the same ``objXXXX`` or
    ``bioXXXX`` sequence in multiple folders, so those folder names cannot be
    treated as leakage-safe splits.
    """
    if sum(targets.values()) > len(pairs):
        raise ValueError(f"Requested {sum(targets.values())} images, but only {len(pairs)} pairs were found.")
    labels = {pair: pair_classes(pair, class_names) for pair in pairs}
    groups: dict[str, list[Pair]] = defaultdict(list)
    for pair in pairs:
        groups[sequence_id(pair)].append(pair)

    # Stratify sequence groups by their class combination. Within every
    # stratum, greedy normalized load preserves the requested 5:1:1-style
    # ratio while keeping each complete sequence assigned to only one split.
    strata: dict[tuple[str, ...], list[tuple[str, list[Pair]]]] = defaultdict(list)
    for identifier, items in groups.items():
        category = tuple(sorted({name for pair in items for name in labels[pair]})) or ("unlabelled",)
        strata[category].append((identifier, items))
    assigned: dict[str, list[Pair]] = {split_name: [] for split_name in SPLITS}
    rng = random.Random(seed)
    for category in sorted(strata):
        category_groups = strata[category]
        rng.shuffle(category_groups)
        category_groups.sort(key=lambda item: len(item[1]), reverse=True)
        category_load = Counter()
        for _, items in category_groups:
            split_name = min(
                SPLITS,
                key=lambda name: (
                    category_load[name] / targets[name],
                    len(assigned[name]) / targets[name],
                    SPLITS.index(name),
                ),
            )
            assigned[split_name].extend(items)
            category_load[split_name] += len(items)

    for split_name in SPLITS:
        if len(assigned[split_name]) < targets[split_name]:
            raise ValueError(
                f"Sequence-aware assignment left only {len(assigned[split_name])} candidates for "
                f"{split_name}, below the requested {targets[split_name]}."
            )
    selected = {
        split_name: balanced_select(assigned[split_name], targets[split_name], class_names, seed + index)
        for index, split_name in enumerate(SPLITS)
    }
    sequence_splits: dict[str, set[str]] = defaultdict(set)
    for split_name, items in selected.items():
        for pair in items:
            sequence_splits[sequence_id(pair)].add(split_name)
    leakage = {identifier: names for identifier, names in sequence_splits.items() if len(names) > 1}
    if leakage:
        raise ValueError(f"Internal sequence leakage detected: {leakage}")
    return selected


def balanced_select(candidates: list[Pair], target: int, class_names: list[str], seed: int) -> list[Pair]:
    """Select exact image counts while favoring rare classes and sequence diversity."""
    labels = {pair: pair_classes(pair, class_names) for pair in candidates}
    tie_breakers = list(candidates)
    random.Random(seed).shuffle(tie_breakers)
    tie_order = {pair: index for index, pair in enumerate(tie_breakers)}
    remaining = set(candidates)
    selected: list[Pair] = []
    class_counts: Counter[str] = Counter()
    sequence_counts: Counter[str] = Counter()
    while len(selected) < target:
        pair = min(
            remaining,
            key=lambda item: (
                min((class_counts[name] for name in labels[item]), default=target + 1),
                sequence_counts[sequence_id(item)],
                sum(class_counts[name] for name in labels[item]),
                -len(labels[item]),
                tie_order[item],
            ),
        )
        selected.append(pair)
        remaining.remove(pair)
        class_counts.update(labels[pair])
        sequence_counts[sequence_id(pair)] += 1
    return sorted(selected, key=lambda pair: pair.image_path.as_posix().lower())


def classes_in(pairs: list[Pair]) -> set[str]:
    classes: set[str] = set()
    for pair in pairs:
        for name, _ in objects(pair.annotation_path):
            classes.add(name.strip())
    return classes


def source_class_names(source: Path, pairs: list[Pair]) -> list[str]:
    """Use the archive's declared class order when it is available.

    Trash-ICRA19 ships PASCAL VOC XML alongside a YOLO ``config.yaml``. XML can
    contain auxiliary annotations (for example timestamps), so its raw object
    names are not automatically the model taxonomy. Falling back to the XML
    names preserves compatibility with archives that do not include a config.
    """
    config_path = source / "config.yaml"
    if config_path.is_file():
        with config_path.open("r", encoding="utf-8") as file:
            config = yaml.safe_load(file) or {}
        names = config.get("names") if isinstance(config, dict) else None
        if isinstance(names, dict):
            return [str(names[key]).strip() for key in sorted(names, key=lambda key: int(key)) if str(names[key]).strip()]
        if isinstance(names, list):
            return [str(name).strip() for name in names if str(name).strip()]
    # The current official DRUM ZIP declares the YOLO taxonomy in this names
    # file rather than a root config.yaml.  Prefer it over raw XML object names,
    # which also contain auxiliary boxes such as timestamps.
    names_path = source / "cfgs_and_weights" / "yolo" / "cfg" / "yolo.names"
    if names_path.is_file():
        names = [line.strip() for line in names_path.read_text(encoding="utf-8").splitlines() if line.strip()]
        if names:
            return names
    return sorted(classes_in(pairs))


def write_subset(output: Path, split_pairs: dict[str, list[Pair]], class_names: list[str], source: Path, seed: int) -> None:
    output.mkdir(parents=True, exist_ok=True)
    class_ids = {name: index for index, name in enumerate(class_names)}
    object_counts: Counter[str] = Counter()
    image_class_counts: Counter[str] = Counter()
    excluded_object_counts: Counter[str] = Counter()
    object_counts_by_split: dict[str, Counter[str]] = {}
    image_class_counts_by_split: dict[str, Counter[str]] = {}
    manifest_splits: dict[str, list[dict[str, str]]] = {}
    for split_name, pairs in split_pairs.items():
        image_directory = output / "images" / split_name
        label_directory = output / "labels" / split_name
        image_directory.mkdir(parents=True, exist_ok=True)
        label_directory.mkdir(parents=True, exist_ok=True)
        manifest_splits[split_name] = []
        object_counts_by_split[split_name] = Counter()
        image_class_counts_by_split[split_name] = Counter()
        for index, pair in enumerate(pairs, start=1):
            suffix = pair.image_path.suffix.lower()
            stem = f"{split_name}_{index:04d}_{safe_stem(pair.image_path.stem)}"
            target_image = image_directory / f"{stem}{suffix}"
            target_label = label_directory / f"{stem}.txt"
            shutil.copy2(pair.image_path, target_image)
            label_lines, counts, excluded = yolo_lines(pair.annotation_path, class_ids)
            target_label.write_text("\n".join(label_lines) + ("\n" if label_lines else ""), encoding="utf-8")
            object_counts.update(counts)
            image_class_counts.update(counts.keys())
            object_counts_by_split[split_name].update(counts)
            image_class_counts_by_split[split_name].update(counts.keys())
            excluded_object_counts.update(excluded)
            manifest_splits[split_name].append(
                {
                    "image": target_image.relative_to(output).as_posix(),
                    "source_image": str(pair.image_path),
                    "source_xml": str(pair.annotation_path),
                    "source_yolo_label": str(pair.image_path.with_suffix(".txt")) if pair.image_path.with_suffix(".txt").is_file() else None,
                    "sequence_id": sequence_id(pair),
                }
            )
    write_dataset_yaml(output, class_names)
    manifest = {
        "dataset": "Trash-ICRA19 Course Subset",
        "source": str(source),
        "selection_seed": seed,
        "selected_images": sum(len(items) for items in split_pairs.values()),
        "splits": {name: len(items) for name, items in split_pairs.items()},
        "class_names": class_names,
        "class_image_counts": {name: image_class_counts[name] for name in class_names},
        "object_counts": dict(object_counts),
        "class_image_counts_by_split": {
            split_name: {name: image_class_counts_by_split[split_name][name] for name in class_names}
            for split_name in SPLITS
        },
        "object_counts_by_split": {
            split_name: {name: object_counts_by_split[split_name][name] for name in class_names}
            for split_name in SPLITS
        },
        "sequence_counts_by_split": {
            split_name: len({sequence_id(pair) for pair in split_pairs[split_name]}) for split_name in SPLITS
        },
        "total_sequences": len({sequence_id(pair) for pairs in split_pairs.values() for pair in pairs}),
        "sequence_leakage_check": True,
        "excluded_xml_object_counts": dict(sorted(excluded_object_counts.items())),
        "records": manifest_splits,
        "annotation_conversion": "PASCAL VOC XML bounding boxes converted to normalized Ultralytics YOLO labels.",
    }
    (output / "dataset_manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def yolo_lines(annotation_path: Path, class_ids: dict[str, int]) -> tuple[list[str], Counter[str], Counter[str]]:
    root = element_tree.parse(annotation_path).getroot()
    size = root.find("size")
    if size is None:
        raise ValueError(f"Missing image size in {annotation_path}")
    width = float(size.findtext("width", "0"))
    height = float(size.findtext("height", "0"))
    if width <= 0 or height <= 0:
        raise ValueError(f"Invalid image size in {annotation_path}")
    lines: list[str] = []
    counts: Counter[str] = Counter()
    excluded: Counter[str] = Counter()
    for original_name, box in objects(annotation_path):
        class_name = original_name.strip()
        if class_name not in class_ids:
            excluded[class_name] += 1
            continue
        xmin, ymin, xmax, ymax = box
        xmin = min(width, max(0.0, xmin))
        ymin = min(height, max(0.0, ymin))
        xmax = min(width, max(0.0, xmax))
        ymax = min(height, max(0.0, ymax))
        if xmax <= xmin or ymax <= ymin:
            continue
        x_center = ((xmin + xmax) / 2) / width
        y_center = ((ymin + ymax) / 2) / height
        box_width = (xmax - xmin) / width
        box_height = (ymax - ymin) / height
        x_center, y_center, box_width, box_height = quantize_yolo_box(
            x_center,
            y_center,
            box_width,
            box_height,
        )
        lines.append(
            f"{class_ids[class_name]} {format_yolo_value(x_center)} {format_yolo_value(y_center)} "
            f"{format_yolo_value(box_width)} {format_yolo_value(box_height)}"
        )
        counts[class_name] += 1
    return lines, counts, excluded


def objects(annotation_path: Path) -> list[tuple[str, tuple[float, float, float, float]]]:
    root = element_tree.parse(annotation_path).getroot()
    parsed: list[tuple[str, tuple[float, float, float, float]]] = []
    for object_node in root.findall("object"):
        name = object_node.findtext("name")
        box = object_node.find("bndbox")
        if not name or box is None:
            continue
        try:
            coordinates = tuple(float(box.findtext(axis, "")) for axis in ("xmin", "ymin", "xmax", "ymax"))
        except ValueError:
            continue
        xmin, ymin, xmax, ymax = coordinates
        if xmax <= xmin or ymax <= ymin:
            continue
        parsed.append((name, coordinates))
    return parsed


def write_dataset_yaml(output: Path, class_names: list[str]) -> None:
    names = "\n".join(f"  {index}: {name}" for index, name in enumerate(class_names))
    content = f"path: .\ntrain: images/train\nval: images/val\ntest: images/test\nnames:\n{names}\n"
    (output / "dataset.yaml").write_text(content, encoding="utf-8")


def output_is_safe(output: Path) -> bool:
    if not output.exists():
        return True
    allowed = {"README.md", ".gitkeep"}
    return all(path.name in allowed for path in output.iterdir())


def safe_stem(value: str) -> str:
    return "".join(character if character.isalnum() or character in {"-", "_"} else "_" for character in value)[:80]


def clamp(value: float) -> float:
    return min(1.0, max(0.0, value))


def quantize_yolo_box(
    x_center: float,
    y_center: float,
    width: float,
    height: float,
) -> tuple[int, int, int, int]:
    """Round to the emitted precision while keeping every box edge in bounds.

    Independent decimal rounding can otherwise turn an exact right or bottom
    edge into a tiny out-of-bounds value (for example ``1.0000005``).  Work in
    integer millionths so the text written below is exactly the value checked.
    """

    width_units = max(1, min(YOLO_SCALE, round(clamp(width) * YOLO_SCALE)))
    height_units = max(1, min(YOLO_SCALE, round(clamp(height) * YOLO_SCALE)))
    x_units = constrain_center_units(round(clamp(x_center) * YOLO_SCALE), width_units)
    y_units = constrain_center_units(round(clamp(y_center) * YOLO_SCALE), height_units)
    return x_units, y_units, width_units, height_units


def constrain_center_units(center_units: int, size_units: int) -> int:
    """Constrain a quantized center so ``center ± size / 2`` remains valid."""

    minimum = (size_units + 1) // 2
    maximum = (2 * YOLO_SCALE - size_units) // 2
    return min(maximum, max(minimum, center_units))


def format_yolo_value(value_units: int) -> str:
    return f"{value_units // YOLO_SCALE}.{value_units % YOLO_SCALE:0{YOLO_DECIMAL_PLACES}d}"


def fail(message: str) -> int:
    print(f"Preparation failed: {message}", file=sys.stderr)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
