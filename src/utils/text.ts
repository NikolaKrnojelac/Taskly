const REPLACEMENTS: Record<string, string> = {
  č: "c",
  ć: "c",
  š: "s",
  ž: "z",
  đ: "dj",
};

export function normalizeText(text: string): string {
  return text.toLowerCase().replace(/[čćšžđ]/g, (char) => REPLACEMENTS[char]);
}
