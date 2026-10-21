// GSM-7 basic charset (មិនរួមតួអក្សរ extension)
const GSM7 = "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà";
const GSM7_EXT = "^{}\\[~]|€";

export function analyzeSms(text = '') {
  const chars = Array.from(text);

  const isGsm = chars.every((c) => GSM7.includes(c) || GSM7_EXT.includes(c));

  if (isGsm) {
    // តួអក្សរ extension ប្រើ 2 ឯកតា
    const length = chars.reduce((n, c) => n + (GSM7_EXT.includes(c) ? 2 : 1), 0);
    const single = 160;
    const multi = 153;
    const segments = length === 0 ? 0 : length <= single ? 1 : Math.ceil(length / multi);
    return { encoding: 'GSM-7', length, perSegment: length <= single ? single : multi, segments };
  }

  // Unicode (Khmer ។ល។) = UCS-2
  const length = chars.reduce((n, c) => n + (c.codePointAt(0) > 0xffff ? 2 : 1), 0);
  const single = 70;
  const multi = 67;
  const segments = length === 0 ? 0 : length <= single ? 1 : Math.ceil(length / multi);
  return { encoding: 'UCS-2', length, perSegment: length <= single ? single : multi, segments };
}