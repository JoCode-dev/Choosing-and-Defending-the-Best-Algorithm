/**
 * Benchmark: compares the execution time of the brute-force and greedy
 * algorithms.
 *
 * NOTE on brute force: 2^n subsets means it is physically impossible to run
 * it on 10 000 tasks (2^10000 is astronomically large). We therefore:
 *   - run the GREEDY algorithm on the full 10 000 random tasks, and
 *   - run BOTH algorithms on a small slice (<= 20 tasks) to prove they agree,
 *   - show the "wall" where brute force stops being usable.
 */

const { bruteForce, greedy } = require("./taskScheduler");

/** Generates `n` random tasks with integer start/end times. */
function generateTasks(n, maxTime = 100000) {
  const tasks = new Array(n);
  for (let i = 0; i < n; i++) {
    const start = Math.floor(Math.random() * maxTime);
    const duration = 1 + Math.floor(Math.random() * 100);
    tasks[i] = { start, end: start + duration };
  }
  return tasks;
}

/** Times a function call in milliseconds using high-resolution clock. */
function time(label, fn) {
  const t0 = process.hrtime.bigint();
  const result = fn();
  const t1 = process.hrtime.bigint();
  const ms = Number(t1 - t0) / 1e6;
  console.log(`${label.padEnd(32)} ${ms.toFixed(3)} ms  -> ${result.length} tasks kept`);
  return { result, ms };
}

console.log("=== BENCHMARK ===\n");

// 1. Correctness check on a small shared slice (both algorithms can run).
const small = generateTasks(18);
console.log("-- Small input (18 tasks): both algorithms run --");
const smallBf = time("Brute force (18)", () => bruteForce(small));
const smallGr = time("Greedy (18)", () => greedy(small));
console.log(
  "Same optimal count? ",
  smallBf.result.length === smallGr.result.length ? "YES ✅\n" : "NO ❌\n"
);

// 2. Growth of brute force: watch the time explode as n increases.
console.log("-- Brute force scaling (exponential wall) --");
for (const n of [10, 15, 18, 20, 22]) {
  const t = generateTasks(n);
  time(`Brute force (${n})`, () => bruteForce(t));
}
console.log();

// 3. Greedy on the full large input (10 000 tasks).
console.log("-- Large input (10 000 tasks): greedy only --");
const large = generateTasks(10000);
time("Greedy (10 000)", () => greedy(large));

// 4. Greedy pushed even further to show it scales.
console.log("\n-- Greedy scaling --");
for (const n of [10000, 100000, 1000000]) {
  const t = generateTasks(n);
  time(`Greedy (${n.toLocaleString("en-US")})`, () => greedy(t));
}
