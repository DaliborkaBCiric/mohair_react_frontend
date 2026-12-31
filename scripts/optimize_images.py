#!/usr/bin/env python3
"""Optimize Mohair Studio's static images without changing originals.

Install: python -m pip install Pillow
Preview: python scripts/optimize_images.py
Convert: python scripts/optimize_images.py --apply
"""
import argparse
import io
import sys
from pathlib import Path

from PIL import Image, ImageOps

EXTENSIONS = {".png", ".jpg", ".jpeg"}

# Maximum dimensions, in pixels, and WebP quality.
# Keep proportions; never enlarge an image.
def image_settings(path: Path) -> tuple[int, int]:
    name = path.stem.lower().replace("_", "-")
    dirs = {part.lower() for part in path.parts[:-1]}

    if name.startswith(("icon-", "heart-icon")):
        return 160, 88
    if name.startswith("logo"):
        return 640, 88
    if "categories" in dirs:
        return 800, 82
    if "hero" in name or "banner" in name:
        return 1920, 82
    return 1400, 82


def encode_image(source: Path, max_size: int, quality: int) -> tuple[bytes, tuple[int, int]]:
    with Image.open(source) as original:
        if getattr(original, "is_animated", False):
            raise ValueError("Animated image: skipped to preserve animation")
        image = ImageOps.exif_transpose(original)
        has_alpha = "A" in image.getbands() or "transparency" in image.info
        image = image.convert("RGBA" if has_alpha else "RGB")
        image.thumbnail((max_size, max_size), Image.Resampling.LANCZOS)

        output = io.BytesIO()
        options = {"format": "WEBP", "quality": quality, "method": 6}
        if icc := original.info.get("icc_profile"):
            # Original RGB profiles are useful for brand/product colors.
            if original.mode in {"RGB", "RGBA", "P"}:
                options["icc_profile"] = icc
        image.save(output, **options)
        return output.getvalue(), image.size


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path.cwd(),
                        help="Frontend project root (default: current directory)")
    parser.add_argument("--apply", action="store_true",
                        help="Write WebP files; otherwise preview only")
    args = parser.parse_args()

    root = args.root.resolve()
    folders = [root / "src" / "assets", root / "public" / "images"]

    if not all(folder.is_dir() for folder in folders):
        parser.error("Run from the frontend root or pass --root. "
                     "Expected src/assets and public/images.")

    sources = sorted(
        p for folder in folders for p in folder.rglob("*")
        if p.is_file() and not p.is_symlink()
        and p.suffix.lower() in EXTENSIONS
    )

    print("MODE:", "CONVERT" if args.apply else "PREVIEW (no files written)")
    total_before = total_after = converted = skipped = errors = 0

    # Different files can share the same stem (e.g. a.jpg and a.png).
    # Skip such collisions rather than accidentally using the wrong image.
    targets: dict[Path, int] = {}
    for source in sources:
        target = source.with_suffix(".webp")
        targets[target] = targets.get(target, 0) + 1

    for source in sources:
        target = source.with_suffix(".webp")
        relative = source.relative_to(root)
        try:
            if targets[target] > 1:
                print(f"SKIP {relative}: filename collision")
                skipped += 1
                continue
            if target.exists():
                print(f"SKIP {relative}: WebP already exists")
                skipped += 1
                continue
            limit, quality = image_settings(relative)
            before = source.stat().st_size
            data, (width, height) = encode_image(source, limit, quality)
            after = len(data)
            if after >= before:
                print(f"SKIP {relative}: WebP is not smaller")
                skipped += 1
                continue

            if args.apply:
                # Exclusive creation prevents accidental overwrites.
                with target.open("xb") as file:
                    file.write(data)

            saved_pct = 100 * (before - after) / before
            print(f"OK   {relative} -> {target.name} | "
                  f"{width}x{height} | {before/1024:,.1f} -> "
                  f"{after/1024:,.1f} KiB | -{saved_pct:.1f}%")
            total_before += before
            total_after += after
            converted += 1
        except (OSError, ValueError) as error:
            print(f"ERROR {relative}: {error}", file=sys.stderr)
            errors += 1

    print("\n--- SUMMARY ---")
    print(f"{'Converted' if args.apply else 'Ready to convert'}: {converted}")
    print(f"Skipped: {skipped} | Errors: {errors}")
    print(f"Original size: {total_before / 1024**2:.2f} MiB")
    print(f"WebP size:     {total_after / 1024**2:.2f} MiB")
    if total_before:
        print(f"Possible savings: {(total_before-total_after)/1024**2:.2f} MiB "
              f"({100*(total_before-total_after)/total_before:.1f}%)")
    print("Originals and project references are unchanged.")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
