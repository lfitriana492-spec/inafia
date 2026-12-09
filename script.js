"use strict";

const toast = document.getElementById("toast");
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2800);
}

function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  const focusable = modal.querySelector("button, input, select");
  if (focusable) focusable.focus();
}

function closeModal(modal) {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  if (!document.querySelector(".modal-backdrop.open")) {
    document.body.classList.remove("modal-open");
  }
}

document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => closeModal(button.closest(".modal-backdrop")));
});

document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) closeModal(backdrop);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    document.querySelectorAll(".modal-backdrop.open").forEach(closeModal);
    document.getElementById("sidebar").classList.remove("open");
  }
});

document.getElementById("payButton").addEventListener("click", () => openModal("paymentModal"));
document.getElementById("accountButton").addEventListener("click", () => openModal("loginModal"));
document.getElementById("editProfileButton").addEventListener("click", () => openModal("profileModal"));
document.getElementById("viewProfileButton").addEventListener("click", () => openModal("profileModal"));
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
    document.getElementById("sidebar").classList.remove("open");
  });
});

document.querySelectorAll(".method-card").forEach((card) => {
  card.addEventListener("click", () => {
    document.querySelectorAll(".method-card").forEach((item) => item.classList.remove("selected"));
    card.classList.add("selected");
    document.getElementById("checkoutMethod").value = card.dataset.method;
    updatePaymentInstructions(card.dataset.method);
  });
});

function updatePaymentInstructions(method) {
  const instructions = {
    "Virtual Account": '<strong>Instruksi pembayaran</strong><ol><li>Pilih bank yang ingin Anda gunakan.</li><li>Salin nomor Virtual Account yang ditampilkan.</li><li>Selesaikan pembayaran sebelum batas waktu.</li></ol><div class="va-number">8808 2026 0842 100 <button id="copyVa">Salin</button></div>',
    "QRIS": '<strong>Instruksi pembayaran</strong><ol><li>Buka aplikasi mobile banking atau e-wallet Anda.</li><li>Pilih menu scan QRIS dan pindai kode pembayaran.</li><li>Periksa nominal, lalu konfirmasi pembayaran.</li></ol><div class="va-number">QRIS · Rp 385.000 <span>Siap dipindai</span></div>',
    "E-Wallet": '<strong>Instruksi pembayaran</strong><ol><li>Pilih GoPay, OVO, DANA, atau e-wallet pilihan Anda.</li><li>Anda akan diarahkan untuk mengonfirmasi pembayaran.</li><li>Selesaikan pembayaran di aplikasi e-wallet Anda.</li></ol><div class="va-number">GoPay · OVO · DANA</div>',
    "Kartu debit": '<strong>Instruksi pembayaran</strong><ol><li>Masukkan detail kartu debit pada halaman aman bank Anda.</li><li>Konfirmasi transaksi menggunakan OTP jika diminta.</li><li>Jangan pernah bagikan OTP kepada siapa pun.</li></ol><div class="va-number">Visa · Mastercard · Debit online</div>'
  };
  document.getElementById("instructionBox").innerHTML = instructions[method] || instructions["Virtual Account"];
  const copyVa = document.getElementById("copyVa");
  if (copyVa) copyVa.addEventListener("click", copyVirtualAccount);
}

document.getElementById("checkoutMethod").addEventListener("change", (event) => {
  updatePaymentInstructions(event.target.value);
  document.querySelectorAll(".method-card").forEach((card) => {
    card.classList.toggle("selected", card.dataset.method === event.target.value);
  });
});

async function copyText(value, successMessage) {
  try {
    await navigator.clipboard.writeText(value);
    showToast(successMessage);
  } catch {
    showToast("Tidak dapat menyalin otomatis. Silakan salin secara manual.");
  }
}

function copyVirtualAccount() {
  copyText("880820260842100", "Nomor Virtual Account berhasil disalin.");
}

document.getElementById("copyVa").addEventListener("click", copyVirtualAccount);
document.getElementById("copyId").addEventListener("click", () => {
  copyText("NN-2023-08421", "ID pelanggan berhasil disalin.");
});

