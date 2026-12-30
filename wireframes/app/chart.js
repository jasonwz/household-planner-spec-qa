// One chart for every screen: lines or stacked areas by year, with phase bands, marks and a tooltip.
'use strict';

(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const make = (tag, attrs, parent, text) => {
    const node = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    parent?.append(node);
    return node;
  };

  function axis(max) {
    const rough = max / 4 || 1;
    const power = 10 ** Math.floor(Math.log10(rough));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= rough);
    const top = Math.ceil(max / step) * step || step;
    return { top, ticks: Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step) };
  }
  App.axis = axis;

  /**
   * spec: { label, years, ageText(i), series: [{ name, color, values, dash, width }],
   *         stack: [{ name, color, values, hatch }], outline: name, bands: [{ name, from, to }],
   *         marks: [{ year, text, kind }], tipTitle(i), testid }
   */
  App.drawChart = (box, spec) => {
    const width = Math.max(box.clientWidth, 280);
    const narrow = width < 520;
    const height = spec.height ?? (narrow ? 260 : 300);
    const n = spec.years.length;
    const left = 46;
    const right = 10;
    const bottom = 34;
    const x = (i) => left + (i / (n - 1)) * (width - left - right);
    const index = (year) => spec.years.indexOf(year);

    // Mark labels go on as many rows as it takes for none to overlap.
    const rows = [];
    const marks = (spec.marks ?? [])
      .filter((mark) => index(mark.year) >= 0)
      .sort((a, b) => a.year - b.year)
      .map((mark) => {
        const at = x(index(mark.year));
        const length = mark.text.length * 6.6 + 6;
        const flip = at + length > width;
        const from = flip ? at - length : at;
        let row = rows.findIndex((end) => from > end + 4);
        if (row < 0) row = rows.length;
        rows[row] = from + length;
        return { ...mark, at, row, flip };
      });
    const bandRow = spec.bands?.length ? 18 : 0;
    const top = bandRow + rows.length * 14 + 8;

    const stacks = [];
    let base = spec.years.map(() => 0);
    for (const layer of spec.stack ?? []) {
      const upper = base.map((value, i) => value + layer.values[i]);
      stacks.push({ ...layer, lower: base, upper });
      base = upper;
    }
    const highest = Math.max(1, ...base, ...(spec.series ?? []).flatMap((s) => s.values));
    const { top: max, ticks } = axis(highest);
    const y = (value) => top + (1 - value / max) * (height - top - bottom);
    const path = (values) => values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');

    box.textContent = '';
    const svg = make('svg', { viewBox: `0 0 ${width} ${height}`, height, role: 'img', 'aria-label': spec.label, tabindex: 0 }, box);
    const defs = make('defs', {}, svg);
    const hatch = make('pattern', { id: 'hatch', width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    make('rect', { width: 6, height: 6, fill: '#fcebec' }, hatch);
    make('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: '#a4232b', 'stroke-width': 2 }, hatch);

    // Phase bands, labelled with names when they all fit and numbers when they don't.
    const labels = [];
    (spec.bands ?? []).forEach((band, i) => {
      const a = Math.max(0, index(band.from));
      const b = index(band.to) < 0 ? n - 1 : index(band.to);
      const x1 = x(a);
      const x2 = Math.min(x(b + 1), width - right);
      make('rect', { x: x1, y: bandRow, width: Math.max(0, x2 - x1), height: height - bottom - bandRow, fill: i % 2 ? '#eef2f1' : '#f7f9f8' }, svg);
      const text = make('text', { x: (x1 + x2) / 2, y: 12, 'text-anchor': 'middle', class: 'strong' }, svg, band.name);
      labels.push({ text, room: x2 - x1 - 6, number: i + 1 });
    });
    if (labels.some((l) => l.text.getComputedTextLength() > l.room)) {
      for (const l of labels) l.text.textContent = l.number;
    }

    for (const tick of ticks) {
      make('line', { x1: left, x2: width - right, y1: y(tick), y2: y(tick), stroke: '#dde3e2' }, svg);
      make('text', { x: left - 5, y: y(tick) + 4, 'text-anchor': 'end' }, svg, App.short(tick));
    }
    const every = [1, 2, 5, 10, 20].find((step) => (step / (n - 1)) * (width - left - right) >= 48) ?? 20;
    for (let i = 0; i < n; i += every) {
      make('text', { x: x(i), y: height - 19, 'text-anchor': i ? 'middle' : 'start' }, svg, spec.years[i]);
      if (spec.ageText) make('text', { x: x(i), y: height - 5, 'text-anchor': i ? 'middle' : 'start' }, svg, spec.ageText(i));
    }

    for (const layer of stacks) {
      const back = [...layer.lower.keys()].reverse().map((i) => `L${x(i).toFixed(1)} ${y(layer.lower[i]).toFixed(1)}`).join('');
      make('path', { d: `${path(layer.upper)}${back}Z`, fill: layer.hatch ? 'url(#hatch)' : layer.color, 'fill-opacity': layer.hatch ? 1 : 0.82, stroke: '#fff', 'stroke-width': 1 }, svg);
    }
    if (spec.outline) make('path', { d: path(base), fill: 'none', stroke: '#17262b', 'stroke-width': 2 }, svg);
    for (const series of spec.series ?? []) {
      make('path', { d: path(series.values), fill: 'none', stroke: series.color, 'stroke-width': series.width ?? 2.5, 'stroke-dasharray': series.dash ?? 'none', 'stroke-linejoin': 'round' }, svg);
    }

    for (const mark of marks) {
      const yText = bandRow + 12 + mark.row * 14;
      const color = mark.kind === 'short' ? '#a4232b' : '#52636a';
      make('line', { x1: mark.at, x2: mark.at, y1: yText - 8, y2: height - bottom, stroke: color, 'stroke-width': mark.kind === 'short' ? 2 : 1.2, 'stroke-dasharray': mark.kind === 'life' ? '2 3' : mark.kind === 'short' ? 'none' : '5 3' }, svg);
      make('text', { x: mark.at + (mark.flip ? -4 : 4), y: yText, 'text-anchor': mark.flip ? 'end' : 'start', class: `halo ${mark.kind === 'short' ? 'bad' : ''}` }, svg, mark.text);
    }

    // Tooltip by pointer or arrow keys.
    const cross = make('line', { y1: top, y2: height - bottom, stroke: '#17262b', 'stroke-width': 1, visibility: 'hidden' }, svg);
    const tip = document.createElement('div');
    tip.className = 'tooltip';
    tip.hidden = true;
    tip.dataset.testid = `${spec.testid}-tooltip`;
    box.append(tip);
    let at = -1; // The first arrow press shows the first year.
    const all = [...(spec.series ?? []), ...stacks];
    const show = (i) => {
      at = Math.max(0, Math.min(n - 1, i));
      cross.setAttribute('x1', x(at));
      cross.setAttribute('x2', x(at));
      cross.setAttribute('visibility', 'visible');
      tip.hidden = false;
      tip.innerHTML = `<strong>${App.esc(spec.tipTitle(at))}</strong>${all
        .filter((s) => !s.hatch || s.values[at] > 0)
        .map((s) => `<span><i style="background:${s.color}"></i>${s.name} <b>${App.money(s.values[at])}</b></span>`)
        .join('')}`;
      const scale = box.clientWidth / width;
      const place = x(at) * scale;
      tip.style.left = `${Math.min(Math.max(0, place + 10), box.clientWidth - tip.offsetWidth)}px`;
      if (place + 10 + tip.offsetWidth > box.clientWidth) tip.style.left = `${Math.max(0, place - tip.offsetWidth - 10)}px`;
      tip.style.top = `${top}px`;
    };
    const hide = () => {
      tip.hidden = true;
      cross.setAttribute('visibility', 'hidden');
    };
    svg.addEventListener('pointermove', (event) => {
      const rect = svg.getBoundingClientRect();
      const px = ((event.clientX - rect.left) / rect.width) * width;
      show(Math.round(((px - left) / (width - left - right)) * (n - 1)));
    });
    svg.addEventListener('pointerleave', hide);
    svg.addEventListener('blur', hide);
    svg.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      show(at + (event.key === 'ArrowRight' ? 1 : -1));
    });
  };

  App.legend = (items) =>
    `<div class="legend" data-testid="chart-legend">${items
      .map(([name, color, kind]) => `<span><i class="${kind ?? ''}" style="--c:${color}"></i>${name}</span>`)
      .join('')}</div>`;
})();
