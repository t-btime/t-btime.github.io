/**
 * tBosch Payment Portal — i18n strings + language switcher.
 * Language persisted in localStorage ("tb_lang"), default Vietnamese.
 */
'use strict';

const I18N = {
    en: {
        // ---------- index.html ----------
        APP_SUBTITLE: "Premium License",
        NAV_DOWNLOAD: "Download app",
        NAV_ADMIN: "Admin",
        BRAND_TITLE: "Back to home",
        CHOOSE_TITLE: "Activate Premium",
        CHOOSE_SUB: "Choose how you want to continue:",
        HAVE_CODE: "Enter existing code",
        HAVE_CODE_SUB: "You already transferred money and have a 6-character code",
        REGISTER: "New registration",
        REGISTER_SUB: "No code yet — create one and make the transfer",
        DL_TITLE: "\uD83D\uDCE5 Download the app",
        DL_SUB: "Latest build for Windows — Freemium mode is free forever.",
        DL_BTN: "Download tBosch.exe",
        BACK: "\u2190 Back",
        REG_TITLE: "Register Premium",
        REG_USERNAME_LABEL: "Username (your NTID)",
        REG_USERNAME_HINT: "Username must match the name shown in the tBosch app. Case is normalized automatically.",
        REG_CREATE: "Create payment code",
        CODE_LABEL: "Code",
        COPY_TITLE: "Copy code",
        BANK_NAME: "Bank",
        BANK_ACCOUNT: "Account number",
        BANK_HOLDER: "Account holder",
        PAY_AMOUNT: "Amount",
        PAY_MSG: "Transfer message",
        PAID_PROMPT: "Already transferred? Click the button below to put your code in the review queue.",
        SAVE_CODE_NOTE: "\u26a0 Save this code (screenshot or write it down) \u2014 you will need it to check the status and download your license.",
        PREV_TITLE: "Your previous registration:",
        PREV_OPEN: "View this registration",
        PREV_DELETE: "Remove from this device",
        PREV_DELETE_CONFIRM: "Remove {code} from this device? (This does not delete the request \u2014 you can still use the code on the main page.)",
        PAID_BTN: "\u2713 I have transferred",
        WAITING_TITLE: "\u23F3 Waiting for approval.",
        WAITING_BODY: " The admin will verify your transfer and activate code ",
        WAITING_TAIL: ". This page updates automatically — you can close the tab and come back later via \"Enter existing code\".",
        REJECTED_TITLE: "\u274C Rejected. ",
        REJECTED_CONTACT: "Please contact the admin.",
        ENTER_TITLE: "Enter existing code",
        ENTER_CODE_LABEL: "6-character code",
        ENTER_PLACEHOLDER: "e.g. EJOY8B",
        CHECK_BTN: "Check code",
        LIC_VALID: "\u2705 Valid license for",
        LIC_EXPIRY: "— expires",
        LIC_DL: "Download license file (.bin)",
        LIC_HINT: "Copy this .bin file next to tBosch.exe and restart the app.",
        ERR_CODE_LEN: "Code must be exactly 6 characters.",
        ERR_CONN: "Connection error: ",
        ERR_NOT_FOUND: "\u274C Code not found. Double-check or register a new one.",
        PENDING_NOT_APPROVED: "\u23F3 Code is valid but not approved yet. Come back after the admin activates it.",
        ERR_REJECTED: "\u274C Code was rejected. ",
        PENDING_BUILDING: "\u23F3 Approved but the license file is not ready yet (system is building). Try again in 1-2 minutes.",
        LIC_ACTIVATED: "\u2705 Code activated!",
        NO_EXPIRY: "no expiry",
        ERR_CREATE_USER: "Username must be 3-20 letters/digits (e.g. abc1hc)",
        SPAM_REUSE: "This username already has an open request: {codes}.\n\nOK = create another code anyway, Cancel = reuse the existing one (check the previous page/code).",
        ERR_COOLDOWN: "This username was just used to create a code. Please wait 10 minutes before creating another one.",
        ERR_RULES_NOT_DEPLOYED: "Service is being updated — please try again in a few minutes.",
        DUP_WARN: "This username has multiple open requests — possible spam. Review before approving.",
        ERR_CREATE_FAIL: "Could not create the code. Please try again.\n",
        // ---------- admin.html ----------
        ADMIN_TITLE: "tBosch \u2014 Admin",
        LOGOUT: "Log out",
        LOGIN_TITLE: "Admin Login",
        EMAIL: "Email",
        PASSWORD: "Password",
        LOGIN_BTN: "Sign in",
        LOGIN_ERR: "Wrong email or password. (",
        PANEL_TITLE: "License Requests",
        SEARCH_PLACEHOLDER: "Search code / username...",
        FILTER_PENDING: "Pending",
        FILTER_APPROVED: "Approved",
        FILTER_REJECTED: "Rejected",
        FILTER_ALL: "All",
        BULK_SELECTED: "selected",
        BULK_APPROVE: "\u2713 Approve selected",
        BULK_DELETE_BTN: "Delete selected",
        BULK_DELETE_CONFIRM: "Delete {n} selected request(s)? This cannot be undone.",
        BULK_CLEAR: "Clear selection",
        LOADING: "Loading...",
        NO_REQUESTS: "No requests.",
        NO_MATCH: "No matching results.",
        APPROVE_BTN: "\u2713 Approve",
        REJECT_BTN: "\u2715 Reject",
        BUILD_BTN: "\u2699 Build/Rebuild license",
        DELETE_BTN: "\uD83D\uDDD1 Delete",
        CREATED_AT: "Created:",
        APPROVED_AT: "Approved:",
        DIALOG_TITLE: "Approve code",
        DIALOG_USER: "User",
        DIALOG_YEAR: "License year",
        DIALOG_EXPIRY: "Expires (empty = per year)",
        CANCEL: "Cancel",
        DIALOG_CONFIRM: "Approve & Build license",
        DELETE_CONFIRM: "Delete request {code} (user: {user}, status: {status})?\nThe matching license build (if any) will be deleted too.",
        REJECT_CONFIRM: "Reject code {code}?",
        BULK_CONFIRM: "Approve {n} selected request(s) (year = next year by default)?",
        BULK_DONE: "\u2705 Approved + triggered build for {n} code(s).",
        BULK_NO_PAT: "No GitHub PAT yet — click Build on each code to enter one.",
        TRIGGER_OK: "\u2705 Build triggered. CI will create the .bin and store it in Firestore within 1-2 minutes.",
        TRIGGER_401: "Token invalid/expired. Cleared — click Build again to enter a new one.",
        TRIGGER_ERR: "GitHub returned ",
        TRIGGER_CONN: "GitHub API error: ",
        PAT_PROMPT: "Enter a GitHub Personal Access Token (fine-grained, Actions: read+write).\nStored in the Firestore Admin doc — enter once for all admin devices:",
        PAT_CLEARED: "Token invalid/expired. Cleared — click Build again to enter a new token.",
        NOT_ADMIN: "This account has no admin rights.",
        BUILD_FAIL_LOG: "Build {code} failed: ",
        // currency formatting
        fmtVND: null  // replaced by function
    },
    vi: {
        APP_SUBTITLE: "Premium License",
        NAV_DOWNLOAD: "T\u1EA3i \u1EE9ng d\u1EE5ng",
        NAV_ADMIN: "Qu\u1EA3n l\u00FD",
        BRAND_TITLE: "V\u1EC1 trang ch\u1EE7",
        CHOOSE_TITLE: "K\u00EDch ho\u1EA1t Premium",
        CHOOSE_SUB: "Ch\u1ECDn c\u00E1ch b\u1EA1n mu\u1ED1n ti\u1EBFp t\u1EE5c:",
        HAVE_CODE: "Nh\u1EADp m\u00E3 s\u1EB5n c\u00F3",
        HAVE_CODE_SUB: "B\u1EA1n \u0111\u00E3 chuy\u1EC3n kho\u1EA3n v\u00E0 c\u00F3 m\u00E3 6 k\u00FD t\u1EF1",
        REGISTER: "\u0110\u0103ng k\u00FD m\u1EDBi",
        REGISTER_SUB: "Ch\u01B0a c\u00F3 m\u00E3 \u2014 t\u1EA1o m\u00E3 v\u00E0 chuy\u1EC3n kho\u1EA3n",
        DL_TITLE: "\uD83D\uDCE5 T\u1EA3i \u1EE9ng d\u1EE5ng",
        DL_SUB: "B\u1EA3n m\u1EDBi nh\u1EA5t cho Windows \u2014 mi\u1EC5n ph\u00ED d\u00F9ng ch\u1EBF \u0111\u1ED9 Freemium.",
        DL_BTN: "T\u1EA3i tBosch.exe",
        BACK: "\u2190 Quay l\u1EA1i",
        REG_TITLE: "\u0110\u0103ng k\u00FD Premium",
        REG_USERNAME_LABEL: "Username (NTID c\u1EE7a b\u1EA1n)",
        REG_USERNAME_HINT: "Username ph\u1EA3i tr\u00F9ng v\u1EDBi t\u00EAn hi\u1EC3n th\u1ECB trong \u1EE9ng d\u1EE5ng tBosch. Vi\u1EBFt hoa/th\u01B0\u1EDDng \u0111\u01B0\u1EE3c chu\u1EA9n h\u00F3a t\u1EF1 \u0111\u1ED9ng.",
        REG_CREATE: "T\u1EA1o m\u00E3 thanh to\u00E1n",
        CODE_LABEL: "Code",
        COPY_TITLE: "Copy m\u00E3",
        BANK_NAME: "Ng\u00E2n h\u00E0ng",
        BANK_ACCOUNT: "S\u1ED1 t\u00E0i kho\u1EA3n",
        BANK_HOLDER: "Ch\u1EE7 t\u00E0i kho\u1EA3n",
        PAY_AMOUNT: "S\u1ED1 ti\u1EC1n",
        PAY_MSG: "N\u1ED9i dung CK",
        PAID_PROMPT: "\u0110\u00E3 chuy\u1EC3n kho\u1EA3n xong? B\u1EA5m n\u00FAt b\u00EAn d\u01B0\u1EDBi \u0111\u1EC3 \u0111\u01B0a m\u00E3 v\u00E0o h\u00E0ng ch\u1EDD duy\u1EC7t.",
        SAVE_CODE_NOTE: "\u26a0 L\u01B0u l\u1EA1i m\u00E3 n\u00E0y (ch\u1EE5p m\u00E0n h\u00ECnh ho\u1EB7c ghi l\u1EA1i) \u2014 b\u1EA1n s\u1EBD d\u00F9ng m\u00E3 \u0111\u1EC3 ki\u1EC3m tra tr\u1EA1ng th\u00E1i v\u00E0 t\u1EA3i file license.",
        PREV_TITLE: "\u0110\u0103ng k\u00FD tr\u01B0\u1EDBc \u0111\u00F3 c\u1EE7a b\u1EA1n:",
        PREV_OPEN: "Xem l\u1EA1i \u0111\u0103ng k\u00FD n\u00E0y",
        PREV_DELETE: "Xo\u00E1 kh\u1ECFi m\u00E1y n\u00E0y",
        PREV_DELETE_CONFIRM: "Xo\u00E1 {code} kh\u1ECFi m\u00E1y n\u00E0y? (Kh\u00F4ng x\u00F3a request \u2014 b\u1EA1n v\u1EABn d\u00F9ng \u0111\u01B0\u1EE3c m\u00E3 \u1EDF trang ch\u00EDnh.)",
        PAID_BTN: "\u2713 \u0110\u00E3 chuy\u1EC3n kho\u1EA3n",
        WAITING_TITLE: "\u23F3 \u0110ang ch\u1EDD duy\u1EC7t.",
        WAITING_BODY: " Admin s\u1EBD ki\u1EC3m tra kho\u1EA3n chuy\u1EC3n v\u00E0 k\u00EDch ho\u1EA1t m\u00E3 ",
        WAITING_TAIL: ". Trang n\u00E0y s\u1EBD t\u1EF1 c\u1EADp nh\u1EADt \u2014 b\u1EA1n c\u00F3 th\u1EC3 t\u1EAFt tab v\u00E0 quay l\u1EA1i sau, nh\u1EADp m\u00E3 \u1EDF m\u1EE5c \"Nh\u1EADp m\u00E3 s\u1EB5n c\u00F3\".",
        REJECTED_TITLE: "\u274C B\u1ECB t\u1EEB ch\u1ED1i. ",
        REJECTED_CONTACT: "Vui l\u00F2ng li\u00EAn h\u1EC7 admin.",
        ENTER_TITLE: "Nh\u1EADp m\u00E3 s\u1EB5n c\u00F3",
        ENTER_CODE_LABEL: "M\u00E3 6 k\u00FD t\u1EF1",
        ENTER_PLACEHOLDER: "vd: EJOY8B",
        CHECK_BTN: "Ki\u1EC3m tra m\u00E3",
        LIC_VALID: "\u2705 License h\u1EE3p l\u1EC7 cho",
        LIC_EXPIRY: "\u2014 h\u1EBFt h\u1EA1n",
        LIC_DL: "T\u1EA3i file license (.bin)",
        LIC_HINT: "Copy file .bin n\u00E0y v\u00E0o c\u00F9ng th\u01B0 m\u1EE5c v\u1EDBi tBosch.exe v\u00E0 kh\u1EDFi \u0111\u1ED9ng l\u1EA1i \u1EE9ng d\u1EE5ng.",
        ERR_CODE_LEN: "M\u00E3 ph\u1EA3i g\u1ED3m 6 k\u00FD t\u1EF1.",
        ERR_CONN: "L\u1ED7i k\u1EBFt n\u1ED1i: ",
        ERR_NOT_FOUND: "\u274C M\u00E3 kh\u00F4ng t\u1ED3n t\u1EA1i. Ki\u1EC3m tra l\u1EA1i ho\u1EB7c \u0111\u0103ng k\u00FD m\u1EDBi.",
        PENDING_NOT_APPROVED: "\u23F3 M\u00E3 h\u1EE3p l\u1EC7 nh\u01B0ng ch\u01B0a \u0111\u01B0\u1EE3c duy\u1EC7t. Quay l\u1EA1i sau khi admin k\u00EDch ho\u1EA1t.",
        ERR_REJECTED: "\u274C M\u00E3 b\u1ECB t\u1EEB ch\u1ED1i. ",
        PENDING_BUILDING: "\u23F3 \u0110\u00E3 duy\u1EC7t nh\u01B0ng file license ch\u01B0a s\u1EB5n s\u00E0ng (h\u1EC7 th\u1ED1ng \u0111ang t\u1EA1o). Th\u1EED l\u1EA1i sau 1-2 ph\u00FAt.",
        LIC_ACTIVATED: "\u2705 M\u00E3 \u0111\u00E3 k\u00EDch ho\u1EA1t!",
        NO_EXPIRY: "kh\u00F4ng gi\u1EDBi h\u1EA1n",
        ERR_CREATE_USER: "Username ch\u1EC9 g\u1ED3m ch\u1EE9/s\u1ED1, d\u00E0i 3-20 k\u00FD t\u1EF1 (VD: abc1hc)",
        SPAM_REUSE: "Username này đã có request đang mở: {codes}.\n\nOK = vẫn tạo mã mới, Cancel = dùng lại mã cũ (kiểm tra lại trang/mã trước đó).",
        ERR_COOLDOWN: "Username này vừa tạo mã. Vui lòng đợi 10 phút để tạo mã mới.",
        ERR_RULES_NOT_DEPLOYED: "Dịch vụ đang nâng cấp — vui lòng thử lại sau vài phút.",
        DUP_WARN: "Username này có nhiều request đang mở — có thể spam. Kiểm tra trước khi duyệt.",
        ERR_CREATE_FAIL: "Kh\u00F4ng t\u1EA1o \u0111\u01B0\u1EE3c m\u00E3. Vui l\u00F2ng th\u1EED l\u1EA1i.\n",
        ADMIN_TITLE: "tBosch \u2014 Admin",
        LOGOUT: "\u0110\u0103ng xu\u1EA5t",
        LOGIN_TITLE: "Admin Login",
        EMAIL: "Email",
        PASSWORD: "M\u1EADt kh\u1EA9u",
        LOGIN_BTN: "\u0110\u0103ng nh\u1EADp",
        LOGIN_ERR: "Sai email ho\u1EB7c m\u1EADt kh\u1EA9u. (",
        PANEL_TITLE: "License Requests",
        SEARCH_PLACEHOLDER: "T\u00ECm m\u00E3 / username...",
        FILTER_PENDING: "Ch\u1EDD duy\u1EC7t",
        FILTER_APPROVED: "\u0110\u00E3 duy\u1EC7t",
        FILTER_REJECTED: "T\u1EEB ch\u1ED1i",
        FILTER_ALL: "T\u1EA5t c\u1EA3",
        BULK_SELECTED: "\u0110\u00E3 ch\u1ECDn",
        BULK_APPROVE: "\u2713 Duy\u1EC7t t\u1EA5t c\u1EA3 \u0111\u00E3 ch\u1ECDn",
        BULK_DELETE_BTN: "Xóa tất cả đã chọn",
        BULK_DELETE_CONFIRM: "Xóa {n} request đã chọn? Không thể hoàn tác.",
        BULK_CLEAR: "B\u1ECF ch\u1ECDn",
        LOADING: "\u0110ang t\u1EA3i...",
        NO_REQUESTS: "Kh\u00F4ng c\u00F3 y\u00EAu c\u1EA7u n\u00E0o.",
        NO_MATCH: "Kh\u00F4ng kh\u1EDBp k\u1EBFt qu\u1EA3 n\u00E0o.",
        APPROVE_BTN: "\u2713 Duy\u1EC7t",
        REJECT_BTN: "\u2715 T\u1EEB ch\u1ED1i",
        BUILD_BTN: "\u2699 Build/Rebuild license",
        DELETE_BTN: "\uD83D\uDDD1 X\u00F3a",
        CREATED_AT: "T\u1EA1o:",
        APPROVED_AT: "Duy\u1EC7t:",
        DIALOG_TITLE: "Duy\u1EC7t m\u00E3",
        DIALOG_USER: "User",
        DIALOG_YEAR: "N\u0103m license",
        DIALOG_EXPIRY: "H\u1EBFt h\u1EA1n (\u0111\u1EC3 tr\u1ED1ng = theo n\u0103m)",
        CANCEL: "H\u1EE7y",
        DIALOG_CONFIRM: "Duy\u1EC7t & Build license",
        DELETE_CONFIRM: "X\u00F3a request {code} (user: {user}, status: {status})?\nLicense build t\u01B0\u01A1ng \u1EE9ng (n\u1EBFu c\u00F3) c\u0169ng b\u1ECB x\u00F3a.",
        REJECT_CONFIRM: "T\u1EEB ch\u1ED1i m\u00E3 {code}?",
        BULK_CONFIRM: "Duy\u1EC7t {n} request \u0111\u00E3 ch\u1ECDn (n\u0103m m\u1EB7c \u0111\u1ECBnh = n\u0103m sau)?",
        BULK_DONE: "\u2705 \u0110\u00E3 duy\u1EC7t + trigger build {n} m\u00E3.",
        BULK_NO_PAT: "Ch\u01B0a c\u00F3 GitHub PAT \u2014 b\u1EA5m Build t\u1EEBng m\u00E3 \u0111\u1EC3 nh\u1EADp.",
        TRIGGER_OK: "\u2705 \u0110\u00E3 trigger build license. CI s\u1EBD t\u1EA1o file .bin v\u00E0 l\u01B0u v\u00E0o Firestore trong 1-2 ph\u00FAt.",
        TRIGGER_401: "Token sai/h\u1EBFt h\u1EA1n. \u0110\u00E3 x\u00F3a \u2014 b\u1EA5m Build l\u1EA1i \u0111\u1EC3 nh\u1EADp token m\u1EDBi.",
        TRIGGER_ERR: "GitHub tr\u1EA3 ",
        TRIGGER_CONN: "L\u1ED7i g\u1ECDi GitHub API: ",
        PAT_PROMPT: "Nh\u1EADp GitHub Personal Access Token (fine-grained, quy\u1EC1n Actions: read+write).\nToken l\u01B0u trong Firestore Admin doc \u2014 nh\u1EADp 1 l\u1EA7n cho m\u1ECDi m\u00E1y admin:",
        PAT_CLEARED: "Token sai/h\u1EBFt h\u1EA1n. \u0110\u00E3 x\u00F3a \u2014 b\u1EA5m Build l\u1EA1i \u0111\u1EC3 nh\u1EADp token m\u1EDBi.",
        NOT_ADMIN: "T\u00E0i kho\u1EA3n n\u00E0y kh\u00F4ng c\u00F3 quy\u1EC1n admin.",
        BUILD_FAIL_LOG: "Build {code} th\u1EA5t b\u1EA1i: "
    }
};

