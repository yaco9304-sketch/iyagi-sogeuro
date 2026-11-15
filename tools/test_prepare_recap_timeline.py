import json
import hashlib
from pathlib import Path
import tempfile
import unittest

from prepare_recap_timeline import DEFAULT, ROOT, build, subtitle_chunks, timed_cues, timestamp


class RecapTimelineTests(unittest.TestCase):
    def test_split_shots_keep_absolute_times_and_reject_stale_images_or_gaps(self):
        with tempfile.TemporaryDirectory(dir=ROOT / 'output') as directory:
            folder = Path(directory)
            image = folder / 'frame.png'
            image.write_bytes(b'fixture-image')
            data = json.loads((DEFAULT / 'storyboard-draft.json').read_text())
            data['source_manifest'] = str((DEFAULT / 'sources/manifest.json').relative_to(ROOT))
            scene = data['works'][0]['scenes'][1]
            duration = scene['duration_seconds'] * 1000
            scene['visual_segments'] = [
                {'start_ms': 0, 'end_ms': 4000, 'image': str(image.relative_to(ROOT)),
                 'sha256': hashlib.sha256(image.read_bytes()).hexdigest()},
                {'start_ms': 4000, 'end_ms': duration, 'image': None,
                 'status': 'planned-not-generated'}]
            source, out = folder / 'storyboard.json', folder / 'result'
            source.write_text(json.dumps(data))
            cut = build(source, out)['works'][0]['cuts'][1]
            self.assertEqual(cut['visual_segments'][0]['start_ms'], cut['start_ms'])
            self.assertEqual(cut['visual_segments'][0]['end_ms'], cut['start_ms'] + 4000)
            self.assertEqual(cut['visual_segments'][1]['end_ms'], cut['end_ms'])
            self.assertIsNone(cut['visual_segments'][1]['image'])
            self.assertEqual(cut['visual_segments'][1]['status'], 'planned-not-generated')
            image.write_bytes(b'changed-image')
            with self.assertRaisesRegex(ValueError, 'Visual image changed'):
                build(source, out)
            image.write_bytes(b'fixture-image')
            for start, end in [(4001, duration), (3999, duration), (4000, duration - 1)]:
                with self.subTest(start=start, end=end):
                    scene['visual_segments'][1].update(start_ms=start, end_ms=end)
                    source.write_text(json.dumps(data))
                    with self.assertRaisesRegex(ValueError, 'visual segments|Visual segments'):
                        build(source, out)

    def test_all_draft_words_and_cut_lengths_survive_subtitle_timing(self):
        data = json.loads((DEFAULT / 'storyboard-draft.json').read_text())
        for work in data['works']:
            for scene in work['scenes']:
                with self.subTest(scene=scene['id']):
                    duration = scene['duration_seconds'] * 1000
                    cues = timed_cues(scene['id'], scene['captions'], 1234, duration)
                    self.assertEqual(cues[0]['start_ms'], 1234)
                    self.assertEqual(cues[-1]['end_ms'], 1234 + duration)
                    self.assertEqual(' '.join(' '.join(c['text'].split()) for c in cues),
                                     ' '.join(scene['captions']))
                    for i, cue in enumerate(cues):
                        self.assertLessEqual(cue['cps'], 7)
                        self.assertGreaterEqual(cue['end_ms'] - cue['start_ms'], 2000)
                        self.assertLessEqual(len(cue['text'].splitlines()), 2)
                        self.assertTrue(all(len(line) <= 28 for line in cue['text'].splitlines()))
                        if i:
                            self.assertEqual(cue['start_ms'], cues[i - 1]['end_ms'])

    def test_rerun_is_identical_and_marks_return_as_non_source(self):
        with tempfile.TemporaryDirectory(dir=ROOT / 'output') as directory:
            out = Path(directory)
            result = build(DEFAULT / 'storyboard-draft.json', out)
            before = {p.name: p.read_bytes() for p in out.iterdir()}
            build(DEFAULT / 'storyboard-draft.json', out)
            self.assertEqual(before, {p.name: p.read_bytes() for p in out.iterdir()})
            self.assertEqual(len(result['works']), 4)
            self.assertEqual(sum(len(w['cuts']) - 1 for w in result['works']), 29)
            for work in result['works']:
                self.assertFalse(work['cuts'][-1]['source_event'])
                self.assertEqual(work['cues'][-1]['end_ms'], work['duration_ms'])

    def test_cannot_write_into_product_directory(self):
        with self.assertRaisesRegex(ValueError, 'product files'):
            build(DEFAULT / 'storyboard-draft.json', ROOT / 'web/dist')

    def test_underlength_cut_is_rejected_rather_than_squeezing_text(self):
        with self.assertRaisesRegex(ValueError, 'requires at least'):
            timed_cues('too-short', ['짧은 자막도 읽을 시간은 필요해요.'], 0, 1000)

    def test_vtt_markup_is_rejected_instead_of_changing_visible_words(self):
        for text in ['', '<b>임금</b>', '앞 --> 뒤', 'A&B']:
            with self.subTest(text=text), self.assertRaises(ValueError):
                subtitle_chunks(text)

    def test_millisecond_timestamps_cross_minute_boundary(self):
        self.assertEqual(timestamp(93001), '00:01:33.001')


if __name__ == '__main__':
    unittest.main()
