// Helpers that turn free-text itinerary / inclusion strings into emoji-decorated UI data.

type Rule = [RegExp, string];

const STEP_RULES: Rule[] = [
  [/summit|\bpeak\b|\btop\b/i, '🏔️'],
  [/temple|mandir|shrine/i, '🛕'],
  [/view|panoram|photograph|sunrise|sunset/i, '📸'],
  [/breakfast/i, '🍳'],
  [/lunch|dinner|meal|food/i, '🍛'],
  [/\btea\b|coffee|snack/i, '☕'],
  [/descent|descend|climb down/i, '⬇️'],
  [/trek|hike|walk|start the/i, '🥾'],
  [/briefing|warm-?up|introduc/i, '📋'],
  [/freshen|check-?in|\brest\b|relax/i, '🚿'],
  [/reach (mumbai|pune|home)|arrive (in|at) (mumbai|pune)/i, '🏙️'],
  [/return|\bdrive\b|journey|depart|transport|\bbus\b|travel/i, '🚌'],
  [/reach|arrive|base/i, '📍'],
  [/camp|stay|hotel|resort/i, '⛺'],
  [/bonfire|music|party/i, '🔥']
];

const INCLUDE_RULES: Rule[] = [
  [/transport|\bbus\b|vehicle|\bcab\b|tempo|transfer/i, '🚌'],
  [/breakfast/i, '🍳'],
  [/lunch|dinner|meal|food/i, '🍛'],
  [/\btea\b|snack/i, '☕'],
  [/leader|guide|marshal/i, '🧑‍🏫'],
  [/forest|entry|permit|ticket/i, '🎟️'],
  [/first.?aid|medical/i, '🩹'],
  [/safety|equipment|gear|rope/i, '🦺'],
  [/photo/i, '📸'],
  [/stay|accommodation|camp|tent|hotel/i, '⛺'],
  [/bonfire|music/i, '🔥']
];

const EXCLUDE_RULES: Rule[] = [
  [/personal/i, '🛍️'],
  [/water|drink|beverage/i, '🥤'],
  [/insurance/i, '🛡️'],
  [/lunch|dinner|meal|food/i, '🍽️'],
  [/gst|tax/i, '🧾'],
  [/anything|not mentioned|other/i, 'ℹ️'],
  [/transport|travel|ticket/i, '🚆']
];

function pick(rules: Rule[], text: string, fallback: string): string {
  return rules.find(([re]) => re.test(text))?.[1] ?? fallback;
}

export const stepEmoji = (t: string) => pick(STEP_RULES, t, '📍');
export const includeEmoji = (t: string) => pick(INCLUDE_RULES, t, '✨');
export const excludeEmoji = (t: string) => pick(EXCLUDE_RULES, t, '🚫');

export interface Step { time: string; text: string; emoji: string; }
export interface ParsedDay { intro: string; pickups: boolean; steps: Step[]; notes: string[]; }

const TIME = /\b\d{1,2}:\d{2}\s?(?:AM|PM)\b/i;
const clean = (s: string) => s.replace(/^[\s:,\-–]+|[\s,;]+$/g, '').replace(/\.$/, '').trim();

/** Splits "05:00 AM reach base. 06:00 AM start trek ..." into timed steps. */
export function parseDetails(details: string): ParsedDay {
  const text = (details || '').trim();
  const parts = text.split(new RegExp(`(?=${TIME.source})`, 'i')).filter(p => p.trim());
  const result: ParsedDay = { intro: '', pickups: false, steps: [], notes: [] };

  if (!parts.length) { result.intro = text; return result; }

  let startIdx = 0;
  if (!TIME.test(parts[0].slice(0, 12))) { result.intro = clean(parts[0]); startIdx = 1; }
  result.pickups = /pick-?ups?/i.test(result.intro);

  for (const part of parts.slice(startIdx)) {
    const m = part.match(new RegExp(`^(${TIME.source})\\s*(.*)$`, 'is'));
    if (!m) continue;
    // A sentence after the first full stop that has no time belongs to a trailing note.
    const [first, ...rest] = m[2].split(/\.\s+(?=[A-Z])/);
    const body = clean(first);
    result.steps.push({
      time: m[1].toUpperCase().replace(/\s?(AM|PM)/, ' $1'),
      text: body,
      emoji: result.pickups ? '🚏' : stepEmoji(body)
    });
    if (rest.length) result.notes.push(clean(rest.join('. ')));
  }
  return result;
}

// ---------- "About this trip" ----------

const HIGHLIGHT_RULES: Rule[] = [
  [/peak|summit|highest/i, '🏔️'],
  [/cloud|mist|fog/i, '☁️'],
  [/valley|green|forest|meadow/i, '🌿'],
  [/temple|mandir/i, '🛕'],
  [/backwater|lake|dam|water|waterfall/i, '💧'],
  [/ladder|rock|rope|climb/i, '🪜'],
  [/sunrise|sunset/i, '🌅'],
  [/leader|guide|expert/i, '🧭'],
  [/fort/i, '🏰'],
  [/camp|bonfire/i, '🔥'],
  [/view|scenic/i, '📸']
];

