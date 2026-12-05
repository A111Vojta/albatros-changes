export const copy = {
  cs: {
    locale: 'cs-CZ', ogLocale: 'cs_CZ', language: 'Jazyk',
    discord: 'Připojit se na Discord',
    address: 'Adresa serveru', copy: 'Kopírovat adresu', copied: 'Zkopírováno',
    rules: 'Pravidla serveru',
    copyHelp: 'Adresa je označená. Zkopíruj ji ručně.',
  },
  en: {
    locale: 'en-GB', ogLocale: 'en_GB', language: 'Language',
    discord: 'Join Discord',
    address: 'Server address', copy: 'Copy address', copied: 'Copied',
    rules: 'Server rules',
    copyHelp: 'The address is selected. Copy it manually.',
  },
} as const;

export type Language = keyof typeof copy;
