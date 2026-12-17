const state = { language: "en", page: "dashboard" };
const copy = {
  en: {
    workspace: "Workspace", dashboard: "Dashboard", classical: "Classical Cryptography",
    modern: "Modern Cryptography", asymmetric: "Asymmetric Encryption", hashing: "Hashing Laboratory",
    signatures: "Digital Signatures", files: "File Encryption", ai: "AI Security Intelligence",
    password: "Password Analyzer", compare: "Algorithm Comparison", information: "Information Center",
    history: "Activity History", about: "About Project"
  },
  ar: {
    workspace: "مساحة العمل", dashboard: "لوحة التحكم", classical: "التشفير التقليدي",
    modern: "التشفير الحديث", asymmetric: "التشفير غير المتماثل", hashing: "مختبر التجزئة",
    signatures: "التوقيعات الرقمية", files: "تشفير الملفات", ai: "ذكاء الأمن الاصطناعي",
    password: "فحص قوة كلمة المرور", compare: "مقارنة الخوارزميات", information: "مركز المعلومات",
    history: "سجل النشاط", about: "عن المشروع"
  }
};

const nav = [
  ["dashboard", "▦", "dashboard"], ["classical", "◈", "classical"], ["modern", "⬡", "modern"],
  ["asymmetric", "◉", "asymmetric"], ["hashing", "#", "hashing"], ["signatures", "✎", "signatures"],
  ["files", "▣", "files"], ["ai", "AI", "ai"], ["password", "⌕", "password"],
  ["compare", "⇄", "compare"], ["information", "i", "information"], ["history", "◷", "history"],
  ["about", "ⓘ", "about"]
];

const KEY_HINTS = {
  caesar: "Integer shift (e.g., 3)",
  rot13: "No key needed (fixed shift = 13)",
  additive: "Integer key (e.g., 5)",
  multiplicative: "Coprime integer with 26 (e.g., 3, 5, 7, 9, 11)",
  affine: "Two integers a,b where gcd(a,26)=1 (e.g., 5,8)",
  autokey: "Keyword or integer (e.g., SECRET)",
  playfair: "Keyword (e.g., MONARCHY)",
  hill: "Invertible 2x2 matrix (e.g., 3,3,2,5)",
  vigenere: "Keyword (e.g., KEY)",
  otp: "Key with same length as plaintext",
  "rail-fence": "Number of rails (e.g., 3)",
  block: "Block permutation key",
  "keyed-columnar": "Keyword (e.g., ZEBRAS)",
  combined: "Keyword for columnar step",
  "double-transposition": "Primary keyword"
};

const ALGO_SPECS = {
  "AES-256-GCM": { type: "Symmetric (AEAD)", keySize: "256 bits", security: "Very High", speed: "Very Fast", auth: "Built-in (GMAC Tag)", useCase: "Data at rest, TLS, File encryption" },
  "ChaCha20": { type: "Symmetric Stream", keySize: "256 bits", security: "Very High", speed: "Ultra Fast (Software)", auth: "Needs Poly1305", useCase: "Mobile TLS, VPNs (WireGuard)" },
  "RSA-2048-OAEP": { type: "Asymmetric", keySize: "2048 bits", security: "High", speed: "Slow", auth: "Key Wrapping / OAEP", useCase: "Key exchange, Small secrets" },
  "X25519": { type: "Key Exchange (ECDH)", keySize: "256 bits", security: "Very High", speed: "Fast", auth: "Shared Secret Derivation", useCase: "TLS 1.3 handshake, Signal" },
  "Ed25519": { type: "Digital Signature", keySize: "256 bits", security: "Very High", speed: "Very Fast", auth: "Authenticity & Integrity", useCase: "SSH keys, Code signing" },
  "SHA-256": { type: "Cryptographic Hash", keySize: "N/A (256-bit digest)", security: "Very High", speed: "Very Fast", auth: "Integrity Verification", useCase: "Checksums, Digital signatures" },
  "Caesar": { type: "Classical Substitution", keySize: "25 possible shifts", security: "Broken (Educational)", speed: "Instant", auth: "None", useCase: "Learning basics only" },
  "Playfair": { type: "Classical Digraph", keySize: "5x5 Key Matrix", security: "Broken (Educational)", speed: "Fast", auth: "None", useCase: "Historical cryptography study" }
};

