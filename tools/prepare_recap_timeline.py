"""Build review-only subtitle/timeline drafts; never deploy or generate media."""
import argparse
import hashlib
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT = ROOT / 'output/development/four-book-recaps-2026-11-09'
LINE_LIMIT = 28
MIN_MS = 2000
MAX_CPS = 7


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def subtitle_chunks(text):
    lines = []
    for word in text.split():
        if len(word) > LINE_LIMIT:
            raise ValueError(f'Unbroken subtitle word exceeds {LINE_LIMIT}: {word}')
        if lines and len(lines[-1]) + len(word) + 1 <= LINE_LIMIT:
            lines[-1] += ' ' + word
        else:
            lines.append(word)
    if not lines or '-->' in text or any(c in text for c in '<>&'):
        raise ValueError(f'Empty or WebVTT markup-bearing caption: {text!r}')
    return ['\n'.join(lines[i:i + 2]) for i in range(0, len(lines), 2)]


def timed_cues(identifier, texts, start, duration):
    chunks = [chunk for text in texts for chunk in subtitle_chunks(text)]
    counts = [sum(not c.isspace() for c in text) for text in chunks]
    budgets = [max(MIN_MS, math.ceil(count * 1000 / MAX_CPS)) for count in counts]
    spare = duration - sum(budgets)
    if spare < 0:
        raise ValueError(f'{identifier}: requires at least {sum(budgets)}ms, has {duration}ms')
    extras = [spare * count // sum(counts) for count in counts]
    extras[-1] += spare - sum(extras)
    cues = []
    for index, (text, count, budget, extra) in enumerate(zip(chunks, counts, budgets, extras), 1):
        end = start + budget + extra
        cues.append({'id': f'{identifier}-cue{index:02}', 'start_ms': start, 'end_ms': end,
                     'text': text, 'characters_without_whitespace': count,
                     'cps': round(count * 1000 / (end - start), 3)})
        start = end
    return cues


def timestamp(ms):
    seconds, millis = divmod(ms, 1000)
    minutes, seconds = divmod(seconds, 60)
    hours, minutes = divmod(minutes, 60)
    return f'{hours:02}:{minutes:02}:{seconds:02}.{millis:03}'


def render_vtt(cues):
    return 'WEBVTT\n\n' + '\n\n'.join(
        f"{cue['id']}\n{timestamp(cue['start_ms'])} --> {timestamp(cue['end_ms'])}\n{cue['text']}"
        for cue in cues) + '\n'


def build(input_path, output_path):
    if not output_path.resolve().is_relative_to((ROOT / 'output').resolve()):
        raise ValueError('Review output must stay under output/; product files are not a destination')
    data = json.loads(input_path.read_text())
    manifest_path = ROOT / data['source_manifest'] if data.get('source_manifest') else input_path.parent / 'sources/manifest.json'
    source_manifest = json.loads(manifest_path.read_text())
    sources = {item['id']: item for item in source_manifest}
    bundle = {'status': 'DRAFT: editorial/media approval pending; not deployed',
              'input': str(input_path.relative_to(ROOT)), 'input_sha256': digest(input_path),
              'source_manifest': str(manifest_path.relative_to(ROOT)),
              'source_manifest_sha256': digest(manifest_path),
              'policy': {'line_characters': LINE_LIMIT, 'max_lines': 2, 'min_cue_ms': MIN_MS,
                         'max_nonspace_cps': MAX_CPS,
                         'basis': 'Conservative production heuristic, not validated grade 6 reading speed'},
              'works': []}
    ids = set()
    for work in data['works']:
        source = sources[work['id']]
        if digest(ROOT / source['source']) != source['source_sha256']:
            raise ValueError(f"Source changed: {source['source']}")
        cuts, cues, cursor = [], [], 0
        for scene in work['scenes']:
            if scene['id'] in ids or not scene['source_blocks'] or not scene['selection_reason']:
                raise ValueError(f"Duplicate or ungrounded cut: {scene['id']}")
            ids.add(scene['id'])
            duration = int(scene['duration_seconds'] * 1000)
            current = timed_cues(scene['id'], scene['captions'], cursor, duration)
            original = ' '.join(' '.join(text.split()) for text in scene['captions'])
            if ' '.join(' '.join(cue['text'].split()) for cue in current) != original:
                raise ValueError(f"Subtitle wording changed: {scene['id']}")
            asset = scene.get('existing_asset')
            cuts.append({'id': scene['id'], 'title': scene['title'], 'start_ms': cursor,
                         'end_ms': cursor + duration, 'source_blocks': scene['source_blocks'],
                         'selection_reason': scene['selection_reason'], 'source_event': True,
                         'keyframe_status': scene['keyframe_status'], 'reference': asset,
                         'reference_sha256': digest(ROOT / asset) if asset else None,
                         'temporal_note': scene.get('temporal_note'), 'cue_ids': [c['id'] for c in current]})
            segments = scene.get('visual_segments')
            if segments is not None:
                segment_end = 0
                for segment in segments:
                    if (segment['start_ms'] != segment_end or
                            not segment_end < segment['end_ms'] <= duration):
                        raise ValueError(f"Non-contiguous visual segments: {scene['id']}")
                    image = segment.get('image')
                    if image:
                        if digest(ROOT / image) != segment.get('sha256'):
                            raise ValueError(f"Visual image changed: {image}")
                    elif segment.get('status') != 'planned-not-generated' or segment.get('sha256'):
                        raise ValueError(f"Unidentified visual image: {scene['id']}")
                    segment_end = segment['end_ms']
                if segment_end != duration:
                    raise ValueError(f"Visual segments do not cover cut: {scene['id']}")
                cuts[-1]['visual_segments'] = [
                    {**segment, 'start_ms': cursor + segment['start_ms'],
                     'end_ms': cursor + segment['end_ms']} for segment in segments]
            cues.extend(current)
            cursor += duration
        return_duration = int(work['return_seconds'] * 1000)
        return_cues = timed_cues(f"{work['id']}-return", [work['return_text']], cursor, return_duration)
        cuts.append({'id': f"{work['id']}-return", 'title': '체험 전환 안내',
                     'source_event': False, 'start_ms': cursor, 'end_ms': cursor + return_duration,
                     'cue_ids': [c['id'] for c in return_cues]})
        cues.extend(return_cues)
        cursor += return_duration
        if cursor != int(work['estimated_seconds'] * 1000):
            raise ValueError(f"Estimated duration disagrees with cuts: {work['id']}")
        vtt = render_vtt(cues)
        bundle['works'].append({'id': work['id'], 'title': work['title'], 'episode': work['episode'],
                                'duration_ms': cursor, 'source': source, 'role_return_texts': work.get('role_return_texts', {}), 'return_policy': work.get('return_policy'),
                                'extracted_sha256': digest(ROOT / source['extracted']),
                                'cuts': cuts, 'cues': cues, 'vtt_sha256': hashlib.sha256(vtt.encode()).hexdigest()})
    output_path.mkdir(parents=True, exist_ok=True)
    for work in bundle['works']:
        (output_path / f"{work['id']}.ko.draft.vtt").write_text(render_vtt(work['cues']))
    (output_path / 'timeline.json').write_text(json.dumps(bundle, ensure_ascii=False, indent=2) + '\n')
    report = ['# 네 작품 영상 편집·자막 검사 초안', '',
              '원고 문구·사건 순서·총 길이는 그대로다. 줄바꿈과 문장별 시간을 배분했다.',
              '7자/초(공백 제외)·최소 2초·28자×2줄은 제작 가설이다. 학생 읽기 효과의 근거가 아니다.',
              '원전 파일 해시는 변경 여부만 확인한다. 번안 정확성·문학적 선정·이미지 적합성은 실제 검수 대상이다.', '',
              '| 작품 | 사건 컷 | 자막 수(전환 포함) | 길이 | 가장 빠른 자막 |', '|---|---:|---:|---:|---:|']
    for work in bundle['works']:
        report.append(f"| {work['title']} | {len(work['cuts']) - 1} | {len(work['cues'])} | {work['duration_ms'] / 1000:g}초 | {max(c['cps'] for c in work['cues']):g}자/초 |")
    report.extend(['', '모든 컷은 검수 전이다. 참조 이미지 해시는 채택을 뜻하지 않는다.',
                   'visual_segments의 시간은 영상 시작 기준이다. planned-not-generated는 미제작이며 사용할 그림이 아니다.',
                   '마지막 전환은 원작 사건이 아닌 인물 선택 안내다. 역할별 복귀 문구는 메타데이터만 준비됐으며 앱 연결 전 별도 검토한다.',
                   'Google Flow에서 Terra가 순차 제작한다. 클립 길이는 자막 체류 시간과 별개이며 생성/채택/앱 적용을 구별한다.',
                   '신규 영상·음성·음악 생성 및 앱 배포는 하지 않았다.'])
    (output_path / 'README.md').write_text('\n'.join(report) + '\n')
    return bundle


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input', type=Path, default=DEFAULT / 'storyboard-draft.json')
    parser.add_argument('--output', type=Path, default=DEFAULT / 'production-draft')
    args = parser.parse_args()
    result = build(args.input.resolve(), args.output.resolve())
    print(json.dumps({'status': result['status'], 'works': len(result['works']),
                      'cues': sum(len(w['cues']) for w in result['works']), 'output': str(args.output)}, ensure_ascii=False))
