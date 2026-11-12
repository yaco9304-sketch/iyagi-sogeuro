// This runtime returns a Promise's false value immediately from waitForFunction(async …).
// page.evaluate awaits that same Promise; poll its resolved value from Node instead.
export async function waitForAsyncCondition(page, condition, argument, { timeout = 30000, polling = 100 } = {}) {
  const deadline = Date.now() + timeout;
  let value;
  do {
    value = await page.evaluate(condition, argument);
    if (value) return value;
    const remaining = deadline - Date.now();
    if (remaining > 0) await page.waitForTimeout(Math.min(typeof polling === 'number' ? polling : 100, remaining));
  } while (Date.now() < deadline);
  throw new Error(`Async condition stayed false for ${timeout}ms (last value: ${JSON.stringify(value)})`);
}
