/**
 * Stress test: pushes both algorithms through tricky edge cases and checks
 * that they agree on the optimal count (on inputs small enough for brute force).
 *
 * Edge cases covered:
 *   1. All tasks overlapping            -> answer must be 1
 *   2. All tasks non-overlapping        -> answer must be n
 *   3. Tasks sharing the same start     -> only 1 can be chosen among them
 *   4. Tasks sharing the same end       -> tricky for greedy sort stability
 *   5. Empty input                      -> answer must be 0
 *   6. Single task                      -> answer must be 1
 *   7. Zero-duration tasks (start==end) -> back-to-back compatibility
 */

const { bruteForce, greedy, isValidSelection } = require("./taskScheduler");

function check(name, tasks, { runBruteForce = true } = {}) {
  const gr = greedy(tasks);
  const grValid = isValidSelection(gr);

  let line = `${name.padEnd(34)} greedy=${String(gr.length).padStart(3)} (valid:${grValid ? "✅" : "❌"})`;

  if (runBruteForce) {
    const bf = bruteForce(tasks);
    const agree = bf.length === gr.length;
    line += `  brute=${String(bf.length).padStart(3)}  match:${agree ? "✅" : "❌"}`;
  } else {
    line += "  brute=SKIPPED (too large)";
  }
  console.log(line);
}

console.log("=== STRESS TEST ===\n");

// 1. All overlapping: every task covers time 0..k, so only ONE fits.
const allOverlap = Array.from({ length: 15 }, (_, i) => ({
  start: 0,
  end: 10 + i,
}));
check("1. All overlapping (expect 1)", allOverlap);

// 2. All non-overlapping: perfectly chained tasks, ALL fit.
const allDisjoint = Array.from({ length: 15 }, (_, i) => ({
  start: i * 2,
  end: i * 2 + 1,
}));
check("2. All non-overlapping (expect n)", allDisjoint);

// 3. Same start time: they all conflict with each other -> pick 1.
const sameStart = Array.from({ length: 12 }, (_, i) => ({
  start: 5,
  end: 6 + i,
}));
check("3. Same start time (expect 1)", sameStart);

// 4. Same end time: they all overlap around the shared end -> pick 1.
const sameEnd = Array.from({ length: 12 }, (_, i) => ({
  start: i,
  end: 20,
}));
check("4. Same end time (expect 1)", sameEnd);

// 5. Empty input.
check("5. Empty input (expect 0)", []);

// 6. Single task.
check("6. Single task (expect 1)", [{ start: 3, end: 7 }]);

// 7. Zero-duration tasks: start == end, back to back should all fit.
const zeroDuration = Array.from({ length: 10 }, (_, i) => ({
  start: i,
  end: i,
}));
check("7. Zero-duration tasks", zeroDuration);

// 8. Large "all overlapping" set: brute force would explode -> greedy only.
const bigOverlap = Array.from({ length: 50000 }, (_, i) => ({
  start: 0,
  end: 100000 - i,
}));
check("8. 50k overlapping (greedy only)", bigOverlap, {
  runBruteForce: false,
});

console.log("\nDone.");
