export const numberToVietnamese = (num: number | bigint): string => {
  if (num === 0 || num === BigInt(0)) return 'không';

  const ChuSo = [
    'không',
    'một',
    'hai',
    'ba',
    'bốn',
    'năm',
    'sáu',
    'bảy',
    'tám',
    'chín',
  ];
  const Tien = ['', 'nghìn', 'triệu', 'tỷ'];

  const readTriple = (n: number) => {
    const hundreds = Math.floor(n / 100);
    const tens = Math.floor((n % 100) / 10);
    const units = n % 10;
    let str = '';

    if (hundreds > 0) str += `${ChuSo[hundreds]} trăm `;
    if (tens > 1) str += `${ChuSo[tens]} mươi `;
    else if (tens === 1) str += 'mười ';
    else if (tens === 0 && hundreds > 0 && units > 0) str += 'linh ';

    if (units === 1 && tens > 1) str += 'mốt ';
    else if (units === 5 && tens >= 1) str += 'lăm ';
    else if (units > 0) str += `${ChuSo[units]} `;

    return str.trim();
  };

  let n = typeof num === 'bigint' ? Number(num) : num;

  const segments: string[] = [];
  let i = 0;
  while (n > 0) {
    const triple = n % 1000;
    if (triple !== 0) {
      const segment = `${readTriple(triple)} ${Tien[i]}`.trim();
      segments.unshift(segment);
    }
    n = Math.floor(n / 1000);
    i++;
  }

  const result = segments.join(' ').replace(/\s+/g, ' ').trim();
  return result.charAt(0).toUpperCase() + result.slice(1);
};
