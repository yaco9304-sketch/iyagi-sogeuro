import {gesturePlates,gestureStills} from '../../../web/tests/fixtures/choice-gestures.js';
import {verifyPreview} from '../선택-반응-재생성-2026-12-15/verify-preview.mjs';
const folder=new URL('../../../output/development/choice-sound-20261215/',import.meta.url);
await verifyPreview(folder,[...gesturePlates,...gestureStills],'선택-반응-보기.html',true);
