export function formatPlainToMarkdown(text: string): string {
  if (/\*\*[^*]+\*\*/.test(text) || /^[-+*]\s+/m.test(text) || /^#{1,6}\s/m.test(text)) {
    return text;
  }

  text = splitInlineOrdinals(text);

  const lines = text.split("\n");
  const result: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.trim() === "") {
      const prev = result[result.length - 1] || "";
      const nextLine = lines[i + 1] || "";
      if (isBulletLine(prev) && isBulletLine(nextLine)) {
        continue;
      }
      result.push(line);
      continue;
    }

    const ordinalMatch = line.match(/^(첫째|둘째|셋째|넷째|다섯째|여섯째|일곱째|여덟째|아홉째|열째)[,.]?\s*/);
    if (ordinalMatch) {
      const rest = line.slice(ordinalMatch[0].length);
      result.push(`- **${ordinalMatch[1]}**, ${rest}`);
      continue;
    }

    const ordinalLongMatch = line.match(/^(첫 번째|두 번째|세 번째|네 번째|다섯 번째|여섯 번째)(는|로는?|은)\s*/);
    if (ordinalLongMatch) {
      const rest = line.slice(ordinalLongMatch[0].length);
      result.push(`- **${ordinalLongMatch[1]}${ordinalLongMatch[2]}** ${rest}`);
      continue;
    }

    const domainMatch = line.match(/^(정치|경제|사회|기술|환경|법률)\s*\((Political|Economic|Social|Technological|Environmental|Legal)\)\s*(측면에서는?\s*)/);
    if (domainMatch) {
      const rest = line.slice(domainMatch[0].length);
      result.push(`- **${domainMatch[1]}(${domainMatch[2]})** ${domainMatch[3]}${rest}`);
      continue;
    }

    const domainKrMatch = line.match(/^(정치|경제|사회|기술|환경|법률)\s*(측면에서는?|분야에서는?|영역에서는?)\s*/);
    if (domainKrMatch) {
      const rest = line.slice(domainKrMatch[0].length);
      result.push(`- **${domainKrMatch[1]}** ${domainKrMatch[2]} ${rest}`);
      continue;
    }

    const numberedMatch = line.match(/^(\d+)[).]\s*/);
    if (numberedMatch) {
      const rest = line.slice(numberedMatch[0].length);
      result.push(`${numberedMatch[1]}. ${rest}`);
      continue;
    }

    const bulletDashMatch = line.match(/^[-–—]\s*/);
    if (bulletDashMatch) {
      const rest = line.slice(bulletDashMatch[0].length);
      result.push(`- ${rest}`);
      continue;
    }

    let formatted = boldifyKeyTermPatterns(line);
    result.push(formatted);
  }

  return result.join("\n");
}

function splitInlineOrdinals(text: string): string {
  const ordinals = "첫째|둘째|셋째|넷째|다섯째|여섯째|일곱째|여덟째|아홉째|열째|첫 번째|두 번째|세 번째|네 번째|다섯 번째|여섯 번째";
  const pattern = new RegExp(`(?<=.)[\\s,.]+(?=(${ordinals})[,.]?\\s)`, "g");
  text = text.replace(pattern, "\n");
  return text;
}

function isBulletLine(line: string): boolean {
  if (!line) return false;
  const trimmed = line.trim();
  return /^- /.test(trimmed) ||
    /^(첫째|둘째|셋째|넷째|다섯째|여섯째|일곱째|여덟째|아홉째|열째)[,.]?\s/.test(trimmed) ||
    /^(첫 번째|두 번째|세 번째|네 번째)/.test(trimmed) ||
    /^(정치|경제|사회|기술|환경|법률)\s*(\(|측면|분야|영역)/.test(trimmed) ||
    /^\d+[).]\s/.test(trimmed);
}

function boldifyKeyTermPatterns(line: string): string {
  line = line.replace(
    /(PEST|PESTEL|ESG|AI|KPI|ROI|SWOT|B2B|B2C|CSR)\s+(프레임워크|분석|전략|경영|전환)/g,
    (_, acronym, suffix) => `**${acronym} ${suffix}**`
  );

  return line;
}
