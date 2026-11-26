function allIssues(report) {
  return Object.values(report.dimensions || {}).flatMap((dimension) => dimension.issues || []);
}

function fingerprint(issue) {
  return [issue.dimension, issue.ruleCode, String(issue.quote).replace(/\s+/g, ' ').trim()].join('|');
}

function groupIssues(issues) {
  const groups = new Map();
  for (const issue of issues) {
    const key = fingerprint(issue);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(issue);
  }
  return groups;
}

function compareReports(previous, current) {
  const before = groupIssues(allIssues(previous));
  const after = groupIssues(allIssues(current));
  const persistent = [];
  const resolved = [];
  const added = [];

  for (const [key, previousGroup] of before) {
    const currentGroup = after.get(key) || [];
    const shared = Math.min(previousGroup.length, currentGroup.length);
    persistent.push(...currentGroup.slice(0, shared));
    resolved.push(...previousGroup.slice(shared));
    if (currentGroup.length > shared) added.push(...currentGroup.slice(shared));
    after.delete(key);
  }
  for (const remaining of after.values()) added.push(...remaining);

  return {
    previousLevel: previous.overallLevel,
    currentLevel: current.overallLevel,
    previousIssueCount: allIssues(previous).length,
    currentIssueCount: allIssues(current).length,
    persistent,
    resolved,
    added,
    matchingStrategy: 'dimension_rule_normalized_quote'
  };
}

module.exports = { compareReports, fingerprint };
