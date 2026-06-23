// Code 128B encoder -> array of bar runs (modules). Renders a scannable barcode
// for the booking/AWB code. Code set B covers ASCII 32-126 (digits + letters),
// which fits J&T booking codes. Quiet zones are added by the caller.
// ponytail: B-only (no Code C digit compression). Add Code C if codes are long
// all-digit and you need a denser/narrower barcode.

// 107 patterns: 0..102 data, 103-105 start codes, 106 stop. Each is a run-length
// string of bar/space module widths (Code 128 symbols are 11 modules; stop is 13).
const PATTERNS = [
  '212222','222122','222221','121223','121322','131222','122213','122312','132212','221213',
  '221312','231212','112232','122132','122231','113222','123122','123221','223211','221132',
  '221231','213212','223112','312131','311222','321122','321221','312212','322112','322211',
  '212123','212321','232121','111323','131123','131321','112313','132113','132311','211313',
  '231113','231311','112133','112331','132131','113123','113321','133121','313121','211331',
  '231131','213113','213311','213131','311123','311321','331121','312113','312311','332111',
  '314111','221411','431111','111224','111422','121124','121421','141122','141221','112214',
  '112412','122114','122411','142112','142211','241211','221114','413111','241112','134111',
  '111242','121142','121241','114212','124112','124211','411212','421112','421211','212141',
  '214121','412121','111143','111341','131141','114113','114311','411113','411311','113141',
  '114131','311141','411131','211412','211214','211232','2331112',
];
const START_B = 104;
const STOP = 106;

export function code128B(data) {
  const values = [START_B];
  let checksum = START_B;
  let pos = 1;
  for (let i = 0; i < data.length; i++) {
    const code = data.charCodeAt(i);
    if (code < 32 || code > 126) continue; // skip unsupported chars
    const v = code - 32;
    values.push(v);
    checksum += v * pos;
    pos++;
  }
  values.push(checksum % 103);
  values.push(STOP);

  // Each pattern char is a run width; alternating bar,space,... starting with bar.
  const bars = [];
  let x = 0;
  for (const v of values) {
    const pat = PATTERNS[v];
    for (let k = 0; k < pat.length; k++) {
      const w = parseInt(pat[k], 10);
      if (k % 2 === 0) bars.push({ x, w }); // even index = bar
      x += w;
    }
  }
  return { bars, modules: x };
}
