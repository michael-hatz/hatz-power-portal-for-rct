# Guide: add your RCT solar system to Home Assistant and install Hatz Power Portal

*[Deutsche Version](ANLEITUNG.md)*

## Requirements

- Home Assistant 2026.3 or later (tested with 2026.12)
- An RCT Power inverter (e.g. Power Storage DC) connected by LAN or Wi-Fi to the **same network** as Home Assistant
- The inverter's IP address. Best give it a fixed address in your router so it does not change.

## 1. Set up the RCT Power integration

"RCT Power" is **not** built into Home Assistant; it is a community integration by weltenwort:
<https://github.com/weltenwort/home-assistant-rct-power-integration>. Install it first.

### 1a. Install the integration

**Via the Marketplace (2026.11 and later) or HACS (up to 2026.10):**

1. Open **Settings → Marketplace** (or **HACS**) and search for **RCT Power**.
   If it is not listed: **Add from link** (HACS: ⋮ → **Custom repositories**) with
   `https://github.com/weltenwort/home-assistant-rct-power-integration`, type **Integration**.
2. Install **RCT Power**.
3. **Restart** Home Assistant.

**Manually:**

1. In your config folder (where `configuration.yaml` is), create the folder `custom_components/rct_power`.
2. Copy all files from [`custom_components/rct_power/`](https://github.com/weltenwort/home-assistant-rct-power-integration/tree/main/custom_components/rct_power) into it.
3. Restart Home Assistant.

### 1b. Set up the integration

1. **Settings → Devices & services → Add integration**.
2. Search for **RCT Power** and select it.
3. **Host**: the inverter's IP address. **Port**: leave `8899` (default).
   **Name**: used as prefix for all entities. The cards expect entities starting with `sensor.rct_power_`;
   with a different name, set the IDs in the card configuration (see [Options](#options)).
4. Submit. Home Assistant creates a device with many sensors, e.g. `sensor.rct_power_battery_state_of_charge`.

**Check:** open the device under **Settings → Devices & services → RCT Power**. The power sensors should show values.

### Entity IDs

The cards expect the default names starting with `sensor.rct_power_…`. They use these sensors:

| Purpose | Entity |
|---|---|
| PV power | `sensor.rct_power_all_generators_power` |
| AC power | `sensor.rct_power_inverter_ac_power` |
| House consumption | `sensor.rct_power_consumer_power` |
| Grid power (+ import / − export) | `sensor.rct_power_grid_power` |
| Battery power (+ discharge / − charge) | `sensor.rct_power_battery_power` |
| State of charge | `sensor.rct_power_battery_state_of_charge` |
| PV day/month/year per string | `sensor.rct_power_generator_a_energy_production_day` / `_month` / `_year`, same for `generator_b` |
| Export day/month/year | `sensor.rct_power_grid_energy_production_day` / `_month` / `_year` |
| PV total | `sensor.rct_power_all_generators_energy_production_total` |
| AC total | `sensor.rct_power_inverter_energy_production_total` |
| Consumption total | `sensor.rct_power_consumer_energy_consumption_total` |
| Export total | `sensor.rct_power_grid_energy_production_absolute_total` |
| Import total | `sensor.rct_power_grid_energy_consumption_total` |

If a card shows `0` or a chart stays empty:

- **Entity disabled?** If a needed sensor is disabled, look under "disabled entities" in the device's entity list and enable them.
- **Different ID?** If you renamed the device, the entity IDs differ. Set them in the card configuration (see [Options](#options)).

> The charts use Home Assistant's **long-term statistics**, so data starts when the integration was set up.
> The daily chart needs 5-minute statistics, which Home Assistant keeps for 10 days by default; after that
> the card falls back to hourly values.

## 2. Install the cards

### Option A: Marketplace / HACS (recommended)

**Home Assistant 2026.11 and later (Marketplace):**

1. Open **Settings → Marketplace**.
2. Choose **Add from link**, enter `https://github.com/michael-hatz/hatz-power-portal-for-rct`, type **Dashboard**.
   (This needs a GitHub account connected in the Marketplace.)
3. Install **Hatz Power Portal for RCT**. The dashboard resource is registered automatically.

**Up to 2026.10 (HACS):** HACS → ⋮ → **Custom repositories** → URL above, type **Dashboard** → add → install.

### Option B: manually

1. Download [`dist/hatz-power-portal-for-rct.js`](../dist/hatz-power-portal-for-rct.js).
2. Copy it to `/config/www/hatz-power-portal-for-rct.js`, e.g. with the **File editor** or **Samba share** app.
   Create the `www` folder if it does not exist yet (then restart Home Assistant once).
3. Turn on **Advanced mode** in your user profile.
4. **Settings → Dashboards → ⋮ → Resources → Add resource**:
   - URL: `/local/hatz-power-portal-for-rct.js?v=1.0.0`
   - Type: **JavaScript module**
5. Reload the browser (Ctrl+F5); in the Companion app: **Settings → Reset frontend cache**.

When updating, replace the file and raise the number after `?v=`, otherwise browsers keep the old version.

## 3. Create the dashboard

1. **Settings → Dashboards → Add dashboard → New dashboard from scratch**.
2. Title e.g. **Hatz Portal**, icon e.g. `mdi:solar-power-variant`. Create.
3. Open the new dashboard from the sidebar, **✏️ Edit**, then **⋮ → Raw configuration editor**.
4. Replace the whole content with [`dashboard.yaml`](../dashboard.yaml) and **Save**.

Done. You can also add the cards one by one to any other dashboard: Add card → search for "Hatz".

## 4. Optional: a dashboard for one user

Home Assistant cannot assign dashboards to individual users. To let a non-admin user see only the portal:

1. Turn on **Admin only** for every **other** dashboard under **Settings → Dashboards**.
2. Log in as that user, choose **Hatz Portal** as default dashboard in the profile and hide "Overview" in the sidebar.

This applies to all non-admin users. It hides dashboards; it does not restrict access to devices.

## Options

All options are optional. Every entity from the table above can be changed by its key:

```yaml
type: custom:rct-energiefluss-card
pv: sensor.my_inverter_all_generators_power
grid: sensor.my_inverter_grid_power
threshold: 20        # W; below this a flow counts as "off"
logo: false          # hide the lettering in the centre
title: Energiefluss
```

| Key | Entity (default) |
|---|---|
| `pv`, `ac`, `house`, `grid`, `battery`, `soc` | power and SOC sensors |
| `pv_day`, `pv_month`, `pv_year` | list of string counters (A and B) |
| `feed_day`, `feed_month`, `feed_year` | export counters |
| `pv_total`, `ac_total`, `cons_total`, `feed_total`, `import_total` | total counters for the charts |

More options per card:

| Card | Option | Default |
|---|---|---|
| Übersicht | `co2_factor` (g CO₂ per kWh) | `344` |
| Tagesverlauf | `height` (px) | `360` |
| Monatswerte | `height` (px), `range` (`monat`/`jahr`/`gesamt`), `compare` (`aus`/`vorperiode`/`vorjahr`) | `380`, `monat`, `aus` |
| Charts | `series` (custom data series, see source) | – |

## FAQ

**What is the difference between PV and AC production?**
PV production is the DC power from the panels. AC production is the AC power the inverter delivers.
In between are conversion losses and the battery: energy stored in the battery only counts as AC
production when it is discharged.

**The daily chart says "Keine Daten für diesen Tag" (no data for this day).**
There are no statistics for days before the integration was set up. On new installs the first values
appear after about 5 minutes.
