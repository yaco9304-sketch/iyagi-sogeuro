"""Stage only application files for Vercel; never include local rooms or research."""
import hashlib
import argparse
import json
from pathlib import Path
import shutil
import tempfile

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / 'web'


def prepare(receipt=ROOT / 'output/development/vercel-first-deployment-2026-11-10/staging.json'):
    stage = Path(tempfile.mkdtemp(prefix='iyagi-vercel-'))
    files = [p for name in ['dist', 'server', 'api'] for p in (WEB / name).rglob('*') if p.is_file()]
    files.extend(WEB / name for name in ['server.js', 'package.json', 'package-lock.json', 'vercel.json', '.vercelignore', '.vercel/project.json'])
    inventory = []
    for source in sorted(files):
        relative = source.relative_to(WEB)
        if not source.resolve().is_relative_to(WEB.resolve()) or source.is_symlink():
            raise ValueError(f'External or symbolic deployment input rejected: {relative}')
        if any(part == '.iyagi-data' or part.startswith('.env') for part in relative.parts):
            raise ValueError(f'Private deployment input rejected: {relative}')
        target = stage / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, target)
        digest = hashlib.sha256(source.read_bytes()).hexdigest()
        assert hashlib.sha256(target.read_bytes()).hexdigest() == digest
        inventory.append({'path': str(relative), 'bytes': target.stat().st_size, 'sha256': digest})
    record = {'stage': str(stage), 'files': inventory,
              'policy': 'Explicit application allowlist. No room files, .env files, research, reports or evidence uploaded. Project IDs are included for linking; credentials are not.',
              'bytes': sum(item['bytes'] for item in inventory)}
    out = receipt
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(record, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'stage': str(stage), 'files': len(inventory), 'MB': round(record['bytes'] / 1e6, 1)}, ensure_ascii=False))
    return stage


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--receipt', type=Path, default=ROOT / 'output/development/vercel-first-deployment-2026-11-10/staging.json')
    prepare(parser.parse_args().receipt)
