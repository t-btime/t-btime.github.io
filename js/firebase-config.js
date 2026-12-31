/**
 * tBosch Payment Portal — Firebase config (dùng chung user + admin page).
 * Web API keys are public by design — access control via Firestore Rules.
 */
'use strict';

const FIREBASE_CONFIG = {
    apiKey: "AIzaSyB3_vDOqI5XTQv1PY3VZuxut8jC2pLkoc0",
    authDomain: "t-btime.firebaseapp.com",
    projectId: "t-btime",
    storageBucket: "t-btime.firebasestorage.app",
    messagingSenderId: "235280023678",
    appId: "1:235280023678:web:44cb42e285eb20d29c582f"
};

// ===================== BANK (VietQR) =====================
const BANK = {
    BIN: "970436",            // Vietcombank
    ACCOUNT: "1014651160",
    NAME: "VU DANG TUAN",     // PGD My Dinh (verify: VU DANG TUAN)
    TEMPLATE: "qr_only"
};

// ===================== PRICE =====================
const PRICE_VND = 200000; // TODO: xác nhận giá premium

// ===================== HELPERS =====================
function generateCode() {
    // Mã 6 ký tự, bỏ ký tự dễ nhầm (0/O, 1/I)
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "";
    const rnd = new Uint32Array(6);
    crypto.getRandomValues(rnd);
    for (let i = 0; i < 6; i++) out += chars[rnd[i] % chars.length];
    return out;
}

function vnd(n) {
    return n.toLocaleString("vi-VN") + "₫";
}
