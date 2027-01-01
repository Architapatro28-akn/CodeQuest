/**
 * Safe in-browser JavaScript test runner powered by an isolated Blob Web Worker.
 *
 * Why a Web Worker instead of direct eval()?
 *   1. Runs on a separate background thread so infinite loops (e.g. while(true){})
 *      never freeze the React interface — we simply call worker.terminate() after 2s.
 *   2. Does not have access to the DOM, cookies, or localStorage JWT tokens.
 *   3. Never sends untrusted code to run on the Node.js/Express server.
 */

const WORKER_SOURCE = `
  function deepEqual(a, b) {
    if (Object.is(a, b)) return true;
    if (typeof a !== typeof b || a === null || b === null) return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (Array.isArray(a)) {
      if (a.length !== b.length) return false;
      for (let i = 0; i < a.length; i += 1) {
        if (!deepEqual(a[i], b[i])) return false;
      }
      return true;
    }
    if (typeof a === 'object') {
      const keysA = Object.keys(a);
      const keysB = Object.keys(b);
      if (keysA.length !== keysB.length) return false;
      return keysA.every((k) => Object.prototype.hasOwnProperty.call(b, k) && deepEqual(a[k], b[k]));
    }
    return false;
  }

  function formatValue(val) {
    if (val === undefined) return 'undefined';
    if (typeof val === 'string') return val;
    try {
      return JSON.stringify(val);
    } catch {
      return String(val);
    }
  }

  self.onmessage = (event) => {
    const { code, testCases } = event.data;
    const logs = [];
    const customConsole = {
      log: (...args) => logs.push(args.map(formatValue).join(' ')),
      warn: (...args) => logs.push('[warn] ' + args.map(formatValue).join(' ')),
      error: (...args) => logs.push('[error] ' + args.map(formatValue).join(' ')),
    };

    try {
      // Build isolated wrapper returning the learner's solve() function
      const fn = new Function(
        'console',
        '"use strict";\\n' + code + '\\nif (typeof solve !== "function") { throw new Error("Please define a function named solve(...)."); }\\nreturn solve;'
      );
      const solve = fn(customConsole);

      const results = (testCases || []).map((tc, index) => {
        try {
          const args = Array.isArray(tc.input) ? tc.input : [tc.input];
          const actual = solve(...args);
          const passed = deepEqual(actual, tc.expected);
          return {
            index,
            label: tc.label || ('Test ' + (index + 1)),
            expected: formatValue(tc.expected),
            actual: formatValue(actual),
            passed,
            error: null,
          };
        } catch (err) {
          return {
            index,
            label: tc.label || ('Test ' + (index + 1)),
            expected: formatValue(tc.expected),
            actual: null,
            passed: false,
            error: err && err.message ? err.message : String(err),
          };
        }
      });

      const testsPassed = results.filter((r) => r.passed).length;
      self.postMessage({
        results,
        testsPassed,
        testsTotal: results.length,
        allPassed: results.length > 0 && testsPassed === results.length,
        logs: logs.slice(0, 50),
        runtimeError: null,
        timedOut: false,
      });
    } catch (err) {
      self.postMessage({
        results: [],
        testsPassed: 0,
        testsTotal: (testCases || []).length,
        allPassed: false,
        logs: logs.slice(0, 50),
        runtimeError: err && err.message ? err.message : String(err),
        timedOut: false,
      });
    }
  };
`;

export function runJsChallengeTests(code, testCases, timeoutMs = 2000) {
  return new Promise((resolve) => {
    const blob = new Blob([WORKER_SOURCE], { type: 'application/javascript' });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);

    let settled = false;
    const cleanup = () => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
    };

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        results: [],
        testsPassed: 0,
        testsTotal: testCases.length,
        allPassed: false,
        logs: [],
        runtimeError: `Execution timed out after ${timeoutMs}ms (check for an infinite loop).`,
        timedOut: true,
      });
    }, timeoutMs);

    worker.onmessage = (event) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(event.data);
    };

    worker.onerror = (err) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        results: [],
        testsPassed: 0,
        testsTotal: testCases.length,
        allPassed: false,
        logs: [],
        runtimeError: err.message || 'Syntax or runtime error while executing code.',
        timedOut: false,
      });
    };

    worker.postMessage({ code, testCases });
  });
}
