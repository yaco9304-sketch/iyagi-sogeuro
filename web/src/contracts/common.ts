export const workRoles = {
  'palace-draft-v4': 'rabbit', 'honggildong-v3': 'gildong', 'happy-prince-v1': 'prince-statue',
  'everlasting-shirt-v1': 'shirt-changnam', 'emperor-clothes-v1': 'emperor-minister',
} satisfies Record<string, string>;
export type WorkId = keyof typeof workRoles;

const invalid = () => new Error('이야기 정보의 형식을 확인하지 못했어요. 다시 연결해 주세요.');
export function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw invalid();
  return Object.fromEntries(Object.entries(value));
}
export function text(value: unknown): string {
  if (typeof value !== 'string') throw invalid();
  return value;
}
export function isWorkId(value: string): value is WorkId { return Object.hasOwn(workRoles, value); }
export function workId(value: unknown): WorkId {
  const id = text(value);
  if (!isWorkId(id)) throw invalid();
  return id;
}

export function numeric(value: unknown): number { if (typeof value !== 'number' || !Number.isFinite(value)) throw invalid(); return value; }
export function logical(value: unknown): boolean { if (typeof value !== 'boolean') throw invalid(); return value; }
export function array<T>(value: unknown, parse: (item: unknown) => T): T[] { if (!Array.isArray(value)) throw invalid(); return value.map((item: unknown) => parse(item)); }
