const listMarker = /^(?:[-*+]\s+|\d+[.)]\s+)/;

export function portfolioPointMarkdown(value: string) {
  const content = value.trim();
  if (!content) return "";
  const lines = content.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.some((line) => listMarker.test(line))) return content;
  const points = lines.length > 1
    ? lines
    : content.split(/(?<=[.!?])\s+(?=[A-Z0-9])/).map((point) => point.trim()).filter(Boolean);
  return points.map((point) => `- ${point.replace(listMarker, "")}`).join("\n");
}

export function portfolioTechnologyList(value: string | null | undefined) {
  if (!value) return [];
  return [...new Set(value.split(/[\n,]/).map((item) => item.trim()).filter(Boolean))];
}
