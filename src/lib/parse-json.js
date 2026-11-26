function hasOnlyUnclosedRootObject(value) {
  const stack = [];
  let inString = false;
  let escaped = false;
  for (let index = 0; index < value.length; index += 1) {
    const character = value[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (character === '\\') escaped = true;
      else if (character === '"') inString = false;
      continue;
    }
    if (character === '"') {
      inString = true;
    } else if (character === '{' || character === '[') {
      stack.push({ character, index });
    } else if (character === '}' || character === ']') {
      const open = stack.pop();
      if (!open || (open.character === '{' && character !== '}') || (open.character === '[' && character !== ']')) return false;
    }
  }
  return !inString && stack.length === 1 && stack[0].character === '{' && stack[0].index === 0;
}

function parseModelJson(content) {
  const trimmed = content.trim();
  try {
    return JSON.parse(trimmed);
  } catch (originalError) {
    if (hasOnlyUnclosedRootObject(trimmed)) {
      try {
        return JSON.parse(`${trimmed}}`);
      } catch {}
    }
    throw originalError;
  }
}

module.exports = { parseModelJson, hasOnlyUnclosedRootObject };
