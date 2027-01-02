/**
 * tBosch Payment Portal — user flow (index.html)
 *
 * Flow:
 *  1. New registration: username → random code → QR + save LicenseRequest
 *  2. "I have transferred" → status pending → live-listen for approval
 *  3. Enter existing code: get LicenseRequest → if approved → get
 *     License/{code} → download the .bin
 */
'use strict';

// ===================== INIT =====================
firebase.initializeApp(FIREBASE_CONFIG);
const db = firebase.firestore();

// Language toggle (i18n.js must be loaded first)
applyLang();
initLangToggle();

// ===================== LOCAL REGISTRATION MEMORY =====================
const LS_KEY = "tb_my_registrations";   // [{code, username, at}]

function loadLocalRegs() {
    try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; }
    catch { return []; }
}

function saveLocalReg(code, username) {
    const regs = loadLocalRegs().filter(r => r.code !== code);
    regs.unshift({ code, username, at: Date.now() });
    localStorage.setItem(LS_KEY, JSON.stringify(regs.slice(0, 5)));
}

function removeLocalReg(code) {
    localStorage.setItem(LS_KEY,
        JSON.stringify(loadLocalRegs().filter(r => r.code !== code)));
}

// Show the most recent registration (if any) on the register view
async function renderPrevReg() {
    const box = document.getElementById("prev-reg");
    const regs = loadLocalRegs();
    if (!regs.length) { box.classList.add("hidden"); return; }
    const r = regs[0];
    document.getElementById("prev-code").textContent = r.code;
    document.getElementById("prev-username").textContent = r.username;
    // live status from Firestore (get is allowed for anyone)
    const statusEl = document.getElementById("prev-status");
    statusEl.textContent = "...";
    statusEl.className = "prev-status";
    try {
        const snap = await db.collection("LicenseRequest").doc(r.code).get();
        const s = snap.exists ? snap.data().status : "deleted";
        statusEl.textContent = s;
        statusEl.classList.add("s-" + s);
    } catch (e) {
        statusEl.textContent = "?";
    }
    box.classList.remove("hidden");
}

document.getElementById("btn-prev-open").onclick = () => {
    const r = loadLocalRegs()[0];
    if (!r) return;
    if (r.code !== currentCode) {
        currentCode = r.code;
        currentUsername = r.username;
    }
    db.collection("LicenseRequest").doc(r.code).get().then(d => {
        const st = d.exists ? d.data().status : "deleted";
        if (st === "created") {
            // unpaid yet → re-render the QR/payment step (register view)
            currentCode = r.code;
            currentUsername = r.username;
            showView("register");
            renderQR(document.getElementById("qr-canvas"),
                buildVietQRPayload(BANK.BIN, BANK.ACCOUNT, PRICE_VND, r.code), 280);
            document.getElementById("reg-code").textContent = r.code;
            document.getElementById("pay-msg").textContent = r.code;
            document.getElementById("bank-name-label").textContent = BANK.LABEL || "Vietcombank";
            document.getElementById("bank-acc").textContent = BANK.ACCOUNT;
            document.getElementById("bank-name").textContent = BANK.NAME;
            document.getElementById("pay-amount").textContent = fmtVND(PRICE_VND);
            document.getElementById("pay-amount-old").textContent = fmtVND(PRICE_VND * 10);
            document.getElementById("reg-step-1").classList.add("hidden");
            document.getElementById("reg-step-2").classList.remove("hidden");
        } else {
            // pending/approved/rejected → waiting banner in the register view
            showView("register");
            watchApproval();
        }
    });
};

document.getElementById("btn-prev-delete").onclick = () => {
    const r = loadLocalRegs()[0];
    if (!r) return;
    if (!confirm(t("PREV_DELETE_CONFIRM").replace("{code}", r.code))) return;
    removeLocalReg(r.code);
    renderPrevReg();
};

// Re-render dynamic (JS-generated) texts after a language switch
function refreshDynamicTexts() {
    if (currentCode) {
        document.getElementById("pay-amount").textContent = fmtVND(PRICE_VND);
        document.getElementById("pay-amount-old").textContent = fmtVND(PRICE_VND * 10);
    }
}
document.addEventListener("tb:langchange", refreshDynamicTexts);

// Initial load: the choose view is pre-rendered in HTML without going
// through showView() — render the previous-registration box directly
renderPrevReg();

