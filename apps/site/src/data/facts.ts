/**
 * The only facts the site may state. Every factual sentence in the dictionaries
 * cites one of these ids in a `// fact:` comment, and the sources page lists them all.
 *
 * Adding a fact needs a source and the owner's approval (see AGENTS.md).
 * `checked` is the date someone read the source and confirmed the claim; null means
 * the claim still waits for that check and must be confirmed before production.
 */

export interface Source {
  title: string;
  publisher: string;
  /** Omitted while the source is not public yet; the sources page then says so. */
  url?: string;
  published?: string;
}

export const SOURCES = {
  cloudflare: {
    title: "Cloudflare's forced withdrawal of 1.1.1.1 from Belgium",
    publisher: 'Cloudflare blog',
    url: 'https://blog.cloudflare.com/1111-withdrawal-from-belgium/',
    published: '2026-12-10',
  },
  law: {
    title: 'Loi du 2 mai 2019 relative aux pétitions adressées à la Chambre des représentants',
    publisher: 'Chambre des représentants (texte coordonné)',
    url: 'https://www.lachambre.be/kvvcr/pdf_sections/publications/reglement/p%C3%A9titions_02_loi_2_mai_2019_vmb20230217.pdf',
  },
  platform: {
    title: 'Questions fréquentes (plateforme des pétitions)',
    publisher: 'Chambre des représentants',
    url: 'https://petitions.lachambre.be/fr/questions-frequentes',
  },
  filing: {
    title: 'Bloquer les sites, pas l’annuaire d’internet : réformer les ordres de blocage DNS',
    publisher: 'Plateforme des pétitions de la Chambre',
    // No url until the Chamber publishes the petition: while it is "Soumise" its page
    // answers "Accès refusé" to everyone but the petitioner. Add the published address
    // then (it will probably gain the petition number), see docs/petition-filing.md.
    published: '2026-12-11',
  },
  cisco: {
    title: 'OpenDNS Service Unavailable to Users In Belgium',
    publisher: 'Cisco Community (Security Knowledge Base)',
    url: 'https://community.cisco.com/t5/security-knowledge-base/opendns-service-unavailable-to-users-in-belgium/ta-p/5590519',
    published: '2026-12-10',
  },
  torrentfreak: {
    title: 'DNS Resolver Quad9 Will Leave France After Court Orders Piracy Blocking Penalty',
    publisher: 'TorrentFreak',
    url: 'https://torrentfreak.com/dns-resolver-quad9-will-leave-france-after-court-orders-piracy-blocking-penalty/',
    published: '2026-10-22',
  },
} as const satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;

export const FACTS = {
  'cf-cutoff': { source: 'cloudflare', checked: '2026-12-11' },
  'cf-court-order': { source: 'cloudflare', checked: '2026-12-11' },
  'cf-penalty': { source: 'cloudflare', checked: '2026-12-11' },
  'cf-ex-parte': { source: 'cloudflare', checked: '2026-12-11' },
  'cf-users': { source: 'cloudflare', checked: '2026-12-11' },
  'cf-devices': { source: 'cloudflare', checked: '2026-12-11' },
  'cf-check': { source: 'cloudflare', checked: '2026-12-11' },
  'law-threshold': { source: 'law', checked: '2026-12-11' },
  'law-conditions': { source: 'law', checked: '2026-12-11' },
  'law-abroad': { source: 'law', checked: '2026-12-11' },
  'platform-login': { source: 'platform', checked: '2026-12-11' },
  'platform-paper': { source: 'platform', checked: '2026-12-11' },
  'platform-review': { source: 'platform', checked: '2026-12-11' },
  'platform-languages': { source: 'platform', checked: '2026-12-11' },
  'petition-filed': { source: 'filing', checked: '2026-12-11' },
  // Checked by the owner on 2026-12-13 from a screenshot of the Cisco page (the page
  // refuses automated fetches).
  'cisco-cutoff': { source: 'cisco', checked: '2026-12-13' },
  'cisco-appeal': { source: 'cisco', checked: '2026-12-13' },
  'quad9-france': { source: 'torrentfreak', checked: '2026-12-11' },
} as const satisfies Record<string, { source: SourceId; checked: string | null }>;

export type FactId = keyof typeof FACTS;
export const FACT_IDS = Object.keys(FACTS) as FactId[];
