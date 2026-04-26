const chineseDayNames = [
  '',
  '初一',
  '初二',
  '初三',
  '初四',
  '初五',
  '初六',
  '初七',
  '初八',
  '初九',
  '初十',
  '十一',
  '十二',
  '十三',
  '十四',
  '十五',
  '十六',
  '十七',
  '十八',
  '十九',
  '二十',
  '廿一',
  '廿二',
  '廿三',
  '廿四',
  '廿五',
  '廿六',
  '廿七',
  '廿八',
  '廿九',
  '三十',
];

export function formatPostDate(input: string | Date) {
  const date = input instanceof Date ? input : new Date(input);

  if (Number.isNaN(date.valueOf())) {
    return {
      iso: '',
      solar: '',
      lunar: '',
    };
  }

  const solar = date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const lunarParts = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).formatToParts(date);

  const yearName = lunarParts.find((part) => part.type === 'yearName')?.value ?? '';
  const month = lunarParts.find((part) => part.type === 'month')?.value ?? '';
  const dayNumber = Number.parseInt(lunarParts.find((part) => part.type === 'day')?.value ?? '', 10);
  const day = Number.isNaN(dayNumber) ? '' : chineseDayNames[dayNumber] ?? '';

  return {
    iso: date.toISOString(),
    solar,
    lunar: [yearName ? `${yearName}年` : '', month, day].filter(Boolean).join(' '),
  };
}

export function getMoonPhase(input: string | Date) {
  const date = input instanceof Date ? input : new Date(input);

  if (Number.isNaN(date.valueOf())) {
    return '';
  }

  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
  const synodicMonth = 29.530588853;
  const daysSince = (date.getTime() - knownNewMoon) / 86400000;
  const age = ((daysSince % synodicMonth) + synodicMonth) % synodicMonth;

  if (age < 1.85) return '新月';
  if (age < 5.54) return '峨眉月';
  if (age < 9.23) return '上弦月';
  if (age < 12.92) return '盈凸月';
  if (age < 16.61) return '满月';
  if (age < 20.3) return '亏凸月';
  if (age < 23.99) return '下弦月';
  if (age < 27.68) return '残月';
  return '晦月';
}
