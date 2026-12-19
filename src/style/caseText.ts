// Sentence case for every on-screen word: the first letter of each line (and of each sentence)
// is a capital, and names, places, companies, months and acronyms keep their proper spelling.
// Applied centrally by BigText, FitText and NameLabel, so scene code can keep writing lowercase.

const PROPER: [RegExp, string][] = [
  // multi-word names first
  ["elon reeve musk", "Elon Reeve Musk"],
  ["elon musk", "Elon Musk"],
  ["kimbal musk", "Kimbal Musk"],
  ["ashlee vance", "Ashlee Vance"],
  ["peter thiel", "Peter Thiel"],
  ["max levchin", "Max Levchin"],
  ["martin eberhard", "Martin Eberhard"],
  ["marc tarpenning", "Marc Tarpenning"],
  ["donald trump", "Donald Trump"],
  ["warren buffett", "Warren Buffett"],
  ["benjamin graham", "Benjamin Graham"],
  ["charlie munger", "Charlie Munger"],
  ["greg abel", "Greg Abel"],
  ["berkshire hathaway", "Berkshire Hathaway"],
  ["buffett partnership ltd", "Buffett Partnership Ltd"],
  ["graham-newman", "Graham-Newman"],
  ["new england", "New England"],
  ["new york", "New York"],
  ["wall street", "Wall Street"],
  ["washington post", "Washington Post"],
  ["see's candies", "See's Candies"],
  ["coca-cola", "Coca-Cola"],
  ["goldman sachs", "Goldman Sachs"],
  ["gates foundation", "Gates Foundation"],
  ["girls inc", "Girls Inc"],
  ["national indemnity", "National Indemnity"],
  ["cities service", "Cities Service"],
  ["intelligent investor", "Intelligent Investor"],
  ["giving pledge", "Giving Pledge"],
  ["supreme court", "Supreme Court"],
  ["great depression", "Great Depression"],
  ["harvard business school", "Harvard Business School"],
  ["s&p", "S&P"],
  ["u\\.s\\.", "U.S."],
  ["b\\.s\\.", "B.S."],
  ["m\\.s\\.", "M.S."],
  // single words
  ...[
    "warren", "buffett", "buffett's", "howard", "omaha", "nebraska", "harvard", "columbia", "benjamin", "graham",
    "newman", "charlie", "munger", "berkshire", "hathaway", "washington", "salomon", "bnsf", "greg", "abel", "gates",
    "nasdaq", "america", "dow", "doris", "stanton", "treasury", "astrid", "susan", "susie", "omaha's",
    "january", "february", "march", "april", "june", "july", "august", "september", "october", "november", "december",
    "jan", "feb", "mar", "apr", "jun", "jul", "aug", "sep", "sept", "oct", "nov", "dec",
  ].map((w) => [w.replace(/[.]/g, "\\."), w[0].toUpperCase() + w.slice(1)] as [string, string]),
  ["irs", "IRS"],
  ["ceo", "CEO"],
  ["i", "I"],
].map(([k, v]) => [new RegExp(`(?<![\\p{L}\\p{N}'])${k}(?![\\p{L}\\p{N}])`, "giu"), v] as [RegExp, string]);

const WHOLE: Record<string, string> = {
  "the post": "The Post",
};

const capFirst = (s: string) =>
  // capitalise the first letter when only quotes / brackets / ellipses / spaces come before it
  s.replace(/^([\s“"'‘(\[…]*)(\p{Ll})/u, (_, pre: string, ch: string) => pre + ch.toUpperCase());

/** Sentence case + proper nouns, line by line. */
export const caseText = (text: string): string =>
  text
    .split("\n")
    .map((line) => {
      const whole = WHOLE[line.trim().toLowerCase()];
      if (whole) return whole;
      let s = line;
      for (const [re, v] of PROPER) s = s.replace(re, v);
      s = capFirst(s);
      // new sentence after . ? ! (but not inside abbreviations like "U.S." or "inc.")
      s = s.replace(/(\S+)([.?!]\s+)([“"]?)(\p{Ll})/gu, (m: string, w: string, p: string, q: string, ch: string) =>
        /^(inc|ltd|co|st|vs|mr|mrs|dr|jr|u\.s|b\.s|m\.s)$/i.test(w) || /\.\w$/.test(w) ? m : w + p + q + ch.toUpperCase(),
      );
      return s;
    })
    .join("\n");
