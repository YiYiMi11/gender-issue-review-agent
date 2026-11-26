const LEVELS = Object.freeze(['green', 'yellow', 'orange', 'red']);

function assertLevel(level) {
  if (!LEVELS.includes(level)) {
    throw new TypeError(`未知风险等级: ${level}`);
  }
}

function maxLevel(...levels) {
  if (levels.length === 0) return 'green';
  levels.forEach(assertLevel);
  return levels.reduce((highest, level) =>
    LEVELS.indexOf(level) > LEVELS.indexOf(highest) ? level : highest
  , 'green');
}

module.exports = { LEVELS, maxLevel };
