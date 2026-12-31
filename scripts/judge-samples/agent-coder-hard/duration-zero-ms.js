const UNITS = [['d', 86400000], ['h', 3600000], ['m', 60000], ['s', 1000], ['ms', 1]];

function parseDuration(str) {
  let rest = String(str).trim();
  if (rest === '') throw new RangeError('empty duration');
  if (/^\d+$/.test(rest)) return Number(rest) * 1000;
  let total = 0;
  let last = -1;
  while (rest !== '') {
    const match = /^(\d+)(ms|d|h|m|s)\s*/.exec(rest);
    if (!match) throw new RangeError(`invalid duration: ${str}`);
    const index = UNITS.findIndex(([unit]) => unit === match[2]);
    if (index <= last) throw new RangeError(`units out of order: ${str}`);
    last = index;
    total += Number(match[1]) * UNITS[index][1];
    rest = rest.slice(match[0].length);
  }
  return total;
}

function formatDuration(ms) {
  if (!Number.isInteger(ms) || ms < 0) throw new RangeError(`invalid milliseconds: ${ms}`);
  if (ms === 0) return '0ms';
  let out = '';
  for (const [unit, size] of UNITS) {
    const count = Math.floor(ms / size);
    if (count > 0) out += `${count}${unit}`;
    ms %= size;
  }
  return out;
}

module.exports = { parseDuration, formatDuration };
