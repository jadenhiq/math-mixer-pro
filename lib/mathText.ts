const COMMAND_SYMBOLS: Record<string, string> = {
  "\\times": "×",
  "\\div": "÷",
  "\\cdot": "·",
  "\\le": "≤",
  "\\leq": "≤",
  "\\ge": "≥",
  "\\geq": "≥",
  "\\neq": "≠",
  "\\approx": "≈",
  "\\pi": "π",
  "\\theta": "θ",
  "\\angle": "∠",
  "\\triangle": "△",
  "\\square": "□",
  "\\parallel": "∥",
  "\\perp": "⊥",
  "\\degree": "°",
};

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function readGroup(source: string, start: number): { value: string; end: number } | null {
  if (source[start] !== "{") return null;
  let depth = 0;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (ch === "{") depth++;
    if (ch === "}") depth--;
    if (depth === 0) {
      return { value: source.slice(start + 1, i), end: i + 1 };
    }
  }
  return null;
}

function readScript(source: string, start: number): { value: string; end: number } {
  const grouped = readGroup(source, start);
  if (grouped) return grouped;
  if (source[start] === "\\") {
    const match = /^\\[a-zA-Z]+/.exec(source.slice(start));
    if (match) return { value: match[0], end: start + match[0].length };
  }
  return { value: source[start] ?? "", end: start + 1 };
}

function renderMathExpression(expr: string): string {
  let out = "";
  let i = 0;
  const source = expr
    .replaceAll("\\left", "")
    .replaceAll("\\right", "")
    .trim();

  while (i < source.length) {
    if (source.startsWith("\\text", i) || source.startsWith("text", i)) {
      const commandLength = source.startsWith("\\text", i)
        ? "\\text".length
        : "text".length;
      const textGroup = readGroup(source, i + commandLength);
      if (textGroup) {
        out += `<span class="mm-text">${escapeHtml(textGroup.value)}</span>`;
        i = textGroup.end;
        continue;
      }
    }

    if (source.startsWith("\\mathrm", i)) {
      const textGroup = readGroup(source, i + "\\mathrm".length);
      if (textGroup) {
        out += `<span class="mm-text">${escapeHtml(textGroup.value)}</span>`;
        i = textGroup.end;
        continue;
      }
    }

    if (source.startsWith("\\frac", i)) {
      const numerator = readGroup(source, i + "\\frac".length);
      const denominator = numerator ? readGroup(source, numerator.end) : null;
      if (numerator && denominator) {
        out += `<span class="mm-frac"><span class="mm-num">${renderMathExpression(
          numerator.value
        )}</span><span class="mm-den">${renderMathExpression(
          denominator.value
        )}</span></span>`;
        i = denominator.end;
        continue;
      }
    }

    if (source.startsWith("\\sqrt", i)) {
      const radicand = readGroup(source, i + "\\sqrt".length);
      if (radicand) {
        out += `<span class="mm-sqrt"><span class="mm-root">√</span><span class="mm-radicand">${renderMathExpression(
          radicand.value
        )}</span></span>`;
        i = radicand.end;
        continue;
      }
    }

    const ch = source[i];
    if (ch === "^" || ch === "_") {
      const script = readScript(source, i + 1);
      out += ch === "^"
        ? `<sup>${renderMathExpression(script.value)}</sup>`
        : `<sub>${renderMathExpression(script.value)}</sub>`;
      i = script.end;
      continue;
    }

    if (ch === "\\") {
      const command = /^\\[a-zA-Z]+/.exec(source.slice(i))?.[0];
      if (command) {
        out += escapeHtml(COMMAND_SYMBOLS[command] ?? command.replace("\\", ""));
        i += command.length;
        continue;
      }
    }

    if (ch === "*") {
      out += "×";
    } else {
      out += escapeHtml(ch);
    }
    i++;
  }

  return out;
}

function renderPlainText(text: string): string {
  return escapeHtml(text)
    .replace(/\\?text\{([^{}]*)\}/g, '<span class="mm-text">$1</span>')
    .replace(/\\?mathrm\{([^{}]*)\}/g, '<span class="mm-text">$1</span>')
    .replace(/\bsquare\b/gi, '<span class="mm-box">□</span>')
    .replace(/\n/g, "<br />");
}

export function renderMathTextHtml(text: string): string {
  const pattern = /\\\(([\s\S]*?)\\\)|\$([^$]+)\$/g;
  let html = "";
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    html += renderPlainText(text.slice(lastIndex, match.index));
    const expr = match[1] ?? match[2] ?? "";
    html += `<span class="mm-math" aria-label="${escapeHtml(expr)}">${renderMathExpression(
      expr
    )}</span>`;
    lastIndex = pattern.lastIndex;
  }

  html += renderPlainText(text.slice(lastIndex));
  return html;
}
