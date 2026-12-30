export const cloud = (x, y, s = 1, i = 0) => `<g class="cloud" style="--i:${i}"><path transform="translate(${x} ${y}) scale(${s})" d="M18 60a22 22 0 0 1 4-43 34 34 0 0 1 64-5 27 27 0 0 1 42 16 17 17 0 0 1-2 32Z"/></g>`;
export const tree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="trunk" d="M-2-14h4V2h-4z"/><path class="leaf" d="M0-86c13 22 17 42 17 54 0 12-8 20-17 20s-17-8-17-20c0-12 4-32 17-54Z"/></g>`;
export const pine = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="trunk" d="M-2.5-40h5V2h-5z"/><path class="leaf" d="M-44-38a22 22 0 0 1 10-30 34 34 0 0 1 64-6 24 24 0 0 1 16 36Z"/></g>`;
export function house(x, y, w, h, tone, roof = "flat") {
  const cols = Math.max(1, Math.floor(w / 26));
  const rows = Math.max(1, Math.floor((h - 16) / 34));
  let panes = "";
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const px = x + (w / cols) * (c + 0.5) - 5;
    panes += `<path class="pane${(r * 3 + c * 5 + Math.round(x)) % 4 === 0 ? " lit" : ""}" style="--i:${(r + c + Math.round(x)) % 7}" d="M${px} ${y - h + 28 + r * 34}v-9a5 5 0 0 1 10 0v9Z"/>`;
  }
  const top = roof === "pitch" ? `<path class="roof" d="M${x - 5} ${y - h}L${x + w / 2} ${y - h - w * 0.34}L${x + w + 5} ${y - h}Z"/>` : roof === "dome" ? `<path class="roof" d="M${x + 4} ${y - h}a${w / 2 - 4} ${w / 2 - 4} 0 0 1 ${w - 8} 0Z"/><path class="line" d="M${x + w / 2} ${y - h - w / 2}v-14"/>` : `<path class="roof" d="M${x - 3} ${y - h - 6}h${w + 6}v8h-${w + 6}z"/>`;
  return `<g><path class="wall w-${tone}" d="M${x} ${y}v-${h}h${w}v${h}z"/>${top}${panes}</g>`;
}
export const town = (x, y) => [[0, 74, 92, "yellow", "pitch"], [66, 58, 142, "red"], [118, 82, 108, "sheet", "pitch"], [190, 62, 184, "yellow", "dome"], [246, 76, 122, "red", "pitch"], [316, 60, 90, "sheet"], [370, 84, 134, "yellow", "pitch"], [448, 58, 82, "red"]].map(([dx, w, h, t, r]) => house(x + dx, y, w, h, t, r)).join("");
export const swell = (y, amp, step, bottom, width = 2880) => {
  let d = `M0 ${y}`;
  for (let x = 0; x < width; x += step) d += `q${step / 4} ${-amp} ${step / 2} 0t${step / 2} 0`;
  return `${d}V${bottom}H0Z`;
};
export const boat = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="bob"><path class="sail" d="M4-92v74h52Z"/><path class="sail two" d="M-4-78v60h-34Z"/><path class="line" d="M0-98V0"/><path class="hull" d="M-50-10h108l-16 28h-76Z"/></g></g>`;
export const parasol = (x, y, tone, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="line" d="M0 0 14-104"/><g class="sway"><path class="w-${tone}" d="M-54-86a70 70 0 0 1 134 18Z"/><path class="w-sheet" d="M-10-81a90 74 0 0 1 30-49 60 60 0 0 1 18 56Z"/></g><path class="lounger" d="M44-4 84-4 104-30M52-4v8M82-4v8"/></g>`;
export const stars = (n) => Array.from({ length: n }, (_, i) => `<circle class="star" style="--i:${i % 9}" cx="${(i * 197.3) % 1440}" cy="${(i * 83.7) % 620}" r="${1 + (i % 3) * 0.7}"/>`).join("");
export const train = `<g class="train"><path class="w-red" d="M0-46h96a10 10 0 0 1 10 10v28H0z"/><path class="w-yellow" d="M-116-46H-6v38h-110zM-232-46h110v38h-110z"/><path class="glass" d="M10-38h20v14H10zM38-38h20v14H38zM68-38h28l6 14H68zM-108-38h20v14h-20zM-80-38h20v14h-20zM-52-38h20v14h-20zM-224-38h20v14h-20zM-196-38h20v14h-20zM-168-38h20v14h-20z"/><g class="wheels"><circle cx="18" cy="-6" r="7"/><circle cx="84" cy="-6" r="7"/><circle cx="-96" cy="-6" r="7"/><circle cx="-28" cy="-6" r="7"/><circle cx="-212" cy="-6" r="7"/><circle cx="-144" cy="-6" r="7"/></g></g>`;