function t(key) { return copy[state.language][key] || key; }
function capitalize(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ""; }

function showOutput(el, data) {
  if (!data || data.success === false) {
    el.style.color = "#f87171";
    el.textContent = `Error: ${data?.error || "Request failed"}`;
    return;
  }
  el.style.color = "#e2e8f0";
  const clean = { ...data };
  delete clean.success;
  el.textContent = JSON.stringify(clean, null, 2);
}

function renderNav() {
  document.getElementById("mainNav").innerHTML = nav.map(([key, icon, page]) =>
    `<button class="nav-link ${state.page === page ? "active" : ""}" data-page="${page}">
      <span class="nav-icon">${icon}</span><span>${t(key)}</span></button>`).join("");
  document.querySelectorAll(".nav-link").forEach(b => b.onclick = () => openPage(b.dataset.page));
}

async function openPage(page) {
  state.page = page;
  document.getElementById("pageTitle").textContent = t(page);
  renderNav();
  document.querySelector(".sidebar").classList.remove("open");
  if (page === "dashboard") await renderDashboard();
  else if (page === "classical") await renderClassical();
  else if (page === "modern") renderModern();
  else if (page === "asymmetric") renderAsymmetric();
  else if (page === "signatures") renderSignatures();
  else if (page === "files") renderFiles();
  else if (page === "compare") renderCompare();
  else if (page === "information") renderInformation();
  else if (page === "history") await renderHistory();
  else if (page === "about") renderAbout();
  else renderGeneric(page);
}

async function renderDashboard() {
  const app = document.getElementById("app");
  app.innerHTML = `<div class="page-head"><div><h1>${t("dashboard")}</h1><p class="muted">Security operations overview</p></div></div>
  <div class="stats-grid" id="statsGrid"></div><div class="dashboard-grid">
  <div class="panel"><h3>Recent Activities</h3><div id="recentActivities">Loading...</div></div>
  <div class="panel"><h3>Most Used Algorithms</h3><div id="mostUsed" class="algo-list"></div></div></div>`;
  try {
    const r = await fetch("/api/dashboard/stats");
    const data = await r.json();
    const s = data.stats;
    const cards = [
      ["encryptions", "Encryption Operations"], ["decryptions", "Decryption Operations"],
      ["hashings", "Hashing Operations"], ["security_scans", "Security Scans"],
      ["files_encrypted", "Files Encrypted"], ["algorithms_available", "Available Algorithms"]
    ];
    document.getElementById("statsGrid").innerHTML = cards.map(([k, l], i) =>
      `<div class="stat-card ${i === 0 ? "accent" : ""}"><div class="label">${l}</div><div class="value">${s[k] ?? 0}</div></div>`).join("");
    document.getElementById("recentActivities").innerHTML = data.recent.length
      ? data.recent.map(x => `<div class="activity"><span>${capitalize(x.algorithm)} · ${x.operation}</span><span class="muted">${x.created_at}</span></div>`).join("")
      : `<div class="muted">No operations recorded yet</div>`;
    document.getElementById("mostUsed").innerHTML = data.most_used.length
      ? data.most_used.map(x => `<div class="algo-row"><span>${capitalize(x.algorithm)}</span><b>${x.count}</b></div>`).join("")
      : `<span class="muted">No usage data</span>`;
  } catch (e) {
    document.getElementById("statsGrid").innerHTML = '<div class="panel">Unable to load dashboard</div>';
  }
}

