const tests = [
  { id: "smoke", title: "Smoke", detail: "Cek alur dasar dengan 5 VU", icon: "M3 12h4l3-6 4 12 3-6h4" },
  { id: "floor", title: "Floor", detail: "Referensi latensi dengan 1 VU", icon: "M3 19h18M5 15h14" },
  { id: "stress", title: "Stress", detail: "Probe 900 hingga 2.000 VU", icon: "M3 19h5v-5h6V9h7M17 5l4 4-4 4" },
  { id: "load", title: "Load", detail: "750 VU selama 30 menit", icon: "M5 19v-5m7 5V9m7 10V4" },
  { id: "soak", title: "Soak", detail: "750 VU selama 3 jam", icon: "M12 8v4l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" },
  { id: "spike", title: "Spike", detail: "Lonjakan dari 500 ke 2.000 VU", icon: "m13 3-8 11h6l-1 7 9-11h-6l1-7Z" },
];

const list = document.querySelector("#report-list");
const status = document.querySelector("#version-status");
const versions = document.querySelector(".segmented");

function icon(path) {
  return `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="${path}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function showReports() {
  const version = versions.querySelector("input:checked").value;
  const available = window.nerdiusReports?.[version] ?? {};

  list.replaceChildren(...tests.map(({ id, title, detail, icon: path }) => {
    const report = available[id];
    const item = document.createElement("li");
    const row = document.createElement(report ? "a" : "div");
    const action = report?.format === "collection" ? "Lihat semua run"
      : report ? "Grafik" : "Belum tersedia";

    row.className = report ? "report-row" : "report-row pending";
    row.innerHTML = `<span class="test-icon">${icon(path)}</span>
      <span><span class="test-name">${title}</span><span class="test-meta">${detail}</span></span>
      <span class="report-action">${action}${report ? icon("m10 6 6 6-6 6") : ""}</span>`;
    if (report) {
      row.href = report.url;
      row.setAttribute("aria-label", `${title} ${version}, buka ${action.toLowerCase()}`);
    }
    item.append(row);
    return item;
  }));

  const count = Object.keys(available).length;
  const label = version === "before" ? "Sebelum optimasi" : "Sesudah optimasi";
  status.textContent = `${label} · ${count} dari ${tests.length} laporan tersedia`;
}

versions.addEventListener("change", () => {
  history.replaceState(null, "", `#${versions.querySelector("input:checked").value}`);
  showReports();
  list.classList.add("updated");
});
function restoreVersion() {
  const version = location.hash.slice(1);
  if (version === "before" || version === "after") {
    versions.querySelector(`input[value="${version}"]`).checked = true;
  }
  showReports();
}

window.addEventListener("pageshow", restoreVersion);
window.addEventListener("hashchange", restoreVersion);
restoreVersion();
