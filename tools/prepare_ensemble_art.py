"""Rebuild selected scene derivatives; preserve original files and generation records."""
from pathlib import Path
import json
from PIL import Image

record_path = Path('output/assets/branch-scene-adoption-2026-11-16/derivatives.json')
rows = json.loads(record_path.read_text())
right_crop = {'P01', 'P02', 'P03b', 'P04', 'P05', 'E01', 'E02', 'T01b'}
bottom_crop = {'T02b', 'T03b'}
catalog_path = Path('web/dist/ensemble-art-catalog.js')
catalog = json.loads(catalog_path.read_text().removeprefix('export const ensembleArtCatalog = ').removesuffix(';\n'))
for row in rows:
    original = Image.open(row['source']).convert('RGB')
    width, height = original.size
    crop = [0, 0, width - (128 if row['id'] in right_crop else 0), height - (128 if row['id'] in bottom_crop else 0)]
    image = original.crop(crop)
    image.save(row['output'], quality=90, method=6)
    small = image.copy()
    small.thumbnail((640, 640))
    small.save(row['small'], quality=88, method=6)
    row.update(crop=crop, size=list(image.size), original_size=[width, height], purpose='Remove visible corner mark only where safely cropped; unmarked originals retain full framing. T02b/T03b crop bottom foreground to preserve the king’s hand. Originals preserved.')
    for art in catalog.values():
        if art['src'] == str(Path(row['output']).relative_to('web/dist')):
            art.update(width=image.width, height=image.height)
for row in json.loads(Path('output/assets/branch-scene-adoption-2026-11-16/reuse-thumbnails.json').read_text()):
    image = Image.open(row['source']).convert('RGB')
    image.thumbnail((640, 640))
    image.save(row['output'], quality=88, method=6)
record_path.write_text(json.dumps(rows, ensure_ascii=False, indent=2) + '\n')
catalog_path.write_text('export const ensembleArtCatalog = ' + json.dumps(catalog, ensure_ascii=False, indent=2) + ';\n')
print(f'{len(rows)} scene pairs; {len(right_crop) + len(bottom_crop)} safe corner crops')