// ===================== VIEW SWITCHING =====================
function showView(name) {
    ["choose", "register", "enter"].forEach(v => {
        document.getElementById(`view-${v}`).classList.toggle("hidden", v !== name);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (name === "choose") renderPrevReg();   // previous-registration box lives on Home
}

// Nav "Download app": always return to the main view first, then scroll
// to the download box (it only lives there).
document.querySelector('.topbar nav a[href="#download"]').onclick = (e) => {
    e.preventDefault();
    showView("choose");
    requestAnimationFrame(() => {
        document.getElementById("download").scrollIntoView({ behavior: "smooth" });
    });
};

document.getElementById("btn-have-code").onclick = () => showView("enter");

// "New registration" always starts a fresh flow: stop any live approval
// watcher and reset the register steps back to the username form
document.getElementById("btn-register").onclick = () => {
    if (statusUnsub) { statusUnsub(); statusUnsub = null; }
    document.getElementById("reg-step-1").classList.remove("hidden");
    document.getElementById("reg-step-2").classList.add("hidden");
    document.getElementById("reg-step-3").classList.add("hidden");
    showView("register");
};

// Topbar logo → back to the main view (resets any in-progress flow)
document.getElementById("brand-home").onclick = () => {
    if (statusUnsub) { statusUnsub(); statusUnsub = null; }
    showView("choose");
};

// ===================== REGISTER FLOW =====================
let currentCode = null;
let currentUsername = null;
let statusUnsub = null;

let createBtnBusy = false;   // anti double-click

// Enter key in the username field triggers code creation
document.getElementById("reg-username").addEventListener("keydown", e => {
    if (e.key === "Enter") {
        e.preventDefault();
        document.getElementById("btn-create-code").click();
    }
});

document.getElementById("btn-create-code").onclick = async () => {
    if (createBtnBusy) return;
    const raw = document.getElementById("reg-username").value.trim().toLowerCase();
    if (!/^[a-z0-9]{3,20}$/.test(raw)) {
        alert(t("ERR_CREATE_USER"));
        return;
    }

    // Spam guard: this username already has an open (not finalized) request
    // → offer to reuse it instead of creating another one
    try {
        // race with a short timeout — the query is blocked by rules for
        // anonymous users and may hang; don't let it delay code creation
        const existing = await Promise.race([
            db.collection("LicenseRequest")
                .where("username", "==", raw).limit(10).get(),
            new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 2000))
        ]);
        const open = [];
        existing.forEach(d => {
            const s = d.data().status;
            if (s === "created" || s === "pending") open.push({ id: d.id, status: s });
        });
        if (open.length) {
            const codes = open.map(o => o.id).join(", ");
            if (!confirm(t("SPAM_REUSE").replace("{codes}", codes))) return;
        }
    } catch (e) {
        console.error(e);   // query blocked by rules → skip the guard
    }

    createBtnBusy = true;
    const btn = document.getElementById("btn-create-code");
    btn.disabled = true;
    try {
        await doCreateCode(raw);
    } finally {
        createBtnBusy = false;
        btn.disabled = false;
    }
};

async function doCreateCode(raw) {
    currentUsername = raw;
    currentCode = generateCode();

    try {
        // Batch: request + its anti-spam guard. Rules reject the whole batch
        // if the same username registered within the cooldown window.
        const batch = db.batch();
        // expireAt drives the Firestore TTL policy: unpaid trash requests
        // self-delete after 3 days (approve/reject clears it)
        batch.set(db.collection("LicenseRequest").doc(currentCode), {
            username: raw,
            status: "created",       // created → paid(pending) → approved / rejected
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            expireAt: new Date(Date.now() + 3 * 86400 * 1000)
        });
        batch.set(db.collection("UsernameGuard").doc(raw), {
            username: raw,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            // guards self-clean after the cooldown + margin
            expireAt: new Date(Date.now() + 15 * 60 * 1000)
        });
        await batch.commit();
    } catch (e) {
        console.error(e);
        if (e.code === "permission-denied") {
            // permission-denied means either (a) the username is in its
            // cooldown window, or (b) the deployed rules predate the
            // UsernameGuard collection. Read the guard doc to tell them apart
            // (guard reads are allowed by both old and new rules).
            let inCooldown = false;
            try {
                const g = await db.collection("UsernameGuard").doc(raw).get();
                const created = g.get("createdAt");
                // new rules deployed: guard exists and is recent → cooldown
                inCooldown = g.exists && created &&
                    (Date.now() - created.toMillis()) < 10 * 60 * 1000;
                if (!g.exists) inCooldown = false;   // no guard → rules issue
            } catch (e2) {
                inCooldown = false;   // cannot read guard → rules issue
            }
            alert(t(inCooldown ? "ERR_COOLDOWN" : "ERR_RULES_NOT_DEPLOYED"));
        } else {
            alert(t("ERR_CREATE_FAIL") + e.message);
        }
        return;
    }

    // Remember this registration on this device (shown on the register view)
    saveLocalReg(currentCode, raw);

    // Show QR + bank details
    const payload = buildVietQRPayload(BANK.BIN, BANK.ACCOUNT, PRICE_VND, currentCode);
    renderQR(document.getElementById("qr-canvas"), payload, 280);
    document.getElementById("reg-code").textContent = currentCode;
    document.getElementById("bank-name-label").textContent = BANK.LABEL || "Vietcombank";
    document.getElementById("bank-acc").textContent = BANK.ACCOUNT;
    document.getElementById("bank-name").textContent = BANK.NAME;
    document.getElementById("pay-amount").textContent = fmtVND(PRICE_VND);
    // display-only crossed-out "original" price (marketing style)
    document.getElementById("pay-amount-old").textContent = fmtVND(PRICE_VND * 10);
    document.getElementById("pay-msg").textContent = currentCode;
    document.getElementById("reg-step-1").classList.add("hidden");
    document.getElementById("reg-step-2").classList.remove("hidden");
};

