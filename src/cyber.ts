// Cyber labels. Item 1.05 is the company's own "Material Cybersecurity Incidents" item. A match inside Item 8.01 text is only a
// keyword match, so it is always labelled possible / unconfirmed and shows the sentence that matched.
import { secText, unescapeXml } from './sec.js';

export type Cyber = { category: 'item_1_05' | 'possible_item_8_01'; confirmed: boolean; label: string; matched_text: string | null };
export const ITEM_105: Cyber = { category: 'item_1_05', confirmed: true, label: 'Cyber filing: 8-K Item 1.05 (Material Cybersecurity Incidents)', matched_text: null };

const SUBJECT = /\b(cyber[\s-]?(?:security)?[\s-]?(?:incident|attack|breach|event|intrusion)s?|(?:data|network|information|IT|systems?) security (?:incident|breach|event)s?|security (?:incident|breach)(?:es|s)?|data breach(?:es)?|ransomware|malware|threat actors?|unauthori[sz]ed (?:access|activity|actor|third[\s-]party|party|intrusion)|hackers?)\b/i;
const HAPPENED = /\b(experienc|detect|identif|discover|became aware|learned|determined|occurred|gained|obtained|accessed|investigat|contain(?:ed|ment)|notified|restor|disrupt|exfiltrat|encrypt|subject (?:of|to))/i;
const HEDGE = /\b(may|might|could|risks?|forward-looking|if we)\b/i;

export const htmlToText = (html: string) => unescapeXml(html.replace(/<(script|style|ix:header)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/[\s\u00a0\u2000-\u200b]+/g, ' ').replace(/[‘’]/g, "'");

/** The text of Item 8.01 only (the whole document if the heading cannot be found). */
export function item801(text: string): string {
  const parts = [...text.matchAll(/Item\s*8\s*\.\s*01/gi)].map((m) => { const s = text.slice(m.index! + m[0].length); const end = s.search(/Item\s*\d\s*\.\s*\d{2}|SIGNATURES?\b/); return end < 0 ? s : s.slice(0, end); });
  return parts.length ? parts.sort((a, b) => b.length - a.length)[0] : text;
}
export function cyberSentence(text: string): string | null {
  for (const s of item801(text).split(/(?<=[.!?])\s+(?=[A-Z"“(])/)) if (SUBJECT.test(s) && HAPPENED.test(s) && !HEDGE.test(s)) return s.trim().slice(0, 400);
  return null;
}
/** null = no match. Throws if the document cannot be read. */
export async function scan801(url: string): Promise<Cyber | null> {
  const hit = cyberSentence(htmlToText(await secText(url, 24 * 3_600_000)));
  return hit ? { category: 'possible_item_8_01', confirmed: false, label: 'Possible cyber disclosure under Item 8.01: unconfirmed keyword match', matched_text: hit } : null;
}
