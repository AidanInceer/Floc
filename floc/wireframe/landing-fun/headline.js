import { $, clamp, loop, still } from "./kit.js";

const WORDS = ["started", "shared", "taking shape", "sorted."];

function script() {
  const strokes = [{ at: 0, text: WORDS[0] }];
  let at = 1300;
  WORDS.slice(1).forEach((word, i) => {
    for (let n = WORDS[i].length - 1; n >= 0; n--) strokes.push({ at: at += 44, text: WORDS[i].slice(0, n) });
    at += 240;
    [...word].forEach((c, n) => strokes.push({ at: at += c === "." ? 380 : 84, text: word.slice(0, n + 1) }));
    at += 900;
  });
  return { strokes, markAt: at };
}

export function typeHeadline(app) {
  const [text, caret] = [$("b.typed-desk", app), $("i.typed-desk", app)];
  const mark = $("svg", text.parentElement);
  const { strokes, markAt } = script();
  const sweep = (p) => {
    const edge = -4 + p * 108;
    mark.style.clipPath = `polygon(0 0, ${edge}% 0, ${edge - 4}% 100%, 0 100%)`;
  };
  if (still()) {
    caret.style.visibility = "hidden";
    sweep(1);
    return;
  }
  loop(text.closest("h1"), (clock) => {
    let now = strokes[0];
    for (const s of strokes) if (s.at <= clock) now = s;
    if (text.textContent !== now.text) text.textContent = now.text || "\u200b";
    const idle = clock - now.at;
    caret.style.visibility = clock < markAt && (idle < 420 || Math.floor((idle - 420) / 500) % 2) ? "visible" : "hidden";
    sweep(1 - (1 - clamp((clock - markAt) / 640)) ** 3);
  });
}
