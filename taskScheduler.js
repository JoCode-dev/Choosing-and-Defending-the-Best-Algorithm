/**
 * Delivery task scheduling.
 *
 * Problem: given a set of delivery tasks, each with a start and an end time,
 * select the MAXIMUM number of tasks that a single driver can perform without
 * any time overlap (a task ending at time t and another starting at t are
 * considered compatible).
 *
 * This is the classic "Activity Selection Problem".
 *
 * Two strategies are implemented:
 *   1. Brute force  -> explores every subset of tasks (2^n combinations).
 *   2. Greedy       -> sorts by earliest end time and picks greedily.
 */

/**
 * Returns true when two tasks do NOT overlap.
 * Tasks are compatible when one ends before (or exactly when) the other starts.
 */
function areCompatible(a, b) {
  return a.end <= b.start || b.end <= a.start;
}

/**
 * Checks that every task in a selected set is mutually compatible.
 */
function isValidSelection(selection) {
  for (let i = 0; i < selection.length; i++) {
    for (let j = i + 1; j < selection.length; j++) {
      if (!areCompatible(selection[i], selection[j])) {
        return false;
      }
    }
  }
  return true;
}

/**
 * BRUTE FORCE
 * ------------
 * Enumerates all 2^n subsets of the tasks, keeps only the valid
 * (non-overlapping) ones, and returns the largest.
 *
 * Time complexity:  O(2^n * n^2)   (2^n subsets, each validated in O(n^2))
 * Space complexity: O(n)           for the current subset being built
 *
 * WARNING: only usable for small inputs (roughly n <= 20).
 */
function bruteForce(tasks) {
  const n = tasks.length;
  let best = [];

  // Each number from 0 to 2^n - 1 represents a subset via its bits.
  const total = 1 << n; // 2^n
  for (let mask = 0; mask < total; mask++) {
    const subset = [];
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) {
        subset.push(tasks[i]);
      }
    }
    if (subset.length > best.length && isValidSelection(subset)) {
      best = subset;
    }
  }
  return best;
}

/**
 * GREEDY
 * -------
 * Sorts the tasks by earliest end time, then walks through them once,
 * always taking a task if it starts after the last selected task ended.
 *
 * This greedy choice is provably optimal for activity selection: picking the
 * task that frees the driver earliest always leaves the most room for the rest.
 *
 * Time complexity:  O(n log n)   (dominated by the sort)
 * Space complexity: O(n)         for the sorted copy + result
 */
function greedy(tasks) {
  if (tasks.length === 0) return [];

  // Copy before sorting so we never mutate the caller's array.
  const sorted = [...tasks].sort((a, b) => a.end - b.end);

  const selected = [sorted[0]];
  let lastEnd = sorted[0].end;

  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].start >= lastEnd) {
      selected.push(sorted[i]);
      lastEnd = sorted[i].end;
    }
  }
  return selected;
}

module.exports = {
  areCompatible,
  isValidSelection,
  bruteForce,
  greedy,
};

// Run a quick validation when executed directly: `node taskScheduler.js`
if (require.main === module) {
  const tasks = [
    { start: 1, end: 3 },
    { start: 2, end: 5 },
    { start: 4, end: 6 },
    { start: 6, end: 7 },
    { start: 5, end: 9 },
    { start: 8, end: 10 },
  ];

  const bf = bruteForce(tasks);
  const gr = greedy(tasks);

  console.log("=== Sample input validation ===");
  console.log("Tasks:", tasks.length);
  console.log(`Brute force -> ${bf.length} tasks:`, bf);
  console.log(`Greedy      -> ${gr.length} tasks:`, gr);
  console.log(
    "Same count? ",
    bf.length === gr.length ? "YES ✅" : "NO ❌"
  );
}
