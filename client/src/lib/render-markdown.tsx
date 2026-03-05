export function renderSimpleMarkdown(text: string): (string | JSX.Element)[] {
  const lines = text.split("\n");
  const elements: (string | JSX.Element)[] = [];
  let listItems: { content: string; ordered: boolean; index: number }[] = [];
  let keyIndex = 0;

  const flushList = () => {
    if (listItems.length === 0) return;
    const isOrdered = listItems[0].ordered;
    const items = listItems.map((item, i) => (
      <li key={`li-${keyIndex}-${i}`}>{inlineFormat(item.content)}</li>
    ));
    if (isOrdered) {
      elements.push(<ol key={`ol-${keyIndex++}`} className="list-decimal pl-5 my-1 space-y-0.5">{items}</ol>);
    } else {
      elements.push(<ul key={`ul-${keyIndex++}`} className="list-disc pl-5 my-1 space-y-0.5">{items}</ul>);
    }
    listItems = [];
  };

  const inlineFormat = (line: string): (string | JSX.Element)[] => {
    const parts: (string | JSX.Element)[] = [];
    let remaining = line;
    let idx = 0;
    const regex = /\*\*([^*]+)\*\*/g;
    let match;
    let lastIndex = 0;

    while ((match = regex.exec(remaining)) !== null) {
      if (match.index > lastIndex) {
        parts.push(remaining.slice(lastIndex, match.index));
      }
      parts.push(<strong key={`b-${keyIndex}-${idx++}`}>{match[1]}</strong>);
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < remaining.length) {
      parts.push(remaining.slice(lastIndex));
    }
    return parts.length > 0 ? parts : [line];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    const ulMatch = line.match(/^[-+]\s+(.+)/) || (line.startsWith("* ") && !line.startsWith("**") ? line.match(/^\*\s+(.+)/) : null);
    const olMatch = line.match(/^\d+\.\s+(.+)/);

    if (ulMatch) {
      listItems.push({ content: ulMatch[1], ordered: false, index: i });
      continue;
    }
    if (olMatch) {
      listItems.push({ content: olMatch[1], ordered: true, index: i });
      continue;
    }

    flushList();

    if (line.trim() === "") {
      elements.push(<br key={`br-${keyIndex++}`} />);
      continue;
    }

    elements.push(
      <span key={`p-${keyIndex++}`} className="text-[18px]">
        {inlineFormat(line)}
        {i < lines.length - 1 && !lines[i + 1]?.match(/^[-*+]\s|^\d+\./) && lines[i + 1]?.trim() !== "" ? "\n" : ""}
      </span>
    );
  }

  flushList();
  return elements;
}
