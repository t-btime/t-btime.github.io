/**
 * tBosch Payment Portal — admin flow (admin.html)
 *
 * Login via Firebase Auth (email/password). Admin rights are verified by
 * the existence of the Admin/{email} doc (rules enforce, client is UX only).
 *
 * Approve: update LicenseRequest/{code} → status=approved + expiry info,
 * then trigger the GitHub Actions workflow (approve-license.yml) via the
 * GitHub REST API. The PAT is stored in the Firestore Admin doc so it is
 * shared across all admin devices.
 */
'use strict';

firebase.initializeApp(FIREBASE_CONFIG);
const auth = firebase.auth();
const db = firebase.firestore();

// Language toggle (i18n.js must be loaded first)
applyLang();
initLangToggle();

// ===================== AUTH =====================
document.getElementById("btn-login").onclick = async () => {
    const email = document.getElementById("login-email").value.trim();
    const pass = document.getElementById("login-password").value;
    const err = document.getElementById("login-error");
    err.classList.add("hidden");
    try {
        await auth.signInWithEmailAndPassword(email, pass);
    } catch (e) {
        err.textContent = t("LOGIN_ERR") + e.code + ")";
        err.classList.remove("hidden");
    }
};

document.getElementById("btn-logout").onclick = () => auth.signOut();

auth.onAuthStateChanged(async user => {
    const loggedIn = !!user;
    document.getElementById("view-login").classList.toggle("hidden", loggedIn);
    document.getElementById("view-panel").classList.toggle("hidden", !loggedIn);
    document.getElementById("btn-logout").classList.toggle("hidden", !loggedIn);
    document.getElementById("admin-email").textContent = user ? user.email : "";

    if (loggedIn) {
        // verify admin rights
        const adminDoc = await db.collection("Admin").doc(user.email.toLowerCase()).get();
        if (!adminDoc.exists) {
            alert(t("NOT_ADMIN"));
            auth.signOut();
            return;
        }
        loadRequests("pending");
    }
});

// ===================== FILTER TABS =====================
let currentFilter = "pending";
let unsubscribe = null;
let loadedRows = [];          // [{id, data}] — source for search + bulk select
let selectedCodes = new Set();

