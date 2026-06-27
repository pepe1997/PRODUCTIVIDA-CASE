const nf = new Intl.NumberFormat("es-PE", { maximumFractionDigits: 2 });
const colors = ["#0f766e", "#2563eb", "#d97706", "#7c3aed", "#b42318", "#0891b2"];

const fmt = (value) => nf.format(Number(value || 0));
const pct = (value) => `${fmt(value)}%`;

function dateLabel(value) {
  if (!value) return "";
  return new Date(value).toLocaleString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function table(rows, columns) {
  return `
    <table>
      <thead><tr>${columns.map((c) => `<th>${c.label}</th>`).join("")}</tr></thead>
      <tbody>
        ${rows.map((r) => `
          <tr>${columns.map((c) => `<td>${c.format ? c.format(r[c.key], r) : r[c.key]}</td>`).join("")}</tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

function labelBox(ctx, text, x, y) {
  ctx.font = "700 12px Segoe UI, Arial";
  const width = ctx.measureText(text).width + 12;
  const height = 22;
  const left = x - width / 2;
  const top = Math.max(4, y - 34);
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#b9c4d2";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(left, top, width, height, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#17202b";
  ctx.fillText(text, left + 6, top + 15);
}

function drawLine(canvas, labels, series, options = {}) {
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);

  const pad = { left: 58, right: 26, top: 44, bottom: 42 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const maxVal = Math.max(1, ...series.flatMap((s) => s.values));
  const topVal = Math.ceil(maxVal / 100) * 100;

  ctx.font = "12px Segoe UI, Arial";
  ctx.strokeStyle = "#dce3ed";
  ctx.fillStyle = "#66768a";
  ctx.lineWidth = 1;

  for (let i = 0; i <= 4; i += 1) {
    const y = pad.top + (plotH * i) / 4;
    const val = topVal - (topVal * i) / 4;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillText(fmt(val), 8, y + 4);
  }

  labels.forEach((label, i) => {
    const x = pad.left + (labels.length === 1 ? 0 : (plotW * i) / (labels.length - 1));
    ctx.fillText(label, x - 14, height - 14);
  });

  series.forEach((s) => {
    ctx.strokeStyle = s.color;
    ctx.fillStyle = s.color;
    ctx.lineWidth = options.bold ? 4 : 2;
    ctx.beginPath();
    s.values.forEach((v, i) => {
      const x = pad.left + (labels.length === 1 ? 0 : (plotW * i) / (labels.length - 1));
      const y = pad.top + plotH - (Number(v || 0) / topVal) * plotH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    s.values.forEach((v, i) => {
      const x = pad.left + (labels.length === 1 ? 0 : (plotW * i) / (labels.length - 1));
      const y = pad.top + plotH - (Number(v || 0) / topVal) * plotH;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(x, y, options.bold ? 5 : 4, 0, Math.PI * 2);
      ctx.fill();
      if (options.showPointLabels) labelBox(ctx, fmt(v), x, y);
    });
  });
}

function drawBar(canvas, labels, values, color = "#0f766e") {
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);

  const pad = { left: 54, right: 20, top: 24, bottom: 60 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const maxVal = Math.max(1, ...values);
  const topVal = Math.ceil(maxVal / 50) * 50;

  ctx.font = "12px Segoe UI, Arial";
  ctx.strokeStyle = "#dce3ed";
  ctx.fillStyle = "#66768a";

  for (let i = 0; i <= 4; i += 1) {
    const y = pad.top + (plotH * i) / 4;
    const val = topVal - (topVal * i) / 4;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillText(fmt(val), 8, y + 4);
  }

  const gap = 18;
  const barW = Math.max(22, (plotW - gap * (labels.length - 1)) / labels.length);
  values.forEach((v, i) => {
    const x = pad.left + i * (barW + gap);
    const h = (Number(v || 0) / topVal) * plotH;
    const y = pad.top + plotH - h;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, barW, h);
    ctx.fillStyle = "#66768a";
    ctx.save();
    ctx.translate(x + barW / 2 - 3, height - 14);
    ctx.rotate(-Math.PI / 8);
    ctx.fillText(labels[i], -24, 0);
    ctx.restore();
  });
}

function renderKpis(data) {
  const k = data.kpis;
  document.querySelector("#cutoffBox").textContent = `Fecha y hora: ${dateLabel(k.corte)}`;

  document.querySelector("#kpiGrid").innerHTML = [
    ["Total pickado", k.pick_bultos],
    ["Pendiente", k.pendiente_activo_bultos],
    ["Usuarios pick", k.usuarios],
  ].map(([label, value]) => `
    <div class="kpi">
      <div class="label">${label}</div>
      <div class="value">${fmt(value)}</div>
    </div>
  `).join("");
}

function renderCharts(data) {
  const labels = data.hourly.map((r) => r.HoraLabel);
  drawLine(
    document.querySelector("#hourlyChart"),
    labels,
    [{ name: "Bultos", color: "#0f766e", values: data.hourly.map((r) => Number(r.bultos || 0)) }],
    { bold: true, showPointLabels: true },
  );

  drawBar(
    document.querySelector("#userAvgChart"),
    data.user_summary.map((r) => r["Usua Pick"]),
    data.user_summary.map((r) => Number(r.prom_bultos_hora || 0)),
  );

  const users = data.user_summary.map((r) => r["Usua Pick"]);
  const byUserHour = Object.fromEntries(data.user_hourly.map((r) => [`${r["Usua Pick"]}|${r.HoraLabel}`, r.bultos]));
  const series = users.map((u, idx) => ({
    name: u,
    color: colors[idx % colors.length],
    values: labels.map((h) => Number(byUserHour[`${u}|${h}`] || 0)),
  }));
  document.querySelector("#userLegend").innerHTML = series.map((s) => `<span style="--c:${s.color}">${s.name}</span>`).join("");
  drawLine(document.querySelector("#userHourlyChart"), labels, series);
}

function renderTables(data) {
  document.querySelector("#waveTable").innerHTML = table(data.waves, [
    { key: "Numero Ejecuc", label: "Ola" },
    { key: "plan_bultos", label: "Plan", format: fmt },
    { key: "pick_bultos", label: "Pick", format: fmt },
    { key: "avance_pick_pct", label: "Avance", format: (v) => `<span class="pill">${pct(v)}</span>` },
    { key: "drop_terminado", label: "Drop Term.", format: fmt },
    { key: "drop_asignado", label: "Drop Asig.", format: fmt },
  ]);

  document.querySelector("#userTable").innerHTML = table(data.user_summary, [
    { key: "Usua Pick", label: "Usuario" },
    { key: "bultos", label: "Bultos", format: fmt },
    { key: "horas_activas", label: "Hrs", format: fmt },
    { key: "prom_bultos_hora", label: "Bultos/H", format: fmt },
    { key: "lineas", label: "Lineas", format: fmt },
    { key: "tareas", label: "Tareas", format: fmt },
  ]);

  document.querySelector("#hourTable").innerHTML = table(data.hourly, [
    { key: "HoraLabel", label: "Hora" },
    { key: "bultos", label: "Bultos", format: fmt },
    { key: "unidades", label: "Unidades", format: fmt },
    { key: "lineas", label: "Lineas", format: fmt },
    { key: "tareas", label: "Tareas", format: fmt },
    { key: "usuarios", label: "Usuarios", format: fmt },
  ]);

  document.querySelector("#aisleTable").innerHTML = table(data.aisles || [], [
    { key: "Pasillo", label: "Pasillo" },
    { key: "plan_bultos", label: "Plan", format: fmt },
    { key: "pick_bultos", label: "Pickado", format: fmt },
    { key: "pendiente_bultos", label: "Pendiente", format: fmt },
    { key: "avance_pct", label: "Avance", format: (v) => `<span class="pill">${pct(v)}</span>` },
    { key: "usuarios", label: "Usuarios", format: fmt },
    { key: "tareas", label: "Tareas", format: fmt },
    { key: "pick_lineas", label: "Lineas", format: fmt },
    { key: "pick_unidades", label: "Unidades", format: fmt },
  ]);
}

function render(data) {
  renderKpis(data);
  renderTables(data);
  renderCharts(data);
  window.addEventListener("resize", () => renderCharts(data));
}

render(window.DASHBOARD_DATA);