const CARRY_RULES: Rule[] = [
  [/mobile|phone/i, '📱'],
  [/backpack|\bbag\b/i, '🎒'],
  [/shoe|boot/i, '👟'],
  [/rain|poncho/i, '🧥'],
  [/water|bottle/i, '💧'],
  [/cloth|jacket|t-?shirt/i, '👕'],
  [/snack|energy|chocolate|food/i, '🍫'],
  [/medicine|medic/i, '💊'],
  [/torch|headlamp|light/i, '🔦'],
  [/power ?bank|charger/i, '🔋'],
  [/towel/i, '🧣'],
  [/cap|hat|sun/i, '🧢'],
  [/id\b|aadhaar|card/i, '🪪']
];

const NOTE_RULES: Rule[] = [
  [/leader|instruction/i, '🧭'],
  [/litter|clean|plastic/i, '♻️'],
  [/alcohol|smok/i, '🚭'],
  [/itinerary|weather|traffic|safety/i, '⛅'],
  [/swim/i, '🏊'],
  [/cancel|refund|payment/i, '💳']
];

const FACT_RULES: Rule[] = [
  [/base|village|start/i, '🏘️'],
  [/region|area|district/i, '🧭'],
  [/time|duration|hours?/i, '⏳'],
  [/distance|km/i, '📏'],
  [/altitude|height|elevation/i, '⛰️'],
  [/grade|difficulty/i, '💪']
];

export const highlightEmoji = (t: string) => pick(HIGHLIGHT_RULES, t, '✨');
export const carryEmoji = (t: string) => pick(CARRY_RULES, t, '🎯');
export const noteEmoji = (t: string) => pick(NOTE_RULES, t, '⚠️');
export const factEmoji = (t: string) => pick(FACT_RULES, t, '📌');

export interface Fact { label: string; value: string; emoji: string; }
export interface AboutItem { text: string; emoji: string; }
export interface AboutSection { key: string; title: string; tabEmoji: string; kind: 'highlights' | 'carry' | 'notes' | 'text'; items: AboutItem[]; }
export interface ParsedAbout { intro: string[]; facts: Fact[]; sections: AboutSection[]; }

const upFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const splitSentences = (s: string) => s.split(/(?<!\b(?:approx|etc|min|max)\.)(?<=\.)\s+/i).map(x => x.trim()).filter(Boolean);

/**
 * Parses the free-text trip description. Blank-line separated blocks that start with
 * "Label:" become sections (Highlights, Trek details, Things to carry, Important notes…).
 * Anything before the first labelled block is the intro.
 */
export function parseAbout(description: string): ParsedAbout {
  const out: ParsedAbout = { intro: [], facts: [], sections: [] };
  const blocks = (description || '').split(/\n\s*\n/).map(b => b.trim()).filter(Boolean);

  for (const block of blocks) {
    const m = block.match(/^([A-Za-z][A-Za-z &/]{2,30}):\s*([\s\S]*)$/);
    if (!m) { out.intro.push(block.replace(/\n/g, ' ')); continue; }
    const label = m[1].trim();
    const body = m[2].trim();
    const key = label.toLowerCase();

    if (/detail|fact|info/.test(key) && !/important/.test(key)) {
      for (const s of splitSentences(body)) {
        const f = s.replace(/\.$/, '').match(/^(base village|region|trek time|distance|altitude|difficulty|duration|best time|grade)\s*:?\s*(.*)$/i);
        out.facts.push(f
          ? { label: upFirst(f[1].toLowerCase()), value: f[2], emoji: factEmoji(f[1]) }
          : { label: 'Info', value: s.replace(/\.$/, ''), emoji: '📌' });
      }
    } else if (/highlight/.test(key)) {
      const items = body.split('\n').map(l => l.replace(/^[-•*]\s*/, '').trim()).filter(Boolean);
      out.sections.push({ key, title: 'Highlights', tabEmoji: '✨', kind: 'highlights',
        items: items.map(text => ({ text, emoji: highlightEmoji(text) })) });
    } else if (/carry|pack|bring/.test(key)) {
      const items = body.replace(/\.$/, '').split(/,|\n/).map(x => x.replace(/^[-•*]\s*/, '').trim()).filter(Boolean);
      out.sections.push({ key, title: 'Things to carry', tabEmoji: '🎒', kind: 'carry',
        items: items.map(text => ({ text: upFirst(text), emoji: carryEmoji(text) })) });
    } else if (/note|rule|guideline|important/.test(key)) {
      out.sections.push({ key, title: 'Important notes', tabEmoji: '⚠️', kind: 'notes',
        items: splitSentences(body).map(text => ({ text, emoji: noteEmoji(text) })) });
    } else {
      out.sections.push({ key, title: label, tabEmoji: '📖', kind: 'text',
        items: splitSentences(body).map(text => ({ text, emoji: '📖' })) });
    }
  }
  return out;
}
