#!/usr/bin/env python3
"""Read-only delivery measurements; these do not certify device compatibility."""
import argparse
import hashlib
import json
from pathlib import Path
import struct
import subprocess


def probe(path, *options):
    return json.loads(subprocess.check_output(
        ['ffprobe', '-v', 'error', *options, '-of', 'json', str(path)], text=True))


def mp4_atoms(path):
    atoms = []
    length = path.stat().st_size
    with path.open('rb') as stream:
        while stream.tell() < length:
            offset = stream.tell()
            header = stream.read(8)
            if len(header) != 8:
                raise ValueError(f'Truncated atom header: {path}:{offset}')
            size, kind = struct.unpack('>I4s', header)
            header_size = 8
            if size == 1:
                extended = stream.read(8)
                if len(extended) != 8:
                    raise ValueError(f'Truncated extended atom: {path}:{offset}')
                size = struct.unpack('>Q', extended)[0]
                header_size = 16
            elif size == 0:
                size = length - offset
            if size < header_size or offset + size > length:
                raise ValueError(f'Invalid atom size: {path}:{offset}')
            atoms.append({'type': kind.decode('ascii', errors='replace'), 'offset': offset})
            stream.seek(offset + size)
    return atoms


def inspect(path):
    metadata = probe(path, '-show_format', '-show_streams')
    video = next(s for s in metadata['streams'] if s['codec_type'] == 'video')
    duration = float(video.get('duration', metadata['format']['duration']))
    frames = probe(path, '-select_streams', 'v:0', '-skip_frame', 'nokey',
                   '-show_frames', '-show_entries', 'frame=key_frame,best_effort_timestamp_time')
    keys = [float(f['best_effort_timestamp_time']) for f in frames['frames'] if f.get('key_frame') == 1]
    spans = [b - a for a, b in zip(keys, keys[1:])]
    tail = duration - keys[-1] if keys else None
    atoms = mp4_atoms(path) if path.suffix.lower() == '.mp4' else []
    positions = {item['type']: item['offset'] for item in atoms}
    faststart = (positions['moov'] < positions['mdat']
                 if 'moov' in positions and 'mdat' in positions else None)
    with path.open('rb') as source:
        digest = hashlib.file_digest(source, 'sha256').hexdigest()
    return {
        'path': str(path), 'sha256': digest, 'bytes': path.stat().st_size,
        'duration_seconds': duration,
        'overall_average_mbps': round(path.stat().st_size * 8 / duration / 1_000_000, 3),
        'video': {key: video.get(key) for key in
                  ['codec_name', 'profile', 'level', 'pix_fmt', 'width', 'height', 'r_frame_rate', 'nb_frames']},
        'audio_streams': sum(s['codec_type'] == 'audio' for s in metadata['streams']),
        'keyframes_seconds': keys,
        'max_keyframe_interval_seconds': max(spans, default=None),
        'last_keyframe_to_end_seconds': tail,
        'max_decode_span_seconds': max(spans + ([tail] if tail is not None else []), default=None),
        'mp4_atoms': atoms, 'mp4_faststart': faststart,
        'scope': 'File measurements only. No browser, device, visual quality or rights verdict.'
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('paths', type=Path, nargs='+')
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    if args.output.resolve() in {path.resolve() for path in args.paths}:
        parser.error('Output must not overwrite an input video.')
    report = {'tool': 'ffprobe', 'files': [inspect(path) for path in args.paths]}
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(f'{len(report["files"])} files measured; source files unchanged; report: {args.output}')


if __name__ == '__main__':
    main()