document.getElementById("proofUpload").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const allowedTypes = ["image/png", "image/jpeg", "application/pdf"];
  if (!allowedTypes.includes(file.type) || file.size > 5 * 1024 * 1024) {
    event.target.value = "";
    document.getElementById("uploadLabel").innerHTML = "<strong>Pilih file bukti bayar</strong><small>PNG, JPG atau PDF · Maks 5 MB</small>";
    showToast("File tidak sesuai. Gunakan PNG, JPG, atau PDF maksimal 5 MB.");
    return;
  }
  document.getElementById("uploadLabel").innerHTML = `<strong>${escapeHtml(file.name)}</strong><small>${(file.size / 1024 / 1024).toFixed(2)} MB · Dipilih di browser, belum dikirim</small>`;
});

function escapeHtml(text) {
  const element = document.createElement("span");
  element.textContent = text;
  return element.innerHTML;
}

document.getElementById("confirmPaymentButton").addEventListener("click", () => {
  const method = document.getElementById("checkoutMethod").value;
  const rows = document.getElementById("transactionList");
  const date = new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(new Date());
  const safeMethod = escapeHtml(method);
  const newRow = document.createElement("div");
  newRow.className = "transaction-row";
  newRow.innerHTML = `<span class="transaction-icon paid"><svg viewBox="0 0 24 24"><path d="M5 4h14v16l-3.5-2L12 20l-3.5-2L5 20V4Z"/><path d="m9 12 2 2 4-4"/></svg></span><span class="transaction-copy"><strong>Tagihan Internet</strong><small>Desember 2026 · ${date} · ${safeMethod}</small></span><span class="transaction-total"><strong>Rp 385.000</strong><small class="paid-text">Menunggu verifikasi</small></span><button class="receipt-button" data-receipt="Desember 2026" aria-label="Unduh bukti bayar Desember">↓</button>`;
  rows.prepend(newRow);
  closeModal(document.getElementById("paymentModal"));
  document.getElementById("proofUpload").value = "";
  document.getElementById("uploadLabel").innerHTML = "<strong>Pilih file bukti bayar</strong><small>PNG, JPG atau PDF · Maks 5 MB</small>";
  showToast("Simulasi pembayaran dibuat. Tidak ada pembayaran atau unggahan yang dikirim ke server.");
});

function downloadReceipt(month) {
  const receipt = [
    "NUSANET — BUKTI PEMBAYARAN",
    "----------------------------------------",
    "Nama pelanggan : Andi Pratama",
    "ID pelanggan   : NN-2023-08421",
    `Periode        : ${month}`,
    "Nomor invoice  : NN/INV/2026/12/08421",
    "Jumlah         : Rp 385.000",
    "Status         : Pembayaran berhasil",
    "----------------------------------------",
    "Terima kasih telah menggunakan NusaNet."
  ].join("\n");
  const url = URL.createObjectURL(new Blob([receipt], { type: "text/plain;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `bukti-bayar-nusanet-${month.toLowerCase().replaceAll(" ", "-")}.txt`;
  anchor.click();
  URL.revokeObjectURL(url);
  showToast("Bukti pembayaran berhasil diunduh.");
}

document.addEventListener("click", (event) => {
  const receipt = event.target.closest("[data-receipt]");
  if (receipt) downloadReceipt(receipt.dataset.receipt);
});

document.getElementById("fullHistoryButton").addEventListener("click", () => {
  showToast("Semua transaksi yang tersedia sudah ditampilkan.");
});
document.getElementById("viewHistoryButton").addEventListener("click", () => {
  document.getElementById("fullHistoryButton").click();
});
document.getElementById("seeAllMethods").addEventListener("click", () => openModal("paymentModal"));

document.getElementById("loginForm").addEventListener("submit", (event) => {
  event.preventDefault();
  closeModal(document.getElementById("loginModal"));
  showToast("Demo saja: login perlu dihubungkan ke backend autentikasi.");
});

const dateText = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
document.getElementById("todayDate").textContent = dateText.charAt(0).toUpperCase() + dateText.slice(1);
