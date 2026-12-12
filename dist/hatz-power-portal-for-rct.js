// Hatz Power Portal for RCT – Lovelace-Karten für RCT-Power-Wechselrichter in Home Assistant
// Karten: custom:rct-energiefluss-card, custom:rct-uebersicht-card,
//         custom:rct-tagesverlauf-card, custom:rct-monat-card
// https://github.com/michael-hatz/hatz-power-portal-for-rct  ·  MIT License
// Inoffizielles Community-Projekt, nicht mit der RCT Power GmbH verbunden.
const RED = '#c8161d';
const DEF = {
  pv: 'sensor.rct_power_all_generators_power',
  ac: 'sensor.rct_power_inverter_ac_power',
  house: 'sensor.rct_power_consumer_power',
  grid: 'sensor.rct_power_grid_power',          // + Bezug / - Einspeisung
  battery: 'sensor.rct_power_battery_power',    // + Entladen / - Laden
  soc: 'sensor.rct_power_battery_state_of_charge',
  pv_day: ['sensor.rct_power_generator_a_energy_production_day', 'sensor.rct_power_generator_b_energy_production_day'],
  feed_day: 'sensor.rct_power_grid_energy_production_day',
  pv_month: ['sensor.rct_power_generator_a_energy_production_month', 'sensor.rct_power_generator_b_energy_production_month'],
  feed_month: 'sensor.rct_power_grid_energy_production_month',
  pv_year: ['sensor.rct_power_generator_a_energy_production_year', 'sensor.rct_power_generator_b_energy_production_year'],
  feed_year: 'sensor.rct_power_grid_energy_production_year',
  pv_total: 'sensor.rct_power_all_generators_energy_production_total',
  feed_total: 'sensor.rct_power_grid_energy_production_absolute_total',
  ac_total: 'sensor.rct_power_inverter_energy_production_total',
  cons_total: 'sensor.rct_power_consumer_energy_consumption_total',
  import_total: 'sensor.rct_power_grid_energy_consumption_total',
};
const num = (h, id) => { const s = h.states[id]; const v = s ? parseFloat(s.state) : NaN; return isNaN(v) ? 0 : v; };
const kwh = (h, id) => { const s = h.states[id]; const u = s?.attributes.unit_of_measurement; const v = num(h, id); return u === 'Wh' ? v / 1000 : u === 'MWh' ? v * 1000 : v; };
const kw = (h, id) => { const s = h.states[id]; const u = s?.attributes.unit_of_measurement; const v = num(h, id); return u === 'W' ? v / 1000 : v; };
const de = (v, d = 2) => v.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
const ts = (s) => (typeof s === 'number' ? s : Date.parse(s));
const pad = (n) => String(n).padStart(2, '0');

const BASE_CSS = `
:host{display:block}
ha-card{background:#fff;color:#444;border-radius:20px;padding:18px 20px 20px;position:relative;
  font-family:Roboto,'Noto Sans',sans-serif;border:none;box-shadow:none;height:100%;box-sizing:border-box}
.t{color:${RED};text-align:center;font-size:23px;font-family:'Roboto Condensed',Roboto,sans-serif;
  text-transform:uppercase;margin:2px 0 10px;font-weight:400}
.i{position:absolute;left:16px;top:16px;width:21px;height:21px;border-radius:50%;background:${RED};color:#fff;
  font:italic bold 14px Georgia,serif;display:flex;align-items:center;justify-content:center;cursor:help}
.sel{display:flex;align-items:center;gap:14px;color:${RED};font-size:14px;margin:4px 0 14px;text-transform:uppercase}
.sel:before,.sel:after{content:'';flex:1;height:2px;background:#ccc}
.lg{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 16px;font-size:13px;margin-bottom:10px;user-select:none}
.lg span{cursor:pointer;display:flex;align-items:center;gap:5px}
.lg i{width:13px;height:13px;border-radius:50%;display:inline-block}
.lg .off{color:#aaa}.lg .off i{opacity:.25}
.nav{display:flex;justify-content:center;align-items:center;gap:10px;font-size:14px;margin:-4px 0 10px;color:#555}
.nav button{border:1px solid #ccc;background:#fff;border-radius:14px;padding:2px 11px;cursor:pointer;color:#555;font-size:14px}
.nav button:hover{border-color:${RED};color:${RED}}
.wrap{position:relative}
.tip{position:absolute;pointer-events:none;background:rgba(255,255,255,.96);border:1px solid #ccc;border-radius:4px;
  padding:6px 9px;font-size:12px;line-height:1.5;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.15);display:none;z-index:2}
.tip b{display:block;margin-bottom:2px}
.msg{color:#999;text-align:center;padding:60px 0;font-size:14px}
svg text{font-family:Roboto,sans-serif}
`;

class RctBase extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: 'open' }); }
  getGridOptions() { return { columns: 'full', rows: 'auto' }; }
  getCardSize() { return 6; }
}

