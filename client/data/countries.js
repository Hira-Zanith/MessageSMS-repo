export const countries = [
  { name: 'Cambodia', code: 'KH', dialCode: '+855', flag: '' },
  { name: 'Thailand', code: 'TH', dialCode: '+66', flag: '🇹🇭' },
  { name: 'Vietnam', code: 'VN', dialCode: '+84', flag: '🇻🇳' },
  { name: 'Laos', code: 'LA', dialCode: '+856', flag: '🇦' },
  { name: 'Singapore', code: 'SG', dialCode: '+65', flag: '🇸🇬' },
  { name: 'Malaysia', code: 'MY', dialCode: '+60', flag: '🇲🇾' },
  { name: 'Philippines', code: 'PH', dialCode: '+63', flag: '🇭' },
  { name: 'Indonesia', code: 'ID', dialCode: '+62', flag: '🇮🇩' },
  { name: 'Myanmar', code: 'MM', dialCode: '+95', flag: '🇲🇲' },
  { name: 'China', code: 'CN', dialCode: '+86', flag: '🇨🇳' },
  { name: 'Hong Kong', code: 'HK', dialCode: '+852', flag: '🇰' },
  { name: 'Taiwan', code: 'TW', dialCode: '+886', flag: '🇼' },
  { name: 'Japan', code: 'JP', dialCode: '+81', flag: '🇯🇵' },
  { name: 'South Korea', code: 'KR', dialCode: '+82', flag: '🇰🇷' },
  { name: 'India', code: 'IN', dialCode: '+91', flag: '🇮🇳' },
  { name: 'United States', code: 'US', dialCode: '+1', flag: '🇺🇸' },
  { name: 'United Kingdom', code: 'GB', dialCode: '+44', flag: '🇬🇧' },
  { name: 'Australia', code: 'AU', dialCode: '+61', flag: '🇦🇺' },
];

export const toInternationalFormat = (phone, countryCode) => {
  if (!phone) return phone;
  
  const country = countries.find(c => c.code === countryCode);
  if (!country) return phone;
  
  let cleanPhone = phone.replace(/[\s\-\(\)\+]/g, '');
  cleanPhone = cleanPhone.replace(/^0+/, '');
  
  const dialCode = country.dialCode.replace('+', '');
  
  return `${dialCode}${cleanPhone}`;
};

export const toLocalFormat = (phone) => {
  if (!phone) return phone;
  
  let cleanPhone = phone.replace(/[\s\-\(\)\+]/g, '');
  
  for (const country of countries) {
    const dialCode = country.dialCode.replace('+', '');
    if (cleanPhone.startsWith(dialCode)) {
      const localNumber = cleanPhone.substring(dialCode.length);
      return `0${localNumber}`;
    }
  }
  
  return phone;
};

export const detectCountryFromPhone = (phone) => {
  if (!phone) return 'KH';
  
  let cleanPhone = phone.replace(/[\s\-\(\)\+]/g, '');
  
  for (const country of countries) {
    const dialCode = country.dialCode.replace('+', '');
    if (cleanPhone.startsWith(dialCode)) {
      return country.code;
    }
  }
  
  return 'KH';
};

export const isValidPhone = (phone, countryCode) => {
  if (!phone) return false;
  
  const rules = {
    'KH': /^0\d{8,9}$/,
    'TH': /^0\d{9}$/,
    'VN': /^0\d{9,10}$/,
    'LA': /^0\d{8,10}$/,
    'SG': /^\d{8}$/,
    'MY': /^0\d{8,10}$/,
    'PH': /^0\d{10}$/,
    'ID': /^0\d{9,12}$/,
    'MM': /^0\d{8,10}$/,
    'CN': /^1\d{10}$/,
    'HK': /^[56789]\d{7}$/,
    'TW': /^0\d{8,9}$/,
    'JP': /^0\d{9,10}$/,
    'KR': /^0\d{9,10}$/,
    'IN': /^[6789]\d{9}$/,
    'US': /^[2-9]\d{9}$/,
    'GB': /^0\d{9,10}$/,
    'AU': /^0\d{8,9}$/,
  };
  
  const rule = rules[countryCode] || /^\d{8,15}$/;
  return rule.test(phone);
};