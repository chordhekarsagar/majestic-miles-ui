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