async function renderClassical() {
  const r = await fetch("/api/classical/algorithms");
  const d = await r.json();
  const cards = [...d.substitution.map(x => ["Substitution", x]), ...d.transposition.map(x => ["Transposition", x])];
  document.getElementById("app").innerHTML = `<div class="page-head"><div><h1>${t("classical")}</h1><p class="muted">15 classical cryptography algorithms</p></div></div>
  <div class="lab-grid">${cards.map(([cat, x]) => `<article class="lab-card" data-algo="${x}"><small class="muted">${cat}</small><h3>${capitalize(x)}</h3><p>Encrypt, decrypt, validate, and inspect execution steps.</p></article>`).join("")}</div>
  <div class="panel crypto-form" id="classicalFormPanel" style="margin-top:14px"><h3>Classical Operation</h3>
  <label>Plaintext or ciphertext</label><textarea id="classicalText" rows="4"></textarea>
  <div class="form-row"><div><label>Key</label><input id="classicalKey" placeholder="Integer shift (e.g., 3)"></div>
  <div><label>Algorithm</label><select id="classicalAlgo">${cards.map(([, x]) => `<option value="${x}">${capitalize(x)}</option>`).join("")}</select></div></div>
  <div class="button-row"><button id="classicalEncrypt">Encrypt</button><button id="classicalDecrypt">Decrypt</button><button id="classicalClear" class="secondary">Clear</button></div>
  <pre id="classicalOutput" class="output"></pre></div>`;

  const algoSelect = document.getElementById("classicalAlgo");
  const keyInput = document.getElementById("classicalKey");

  function syncKeyField(algo) {
    keyInput.placeholder = KEY_HINTS[algo] || "Key or matrix";
    keyInput.disabled = algo === "rot13";
    if (algo === "rot13") keyInput.value = "";
  }

  algoSelect.onchange = () => syncKeyField(algoSelect.value);
  document.querySelectorAll(".lab-card").forEach(card => {
    card.onclick = () => {
      algoSelect.value = card.dataset.algo;
      syncKeyField(card.dataset.algo);
      document.getElementById("classicalFormPanel").scrollIntoView({ behavior: "smooth" });
    };
  });

  document.getElementById("classicalClear").onclick = () => {
    document.getElementById("classicalText").value = "";
    keyInput.value = "";
    document.getElementById("classicalOutput").textContent = "";
  };

  for (const op of ["Encrypt", "Decrypt"]) {
    document.getElementById("classical" + op).onclick = async () => {
      const algorithm = algoSelect.value;
      const payload = { text: document.getElementById("classicalText").value, key: keyInput.value };
      const response = await fetch(`/api/classical/${algorithm}/${op.toLowerCase()}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
      });
      showOutput(document.getElementById("classicalOutput"), await response.json());
    };
  }
}

function renderModern() {
  document.getElementById("app").innerHTML = `<div class="page-head"><div><h1>${t("modern")}</h1><p class="muted">Symmetric encryption with AES & ChaCha20</p></div></div>
  <div class="panel crypto-form"><h3>Symmetric Encryption / Decryption</h3>
  <label>Plaintext (for Encrypt) or Base64 Ciphertext (for Decrypt)</label><textarea id="modText" rows="3" placeholder="Enter message..."></textarea>
  <div class="form-row">
    <div><label>Algorithm</label><select id="modAlgo"><option value="AES-256">AES-256</option><option value="AES-128">AES-128</option><option value="CHACHA20">ChaCha20</option></select></div>
    <div><label>Mode (AES only)</label><select id="modMode"><option value="GCM">GCM (Authenticated)</option><option value="CTR">CTR</option><option value="CFB">CFB</option></select></div>
  </div>
  <div class="form-row">
    <div><label>Key (Base64)</label><input id="modKey" placeholder="Click Generate Key"></div>
    <div><label>IV / Nonce (Base64)</label><input id="modIv" placeholder="Auto-generated if empty"></div>
  </div>
  <label>Auth Tag (Base64 - required for AES-GCM Decrypt)</label><input id="modTag" placeholder="Filled automatically on GCM encrypt">
  <div class="button-row">
    <button id="modGenKey" class="secondary">Generate Key</button>
    <button id="modEncrypt">Encrypt</button>
    <button id="modDecrypt">Decrypt</button>
    <button id="modClear" class="secondary">Clear</button>
  </div>
  <pre id="modOutput" class="output"></pre></div>`;

  const out = document.getElementById("modOutput");
  const algoEl = document.getElementById("modAlgo");
  const modeEl = document.getElementById("modMode");
  algoEl.onchange = () => { modeEl.disabled = algoEl.value === "CHACHA20"; };

  document.getElementById("modGenKey").onclick = async () => {
    const bits = algoEl.value === "AES-128" ? 128 : 256;
    const res = await fetch("/api/symmetric/generate-key", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bits })
    });
    const data = await res.json();
    if (data.success) {
      document.getElementById("modKey").value = data.key;
      document.getElementById("modIv").value = algoEl.value === "CHACHA20" ? (data.chacha_nonce || data.iv || data.nonce) : (data.iv || data.nonce);
    }
    showOutput(out, data);
  };

  for (const op of ["encrypt", "decrypt"]) {
    document.getElementById(op === "encrypt" ? "modEncrypt" : "modDecrypt").onclick = async () => {
      const algo = algoEl.value;
      const body = {
        text: document.getElementById("modText").value,
        key: document.getElementById("modKey").value.trim(),
        mode: modeEl.value,
        iv: document.getElementById("modIv").value.trim() || undefined,
        nonce: document.getElementById("modIv").value.trim() || undefined,
        tag: document.getElementById("modTag").value.trim() || undefined
      };
      const res = await fetch(`/api/symmetric/${algo}/${op}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
      });
      const data = await res.json();
      if (data.success && op === "encrypt") {
        if (data.iv) document.getElementById("modIv").value = data.iv;
        if (data.nonce) document.getElementById("modIv").value = data.nonce;
        if (data.tag) document.getElementById("modTag").value = data.tag;
      }
      showOutput(out, data);
    };
  }

  document.getElementById("modClear").onclick = () => {
    ["modText", "modKey", "modIv", "modTag"].forEach(id => document.getElementById(id).value = "");
    out.textContent = "";
  };
}

