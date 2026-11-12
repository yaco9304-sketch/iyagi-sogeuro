import json
from pathlib import Path
import tempfile
import unittest

from prepare_recap_timeline import DEFAULT, ROOT, build, subtitle_chunks, timed_cues, timestamp


class RecapTimelineTests(unittest.TestCase):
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
