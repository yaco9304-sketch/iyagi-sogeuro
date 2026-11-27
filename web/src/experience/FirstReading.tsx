import type { ExtractScreen, ScreenProps } from './Student.js';
import { EntryReading } from '../reading/EntryReading.js';

export function FirstReading({ screen, store }: ScreenProps<ExtractScreen<'first-reading'>>) {
  return <EntryReading config={screen.config} reading={screen.reading} briefing={screen.briefing} legacyReading={screen.legacyReading} compact={!screen.legacyReading} onBegin={store.begin} onNote={store.firstNote} />;
}
