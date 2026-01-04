const GOOGLE_SHEET_URL = "https://script.google.com/macros/s/AKfycbx7VjGGOE5v53Ri7J-Unbyfmr57TPwoTMe_qHKZVsVSr5bFnndle0I3cOlIpkiw3igyBw/exec";

const fields = [
  { key: "company", label: "Company Name" },
  { key: "title", label: "Job Title" },
  { key: "location", label: "Location" },
  { key: "description", label: "Job Description" },
  { key: "salary", label: "Salary / Compensation" }
];

let currentIndex = 0;
let captured = {};
let banner;
let form;

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === "startCapture") startFlow();
});

function startFlow() {
  captured = {};
  currentIndex = 0;
  showBanner();
  updateBanner();
}

// ---------- BANNER ----------
function showBanner() {
  if (banner) banner.remove();

  banner = document.createElement("div");
  banner.style = `
    position: fixed;
    top: 10px;
    left: 50%;
    transform: translateX(-50%);
    background: black;
    color: white;
    padding: 10px 16px;
    border-radius: 8px;
    font-size: 14px;
    z-index: 9999999;
  `;
  document.body.appendChild(banner);
}

function updateBanner(text) {
  const f = fields[currentIndex];
  banner.innerHTML = `
    <b>Capture:</b> ${f.label}<br>
    Highlight text then press <b>Command + U</b>
  `;
}

// ---------- HOTKEY ----------
document.addEventListener("keydown", (e) => {
  if (e.metaKey && e.key.toLowerCase() === "u") {
    e.preventDefault();
    captureSelection();
  }
});

function captureSelection() {
  const text = window.getSelection().toString().trim();
  if (!text) {
    banner.innerHTML += `<div style="color:red">⚠ Please highlight text</div>`;
    return;
  }

  const field = fields[currentIndex];
  captured[field.key] = text;

  banner.innerHTML = `
    ✔ Saved <b>${field.label}</b><br>
    "${text.slice(0, 80)}..."
  `;

  currentIndex++;

  if (currentIndex >= fields.length) {
    banner.remove();
    showForm();
  } else {
    setTimeout(updateBanner, 800);
  }
}

// ---------- FORM ----------
function showForm() {
  form = document.createElement("div");
  form.style = `
    position: fixed;
    right: 20px;
    bottom: 20px;
    width: 360px;
    background: #fff;
    border: 2px solid #000;
    padding: 10px;
    z-index: 9999999;
  `;

  let html = `<h3>Review Job Application</h3>`;
  fields.forEach(f => {
    html += `
      <label>${f.label}</label>
      <input id="jt_${f.key}" value="${captured[f.key] || ""}" style="width:100%;margin-bottom:6px">
    `;
  });

  html += `
    <label>Website</label>
    <input id="jt_website" value="${location.hostname}" style="width:100%">
    <label>Date Applied</label>
    <input id="jt_date" value="${new Date().toISOString().split("T")[0]}" style="width:100%">
    <label>Application Status</label><input id="jt_appStatus" value="Applied" style="width:100%; margin-bottom:5px">
    <label>Replied?</label><input id="jt_replied" value="No" style="width:100%; margin-bottom:5px">
    <label>Interviews Scheduled?</label><input id="jt_interviews" value="No" style="width:100%; margin-bottom:5px">
    <label>Final Status</label><input id="jt_finalStatus" value="Applied" style="width:100%; margin-bottom:5px">
    <button id="jt_save">Save</button>
    <button id="jt_close">Close</button>
  `;

  form.innerHTML = html;
  document.body.appendChild(form);

  jt_save.onclick = saveToSheet;
  jt_close.onclick = () => form.remove();
}

// ---------- SAVE ----------
function saveToSheet() {
  const payload = {
    company: jt_company.value,
    title: jt_title.value,
    location: jt_location.value,
    description: jt_description.value,
    salary: jt_salary.value,
    website: jt_website.value,
    dateApplied: jt_date.value,
    appStatus: jt_appStatus.value,
    replied: jt_replied.value,
    interviews: jt_interviews.value,
    finalStatus: jt_finalStatus.value,
    url: location.href
  };

  fetch(GOOGLE_SHEET_URL, {
    method: "POST",
    mode: "no-cors",
    body: JSON.stringify(payload)
  });

  alert("Saved to Google Sheet ✔");
  form.remove();
}
