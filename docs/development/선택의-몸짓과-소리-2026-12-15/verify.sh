#!/usr/bin/env bash
# Run from the repository root. The browser tests use synthetic local sessions.
set -eu
d=docs/development/선택의-몸짓과-소리-2026-12-15
out="$PWD/output/development/choice-sound-20261215"
mkdir -p "$out/qa"
unset IYAGI_JOURNEY_FILTER IYAGI_CUE IYAGI_ART IYAGI_CASE
npm --prefix web test > "$out/qa/unit.log"
node web/tools/check-scene-routes.mjs > "$out/routes.json" 2> "$out/routes.log"
SURVEY_EDITION=ensemble-v18 node docs/development/게임-개발-기법-2026-12-14/compare.mjs > "$out/after.json"
node docs/development/선택-반응-재생성-2026-12-15/continuity.mjs > "$out/continuity.json"
node "$d/check-sounds.mjs" > "$out/heard.json"
node "$d/verify-credits.mjs" > "$out/qa/verify-credits.log"
node "$d/preview.mjs"
node "$d/verify-preview.mjs" > "$out/qa/preview.log"

export IYAGI_FULL_QA=1 IYAGI_SMALL_LANDSCAPE=1
check() {
  local suite="$1"
  shift
  export IYAGI_QA_OUTPUT="$out/qa/$suite-$IYAGI_TEST_BROWSER"
  mkdir -p "$IYAGI_QA_OUTPUT"
  echo "$IYAGI_TEST_BROWSER $suite"
  node "$@" > "$IYAGI_QA_OUTPUT/log" 2>&1 || { tail -20 "$IYAGI_QA_OUTPUT/log"; return 1; }
}
for engine in chrome webkit; do
  export IYAGI_TEST_BROWSER="$engine"
  for name in choice-art choice-clips choice-passage choice-echoes illustrated-choices picture-scenes played-fork; do
    check "$name" "web/tests/$name-browser.mjs"
  done
  check spreads docs/development/선택의-여파-2026-12-14/verify-spreads.mjs "$out/after.json"
  IYAGI_WIDTH=844 IYAGI_HEIGHT=390 check phone "$d/journey.mjs"
  IYAGI_WIDTH=1024 IYAGI_HEIGHT=768 check journey "$d/journey.mjs"
  IYAGI_WIDTH=1366 IYAGI_HEIGHT=768 check laptop "$d/journey.mjs"
done
export IYAGI_TEST_BROWSER=chrome
for name in reading-results shared-reading-roles reading-coach-chain class-writing-followup; do
  check "$name" "web/tests/$name-browser.mjs"
done
