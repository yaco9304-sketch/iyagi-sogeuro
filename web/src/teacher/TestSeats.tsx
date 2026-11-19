import { classTeacherSessionKey } from "../contracts/class-teacher.ts";
import type { TestSeat } from "../contracts/class-teacher.ts";
import { sessionKey as ensembleTeacherSessionKey } from "../services/teacher-store.ts";

// The student pages restore a seat from this tab-scoped key (dist/room-client.js).
const roomSessionKey = "iyagi-room-v1",
  roomPendingKey = "iyagi-room-pending-v1";

// Opens one test seat's student view in its own tab. The new tab gets the seat in its own
// sessionStorage before it loads the student page, so the teacher tab keeps its own session and
// each test seat keeps its tab. The same seat reuses its tab.
export function openTestSeat(seat: TestSeat, page: string) {
  const tab = window.open("about:blank", `iyagi-test-${seat.player}`);
  if (!tab) return false;
  try {
    const storage = tab.sessionStorage;
    storage.setItem(
      roomSessionKey,
      JSON.stringify({ code: seat.room, token: seat.token, protocol: seat.protocol }),
    );
    for (const key of [roomPendingKey, classTeacherSessionKey, ensembleTeacherSessionKey])
      storage.removeItem(key);
    tab.opener = null;
    tab.location.replace(new URL(page, location.href).href);
    return true;
  } catch {
    tab.close();
    return false;
  }
}

export function TestSeats({
  group,
  seats,
  canFill,
  locked,
  page,
  fill,
  onBlocked,
}: {
  group: number;
  seats: TestSeat[];
  canFill: boolean;
  locked: boolean;
  page: string;
  fill: () => void;
  onBlocked: () => void;
}) {
  const mine = seats.filter((s) => s.group === group);
  if (!canFill && !mine.length) return null;
  return (
    <div className="teacher-test-seats" data-test-group={group}>
      <p className="teacher-test-label">
        <strong>테스트 모드</strong> 테스트 학생 기록은 내려받을 때 따로 표시됩니다.
      </p>
      {canFill ? (
        <button
          type="button"
          data-do="test-fill"
          data-group={group}
          disabled={locked}
          onClick={fill}
        >
          {group}모둠 빈자리를 테스트 학생으로 채우기
        </button>
      ) : null}
      {mine.length ? (
        <ul>
          {mine.map((s) => (
            <li key={s.player}>
              <button
                type="button"
                data-test-seat={s.player}
                aria-label={`${s.nickname} 학생 화면 열기 · 새 탭`}
                onClick={() => {
                  if (!openTestSeat(s, page)) onBlocked();
                }}
              >
                {s.nickname} 화면 열기
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
