# Petition filing record

| | |
|---|---|
| Filed | 11 December 2026, online on petitions.lachambre.be, by Sébastien Stecker (lead petitioner) |
| Languages | French (original), Dutch and German (translations entered in the form) |
| Hearing | "Oui, pour cela, je recueille d'abord 25.000 signatures." |
| Status on filing | "Soumise" (awaiting the Chamber's admissibility check) |
| Reference | None shown yet. Published petitions show "Référence : pétition-INIT-…" and a number such as 56_2025-2026/76; add both here when they appear. Platform draft id: 4984. |
| Decision expected | About 20 days after filing (around 31 December 2026), by private message on the platform |
| Filed text | `docs/petition-draft.md` (final, as filed) |

## Addresses shown while the petition is "Soumise"

- FR: https://petitions.lachambre.be/fr/petitions/bloquer-les-sites-pas-lannuaire-dinternet-reformer-les-ordres-de-blocage-dns
- NL: https://petitions.lachambre.be/nl/petitie/blokkeer-de-websites-niet-het-telefoonboek-van-het-internet-hervorm-de-dns-blokkeringsbevelen
- DE: https://petitions.lachambre.be/de/petitions/websites-sperren-nicht-das-telefonbuch-des-internets-dns-sperranordnungen-reformieren

Published petitions carry their number in the address (for example
`/fr/petitions/562025-202676-pour-une-fiscalite-juste`), so these will probably change on
publication. Don't use them for live mode until the petition shows "Ouverte à signature".

## Changes while under review

The text can no longer be edited on the platform. Until publication, changes can be asked
for by email to petitions-verzoekschriften@lachambre.be; after publication, never.
The German translation has not been checked by a native speaker yet: if someone finds an
error, email the correction before publication.

## Going live (when the Chamber publishes the petition)

1. Open the published petition in French and in Dutch and copy both addresses from the
   address bar (they should contain the petition number).
2. Add the published French address as `SOURCES.filing.url` in `apps/site/src/data/facts.ts`
   (left out while the page answers "Accès refusé" to the public), and update the pre-launch note if it is still shown.
3. Paste them into `PETITION_URL_FR` and `PETITION_URL_NL` in `deploy/env/production.env`
   (and `deploy/env/staging.env` to check on staging first), commit.
4. `scripts/deploy.sh staging`, check https://staging.dnspetition.be, then (with the
   owner's approval) `scripts/deploy.sh production`.
5. Send the "petition is open" email to the list (owner's approval; open/click tracking off).
