# Hatz Power Portal for RCT

**Ein Ersatz für das RCT-Portal für [Home Assistant](https://www.home-assistant.io/). RCT ist insolvent und das gewohnte RCT-Portal ist nicht mehr verfügbar. Dieses Dashboard bringt die gewohnte Ansicht über Home Assistant zurück.**

*A replacement for the RCT portal for [Home Assistant](https://www.home-assistant.io/). RCT is insolvent and the familiar RCT portal is no longer available. This dashboard brings the familiar view back through Home Assistant.*

![Dashboard](docs/images/dashboard.png)

> Alle Werte in den Screenshots sind erfundene Demo-Daten. · *All values in the screenshots are made-up demo data.*

## Deutsch

Das Hatz Power Portal besteht aus vier Lovelace-Karten, die direkt die Sensoren der Community-Integration
[**RCT Power**](https://github.com/weltenwort/home-assistant-rct-power-integration) (von weltenwort, Installation über HACS/Marketplace) nutzen. Es braucht keine Cloud:
die Karten lesen den aktuellen Zustand und die Langzeitstatistik von Home Assistant.

| Karte | Inhalt |
|---|---|
| `custom:rct-energiefluss-card` | Animierter Energiefluss zwischen PV, Haus, Netz und Batterie mit Ladezustand und Statuszeilen |
| `custom:rct-uebersicht-card` | Erzeugung, Eigenverbrauch und Einspeisung für Heute / Monat / Jahr / Insgesamt plus CO₂-Ersparnis |
| `custom:rct-tagesverlauf-card` | Leistungsverlauf eines Tages (PV, AC, Verbrauch, Netz, Batterie, SOC) mit Blättern und Tooltip |
| `custom:rct-monat-card` | Balkendiagramm Tag/Monat/Jahr mit Vergleich zur Vorperiode oder zum Vorjahr |

<p>
  <img src="docs/images/energiefluss.png" width="38%" alt="Energiefluss">
  <img src="docs/images/jahresvergleich.png" width="60%" alt="Jahresvergleich">
</p>

➡️ **[Installationsanleitung (Deutsch)](docs/ANLEITUNG.md)**

## English

Hatz Power Portal is a set of four Lovelace cards built on the sensors of the community
[**RCT Power**](https://github.com/weltenwort/home-assistant-rct-power-integration) integration (by weltenwort, installed via HACS/Marketplace). No cloud is needed:
the cards read Home Assistant's current states and long-term statistics.

| Card | Shows |
|---|---|
| `custom:rct-energiefluss-card` | Animated energy flow between PV, house, grid and battery, with state of charge and status rows |
| `custom:rct-uebersicht-card` | Produced, self-consumed and exported energy for today / month / year / total, plus CO₂ saved |
| `custom:rct-tagesverlauf-card` | Daily power curve (PV, AC, consumption, grid, battery, SOC) with day navigation and tooltip |
| `custom:rct-monat-card` | Bar chart per day/month/year with comparison to the previous period or year |

The card labels are in German.

➡️ **[Installation guide (English)](docs/INSTALL.md)**

## Repository

```
dist/hatz-power-portal-for-rct.js   Karten / cards (eine Datei / single file)
dashboard.yaml                      fertiges Dashboard / ready-made dashboard
docs/                               Anleitungen und Screenshots / guides and screenshots
tools/demo/                         Demo-Seite mit erfundenen Daten / demo page with fake data
tools/screenshots.sh                erzeugt docs/images neu / regenerates docs/images
```

## Hinweis · Disclaimer

Inoffizielles Community-Projekt. Nicht verbunden mit der RCT Power GmbH oder Home Assistant / Nabu Casa.
„RCT Power“ ist eine Marke ihres jeweiligen Inhabers.
*Unofficial community project, not affiliated with RCT Power GmbH or Home Assistant / Nabu Casa.*

Lizenz / License: [MIT](LICENSE)
