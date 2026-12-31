/**
 * tBosch Payment Portal — admin flow (admin.html)
 *
 * Login bằng Firebase Auth (email/password). Quyền admin kiểm tra qua
 * collection Admin/{email} tồn tại (rules enforce, client chỉ để UX).
 *
 * Approve: update LicenseRequest/{code} → status=approved + expiry info.
 * Sau đó admin bấm "Trigger build" → gọi GitHub Actions workflow_dispatch
 * (approve-license.yml) qua GitHub REST API với PAT (repo secret không thể
 * — PAT lưu localStorage, chỉ dùng từ máy admin).
 */
'use strict';

firebase.initializeApp(FIREBASE_CONFIG);
const auth = firebase.auth();
const db = firebase.firestore();

// ===================== AUTH =====================
document.getElementById("btn-login").onclick = async () => {
    const email = document.getElementById("login-email").value.trim();
    const pass = document.getElementById("login-password").value;
    const err = document.getElementById("login-error");
    err.classList.add("hidden");
    try {
        await auth.signInWithEmailAndPassword(email, pass);
    } catch (e) {
        err.textContent = "Sai email hoặc mật khẩu. (" + e.code + ")";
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
        // kiểm tra quyền admin
        const adminDoc = await db.collection("Admin").doc(user.email.toLowerCase()).get();
        if (!adminDoc.exists) {
            alert("Tài khoản này không có quyền admin.");
            auth.signOut();
            return;
        }
        loadRequests("pending");
    }
});

// ===================== FILTER TABS =====================
let currentFilter = "pending";
let unsubscribe = null;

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
    box.innerHTML = "<p class='muted'>Đang tải...</p>";
    if (unsubscribe) unsubscribe();

    // Không dùng orderBy trên server (tránh cần composite index) —
    // sort trong bộ nhớ theo createdAt desc
    let q = db.collection("LicenseRequest");
    if (filter !== "all") q = q.where("status", "==", filter);
    q = q.limit(100);

    unsubscribe = q.onSnapshot(snap => {
        if (snap.empty) {
            box.innerHTML = "<p class='muted'>Không có yêu cầu nào.</p>";
            return;
        }
        const rows = [];
        snap.forEach(doc => rows.push({ id: doc.id, data: doc.data() }));
        rows.sort((a, b) => {
            const ta = a.data.createdAt ? a.data.createdAt.toMillis() : 0;
            const tb = b.data.createdAt ? b.data.createdAt.toMillis() : 0;
            return tb - ta;
        });
        box.innerHTML = "";
        rows.forEach(r => box.appendChild(renderRow(r.id, r.data)));
    }, err => {
        box.innerHTML = "<p class='error-text'>Lỗi: " + err.message + "</p>";
    });
}

function renderRow(code, d) {
    const div = document.createElement("div");
    div.className = "request-row";
    const created = d.createdAt ? d.createdAt.toDate().toLocaleString("vi-VN") : "—";
    div.innerHTML = `
        <div class="req-main">
            <strong class="req-code">${code}</strong>
            <span class="req-user">${d.username || "?"}</span>
            <span class="req-status status-${d.status}">${d.status}</span>
        </div>
        <div class="req-meta muted small">Tạo: ${created}${d.approvedAt ? " • Duyệt: " + d.approvedAt.toDate().toLocaleString("vi-VN") : ""}</div>
        <div class="req-actions">
            ${d.status === "pending" ? `
                <button class="btn btn-primary btn-sm" data-approve="${code}">✓ Duyệt</button>
                <button class="btn btn-ghost btn-sm" data-reject="${code}">✕ Từ chối</button>` : ""}
            ${d.status === "approved" ? `
                <button class="btn btn-ghost btn-sm" data-build="${code}">⚙ Build/Rebuild license</button>` : ""}
        </div>`;
    div.querySelectorAll("[data-approve]").forEach(b =>
        b.onclick = () => openApproveDialog(code, d));
    div.querySelectorAll("[data-reject]").forEach(b =>
        b.onclick = () => reject(code));
    div.querySelectorAll("[data-build]").forEach(b =>
        b.onclick = () => triggerBuild(code, d));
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
        approvedBy: auth.currentUser.email
    });
    document.getElementById("dlg-approve").close();
    triggerBuild(pendingCode, { username: document.getElementById("dlg-user").textContent, year });
};

async function reject(code) {
    if (!confirm(`Từ chối mã ${code}?`)) return;
    await db.collection("LicenseRequest").doc(code).update({
        status: "rejected",
        rejectedAt: firebase.firestore.FieldValue.serverTimestamp(),
        approvedBy: auth.currentUser.email
    });
}

// ===================== GITHUB ACTIONS TRIGGER =====================
// PAT lưu trong Firestore Admin/{email} → dùng chung mọi máy admin
// (chỉ admin đã login đọc được — rules chặn anonymous).
async function getAdminPat() {
    const doc = await db.collection("Admin").doc(auth.currentUser.email).get();
    return doc.exists ? (doc.data().githubPat || null) : null;
}

async function triggerBuild(code, d) {
    let pat = await getAdminPat();
    if (!pat) {
        pat = prompt("Nhập GitHub Personal Access Token (fine-grained, quyền Actions: read+write).\nToken lưu trong Firestore Admin doc — nhập 1 lần cho mọi máy admin:");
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
            alert("✅ Đã trigger build license. CI sẽ tạo file .bin và lưu vào Firestore trong 1-2 phút.");
        } else if (res.status === 401) {
            await db.collection("Admin").doc(auth.currentUser.email)
                .set({ githubPat: null }, { merge: true });
            alert("Token sai/hết hạn. Đã xóa — bấm Build lại để nhập token mới.");
        } else {
            alert("GitHub trả " + res.status + ". Xem chi tiết trong console.");
            console.error(await res.text());
        }
    } catch (e) {
        alert("Lỗi gọi GitHub API: " + e.message);
    }
}
