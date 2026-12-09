# Navnekonvensjon for Meshtastic-noder

**[Åpne nodenavngeneratoren](https://wilhel1812.github.io/nodenavngenerator/)** — lag navn med riktige forkortelser og se antall UTF-8-byte.

Det finnes ingen offisiell navnekonvensjon for Meshtastic-noder. Dette er et frivillig forslag basert på lokale enigheter. Dersom du ønsker å følge konvensjonen, bruker du mønsteret:

`ROLLE-KOMMUNE-LOKASJON(-EIER)`

Fra og med firmware 2.8.0 støtter Meshtastic opptil 24 byte for lange nodenavn. Roller og kommunenavn forkortes slik at mest mulig av plassen kan brukes til å skrive stedsnavnet fullt ut. Eier og eventuelle andre opplysninger kan legges til som suffiks, så lenge hele navnet holder seg innenfor grensen.

## Lim inn et eksisterende navn

Klikk på innlimingsikonet ved siden av kopieringsikonet, eller trykk Cmd/Ctrl+V utenfor et tekstfelt. Et gyldig navn erstatter alle navnefeltene, også eier og suffiks når de mangler. Språk, utseende og åpne avanserte valg beholdes. Ugyldig tekst lar feltene stå uendret.

En stedskode med tre tegn bruker landet som allerede er valgt og setter nasjonal modus. Fem tegn inkluderer landkoden og setter både land og internasjonal modus. Norske kommunekoder må finnes i kommunelisten; utenlandske koder følger samme formatkrav og oppslag som ved vanlig innskriving.

Navnet deles ved bindestreker i rolle, stedskode, lokasjon, eier og suffiks. Alt etter eier beholdes som suffiks. Bindestreker inne i et felt kan derfor gi en annen fordeling enn den opprinnelige; kontroller feltene etter innliming. Et navn med bare suffiks kan ikke skilles fra et navn med bare eier, og en forkortet lokasjon kan ikke gjenopprettes. Den vanlige grensen på 24 byte og forkortingen av lokasjonen gjelder også etter innliming.

Hvis nettleseren blokkerer lesing av utklippstavlen fra knappen, bruk Cmd/Ctrl+V utenfor et tekstfelt. Innliming i tekstfeltene fungerer som vanlig.

## Rolle

Rollen forkortes til én bokstav (én byte):

| Kode | Rolle |
| --- | --- |
| R | ROUTER |
| L | ROUTER_LATE |
| B | CLIENT_BASE |
| C | CLIENT |
| M | CLIENT_MUTE |

## Kommune

Kommunenavnet forkortes etter [kommunetabellen i norske-kommuneforkortelser](https://github.com/wilhel1812/norske-kommuneforkortelser/blob/main/data/kommuner.csv). Listen bygger, der det finnes egnede koder, på etablerte forkortelser fra blant annet UN/LOCODE. Resten er utviklet som en åpen, fellesskapsbasert standard.

Generatoren starter med Norge i **Nasjonal** modus og bruker den tre tegn lange kommunekoden. Åpne **Avanserte valg** for å velge et annet land, bytte til **Internasjonal** eller legge til et suffiks. Internasjonal modus legger til landkoden, som tar to ekstra byte av de 24 som er tilgjengelige.

- **Norge:** Velg kommunen som vanlig. I internasjonal modus legger generatoren `NO` foran kommuneforkortelsen, slik at `OSL` blir `NOOSL`. Dette gjelder også forkortelsene som er utviklet av fellesskapet.
- **Andre land:** Skriv inn en stedskode med tre tegn (A–Z eller 2–9). Med Sverige valgt blir stedskoden `STO` i nasjonal modus og `SESTO` i internasjonal modus. I begge moduser viser generatoren stedsnavnet når den finner koden i [UNECEs UN/LOCODE-liste](https://unlocode.unece.org/publications/). Du kan også bruke en kode med riktig format uten treff.

Eksempeltekst i feltene følger valgt land. For Sverige viser generatoren for eksempel `STO` og `Södermalm`. Skriv inn koden og lokasjonen du vil bruke.

## Lokasjon

Oppgi lokasjonen så nøyaktig du selv ønsker. Den skal gi en indikasjon på hvor noden står, men trenger ikke beskrive den nøyaktige plasseringen. Av hensyn til privatliv og nodens sikkerhet kan det være greit å beskrive et generelt område.

Merk at æ, ø, å og andre spesialtegn bruker mer enn én byte i UTF-8. Grensen på 24 byte gjelder hele navnet, inkludert bindestreker.

## Eier

Eier er valgfritt og gjør det lettere å se hvilke noder som har samme eier. Trenger du å få tak i eieren av en uovervåket router, kan du prøve å kontakte andre noder med samme eierfelt. Som radioamatør kan du bruke kallesignalet ditt; ellers kan du bruke navnet ditt eller et pseudonym.

## Eksempler

`R-OSL-Tryvann-LA8PV`

En router på Tryvann i Oslo, driftet av LA8PV. Navnet er på 19 byte.

`R-NOOSL-TRYVANN-LA8PV`

Samme node i internasjonal modus. Navnet er på 21 byte.

`C-SESTO-SÖDERMALM-KARI`

En Client på Södermalm i Stockholm. Generatoren viser `SESTO — Stockholm` sammen med resultatet. Nodenavnet er på 23 byte.

`M-VOS-Finne-Kari`

En Client Mute fra Finne i Voss kommune, med Kari som eier. Navnet er på 16 byte.

## Vanlige spørsmål

### Lokasjon og rolle er allerede metadata. Hvorfor inkludere det i navnet?

Informasjonen kan være overflødig, men er ikke alltid tilgjengelig. I traceroutes gjør nodenavnene det enklere å forstå ruten signalet har tatt. Gode navn lar deg også se og sortere på lokasjon uten å bytte til kartvisning. Forskjellige apper viser posisjon og rolle i forskjellig grad, så navnet gjør informasjonen tilgjengelig flere steder.

### Hva med mobile noder som ikke har en fast lokasjon?

Beskriv hvor noden kommer fra, omtrent som båter oppgir hjemmehavn. Da blir det lettere å se om noder er på besøk langveisfra. Rollen vil ofte også kunne indikere om noden er mobil.

---

Konvensjonen er flyttet hit fra [MeshWiki.no](https://meshwiki.no/meshtastic/navnekonvensjon). Se [utviklingsdokumentasjonen](DEVELOPMENT.md) for arbeid med generatoren og [LICENSE](LICENSE) for GPL-3.0-only.
