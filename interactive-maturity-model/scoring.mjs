// SPDX-License-Identifier: Apache-2.0
/** Each group contributes one point, split equally among its statements.
 * @param {boolean[][]} groups
 */
export function scoreGroups(groups) {
  const points = groups.reduce((sum, group) =>
    sum + (group.length ? group.filter(Boolean).length / group.length : 0), 0);
  // Keep fractional sums such as 1/3 + 2/3 stable at rounding boundaries.
  const score = Number(points.toFixed(10));
  const level = score === 4 ? 4 : Math.min(3, Math.round(score));
  return { score, level };
}