function renderAsymmetric() {
  document.getElementById("app").innerHTML = `<div class="page-head"><div><h1>${t("asymmetric")}</h1><p class="muted">RSA-2048-OAEP encryption & X25519 key exchange</p></div></div>
  <div class="panel crypto-form"><h3>Asymmetric Operations</h3>
  <label>Operation</label><select id="asymOp"><option value="rsa">RSA-2048-OAEP Encryption / Decryption</option><option value="x25519">X25519 Diffie-Hellman Key Exchange</option></select>
  <div id="rsaSection">
    <label style="margin-top:10px">Plaintext (Encrypt) or Base64 Ciphertext (Decrypt)</label><textarea id="asymText" rows="3" placeholder="Secret message (max ~190 bytes for RSA-2048)"></textarea>
    <div class="form-row">
      <div><label>Public Key (PEM)</label><textarea id="asymPub" rows="4" placeholder="Click Generate RSA Keys"></textarea></div>
      <div><label>Private Key (PEM)</label><textarea id="asymPriv" rows="4" placeholder="Click Generate RSA Keys"></textarea></div>
    </div>
    <div class="button-row">
      <button id="rsaGen" class="secondary">Generate RSA Keys</button>
      <button id="rsaEnc">Encrypt</button>
      <button id="rsaDec">Decrypt</button>
      <button id="asymClear" class="secondary">Clear</button>
    </div>
  </div>
  <div id="x25519Section" style="display:none;margin-top:12px">
    <p class="muted">Simulates two parties generating X25519 ephemeral keypairs and deriving the exact same shared secret.</p>
    <div class="button-row"><button id="x25519Run">Run Key Exchange</button></div>
  </div>
  <pre id="asymOutput" class="output"></pre></div>`;

  const out = document.getElementById("asymOutput");
  const opSel = document.getElementById("asymOp");
  opSel.onchange = () => {
    document.getElementById("rsaSection").style.display = opSel.value === "rsa" ? "block" : "none";
    document.getElementById("x25519Section").style.display = opSel.value === "x25519" ? "block" : "none";
    out.textContent = "";
  };

  document.getElementById("rsaGen").onclick = async () => {
    out.textContent = "Generating 2048-bit RSA keypair...";
    const res = await fetch("/api/asymmetric/rsa/generate", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bits: 2048 })
    });
    const data = await res.json();
    if (data.success) {
      document.getElementById("asymPub").value = data.public_key;
      document.getElementById("asymPriv").value = data.private_key;
      out.style.color = "#4ade80";
      out.textContent = "RSA-2048 keypair generated successfully. You can now encrypt or decrypt.";
    } else showOutput(out, data);
  };

  document.getElementById("rsaEnc").onclick = async () => {
    const res = await fetch("/api/asymmetric/rsa/encrypt", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: document.getElementById("asymText").value, public_key: document.getElementById("asymPub").value })
    });
    showOutput(out, await res.json());
  };

  document.getElementById("rsaDec").onclick = async () => {
    const res = await fetch("/api/asymmetric/rsa/decrypt", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: document.getElementById("asymText").value.trim(), private_key: document.getElementById("asymPriv").value })
    });
    showOutput(out, await res.json());
  };

  document.getElementById("x25519Run").onclick = async () => {
    const res = await fetch("/api/asymmetric/x25519/exchange", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({})
    });
    showOutput(out, await res.json());
  };

  document.getElementById("asymClear").onclick = () => {
    ["asymText", "asymPub", "asymPriv"].forEach(id => document.getElementById(id).value = "");
    out.textContent = "";
  };
}

