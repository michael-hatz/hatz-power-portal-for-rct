# Anleitung: RCT-Solaranlage in Home Assistant einbinden und das Hatz Power Portal installieren

*[English version](INSTALL.md)*

## Voraussetzungen

- Home Assistant 2026.3 oder neuer (getestet mit 2026.12)
- Ein RCT-Power-Wechselrichter (z. B. Power Storage DC), der per LAN oder WLAN im **gleichen Netzwerk** wie Home Assistant hängt
- Die IP-Adresse des Wechselrichters. Am besten im Router eine feste IP-Adresse für ihn vergeben, damit sie sich nicht ändert.

## 1. Die Integration „RCT Power“ einrichten

„RCT Power“ ist **keine** eingebaute Integration, sondern eine Community-Integration von weltenwort:
<https://github.com/weltenwort/home-assistant-rct-power-integration>. Sie muss zuerst installiert werden.

### 1a. Integration installieren

**Über den Marketplace (ab 2026.11) bzw. HACS (bis 2026.10):**

1. **Einstellungen → Marketplace** (bzw. **HACS**) öffnen und nach **RCT Power** suchen.
   Wird sie nicht gefunden: **Aus Link hinzufügen** (HACS: ⋮ → **Benutzerdefinierte Repositories**) mit
   `https://github.com/weltenwort/home-assistant-rct-power-integration`, Typ **Integration**.
2. **RCT Power** installieren.
3. Home Assistant **neu starten**.

**Von Hand:**

