/**
 * tBosch Payment Portal — Firebase config (dùng chung user + admin page).
 * Web API keys are public by design — access control via Firestore Rules.
 */
'use strict';

const FIREBASE_CONFIG = {
    apiKey: "REPLACE_ME",
    authDomain: "REPLACE_ME.firebaseapp.com",
    projectId: "b-time-statement",
    storageBucket: "REPLACE_ME.appspot.com",
    messagingSenderId: "REPLACE_ME",
    appId: "REPLACE_ME"
};

// ===================== BANK (VietQR) =====================
const BANK = {
    BIN: "970436",            // VPBank
    ACCOUNT: "1014651160",
    NAME: "VU DANG TUAN",     // TODO: xác nhận đúng tên chủ TK in trên app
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
