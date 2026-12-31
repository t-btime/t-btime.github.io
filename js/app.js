/**
 * tBosch Payment Portal — user flow (index.html)
 *
 * Luồng:
 *  1. Đăng ký mới: username → tạo code random → QR + lưu LicenseRequest (status=pending)
 *  2. "Đã chuyển khoản" → status vẫn pending, hiện banner chờ duyệt (listen realtime)
 *  3. Nhập mã sẵn có: get LicenseRequest → nếu approved → get License/{code} → tải .bin
 */
'use strict';

// ===================== INIT =====================
firebase.initializeApp(FIREBASE_CONFIG);
const db = firebase.firestore();

// ===================== VIEW SWITCHING =====================
function showView(name) {
    ["choose", "register", "enter"].forEach(v => {
        document.getElementById(`view-${v}`).classList.toggle("hidden", v !== name);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// Nav "Tải ứng dụng": luôn về màn chính rồi mới scroll tới khung download
document.querySelector('.topbar nav a[href="#download"]').onclick = (e) => {
    e.preventDefault();
    showView("choose");
    requestAnimationFrame(() => {
        document.getElementById("download").scrollIntoView({ behavior: "smooth" });
    });
};

document.getElementById("btn-have-code").onclick = () => showView("enter");
document.getElementById("btn-register").onclick = () => showView("register");

// Logo "tBosch" trên topbar → về màn hình chính (reset các flow đang dở)
document.getElementById("brand-home").onclick = () => {
    if (statusUnsub) { statusUnsub(); statusUnsub = null; }
    showView("choose");
};

// ===================== REGISTER FLOW =====================
let currentCode = null;
let currentUsername = null;
let statusUnsub = null;

document.getElementById("btn-create-code").onclick = async () => {
    const raw = document.getElementById("reg-username").value.trim().toLowerCase();
    if (!/^[a-z0-9]{3,20}$/.test(raw)) {
        alert("Username chỉ gồm chữ/số, dài 3-20 ký tự (VD: abc1hc)");
        return;
    }
    currentUsername = raw;
    currentCode = generateCode();

    try {
        await db.collection("LicenseRequest").doc(currentCode).set({
            username: raw,
            status: "created",       // created → paid(pending) → approved / rejected
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
    } catch (e) {
        console.error(e);
        alert("Không tạo được mã. Vui lòng thử lại.\n" + e.message);
        return;
    }

    // Hiện QR
    const payload = buildVietQRPayload(BANK.BIN, BANK.ACCOUNT, PRICE_VND, currentCode);
    renderQR(document.getElementById("qr-canvas"), payload, 280);
    document.getElementById("reg-code").textContent = currentCode;
    document.getElementById("bank-name-label").textContent = "Vietcombank";
    document.getElementById("bank-acc").textContent = BANK.ACCOUNT;
    document.getElementById("bank-name").textContent = BANK.NAME;
    document.getElementById("pay-amount").textContent = vnd(PRICE_VND);
    document.getElementById("pay-msg").textContent = currentCode;
    document.getElementById("reg-step-1").classList.add("hidden");
    document.getElementById("reg-step-2").classList.remove("hidden");
};

document.getElementById("btn-copy-code").onclick = () => {
    navigator.clipboard.writeText(currentCode || "");
};

// "Đã chuyển khoản" → status=pending, hiện banner + listen approve
document.getElementById("btn-paid").onclick = async () => {
    if (!currentCode) return;
    try {
        await db.collection("LicenseRequest").doc(currentCode).update({
            status: "pending",
            paidAt: firebase.firestore.FieldValue.serverTimestamp()
        });
    } catch (e) {
        console.error(e);   // rules cho phép update doc mình tạo? → xem rules
    }
    watchApproval();
};

function watchApproval() {
    document.getElementById("reg-step-2").classList.add("hidden");
    document.getElementById("reg-step-3").classList.remove("hidden");
    document.getElementById("wait-code").textContent = currentCode;

    statusUnsub = db.collection("LicenseRequest").doc(currentCode)
        .onSnapshot(snap => {
            const d = snap.data();
            if (!d) return;
            if (d.status === "approved") {
                // chuyển sang màn nhập mã để tải license
                document.getElementById("enter-code").value = currentCode;
                showView("enter");
                checkCode();
            } else if (d.status === "rejected") {
                document.querySelector("#reg-step-3 .status-banner").innerHTML =
                    "❌ <strong>Bị từ chối.</strong> " + (d.note || "Vui lòng liên hệ admin.");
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
        status.textContent = "Mã phải gồm 6 ký tự.";
        return;
    }

    let req;
    try {
        req = await db.collection("LicenseRequest").doc(code).get();
    } catch (e) {
        status.className = "status-banner error";
        status.textContent = "Lỗi kết nối: " + e.message;
        return;
    }

    if (!req.exists) {
        status.className = "status-banner error";
        status.textContent = "❌ Mã không tồn tại. Kiểm tra lại hoặc đăng ký mới.";
        return;
    }

    const d = req.data();
    if (d.status === "pending" || d.status === "created") {
        status.className = "status-banner pending";
        status.textContent = "⏳ Mã hợp lệ nhưng chưa được duyệt. Quay lại sau khi admin kích hoạt.";
        return;
    }
    if (d.status === "rejected") {
        status.className = "status-banner error";
        status.textContent = "❌ Mã bị từ chối. " + (d.note || "");
        return;
    }

    // approved → lấy config
    let lic;
    try {
        lic = await db.collection("License").doc(code).get();
    } catch (e) {
        status.className = "status-banner error";
        status.textContent = "Lỗi khi tải license: " + e.message;
        return;
    }
    if (!lic.exists) {
        status.className = "status-banner pending";
        status.textContent = "⏳ Đã duyệt nhưng file license chưa sẵn sàng (hệ thống đang tạo). Thử lại sau 1-2 phút.";
        return;
    }

    const data = lic.data();
    status.className = "status-banner ok";
    status.textContent = "✅ Mã đã kích hoạt!";
    document.getElementById("lic-user").textContent = data.username;
    document.getElementById("lic-exp").textContent = data.expiredDate || "không giới hạn";
    dl.classList.remove("hidden");

    // Tải file .bin
    const link = document.getElementById("btn-download-bin");
    link.href = "data:application/octet-stream;base64," + data.config;
    link.download = `${data.username}_${data.year}.bin`;
}

// ===================== DOWNLOAD EXE LINK =====================
// exe được push cùng repo Pages (thư mục release/) — link tương đối
(function initDownload() {
    const a = document.getElementById("btn-download-exe");
    a.href = "release/tBosch.exe";
})();

// ===================== ADMIN LINK (hiện nếu đã login admin — optional) =====================
// Đơn giản: luôn hiện link admin.
document.getElementById("link-admin").style.display = "";