/* ---------------- Energiefluss ---------------- */
class RctEnergieflussCard extends RctBase {
  setConfig(c) { this.c = { threshold: 20, title: 'Energiefluss', logo: true, ...DEF, ...c }; }
  set hass(h) {
    this._h = h;
    const k = ['pv', 'house', 'grid', 'battery', 'soc'].map((x) => h.states[this.c[x]]?.state).join('|');
    if (k !== this._k) { this._k = k; this.render(); }
  }
  render() {
    const h = this._h, c = this.c, t = c.threshold / 1000;
    const pv = kw(h, c.pv), ho = kw(h, c.house), g = kw(h, c.grid), b = kw(h, c.battery), soc = num(h, c.soc);
    const P = [74, 138], G = [326, 138], B = [200, 300], H = [200, 162];
    const paths = {
      pvHouse: { d: `M${P} L${H}`, on: pv > t && ho > t },
      houseGrid: { d: `M${H} L${G}`, on: g > t, rev: true },
      houseBat: { d: `M200 228 L${B}`, on: b > t, rev: true },
      pvBat: { d: `M${P} A130 130 0 0 0 ${B}`, on: pv > t && b < -t },
      gridBat: { d: `M${G} A130 130 0 0 1 ${B}`, on: (g > t && b < -t && pv <= t) || (b > t && g < -t), rev: b > t && g < -t },
      pvGrid: { d: `M${P} A130 130 0 0 1 ${G}`, on: pv > t && g < -t },
    };
    const line = (p) => p.on
      ? `<path d="${p.d}" class="dots ${p.rev ? 'rev' : ''}"/>`
      : `<path d="${p.d}" stroke="#cfcfcf" stroke-width="2.5" fill="none"/>`;
    const val = (x, y, v) => `<rect x="${x - 26}" y="${y + 34}" width="52" height="34" fill="#fff"/><text x="${x}" y="${y + 50}" class="v">${v === 0 ? '0' : de(Math.abs(v))}</text>
      <text x="${x}" y="${y + 64}" class="u">kW</text>`;
    const node = ([x, y]) => `<circle cx="${x}" cy="${y}" r="30" fill="#fff" stroke="#666" stroke-width="2.2"/>`;
    const pct = ([x, y]) => `left:${(x / 400) * 100}%;top:${(y / 372) * 100}%`;
    const batIcon = soc > 85 ? 'mdi:battery' : soc > 55 ? 'mdi:battery-70' : soc > 25 ? 'mdi:battery-40' : 'mdi:battery-10';
    const pill = (txt, col) => `<b class="pill" style="background:${col}">${txt}</b>`;
    const GREEN = '#4cc22e', GREY = '#a5a5a5', ORANGE = '#f0a12b';
    const st = [
      ['mdi:solar-panel-large', 'Erzeugung', pv > t ? pill('Erzeugung', GREEN) : pill('Keine Erzeugung', GREY)],
      ['mdi:home-lightning-bolt-outline', 'Verbrauch', g > t ? pill('Netzbezug', ORANGE) : pill('Unabhängig', GREEN)],
      ['mdi:transmission-tower', 'Netz', g > t ? pill('Bezug', ORANGE) : g < -t ? pill('Einspeisung', GREEN) : pill('Unabhängig', GREEN)],
      ['mdi:battery-outline', 'Batterie', b < -t ? pill('Ladung', GREEN) : b > t ? pill('Entladung', GREEN) : pill('Standby', GREY)],
    ];
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}
      .flow{position:relative;max-width:400px;margin:0 auto;container-type:inline-size}
      .flow svg{width:100%;display:block}
      .ic{position:absolute;transform:translate(-50%,-50%);--mdc-icon-size:7.5cqw;color:#555;display:flex}
      .ic.bat{margin-top:1.8cqw;--mdc-icon-size:6.5cqw}
      .v{fill:${RED};font-size:17px;font-weight:700;text-anchor:middle}
      .u{fill:#777;font-size:11px;text-anchor:middle}
      .dots{stroke:${RED};stroke-width:5.5;stroke-linecap:round;stroke-dasharray:0 13;fill:none;animation:fw 0.7s linear infinite}
      .dots.rev{animation-name:bw}
      @keyframes fw{to{stroke-dashoffset:-13}} @keyframes bw{to{stroke-dashoffset:13}}
      .rows{max-width:400px;margin:6px auto 0;font-size:13px;color:#555}
      .row{display:flex;align-items:center;gap:8px;border-bottom:2px solid #ddd;padding:4px 0;text-transform:uppercase}
      .row ha-icon{--mdc-icon-size:16px}
      .row span{flex:1}
      .pill{color:#fff;font-weight:400;border-radius:5px;width:120px;text-align:center;padding:2px 0;font-size:13px}
      .bar{position:absolute;right:16px;top:16px;color:#555;--mdc-icon-size:20px;border:1px solid #999;border-radius:4px;display:flex}
    </style>
    <ha-card>
      <div class="i" title="Aktuelle Leistungsflüsse der Anlage">i</div>
      <div class="bar"><ha-icon icon="mdi:chart-bar"></ha-icon></div>
      <div class="t">${c.title}</div>
      <div class="flow">
        <svg viewBox="0 0 400 372">
          ${Object.values(paths).filter((p) => !p.on).map(line).join('')}
          ${Object.values(paths).filter((p) => p.on).map(line).join('')}
          ${c.logo ? `<text x="200" y="76" text-anchor="middle" font-size="27" font-weight="700" fill="#555">Hatz</text>
          <text x="207" y="91" font-size="11" fill="#777">power</text><text x="207" y="103" font-size="11" fill="#777">portal</text>` : ''}
          ${[P, G, H, B].map(node).join('')}
          <text x="${B[0]}" y="${B[1] - 11}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#444">${Math.round(soc)}%</text>
          ${val(...P, pv)}${val(...G, g)}${val(...H, ho)}${val(...B, b)}
        </svg>
        <div class="ic" style="${pct(P)}"><ha-icon icon="mdi:solar-panel-large"></ha-icon></div>
        <div class="ic" style="${pct(G)}"><ha-icon icon="mdi:transmission-tower"></ha-icon></div>
        <div class="ic" style="${pct(H)}"><ha-icon icon="mdi:home-lightning-bolt-outline"></ha-icon></div>
        <div class="ic bat" style="${pct(B)}"><ha-icon icon="${batIcon}" style="transform:rotate(90deg)"></ha-icon></div>
      </div>
      <div class="rows">${st.map(([ic, l, p]) => `<div class="row"><ha-icon icon="${ic}"></ha-icon><span>${l}</span>${p}</div>`).join('')}</div>
    </ha-card>`;
    this.shadowRoot.querySelector('.bar').onclick = () => this._more(c.pv);
  }
  _more(entityId) { this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId }, bubbles: true, composed: true })); }
}

/* ---------------- Übersicht ---------------- */
class RctUebersichtCard extends RctBase {
  setConfig(c) { this.c = { title: 'Übersicht', co2_factor: 344, ...DEF, ...c }; this._mode = 'heute'; }
  set hass(h) { this._h = h; this.render(); }
  render() {
    const h = this._h, c = this.c;
    const sum = (ids) => [].concat(ids).reduce((a, id) => a + kwh(h, id), 0);
    const MODES = [['heute', 'Heute', 'day'], ['monat', 'Monat', 'month'], ['jahr', 'Jahr', 'year'], ['gesamt', 'Insgesamt', 'total']];
    const idx = Math.max(0, MODES.findIndex((m) => m[0] === this._mode)), per = MODES[idx][2];
    const gen = sum(c[`pv_${per}`]);
    const feed = Math.abs(sum(c[`feed_${per}`]));
    const self = Math.max(0, gen - feed);
    const key = [gen, feed, this._mode].join('|');
    if (key === this._k) return; this._k = key;
    const col = (v, ic, l) => { const mw = v >= 1000; return `<div class="c"><div class="n">${de(mw ? v / 1000 : v)}</div><div class="k">${mw ? 'MWh' : 'kWh'}</div>
      <ha-icon icon="${ic}"></ha-icon><div class="l">${l}</div></div>`; };
    const co2 = (gen * Number(c.co2_factor)) / 1e6; // kWh * g/kWh -> t
    const co2d = co2 < 1 ? 3 : co2 < 100 ? 2 : 1;
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}
      .cols{display:flex;justify-content:space-around;text-align:center;margin:48px 0 6px}
      .n{font:700 clamp(26px,9cqw,42px) 'Roboto Condensed',Roboto,sans-serif;color:#4a4a4a;letter-spacing:-.5px}
      .k{color:${RED};font-size:14px;margin-bottom:18px}
      .c ha-icon{--mdc-icon-size:30px;color:#555}.l{font-size:15px;margin-top:4px;color:#444}
      .co2{text-align:center;margin-top:16px;padding-top:12px;border-top:2px solid #ddd;color:#444;font-size:15px}
      .co2 ha-icon{--mdc-icon-size:20px;color:#4cc22e;vertical-align:-3px;margin-right:4px}
      .co2 b{font:700 22px 'Roboto Condensed',Roboto,sans-serif;color:${RED};margin-right:4px}
      .co2 .src{font-size:11px;color:#999;margin-top:2px}
      ha-card{container-type:inline-size}
      .sw{position:absolute;right:16px;top:14px;display:flex;align-items:center;gap:8px;cursor:pointer;user-select:none}
      .sw .tx{text-align:right;font-size:13px;line-height:20px}
      .sw .on{color:${RED}}.sw .of{color:#555}
      .tg{width:22px;height:80px;border-radius:11px;background:${RED};position:relative}
      .tg:after{content:'';position:absolute;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;top:${2 + idx * 20}px;transition:top .2s}
    </style>
    <ha-card>
      <div class="i" title="Zähler des Wechselrichters für Tag, Monat, Jahr und gesamt. Eigenverbrauch = Erzeugt − Eingespeist. CO₂-Ersparnis = Erzeugt × ${c.co2_factor} g/kWh (Strommix Deutschland 2025, Umweltbundesamt, Schätzwert).">i</div>
      <div class="sw"><div class="tx">${MODES.map((m, i) => `<div data-m="${m[0]}" class="${i === idx ? 'on' : 'of'}">${m[1]}</div>`).join('')}</div><div class="tg"></div></div>
      <div class="t">${c.title}</div>
      <div class="cols">${col(gen, 'mdi:solar-panel-large', 'Erzeugt')}${col(self, 'mdi:home-lightning-bolt-outline', 'Eigenverbrauch')}${col(feed, 'mdi:transmission-tower', 'Eingespeist')}</div>
      <div class="co2"><ha-icon icon="mdi:leaf"></ha-icon><b>${de(co2, co2d)} t</b>CO₂ eingespart<div class="src">Strommix Deutschland 2025 (UBA): ${c.co2_factor} g/kWh</div></div>
    </ha-card>`;
    this.shadowRoot.querySelectorAll('.sw .tx div').forEach((el) => (el.onclick = () => { this._mode = el.dataset.m; this.render(); }));
    this.shadowRoot.querySelector('.tg').onclick = () => { this._mode = MODES[(idx + 1) % MODES.length][0]; this.render(); };
  }
}

/* ---------------- Gemeinsame Diagrammlogik ---------------- */
class RctChartBase extends RctBase {
  connectedCallback() {
    this._ro = this._ro || new ResizeObserver(() => this.draw());
    this._ro.observe(this);
    this._timer = setInterval(() => this.isToday() && this.load(), 5 * 60 * 1000);
  }
  disconnectedCallback() { this._ro?.disconnect(); clearInterval(this._timer); }
  set hass(h) { const first = !this._h; this._h = h; if (first) this.load(); }
  frame(extraNav) {
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}</style><ha-card>
      <div class="sel">${this.c.title}</div>
      <div class="lg"></div><div class="nav">${extraNav}</div>
      <div class="wrap"><div class="plot"><div class="msg">Lade Daten …</div></div><div class="tip"></div></div></ha-card>`;
    this.shadowRoot.querySelectorAll('.nav button').forEach((b) => (b.onclick = () => this.nav(b.dataset.d)));
  }
  legend() {
    const lg = this.shadowRoot.querySelector('.lg');
    lg.innerHTML = this.series.map((s, i) => `<span data-i="${i}" class="${s.hidden ? 'off' : ''}"><i style="background:${s.color}"></i>${s.name}</span>`).join('');
    lg.querySelectorAll('span').forEach((el) => (el.onclick = () => { const s = this.series[el.dataset.i]; s.hidden = !s.hidden; this.legend(); this.draw(); }));
  }
  async stats(ids, start, end, period, types) {
    return this._h.callWS({ type: 'recorder/statistics_during_period', start_time: start.toISOString(), end_time: end.toISOString(),
      statistic_ids: ids, period, types, units: { energy: 'kWh', power: 'kW' } });
  }
  ticks(min, max, n) { const r = []; for (let i = 0; i < n; i++) r.push(min + ((max - min) * i) / (n - 1)); return r; }
  tip(html, x, y) {
    const tp = this.shadowRoot.querySelector('.tip');
    if (!html) { tp.style.display = 'none'; return; }
    tp.innerHTML = html; tp.style.display = 'block';
    const w = this.shadowRoot.querySelector('.wrap').clientWidth;
    tp.style.left = (x + 14 + tp.offsetWidth > w ? x - tp.offsetWidth - 14 : x + 14) + 'px'; tp.style.top = y + 'px';
  }
}

/* ---------------- Tagesverlauf ---------------- */
class RctTagesverlaufCard extends RctChartBase {
  setConfig(c) {
    this.c = { title: 'Auswahl Messungen', height: 360, ...DEF, ...c };
    const d = this.c;
    this.series = (c.series || [
      { name: 'PV Gesamt', entity: d.pv, color: '#d0191e' },
      { name: 'AC Gesamt', entity: d.ac, color: '#f3b9a6', hidden: true },
      { name: 'Verbrauch', entity: d.house, color: '#555555' },
      { name: 'Netz', entity: d.grid, color: '#33b2c5' },
      { name: 'Batterie', entity: d.battery, color: '#17a01a' },
      { name: 'SOC', entity: d.soc, color: '#5a2390', axis: 'soc' },
    ]).map((s) => ({ ...s }));
    this.day = new Date(); this.day.setHours(0, 0, 0, 0);
    this.frame(`<button data-d="-1">‹</button><span class="dt"></span><button data-d="1">›</button><button data-d="0">Heute</button>`);
    this.legend();
  }
  isToday() { const t = new Date(); t.setHours(0, 0, 0, 0); return +t === +this.day; }
  nav(d) {
    if (d === '0') { this.day = new Date(); this.day.setHours(0, 0, 0, 0); }
    else { const n = new Date(this.day); n.setDate(n.getDate() + +d); if (n > new Date()) return; this.day = n; }
    this.load();
  }
  async load() {
    if (!this._h) return;
    const s = this.day, e = new Date(s); e.setDate(e.getDate() + 1);
    this.shadowRoot.querySelector('.dt').textContent = s.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
    const ids = this.series.map((x) => x.entity);
    try {
      let r = await this.stats(ids, s, e, '5minute', ['mean']);
      if (!Object.values(r).some((a) => a.length)) r = await this.stats(ids, s, e, 'hour', ['mean']);
      this.data = this.series.map((x) => (r[x.entity] || []).filter((p) => p.mean != null)
        .map((p) => [ts(p.start), p.mean]));
    } catch (err) { this.data = null; this.err = err.message; }
    this.draw();
  }
  draw() {
    const plot = this.shadowRoot.querySelector('.plot');
    if (!plot || !this.data) { if (plot && this.err) plot.innerHTML = `<div class="msg">${this.err}</div>`; return; }
    const W = Math.max(300, plot.clientWidth || this.clientWidth - 40), Hh = this.c.height;
    const m = { l: 52, r: 52, t: 10, b: 30 }, pw = W - m.l - m.r, ph = Hh - m.t - m.b;
    const vis = this.series.map((s, i) => ({ s, d: this.data[i] })).filter((x) => !x.s.hidden && x.d.length);
    if (!this.data.some((d) => d.length)) { plot.innerHTML = '<div class="msg">Keine Daten für diesen Tag</div>'; return; }
    const t0 = +this.day, last = Math.max(...this.data.flat().map((p) => p[0])) + 5 * 60000;
    const t1 = this.isToday() ? Math.max(last, t0 + 3600000) : t0 + 86400000;
    const pow = vis.filter((x) => x.s.axis !== 'soc').flatMap((x) => x.d.map((p) => p[1]));
    let lo = Math.min(0, ...pow), hi = Math.max(0.5, ...pow); const sp = (hi - lo) * 0.04; lo -= lo < 0 ? sp : 0; hi += sp;
    const X = (t) => m.l + ((t - t0) / (t1 - t0)) * pw, Y = (v) => m.t + ((hi - v) / (hi - lo)) * ph, S = (v) => m.t + ((100 - v) / 100) * ph;
    let g = '';
    this.ticks(lo, hi, 9).forEach((v) => { g += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#e8e8e8"/>
      <text x="${m.l - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="#333">${v.toFixed(2)}</text>`; });
    for (let p = 0; p <= 100; p += 10) g += `<text x="${W - m.r + 6}" y="${S(p) + 4}" font-size="11" fill="#333">${p}</text>`;
    const hrs = (t1 - t0) / 3600000, step = Math.max(1, Math.ceil((hrs * 52) / pw));
    for (let hh = 0; hh <= hrs; hh += step) g += `<text x="${X(t0 + hh * 3600000)}" y="${Hh - 8}" text-anchor="middle" font-size="11" fill="#333">${pad(hh % 24)}:00</text>`;
    g += `<line x1="${m.l}" x2="${W - m.r}" y1="${m.t + ph}" y2="${m.t + ph}" stroke="#ccc"/>`;
    g += `<text transform="translate(14 ${m.t + ph / 2}) rotate(-90)" text-anchor="middle" font-size="12" font-weight="700">kW</text>`;
    g += `<text transform="translate(${W - 10} ${m.t + ph / 2}) rotate(90)" text-anchor="middle" font-size="12" font-weight="700">SOC (%)</text>`;
    vis.forEach(({ s, d }) => {
      if (s.axis === 'soc') { g += `<polyline points="${d.map((p) => `${X(p[0])},${S(p[1])}`).join(' ')}" fill="none" stroke="${s.color}" stroke-width="2" opacity=".75"/>`; return; }
      const pts = d.map((p) => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' L');
      g += `<path d="M${X(d[0][0])},${Y(0)} L${pts} L${X(d[d.length - 1][0])},${Y(0)} Z" fill="${s.color}" fill-opacity=".6" stroke="${s.color}" stroke-width="1.6" stroke-linejoin="round"/>`;
    });
    plot.innerHTML = `<svg width="${W}" height="${Hh}">${g}<line class="cur" y1="${m.t}" y2="${m.t + ph}" stroke="#888" stroke-dasharray="3 3" visibility="hidden"/>
      <rect x="${m.l}" y="${m.t}" width="${pw}" height="${ph}" fill="transparent"/></svg>`;
    const cur = plot.querySelector('.cur'), rect = plot.querySelector('rect');
    rect.onmousemove = (ev) => {
      const bx = ev.clientX - rect.ownerSVGElement.getBoundingClientRect().left, t = t0 + ((bx - m.l) / pw) * (t1 - t0);
      cur.setAttribute('x1', bx); cur.setAttribute('x2', bx); cur.setAttribute('visibility', 'visible');
      const tm = new Date(t);
      const rows = vis.map(({ s, d }) => {
        let best = d[0]; for (const p of d) if (Math.abs(p[0] - t) < Math.abs(best[0] - t)) best = p;
        return `<div><span style="color:${s.color}">●</span> ${s.name}: <b style="display:inline">${s.axis === 'soc' ? de(best[1], 1) + ' %' : de(best[1]) + ' kW'}</b></div>`;
      }).join('');
      this.tip(`<b>${pad(tm.getHours())}:${pad(tm.getMinutes())} Uhr</b>${rows}`, bx, 10);
    };
    rect.onmouseleave = () => { cur.setAttribute('visibility', 'hidden'); this.tip(); };
  }
}

/* ---------------- Monat / Jahr / Gesamt mit Vergleich ---------------- */
const MON_CSS = `
.nav{flex-wrap:wrap}
.seg{display:inline-flex;border:1px solid #ccc;border-radius:14px;overflow:hidden}
.nav .seg button{border:none;border-radius:0;padding:2px 12px}
.nav .seg button.on{background:${RED};color:#fff}
.pn{display:inline-flex;align-items:center;gap:10px}
.cmp{border:1px solid #ccc;border-radius:14px;padding:3px 8px;background:#fff;color:#555;font-size:14px;cursor:pointer}
.sum{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 22px;font-size:13px;color:#555;margin-top:6px}
.sum .h{width:100%;text-align:center;color:#999;font-size:12px}
.sum b{color:#333}.up{color:#2e9d2e}.down{color:${RED}}
`;
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
class RctMonatCard extends RctChartBase {
  setConfig(c) {
    this.c = { title: 'Auswahl Messungen', height: 380, ...DEF, ...c };
    const d = this.c;
    this.series = (c.series || [
      { key: 'pv', name: 'PV Erzeugung', stat: d.pv_total, color: '#e06666' },
      { key: 'ac', name: 'AC Erzeugung', stat: d.ac_total, color: '#f6c3b2', hidden: true },
      { key: 'cons', name: 'Verbrauch', stat: d.cons_total, color: '#9a9a9a', hidden: true },
      { key: 'self', name: 'Eigenverbrauch', calc: 'self', color: '#f1d96a', hidden: true },
      { key: 'feed', name: 'Netzeinspeisung', stat: d.feed_total, color: '#22a422' },
      { key: 'imp', name: 'Netzbezug', stat: d.import_total, color: '#7cd3e2', hidden: true },
    ]).map((s) => ({ ...s }));
    this.range = this.range || c.range || 'monat';
    this.cmp = this.cmp || c.compare || 'aus';
    if (!this.ref) { this.ref = new Date(); this.ref.setDate(1); this.ref.setHours(0, 0, 0, 0); }
    this.frame(`<span class="seg">${[['monat', 'Monat'], ['jahr', 'Jahr'], ['gesamt', 'Gesamt']].map(([k, l]) => `<button data-r="${k}">${l}</button>`).join('')}</span>
      <span class="pn"><button data-d="-1">‹</button><span class="dt"></span><button data-d="1">›</button></span>
      <select class="cmp"><option value="aus">Kein Vergleich</option><option value="vorperiode">Vorperiode</option><option value="vorjahr">Vorjahr</option></select>`);
    const sr = this.shadowRoot;
    sr.querySelector('style').textContent += MON_CSS;
    sr.querySelector('.wrap').insertAdjacentHTML('afterend', '<div class="sum"></div>');
    sr.querySelectorAll('.seg button').forEach((b) => (b.onclick = () => { this.range = b.dataset.r; this.load(); }));
    sr.querySelector('.cmp').onchange = (e) => { this.cmp = e.target.value; this.load(); };
    this.legend();
  }
  isToday() {
    const n = new Date();
    if (this.range === 'gesamt') return true;
    if (this.range === 'jahr') return n.getFullYear() === this.ref.getFullYear();
    return n.getFullYear() === this.ref.getFullYear() && n.getMonth() === this.ref.getMonth();
  }
  nav(d) {
    const n = new Date(this.ref);
    if (this.range === 'jahr') n.setFullYear(n.getFullYear() + +d); else n.setMonth(n.getMonth() + +d);
    if (n > new Date()) return;
    this.ref = n; this.load();
  }
  spec(base) {
    const y = base.getFullYear(), m = base.getMonth();
    if (this.range === 'jahr') return { s: new Date(y, 0, 1), e: new Date(y + 1, 0, 1), period: 'month', n: 12,
      idx: (t) => new Date(t).getMonth(), label: (i) => MONATE[i].slice(0, 3), long: (i) => `${MONATE[i]} ${y}`, title: `${y}` };
    if (this.range === 'gesamt') { const ny = new Date().getFullYear(); return { s: new Date(2000, 0, 1), e: new Date(ny + 1, 0, 1), period: 'month', y0: 2000, n: ny - 1999,
      idx: (t) => new Date(t).getFullYear() - 2000, label: (i) => `${2000 + i}`, long: (i) => `${2000 + i}`, title: 'Alle Jahre' }; }
    const e = new Date(y, m + 1, 1), n = Math.round((e - new Date(y, m, 1)) / 86400000);
    return { s: new Date(y, m, 1), e, period: 'day', n, idx: (t) => new Date(t).getDate() - 1,
      label: (i) => `${pad(i + 1)}.${pad(m + 1)}.${y}`, long: (i) => `${pad(i + 1)}.${pad(m + 1)}.${y}`, title: `${MONATE[m]} ${y}` };
  }
  cmpBase() {
    if (this.range === 'gesamt' || this.cmp === 'aus') return null;
    const b = new Date(this.ref);
    if (this.cmp === 'vorjahr' || this.range === 'jahr') b.setFullYear(b.getFullYear() - 1); else b.setMonth(b.getMonth() - 1);
    return b;
  }
  async fetch(sp) {
    const feed = this.series.find((x) => x.key === 'feed')?.stat || this.c.feed_total;
    const ids = [...new Set([...this.series.filter((x) => x.stat).map((x) => x.stat), this.c.pv_total, feed])];
    const r = await this.stats(ids, sp.s, sp.e, sp.period, ['change']);
    const per = (id) => { const a = new Array(sp.n).fill(null);
      (r[id] || []).forEach((p) => { const i = sp.idx(ts(p.start)); if (i >= 0 && i < sp.n && p.change != null) a[i] = (a[i] || 0) + p.change; }); return a; };
    const pv = per(this.c.pv_total), fd = per(feed);
    return this.series.map((x) => (x.calc === 'self' ? pv.map((v, i) => (v == null ? null : Math.max(0, v - (fd[i] || 0)))) : per(x.stat)));
  }
  async load() {
    if (!this._h) return;
    const sr = this.shadowRoot;
    sr.querySelectorAll('.seg button').forEach((b) => b.classList.toggle('on', b.dataset.r === this.range));
    const sel = sr.querySelector('.cmp');
    sel.style.display = this.range === 'gesamt' ? 'none' : '';
    sel.querySelector('[value=vorperiode]').disabled = this.range === 'jahr';
    if (this.range === 'jahr' && this.cmp === 'vorperiode') this.cmp = 'vorjahr';
    sel.value = this.cmp;
    sr.querySelector('.pn').style.visibility = this.range === 'gesamt' ? 'hidden' : '';
    let sp = this.spec(this.ref);
    sr.querySelector('.dt').textContent = sp.title;
    const cb = this.cmpBase(), csp = cb ? this.spec(cb) : null;
    const req = (this._req = (this._req || 0) + 1);
    try {
      let [data, cdata] = await Promise.all([this.fetch(sp), csp ? this.fetch(csp) : null]);
      if (req !== this._req) return;
      if (this.range === 'gesamt') { // ab dem ersten Jahr mit Daten
        let f = 0; while (f < sp.n - 1 && data.every((a) => !a[f])) f++;
        const y0 = 2000 + f, n = sp.n - f;
        data = data.map((a) => a.slice(f));
        sp = { ...sp, n, label: (i) => `${y0 + i}`, long: (i) => `${y0 + i}` };
      }
      Object.assign(this, { sp, csp, data, cdata, err: null });
    } catch (err) { if (req !== this._req) return; this.data = null; this.err = err.message; }
    this.draw();
  }
  draw() {
    const plot = this.shadowRoot.querySelector('.plot'), sum = this.shadowRoot.querySelector('.sum');
    if (!plot || !this.data) { if (plot && this.err) plot.innerHTML = `<div class="msg">${this.err}</div>`; return; }
    const sp = this.sp, cd = this.cdata, n = sp.n;
    const W = Math.max(300, plot.clientWidth || this.clientWidth - 40), Hh = this.c.height;
    const rot = this.range === 'monat';
    const m = { l: 56, r: 12, t: 10, b: rot ? 72 : 30 }, pw = W - m.l - m.r, ph = Hh - m.t - m.b;
    const vis = this.series.map((s, i) => ({ s, d: this.data[i], c: cd ? cd[i] : null })).filter((x) => !x.s.hidden);
    const mx = Math.max(1, ...vis.flatMap((x) => [...x.d, ...(x.c || [])].filter((v) => v != null)));
    const step = mx > 2000 ? 500 : mx > 200 ? 50 : 5, hi = Math.ceil((mx * 1.12) / step) * step, Y = (v) => m.t + ((hi - v) / hi) * ph;
    const slots = vis.length * (cd ? 2 : 1), gw = pw / n, bw = (gw * 0.76) / Math.max(1, slots);
    let g = '';
    this.ticks(0, hi, 6).forEach((v) => { g += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#e8e8e8"/>
      <text x="${m.l - 8}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="#333">${hi >= 1000 ? de(v, 0) : v.toFixed(2)}</text>`; });
    g += `<text transform="translate(14 ${m.t + ph / 2}) rotate(-90)" text-anchor="middle" font-size="12" font-weight="700">kWh</text>`;
    const bar = (x, v, col, ghost) => (v == null ? '' : `<rect x="${x}" y="${Y(Math.max(0, v))}" width="${Math.max(1, bw - 1)}" height="${Math.max(0, Y(0) - Y(Math.max(0, v)))}" fill="${col}" fill-opacity="${ghost ? 0.22 : 0.7}" stroke="${col}"${ghost ? ' stroke-dasharray="3 2"' : ''}/>`);
    for (let i = 0; i < n; i++) {
      const cx = m.l + gw * (i + 0.5); let x = cx - (bw * slots) / 2;
      vis.forEach(({ s, d, c }) => { if (cd) { g += bar(x, c[i], s.color, true); x += bw; } g += bar(x, d[i], s.color, false); x += bw; });
      if (rot) { if (gw > 14 || i % 2 === 0) g += `<text transform="translate(${cx + 4} ${m.t + ph + 10}) rotate(-45)" text-anchor="end" font-size="11" fill="#333">${sp.label(i)}</text>`; }
      else g += `<text x="${cx}" y="${m.t + ph + 18}" text-anchor="middle" font-size="12" fill="#333">${sp.label(i)}</text>`;
      g += `<line x1="${cx}" x2="${cx}" y1="${m.t + ph}" y2="${m.t + ph + 4}" stroke="#ccc"/>`;
    }
    g += `<line x1="${m.l}" x2="${W - m.r}" y1="${m.t + ph}" y2="${m.t + ph}" stroke="#ccc"/>`;
    plot.innerHTML = `<svg width="${W}" height="${Hh}">${g}<rect class="hv" x="${m.l}" y="${m.t}" width="${pw}" height="${ph}" fill="transparent"/></svg>`;
    const e2 = (v) => (v >= 1000 ? `${de(v / 1000)} MWh` : `${de(v)} kWh`);
    const delta = (a, b) => { if (!b) return ''; const p = ((a - b) / b) * 100; return ` <span class="${p >= 0 ? 'up' : 'down'}">${p >= 0 ? '+' : '−'}${de(Math.abs(p), 0)} %</span>`; };
    const hv = plot.querySelector('.hv');
    hv.onmousemove = (ev) => {
      const bx = ev.clientX - hv.ownerSVGElement.getBoundingClientRect().left;
      const i = Math.min(n - 1, Math.max(0, Math.floor((bx - m.l) / gw)));
      const rows = vis.map(({ s, d, c }) => `<div><span style="color:${s.color}">●</span> ${s.name}: <b style="display:inline">${d[i] == null ? '–' : e2(d[i])}</b>${
        cd ? ` <span style="color:#999">(${this.csp.long(i)}: ${c[i] == null ? '–' : e2(c[i])})</span>${d[i] != null && c[i] != null ? delta(d[i], c[i]) : ''}` : ''}</div>`).join('');
      this.tip(`<b>${sp.long(i)}</b>${rows}`, bx, 10);
    };
    hv.onmouseleave = () => this.tip();
    // Summen (bei laufendem Zeitraum Vergleich nur bis zum gleichen Tag/Monat)
    const now = new Date();
    const lim = cd && this.isToday() ? (this.range === 'jahr' ? now.getMonth() + 1 : now.getDate()) : n;
    const tot = (a, k = n) => a.slice(0, k).reduce((x, v) => x + (v || 0), 0);
    const head = cd ? `<div class="h">Vergleich: ${this.csp.title}${lim < n ? ` (bis ${this.range === 'jahr' ? MONATE[lim - 1] : `zum ${lim}.`})` : ''} · hell gestrichelt</div>` : '';
    sum.innerHTML = head + vis.map(({ s, d, c }) => `<span><span style="color:${s.color}">●</span> ${s.name}: <b>${e2(tot(d))}</b>${
      cd ? ` <span style="color:#999">vs. ${e2(tot(c, lim))}</span>${delta(tot(d), tot(c, lim))}` : ''}</span>`).join('');
  }
}

const reg = (tag, cls, name) => {
  if (!customElements.get(tag)) customElements.define(tag, cls);
  window.customCards = window.customCards || [];
  if (!window.customCards.some((c) => c.type === tag)) window.customCards.push({ type: tag, name, description: 'Hatz Power Portal for RCT' });
};
reg('rct-energiefluss-card', RctEnergieflussCard, 'Hatz Energiefluss');
reg('rct-uebersicht-card', RctUebersichtCard, 'Hatz Übersicht');
reg('rct-tagesverlauf-card', RctTagesverlaufCard, 'Hatz Tagesverlauf');
reg('rct-monat-card', RctMonatCard, 'Hatz Monatswerte');
