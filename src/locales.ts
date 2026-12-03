export const copy = {
  cs: {
    locale: 'cs-CZ', ogLocale: 'cs_CZ', language: 'Jazyk',
    discord: 'Připojit se na Discord',
    address: 'Adresa serveru', copy: 'Kopírovat adresu', copied: 'Zkopírováno',
    rules: 'Pravidla serveru', fairPlay: 'Hraní bez podvádění',
    fairPlayText: 'Hacking je přísně zakázán. Platí to i pro X-ray, freecam a duplikování předmětů. TNT stroje a farmy jsou povolené. Předměty, které si pak necháte, je přísně zakázáno duplikovat.',
    ban: 'Za porušení tohoto pravidla následuje trvalý ban.',
    invites: 'Pozvánky jen se svolením', invitesText: 'Je zakázáno zvát kamarády bez svolení. Vždy se nejprve zeptejte.',
    worldNotes: 'Stavění a postup ve světě',
    worldBorder: 'Osady, státy a města doporučujeme stavět v okolí spawnu. Kvůli výkonu serveru má svět hranici 10 000 bloků, proto se nestěhujte příliš daleko.',
    worldProgress: 'Do Netheru zatím nechoďte a hru nespeedrunujte. Rozvíjejte Overworld. Na draka se půjde až po Vánocích.',
    copyHelp: 'Adresa je označená. Zkopíruj ji ručně.',
  },
  en: {
    locale: 'en-GB', ogLocale: 'en_GB', language: 'Language',
    discord: 'Join Discord',
    address: 'Server address', copy: 'Copy address', copied: 'Copied',
    rules: 'Server rules', fairPlay: 'Play fair',
    fairPlayText: 'Hacking is strictly prohibited, including X-ray, freecam, and item duplication. TNT machines and farms are allowed. Duplicating items you plan to keep is strictly prohibited.',
    ban: 'Breaking this rule results in a permanent ban.',
    invites: 'Ask before inviting friends', invitesText: 'Always get permission before inviting friends to the server.',
    worldNotes: 'Building and progression',
    worldBorder: 'We recommend building settlements, states and cities near spawn. The world border is set to 10,000 blocks for server performance, so avoid settling too far away.',
    worldProgress: 'Stay out of the Nether for now and avoid speedrunning. Develop the Overworld. The Ender Dragon fight will take place after Christmas.',
    copyHelp: 'The address is selected. Copy it manually.',
  },
} as const;

export type Language = keyof typeof copy;