1. Im Konfigurationsordner (dort, wo `configuration.yaml` liegt) den Ordner `custom_components/rct_power` anlegen.
2. Alle Dateien aus [`custom_components/rct_power/`](https://github.com/weltenwort/home-assistant-rct-power-integration/tree/main/custom_components/rct_power) dort hineinkopieren.
3. Home Assistant neu starten.

### 1b. Integration einrichten

1. **Einstellungen → Geräte & Dienste → Integration hinzufügen**.
2. Nach **RCT Power** suchen und auswählen.
3. **Host**: IP-Adresse des Wechselrichters. **Port**: `8899` (Standard) stehen lassen.
   **Name**: wird allen Entitäten vorangestellt. Die Karten erwarten Entitäten, die mit `sensor.rct_power_` beginnen;
   bei einem anderen Namen die IDs in der Kartenkonfiguration angeben (siehe [Optionen](#optionen)).
4. Absenden. Home Assistant legt ein Gerät mit vielen Sensoren an, z. B. `sensor.rct_power_battery_state_of_charge`.

**Prüfen:** Unter **Einstellungen → Geräte & Dienste → RCT Power** das Gerät öffnen. Die Leistungssensoren sollten Werte zeigen.

### Entitäts-IDs

Die Karten erwarten die Standardnamen, die mit `sensor.rct_power_…` beginnen. Diese Sensoren werden benutzt:

| Zweck | Entität |
|---|---|
| PV-Leistung | `sensor.rct_power_all_generators_power` |
| AC-Leistung | `sensor.rct_power_inverter_ac_power` |
| Hausverbrauch | `sensor.rct_power_consumer_power` |
| Netzleistung (+ Bezug / − Einspeisung) | `sensor.rct_power_grid_power` |
| Batterieleistung (+ Entladen / − Laden) | `sensor.rct_power_battery_power` |
| Ladezustand | `sensor.rct_power_battery_state_of_charge` |
| PV-Tag/Monat/Jahr je String | `sensor.rct_power_generator_a_energy_production_day` / `_month` / `_year`, dito `generator_b` |
| Einspeisung Tag/Monat/Jahr | `sensor.rct_power_grid_energy_production_day` / `_month` / `_year` |
| PV gesamt | `sensor.rct_power_all_generators_energy_production_total` |
| AC gesamt | `sensor.rct_power_inverter_energy_production_total` |
| Verbrauch gesamt | `sensor.rct_power_consumer_energy_consumption_total` |
| Einspeisung gesamt | `sensor.rct_power_grid_energy_production_absolute_total` |
| Netzbezug gesamt | `sensor.rct_power_grid_energy_consumption_total` |

Wenn eine Karte `0` zeigt oder ein Diagramm leer bleibt:

- **Entität deaktiviert?** Ist ein benötigter Sensor deaktiviert, in der Entitätsliste des Geräts unter „Deaktivierte Entitäten“ nachsehen und aktivieren.
- **Andere ID?** Wenn das Gerät umbenannt wurde, heißen die Entitäten anders. Dann die IDs in der Kartenkonfiguration angeben (siehe [Optionen](#optionen)).

> Die Diagramme nutzen die **Langzeitstatistik** von Home Assistant. Daten gibt es deshalb erst ab dem Zeitpunkt,
> an dem die Integration eingerichtet wurde. Der Tagesverlauf braucht 5-Minuten-Statistiken; die bewahrt
> Home Assistant standardmäßig 10 Tage auf, danach fällt die Karte auf Stundenwerte zurück.

## 2. Die Karten installieren

### Variante A: über den Marketplace / HACS (empfohlen)

**Ab Home Assistant 2026.11 (Marketplace):**

1. **Einstellungen → Marketplace** öffnen.
2. **Aus Link hinzufügen** wählen und `https://github.com/michael-hatz/hatz-power-portal-for-rct` eintragen, Typ **Dashboard**.
   (Dafür muss im Marketplace ein GitHub-Konto verbunden sein.)
3. **Hatz Power Portal for RCT** installieren. Die Dashboard-Ressource wird automatisch eingetragen.

**Bis 2026.10 (HACS):** HACS → ⋮ → **Benutzerdefinierte Repositories** → URL von oben, Typ **Dashboard** → hinzufügen → installieren.

### Variante B: von Hand

1. [`dist/hatz-power-portal-for-rct.js`](../dist/hatz-power-portal-for-rct.js) herunterladen.
2. Die Datei nach `/config/www/hatz-power-portal-for-rct.js` kopieren, z. B. mit der App **File editor** oder **Samba share**.
   Den Ordner `www` anlegen, falls es ihn noch nicht gibt (danach Home Assistant einmal neu starten).
3. Im Profil den **Erweiterten Modus** einschalten.
4. **Einstellungen → Dashboards → ⋮ → Ressourcen → Ressource hinzufügen**:
   - URL: `/local/hatz-power-portal-for-rct.js?v=1.0.0`
   - Typ: **JavaScript-Modul**
5. Browser neu laden (Strg+F5), in der Companion-App: **Einstellungen → Frontend-Cache zurücksetzen**.

Bei einem Update die Datei ersetzen und die Zahl hinter `?v=` erhöhen, sonst zeigt der Browser die alte Version.

## 3. Das Dashboard anlegen

1. **Einstellungen → Dashboards → Dashboard hinzufügen → Neues Dashboard von Grund auf**.
2. Titel z. B. **Hatz Portal**, Symbol z. B. `mdi:solar-power-variant`. Erstellen.
3. Das neue Dashboard in der Seitenleiste öffnen, **✏️ Bearbeiten**, dann **⋮ → Raw-Konfigurationseditor**.
4. Den Inhalt komplett durch [`dashboard.yaml`](../dashboard.yaml) ersetzen und **Speichern**.

Fertig. Die Karten lassen sich auch einzeln in jedes andere Dashboard einfügen: Karte hinzufügen → nach „Hatz“ suchen.

## 4. Optional: Dashboard für einen bestimmten Benutzer

Home Assistant kann Dashboards nicht einzelnen Benutzern zuweisen. Damit ein Benutzer ohne Administratorrechte
nur das Portal sieht:

1. Bei allen **anderen** Dashboards unter **Einstellungen → Dashboards** die Option **Nur Administratoren** einschalten.
2. Als dieser Benutzer anmelden, im Profil **Hatz Portal** als Standard-Dashboard wählen und „Übersicht“ in der Seitenleiste ausblenden.

Das gilt für alle Benutzer ohne Administratorrechte. Es blendet Dashboards aus, sperrt aber keine Geräte.

## Optionen

Alle Optionen sind freiwillig. Jede Entität aus der Tabelle oben lässt sich über ihren Schlüssel ändern:

```yaml
type: custom:rct-energiefluss-card
pv: sensor.mein_wechselrichter_all_generators_power
grid: sensor.mein_wechselrichter_grid_power
threshold: 20        # W, darunter gilt ein Fluss als „aus“
logo: false          # Schriftzug in der Mitte ausblenden
title: Energiefluss
```

| Schlüssel | Entität (Standard) |
|---|---|
| `pv`, `ac`, `house`, `grid`, `battery`, `soc` | Leistungs- und SOC-Sensoren |
| `pv_day`, `pv_month`, `pv_year` | Liste der String-Zähler (A und B) |
| `feed_day`, `feed_month`, `feed_year` | Einspeise-Zähler |
| `pv_total`, `ac_total`, `cons_total`, `feed_total`, `import_total` | Gesamtzähler für die Diagramme |

Weitere Optionen je Karte:

| Karte | Option | Standard |
|---|---|---|
| Übersicht | `co2_factor` (g CO₂ je kWh) | `344` |
| Tagesverlauf | `height` (px) | `360` |
| Monatswerte | `height` (px), `range` (`monat`/`jahr`/`gesamt`), `compare` (`aus`/`vorperiode`/`vorjahr`) | `380`, `monat`, `aus` |
| Diagramme | `series` (eigene Datenreihen, siehe Quelltext) | – |

## Häufige Fragen

**Was ist der Unterschied zwischen PV-Erzeugung und AC-Erzeugung?**
PV-Erzeugung ist der Gleichstrom, den die Module liefern. AC-Erzeugung ist der Wechselstrom, den der
Wechselrichter abgibt. Dazwischen liegen Umwandlungsverluste und die Batterie: Strom, der in den Speicher
geht, zählt erst bei der Entladung zur AC-Erzeugung.

**Der Tagesverlauf zeigt „Keine Daten für diesen Tag“.**
Für Tage vor der Einrichtung der Integration gibt es keine Statistik. Bei neuen Installationen erscheinen die
ersten Werte nach etwa 5 Minuten.