document.getElementById("btn-copy-code").onclick = () => {
    navigator.clipboard.writeText(currentCode || "");
};

// "I have transferred" → status=pending, show waiting banner + listen
document.getElementById("btn-paid").onclick = async () => {
    if (!currentCode) return;
    try {
        await db.collection("LicenseRequest").doc(currentCode).update({
            status: "pending",
            paidAt: firebase.firestore.FieldValue.serverTimestamp()
        });
    } catch (e) {
        console.error(e);
    }
    watchApproval();
};

function watchApproval() {
    document.getElementById("reg-step-1").classList.add("hidden");
    document.getElementById("reg-step-2").classList.add("hidden");
    document.getElementById("reg-step-3").classList.remove("hidden");
    document.getElementById("waiting-text").innerHTML =
        `${t("WAITING_TITLE")}<strong></strong>${t("WAITING_BODY")}` +
        `<strong id="wait-code"></strong>${t("WAITING_TAIL")}`;
    document.getElementById("wait-code").textContent = currentCode;

    statusUnsub = db.collection("LicenseRequest").doc(currentCode)
        .onSnapshot(snap => {
            const d = snap.data();
            if (!d) return;
            if (d.status === "approved") {
                // Jump to the enter-code view to download the license
                document.getElementById("enter-code").value = currentCode;
                showView("enter");
                checkCode();
            } else if (d.status === "rejected") {
                document.querySelector("#reg-step-3 .status-banner").innerHTML =
                    t("REJECTED_TITLE") + (d.note || t("REJECTED_CONTACT"));
            }
        });
}

// ===================== ENTER-CODE FLOW =====================
document.getElementById("btn-check-code").onclick = checkCode;
document.getElementById("enter-code").addEventListener("keydown", e => {
    if (e.key === "Enter") checkCode();
});

async function checkCode() {
    const code = document.getElementById("enter-code").value.trim().toUpperCase();
    const box = document.getElementById("enter-result");
    const status = document.getElementById("enter-status");
    const dl = document.getElementById("download-license");
    box.classList.remove("hidden");
    dl.classList.add("hidden");

    if (!/^[A-Z0-9]{6}$/.test(code)) {
        status.className = "status-banner error";
        status.textContent = t("ERR_CODE_LEN");
        return;
    }

    let req;
    try {
        req = await db.collection("LicenseRequest").doc(code).get();
    } catch (e) {
        status.className = "status-banner error";
        status.textContent = t("ERR_CONN") + e.message;
        return;
    }

    if (!req.exists) {
        status.className = "status-banner error";
        status.textContent = t("ERR_NOT_FOUND");
        return;
    }

    const d = req.data();
    if (d.status === "pending" || d.status === "created") {
        status.className = "status-banner pending";
        status.textContent = t("PENDING_NOT_APPROVED");
        return;
    }
    if (d.status === "rejected") {
        status.className = "status-banner error";
        status.textContent = t("ERR_REJECTED") + (d.note || "");
        return;
    }

    // approved → fetch the built config
    let lic;
    try {
        lic = await db.collection("License").doc(code).get();
    } catch (e) {
        status.className = "status-banner error";
        status.textContent = t("ERR_CONN") + e.message;
        return;
    }
    if (!lic.exists) {
        status.className = "status-banner pending";
        status.textContent = t("PENDING_BUILDING");
        return;
    }

    const data = lic.data();
    status.className = "status-banner ok";
    status.textContent = t("LIC_ACTIVATED");
    document.getElementById("lic-user").textContent = data.username;
    document.getElementById("lic-exp").textContent = data.expiredDate || t("NO_EXPIRY");
    dl.classList.remove("hidden");

    // Download the .bin (base64 → octet-stream)
    const link = document.getElementById("btn-download-bin");
    link.href = "data:application/octet-stream;base64," + data.config;
    link.download = `${data.username}_${data.year}.bin`;
}

// ===================== DOWNLOAD EXE LINK =====================
// The exe is pushed to this Pages repo (release/ folder) — relative link.
(function initDownload() {
    const a = document.getElementById("btn-download-exe");
    a.href = "release/tBosch.exe";
})();

// ===================== ADMIN LINK =====================
// Always show the admin link (kept simple).
document.getElementById("link-admin").style.display = "";