document.querySelectorAll(".filter-row .btn").forEach(btn => {
    btn.onclick = () => {
        document.querySelectorAll(".filter-row .btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentFilter = btn.dataset.filter;
        if (auth.currentUser) loadRequests(currentFilter);
    };
});

function loadRequests(filter) {
    const box = document.getElementById("requests");
    box.innerHTML = `<p class='muted'>${t("LOADING")}</p>`;
    if (unsubscribe) unsubscribe();

    // No server-side orderBy (avoids a composite index) —
    // sort in memory by createdAt desc
    let q = db.collection("LicenseRequest");
    if (filter !== "all") q = q.where("status", "==", filter);
    q = q.limit(100);

    unsubscribe = q.onSnapshot(snap => {
        loadedRows = [];
        snap.forEach(doc => loadedRows.push({ id: doc.id, data: doc.data() }));
        loadedRows.sort((a, b) => {
            const ta = a.data.createdAt ? a.data.createdAt.toMillis() : 0;
            const tb = b.data.createdAt ? b.data.createdAt.toMillis() : 0;
            return tb - ta;
        });
        renderList();
    }, err => {
        box.innerHTML = "<p class='error-text'>" + err.message + "</p>";
    });
}

function renderList() {
    const box = document.getElementById("requests");
    const term = document.getElementById("search-box").value.trim().toLowerCase();
    const rows = term
        ? loadedRows.filter(r =>
            r.id.toLowerCase().includes(term) ||
            (r.data.username || "").toLowerCase().includes(term))
        : loadedRows;

    // Anti-spam: count open (not finalized) requests per username so
    // duplicate registrations are visible at a glance
    const openCount = {};
    loadedRows.forEach(r => {
        const s = r.data.status;
        if (s === "created" || s === "pending") {
            const u = (r.data.username || "").toLowerCase();
            openCount[u] = (openCount[u] || 0) + 1;
        }
    });

    if (!rows.length) {
        box.innerHTML = `<p class='muted'>${term ? t("NO_MATCH") : t("NO_REQUESTS")}</p>`;
        updateBulkBar();
        return;
    }
    box.innerHTML = "";
    rows.forEach(r =>
        box.appendChild(renderRow(r.id, r.data, openCount[(r.data.username || "").toLowerCase()] || 0)));
    updateBulkBar();
}

// ===================== SEARCH =====================
document.getElementById("search-box").addEventListener("input", renderList);

// ===================== BULK APPROVE =====================
function updateBulkBar() {
    const bar = document.getElementById("bulk-bar");
    // Bar only makes sense when pending rows (with checkboxes) are visible;
    // show it if any visible row is selectable, regardless of selection
    const hasSelectable = loadedRows.some(r =>
        r.data.status === "pending" || r.data.status === "created");
    bar.classList.toggle("hidden", !hasSelectable);
    document.getElementById("bulk-count").textContent =
        `${t("BULK_SELECTED")} ${selectedCodes.size}`;
    document.getElementById("btn-bulk-approve").disabled = selectedCodes.size === 0;
    document.getElementById("btn-bulk-delete").disabled = selectedCodes.size === 0;
}

function toggleSelect(code, checked) {
    if (checked) selectedCodes.add(code); else selectedCodes.delete(code);
    updateBulkBar();
}

document.getElementById("btn-bulk-clear").onclick = () => {
    selectedCodes.clear();
    document.querySelectorAll(".row-select").forEach(cb => cb.checked = false);
    document.querySelectorAll(".request-row").forEach(r => r.classList.remove("selected"));
    updateBulkBar();
};

document.getElementById("btn-bulk-delete").onclick = async () => {
    if (!selectedCodes.size) return;
    if (!confirm(t("BULK_DELETE_CONFIRM").replace("{n}", selectedCodes.size))) return;
    for (const code of selectedCodes) {
        try {
            await db.collection("LicenseRequest").doc(code).delete();
        } catch (e) {
            console.error(e);
        }
    }
    selectedCodes.clear();
    loadRequests(currentFilter);
};

document.getElementById("btn-bulk-approve").onclick = async () => {
    if (!selectedCodes.size) return;
    if (!confirm(t("BULK_CONFIRM").replace("{n}", selectedCodes.size))) return;
    const year = String(new Date().getFullYear() + 1);
    const done = [];
    for (const code of selectedCodes) {
        const row = loadedRows.find(r => r.id === code);
        if (!row || row.data.status !== "pending") continue;
        await db.collection("LicenseRequest").doc(code).update({
            status: "approved",
            year: year,
            expiredDate: null,
            approvedAt: firebase.firestore.FieldValue.serverTimestamp(),
            approvedBy: auth.currentUser.email,
            expireAt: null   // keep: TTL must not delete live requests
        });
        done.push({ code, username: row.data.username });
    }
    selectedCodes.clear();
    // Trigger the build sequentially for each approved code
    for (const item of done) {
        await triggerBuildQuiet(item.code, { username: item.username, year });
    }
    if (done.length) {
        alert(t("BULK_DONE").replace("{n}", done.length));
    }
};

// triggerBuild without per-item alert (used by bulk approve)
async function triggerBuildQuiet(code, d) {
    try {
        const pat = await getAdminPat();
        if (!pat) { alert(t("BULK_NO_PAT")); return; }
        const res = await fetch(
            "https://api.github.com/repos/vudangtuanbk/python_bosch_working_time_tool/actions/workflows/approve-license.yml/dispatches",
            {
                method: "POST",
                headers: {
                    "Authorization": "Bearer " + pat,
                    "Accept": "application/vnd.github+json"
                },
                body: JSON.stringify({
                    ref: "master",
                    inputs: { code: code, username: d.username, year: String(d.year) }
                })
            });
        if (res.status !== 204) console.error(t("BUILD_FAIL_LOG").replace("{code}", code) + res.status);
    } catch (e) {
        console.error(`Build ${code} error:`, e);
    }
}

function renderRow(code, d, openCount = 0) {
    const div = document.createElement("div");
    div.className = "request-row";
    const locale = currentLang() === "en" ? "en-US" : "vi-VN";
    const created = d.createdAt ? d.createdAt.toDate().toLocaleString(locale) : "—";
    const approved = d.approvedAt ? ` • ${t("APPROVED_AT")} ${d.approvedAt.toDate().toLocaleString(locale)}` : "";
    div.innerHTML = `
        <div class="req-main">
            ${(d.status === "pending" || d.status === "created") ? `<input type="checkbox" class="row-select" data-code="${code}">` : ""}
            <strong class="req-code">${code}</strong>
            <span class="req-user">${d.username || "?"}</span>
            ${openCount > 1 ? `<span class="req-dup" title="${t("DUP_WARN")}">⚠×${openCount}</span>` : ""}
            <span class="req-status status-${d.status}">${d.status}</span>
        </div>
        <div class="req-meta muted small">${t("CREATED_AT")} ${created}${approved}</div>
        <div class="req-actions">
            ${d.status === "pending" ? `
                <button class="btn btn-primary btn-sm" data-approve="${code}">${t("APPROVE_BTN")}</button>
                <button class="btn btn-ghost btn-sm" data-reject="${code}">${t("REJECT_BTN")}</button>` : ""}
            ${d.status === "approved" ? `
                <button class="btn btn-ghost btn-sm" data-build="${code}">${t("BUILD_BTN")}</button>` : ""}
            <button class="btn btn-ghost btn-sm btn-danger" data-delete="${code}">${t("DELETE_BTN")}</button>
        </div>`;
    div.querySelectorAll("[data-approve]").forEach(b =>
        b.onclick = () => openApproveDialog(code, d));
    div.querySelectorAll("[data-reject]").forEach(b =>
        b.onclick = () => reject(code));
    div.querySelectorAll("[data-build]").forEach(b =>
        b.onclick = () => triggerBuild(code, d));
    div.querySelectorAll("[data-delete]").forEach(b =>
        b.onclick = () => deleteRequest(code, d));
    div.querySelectorAll(".row-select").forEach(cb =>
        cb.onchange = () => {
            div.classList.toggle("selected", cb.checked);
            toggleSelect(code, cb.checked);
        });
    return div;
}

// ===================== APPROVE =====================
let pendingCode = null;
function openApproveDialog(code, d) {
    pendingCode = code;
    document.getElementById("dlg-code").textContent = code;
    document.getElementById("dlg-user").textContent = d.username;
    document.getElementById("dlg-year").value = new Date().getFullYear() + 1;
    document.getElementById("dlg-expired").value = "";
    document.getElementById("dlg-approve").showModal();
}

document.getElementById("btn-confirm-approve").onclick = async () => {
    if (!pendingCode) return;
    const year = document.getElementById("dlg-year").value;
    const expired = document.getElementById("dlg-expired").value;
    await db.collection("LicenseRequest").doc(pendingCode).update({
        status: "approved",
        year: year,
        expiredDate: expired || null,
        approvedAt: firebase.firestore.FieldValue.serverTimestamp(),
        approvedBy: auth.currentUser.email,
        expireAt: null   // keep: TTL must not delete live requests
    });
    document.getElementById("dlg-approve").close();
    triggerBuild(pendingCode, { username: document.getElementById("dlg-user").textContent, year });
};

async function deleteRequest(code, d) {
    if (!confirm(t("DELETE_CONFIRM")
        .replace("{code}", code)
        .replace("{user}", d.username)
        .replace("{status}", d.status))) return;
    try {
        await db.collection("License").doc(code).delete();
    } catch (e) { /* not built yet — fine */ }
    await db.collection("LicenseRequest").doc(code).delete();
}

async function reject(code) {
    if (!confirm(t("REJECT_CONFIRM").replace("{code}", code))) return;
    await db.collection("LicenseRequest").doc(code).update({
        status: "rejected",
        rejectedAt: firebase.firestore.FieldValue.serverTimestamp(),
        approvedBy: auth.currentUser.email
    });
}

// ===================== GITHUB ACTIONS TRIGGER =====================
// PAT is stored in the Firestore Admin/{email} doc → shared across all
// admin devices (readable only by the logged-in admin — rules block others).
async function getAdminPat() {
    const doc = await db.collection("Admin").doc(auth.currentUser.email).get();
    return doc.exists ? (doc.data().githubPat || null) : null;
}

async function triggerBuild(code, d) {
    let pat = await getAdminPat();
    if (!pat) {
        pat = prompt(t("PAT_PROMPT"));
        if (!pat) return;
        await db.collection("Admin").doc(auth.currentUser.email).set(
            { githubPat: pat }, { merge: true });
    }
    const body = {
        ref: "master",
        inputs: {
            code: code,
            username: d.username,
            year: String(d.year || new Date().getFullYear() + 1)
        }
    };
    try {
        const res = await fetch(
            "https://api.github.com/repos/vudangtuanbk/python_bosch_working_time_tool/actions/workflows/approve-license.yml/dispatches",
            {
                method: "POST",
                headers: {
                    "Authorization": "Bearer " + pat,
                    "Accept": "application/vnd.github+json"
                },
                body: JSON.stringify(body)
            });
        if (res.status === 204) {
            alert(t("TRIGGER_OK"));
        } else if (res.status === 401) {
            await db.collection("Admin").doc(auth.currentUser.email)
                .set({ githubPat: null }, { merge: true });
            alert(t("PAT_CLEARED"));
        } else {
            alert(t("TRIGGER_ERR") + res.status + ".");
            console.error(await res.text());
        }
    } catch (e) {
        alert(t("TRIGGER_CONN") + e.message);
    }
}
