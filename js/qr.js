/**
 * VietQR EMVCo payload encoder (NAPAS 247).
 * QR rendering dùng thư viện node-qrcode (CDN, đã test kỹ) — xem index.html.
 */
'use strict';

// ---------- CRC16-CCITT (NAPAS requirement) ----------
function crc16Napass(str) {
    let crc = 0xFFFF;
    for (let i = 0; i < str.length; i++) {
        crc ^= str.charCodeAt(i) << 8;
        for (let j = 0; j < 8; j++) {
            crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1);
            crc &= 0xFFFF;
        }
    }
    return crc.toString(16).toUpperCase().padStart(4, "0");
}

function emv(tag, value) {
    return tag + String(value.length).padStart(2, "0") + value;
}

/**
 * Build VietQR payload (EMVCo, dynamic with amount + message).
 * @param bankBin   6-digit bank BIN (e.g. "970436" = Vietcombank)
 * @param account   account number
 * @param amount    number | null
 * @param message   transfer description (mã code)
 */
function buildVietQRPayload(bankBin, account, amount, message) {
    // Beneficiary per the flat NAPAS layout used by vietqr.io (verified
    // byte-for-byte against api.vietqr.io/v2/generate output):
    //   38/00 GUID, 38/01 nested (00 BIN + 01 account), 38/02 QRIBFTTA
    // (the extra "consumer emulation" nesting layer some docs show makes
    // strict parsers like Techcombank reject the QR)
    const beneficiary = emv("00", "A000000727") +
        emv("01", emv("00", bankBin) + emv("01", account)) +
        emv("02", "QRIBFTTA");   // chuyển nhanh 247 tới số TK

    let payload =
        emv("00", "01") +          // payload format indicator
        emv("01", "12") +          // dynamic (có amount)
        emv("38", beneficiary) +   // merchant account information (NAPAS)
        emv("53", "704") +         // currency VND
        (amount ? emv("54", String(Math.round(amount))) : "") +
        emv("58", "VN") +
        emv("62", emv("08", (message || "").slice(0, 25)));

    payload += "6304";  // CRC placeholder (not a TLV of value "04")
    return payload + crc16Napass(payload);
}

/** Render payload vào container (dùng qrcodejs — window.QRCode constructor).
 * Container phải là <div> (qrcodejs tự chèn canvas + img bên trong). */
function renderQR(container, payload, pxSize) {
    container.innerHTML = "";                  // clear previous render
    const size = pxSize || 280;
    new QRCode(container, {
        text: payload,
        width: size,
        height: size,
        colorDark: "#000000",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.M,
        // giữ đúng kích thước pixel trên img render (tránh méo)
        useSVG: false
    });
    const img = container.querySelector("img");
    if (img) {
        img.style.width = size + "px";
        img.style.height = size + "px";
        img.style.display = "block";
        img.style.margin = "0 auto";
    }
}