function renderSignatures() {
  document.getElementById("app").innerHTML = `<div class="page-head"><div><h1>${t("signatures")}</h1><p class="muted">Sign messages and verify integrity</p></div></div>
  <div class="panel crypto-form"><h3>Digital Signature Workbench</h3>
  <label>Message</label><textarea id="sigMsg" rows="3" placeholder="Enter message to sign or verify..."></textarea>
  <label>Algorithm</label><select id="sigAlgo"><option value="ed25519">Ed25519</option><option value="ecdsa">ECDSA (P-256)</option><option value="rsa">RSA-PSS (2048)</option></select>
  <div class="form-row">
    <div><label>Private Key (PEM - for Sign)</label><textarea id="sigPriv" rows="3"></textarea></div>
    <div><label>Public Key (PEM - for Verify)</label><textarea id="sigPub" rows="3"></textarea></div>
  </div>
  <label>Signature (Base64)</label><textarea id="sigVal" rows="2" placeholder="Generated when you click Sign"></textarea>
  <div class="button-row">
    <button id="sigGen" class="secondary">Generate Keys</button>
    <button id="sigSign">Sign Message</button>
    <button id="sigVerify">Verify Signature</button>
    <button id="sigClear" class="secondary">Clear</button>
  </div>
  <pre id="sigOutput" class="output"></pre></div>`;

  const out = document.getElementById("sigOutput");
  const algoEl = document.getElementById("sigAlgo");

  document.getElementById("sigGen").onclick = async () => {
    const res = await fetch("/api/signatures/generate-key", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ algorithm: algoEl.value })
    });
    const data = await res.json();
    if (data.success) {
      document.getElementById("sigPriv").value = data.private_key;
      document.getElementById("sigPub").value = data.public_key;
      out.style.color = "#4ade80";
      out.textContent = `${algoEl.value.toUpperCase()} keypair generated successfully.`;
    } else showOutput(out, data);
  };

  document.getElementById("sigSign").onclick = async () => {
    const res = await fetch(`/api/signatures/${algoEl.value}/sign`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: document.getElementById("sigMsg").value, private_key: document.getElementById("sigPriv").value })
    });
    const data = await res.json();
    if (data.success && data.signature) document.getElementById("sigVal").value = data.signature;
    showOutput(out, data);
  };

  document.getElementById("sigVerify").onclick = async () => {
    const res = await fetch(`/api/signatures/${algoEl.value}/verify`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: document.getElementById("sigMsg").value,
        public_key: document.getElementById("sigPub").value,
        signature: document.getElementById("sigVal").value.trim()
      })
    });
    const data = await res.json();
    if (data.valid === true) {
      out.style.color = "#4ade80";
      out.textContent = "VALID SIGNATURE: Message integrity and authenticity verified.";
    } else {
      out.style.color = "#f87171";
      out.textContent = "INVALID SIGNATURE: Message was modified or wrong key/signature used.";
    }
  };

  document.getElementById("sigClear").onclick = () => {
    ["sigMsg", "sigPriv", "sigPub", "sigVal"].forEach(id => document.getElementById(id).value = "");
    out.textContent = "";
  };
}

