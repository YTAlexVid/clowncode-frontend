// Приведение ответа backend (/submissions) к виду, который ждет ResultBlock.
// Backend: { status, passed, total, runtime_ms, tests: [{ name, passed, expected, actual }] }.

export function toResult(data) {
  return {
    status: data.status,
    passed: data.passed,
    total: data.total,
    runtimeMs: data.runtime_ms,
    tests: data.tests,
  };
}