function t(key) {
    const lang = localStorage.getItem("tb_lang") || "vi";
    return (I18N[lang] && I18N[lang][key]) || I18N.vi[key] || key;
}

function fmtVND(n) {
    const lang = localStorage.getItem("tb_lang") || "vi";
    return lang === "en"
        ? n.toLocaleString("en-US") + " VND"
        : n.toLocaleString("vi-VN") + "\u20AB";
}

function currentLang() {
    return localStorage.getItem("tb_lang") || "vi";
}

function setLang(lang) {
    localStorage.setItem("tb_lang", lang);
    applyLang();
}

/** Re-render all static text (elements carry data-i18n attributes). */
function applyLang() {
    document.documentElement.lang = currentLang() === "en" ? "en" : "vi";
    document.querySelectorAll("[data-i18n]").forEach(el => {
        el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-title]").forEach(el => {
        el.title = t(el.dataset.i18nTitle);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
        el.placeholder = t(el.dataset.i18nPlaceholder);
    });
}

/** Language toggle button in the topbar. */
function initLangToggle() {
    const btn = document.getElementById("btn-lang");
    if (!btn) return;
    const render = () => { btn.textContent = currentLang() === "vi" ? "EN" : "VI"; };
    btn.onclick = () => {
        setLang(currentLang() === "vi" ? "en" : "vi");
        render();
        document.dispatchEvent(new Event("tb:langchange"));
    };
    render();
}