function renderFiles() {
  document.getElementById("app").innerHTML = `<div class="page-head"><div><h1>${t("files")}</h1><p class="muted">Hybrid AES-256-GCM + RSA-2048 file encryption</p></div></div>
  <div class="panel crypto-form"><h3>1. Encrypt or Hash a File</h3>
  <label>Select File</label><input type="file" id="fileInput">
  <div class="button-row">
    <button id="fileEncryptBtn">Encrypt File</button>
    <button id="fileHashBtn" class="secondary">Compute SHA-256 Hash</button>
    <button id="fileDownloadPkg" class="secondary" style="display:none">Download Encrypted Package (.json)</button>
  </div>
  <pre id="fileOutput" class="output"></pre></div>
  <div class="panel crypto-form" style="margin-top:14px"><h3>2. Decrypt File Package</h3>
  <label>Encrypted Package (JSON)</label><textarea id="filePkgInput" rows="4" placeholder="Auto-filled after encryption or paste JSON package"></textarea>
  <label>Private Key (PEM)</label><textarea id="filePrivInput" rows="4" placeholder="Auto-filled after encryption or paste Private Key"></textarea>
  <div class="button-row"><button id="fileDecryptBtn">Decrypt & Download Original File</button></div>
  <pre id="fileDecryptOutput" class="output"></pre></div>`;

  let lastPackage = null;
  const out = document.getElementById("fileOutput");
  const decOut = document.getElementById("fileDecryptOutput");
  const dlBtn = document.getElementById("fileDownloadPkg");

  document.getElementById("fileEncryptBtn").onclick = async () => {
    const file = document.getElementById("fileInput").files[0];
    if (!file) return showOutput(out, { success: false, error: "Please choose a file first." });
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/files/encrypt", { method: "POST", body: fd });
    const data = await res.json();
    if (data.success) {
      const pkg = { ...data.package };
      const priv = pkg.private_key || "";
      delete pkg.private_key;
      delete pkg.public_key;
      lastPackage = pkg;
      document.getElementById("filePkgInput").value = JSON.stringify(pkg, null, 2);
      document.getElementById("filePrivInput").value = priv;
      dlBtn.style.display = "inline-block";
      showOutput(out, { success: true, filename: pkg.filename, sha256: pkg.sha256, status: "Encrypted successfully. Package & Private Key filled below." });
    } else showOutput(out, data);
  };

  dlBtn.onclick = () => {
    if (!lastPackage) return;
    const blob = new Blob([JSON.stringify(lastPackage, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${lastPackage.filename}.enc.json`;
    a.click();
  };

  document.getElementById("fileHashBtn").onclick = async () => {
    const file = document.getElementById("fileInput").files[0];
    if (!file) return showOutput(out, { success: false, error: "Please choose a file first." });
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/files/hash", { method: "POST", body: fd });
    showOutput(out, await res.json());
  };

  document.getElementById("fileDecryptBtn").onclick = async () => {
    try {
      const pkg = JSON.parse(document.getElementById("filePkgInput").value);
      const priv = document.getElementById("filePrivInput").value;
      const res = await fetch("/api/files/decrypt", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ package: pkg, private_key: priv })
      });
      const data = await res.json();
      if (data.success) {
        const bytes = Uint8Array.from(atob(data.plaintext_base64), c => c.charCodeAt(0));
        const blob = new Blob([bytes]);
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `decrypted_${data.filename}`;
        a.click();
        decOut.style.color = "#4ade80";
        decOut.textContent = `Integrity verified (SHA-256 match). Downloaded: decrypted_${data.filename}`;
      } else showOutput(decOut, data);
    } catch (e) {
      showOutput(decOut, { success: false, error: "Invalid JSON package format." });
    }
  };
}

function renderCompare() {
  const names = Object.keys(ALGO_SPECS);
  document.getElementById("app").innerHTML = `<div class="page-head"><div><h1>${t("compare")}</h1><p class="muted">Compare cryptographic algorithms side-by-side</p></div></div>
  <div class="panel crypto-form"><h3>Select Two Algorithms</h3>
  <div class="form-row">
    <div><label>Algorithm 1</label><select id="cmp1">${names.map((n, i) => `<option ${i === 0 ? "selected" : ""}>${n}</option>`).join("")}</select></div>
    <div><label>Algorithm 2</label><select id="cmp2">${names.map((n, i) => `<option ${i === 2 ? "selected" : ""}>${n}</option>`).join("")}</select></div>
  </div>
  <div id="cmpResult" style="margin-top:16px"></div></div>`;

  function updateTable() {
    const a1 = document.getElementById("cmp1").value;
    const a2 = document.getElementById("cmp2").value;
    const s1 = ALGO_SPECS[a1], s2 = ALGO_SPECS[a2];
    const rows = [
      ["Category", s1.type, s2.type], ["Key Size", s1.keySize, s2.keySize],
      ["Security Level", s1.security, s2.security], ["Speed", s1.speed, s2.speed],
      ["Authentication / Integrity", s1.auth, s2.auth], ["Primary Use Case", s1.useCase, s2.useCase]
    ];
    document.getElementById("cmpResult").innerHTML = `<table style="width:100%;border-collapse:collapse;text-align:left">
      <thead><tr style="border-bottom:1px solid rgba(255,255,255,0.15)"><th style="padding:10px">Property</th><th style="padding:10px;color:#38bdf8">${a1}</th><th style="padding:10px;color:#a78bfa">${a2}</th></tr></thead>
      <tbody>${rows.map(([k, v1, v2]) => `<tr style="border-bottom:1px solid rgba(255,255,255,0.08)"><td style="padding:10px;opacity:0.75">${k}</td><td style="padding:10px">${v1}</td><td style="padding:10px">${v2}</td></tr>`).join("")}</tbody></table>`;
  }
  document.getElementById("cmp1").onchange = updateTable;
  document.getElementById("cmp2").onchange = updateTable;
  updateTable();
}

function renderInformation() {
  const topics = [
    ["Classical Cryptography", "Historical substitution (Caesar, Vigenère, Playfair, Hill) and transposition ciphers used to teach foundational cryptographic concepts."],
    ["Modern Symmetric (AES-GCM & ChaCha20)", "Uses a single shared secret key for fast bulk encryption. AES-256-GCM provides both confidentiality and integrity via an authentication tag."],
    ["Asymmetric (RSA-OAEP & X25519)", "Uses a public/private keypair. RSA-2048-OAEP secures small secrets and wraps symmetric keys; X25519 performs fast elliptic-curve key exchange."],
    ["Cryptographic Hashing", "One-way deterministic functions (SHA-256, SHA-512, BLAKE2b) producing fixed-length digests to verify file and message integrity."],
    ["Digital Signatures", "Ed25519, ECDSA, and RSA-PSS prove a message came from the holder of the private key and has not been tampered with."],
    ["Hybrid File Encryption", "Combines AES-256-GCM (to encrypt the file quickly) with RSA-2048-OAEP (to encrypt the AES key) plus a SHA-256 checksum."]
  ];
  document.getElementById("app").innerHTML = `<div class="page-head"><div><h1>${t("information")}</h1><p class="muted">Reference guide to SecureShield modules</p></div></div>
  <div class="lab-grid">${topics.map(([title, desc]) => `<article class="lab-card"><h3>${title}</h3><p class="muted">${desc}</p></article>`).join("")}</div>`;
}

async function renderHistory() {
  document.getElementById("app").innerHTML = `<div class="page-head"><div><h1>${t("history")}</h1><p class="muted">Recorded cryptographic operations</p></div></div>
  <div class="panel" id="historyList">Loading...</div>`;
  try {
    const res = await fetch("/api/dashboard/history");
    const data = await res.json();
    document.getElementById("historyList").innerHTML = data.history.length
      ? data.history.map(x => `<div class="activity"><span><b>${capitalize(x.algorithm)}</b> · ${x.operation} (${x.category})</span><span class="muted">${x.created_at}</span></div>`).join("")
      : `<div class="muted">No history recorded yet.</div>`;
  } catch (e) {
    document.getElementById("historyList").textContent = "Unable to load history.";
  }
}

function renderAbout() {
  document.getElementById("app").innerHTML = `<div class="page-head"><div><h1>${t("about")}</h1><p class="muted">SecureShield Cryptography & AI Security Platform</p></div></div>
  <div class="panel"><p>SecureShield is an interactive computer security & cryptography workbench combining 15 classical ciphers, modern symmetric/asymmetric cryptography, digital signatures, hybrid file encryption, hashing, and AI-powered phishing/password analysis.</p></div>`;
}

function renderGeneric(page) {
  const isPassword = page === "password";
  const isAi = page === "ai";
  const isHash = page === "hashing";
  const title = t(page);
  document.getElementById("app").innerHTML = `<div class="page-head"><div><h1>${title}</h1><p class="muted">SecureShield module</p></div></div>
  <div class="panel crypto-form"><h3>${title}</h3>
  ${isPassword ? `<label>Password (kept local)</label><input id="genericInput" type="password" placeholder="Enter password to evaluate">` :
    isHash ? `<label>Text to hash</label><textarea id="genericInput" rows="4"></textarea><label>Algorithm</label><select id="genericAlgorithm"><option>sha256</option><option>sha512</option><option>blake2b</option><option>md5</option></select>` :
    `<label>URL or message to analyze</label><textarea id="genericInput" rows="4" placeholder="e.g., https://www.google.com"></textarea><label>Analysis type</label><select id="genericAlgorithm"><option value="phishing">Phishing URL</option><option value="message">Suspicious Message</option></select>`}
  <div class="button-row"><button id="genericRun">Run Analysis</button><button id="genericClear" class="secondary">Clear</button></div>
  <pre id="genericOutput" class="output"></pre></div>`;

  document.getElementById("genericClear").onclick = () => {
    document.getElementById("genericInput").value = "";
    document.getElementById("genericOutput").textContent = "";
  };
  document.getElementById("genericRun").onclick = async () => {
    const input = document.getElementById("genericInput").value;
    let endpoint, body;
    if (isPassword) { endpoint = "/api/ai/password"; body = { password: input }; }
    else if (isHash) { endpoint = "/api/hashing/" + document.getElementById("genericAlgorithm").value; body = { text: input }; }
    else {
      const kind = document.getElementById("genericAlgorithm").value;
      endpoint = "/api/ai/" + kind;
      body = kind === "phishing" ? { url: input } : { text: input };
    }
    const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    showOutput(document.getElementById("genericOutput"), await response.json());
  };
}

document.getElementById("langToggle").onclick = () => {
  state.language = state.language === "en" ? "ar" : "en";
  document.documentElement.lang = state.language;
  document.documentElement.dir = state.language === "ar" ? "rtl" : "ltr";
  document.getElementById("langToggle").textContent = state.language === "en" ? "العربية" : "English";
  renderNav();
  openPage(state.page);
};
document.getElementById("menuToggle").onclick = () => document.querySelector(".sidebar").classList.toggle("open");
renderNav();
openPage("dashboard");