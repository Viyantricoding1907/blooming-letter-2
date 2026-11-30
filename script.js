
const formBox = document.getElementById("formBox");
const senderInput = document.getElementById("sender");
const receiverInput = document.getElementById("receiver");
const messageInput = document.getElementById("message");
const createBtn = document.getElementById("createBtn");
const formStatus = document.getElementById("formStatus");

const giftArea = document.getElementById("giftArea");
const bouquetImage = document.getElementById("bouquetImage");
const flowerCaption = document.getElementById("flowerCaption");
const bouquetOptions = document.querySelectorAll(".bouquet-option");

const envelope = document.getElementById("envelope");
const letterReceiver = document.getElementById("letterReceiver");
const letterSender = document.getElementById("letterSender");
const letterMessage = document.getElementById("letterMessage");
const openText = document.getElementById("openText");

const copyBtn = document.getElementById("copyBtn");
const whatsappBtn = document.getElementById("whatsappBtn");
const resetBtn = document.getElementById("resetBtn");
const statusText = document.getElementById("status");

const bouquets = {
  pink: {
    image: "https://superbloomish.com/cdn/shop/files/Poppy_Love.jpg?v=1743520651",
    caption: "A soft pink bouquet, made with love ♡"
  },
  red: {
    image: "https://artflora.ru/sites/default/files/08c2b077cd3c1afc589bb35fe3c3863a.jpg",
    caption: "A beautiful red bouquet, full of warmth ♡"
  },
  white: {
    image: "https://immanuelflorist.com/cdn/shop/files/monochromatic-white-bouquet-844788.webp?v=1727171834&width=1920",
    caption: "A pure and elegant white bouquet ♡"
  },
  yellow: {
    image: "https://jm.com.sg/cdn/shop/files/Blair_2.png?v=1755246244&width=1214",
    caption: "A cheerful yellow bouquet, just for you ♡"
  }
};

let selectedColor = "pink";
let currentLetter = {
  from: "",
  to: "",
  message: "",
  color: "pink"
};

// PILIH WARNA BUKET
bouquetOptions.forEach((option) => {
  option.addEventListener("click", () => {
    bouquetOptions.forEach((item) => item.classList.remove("active"));

    option.classList.add("active");
    selectedColor = option.dataset.color;
  });
});

// TAMPILKAN BUKET DAN SURAT
function tampilkanSurat(data) {
  currentLetter = data;

  const bouquet = bouquets[data.color] || bouquets.pink;

  formBox.style.display = "none";
  giftArea.style.display = "block";

  letterReceiver.textContent = data.to;
  letterSender.textContent = data.from;
  letterMessage.textContent = data.message;

  flowerCaption.textContent = bouquet.caption;
  envelope.classList.remove("open");
  envelope.setAttribute("aria-expanded", "false");
  openText.textContent = "Klik amplop untuk membuka surat";

  // Mulai animasi buket dari awal
  bouquetImage.classList.remove("appear");
  bouquetImage.src = bouquet.image;

  bouquetImage.onload = () => {
    void bouquetImage.offsetWidth;
    bouquetImage.classList.add("appear");
  };

  bouquetImage.onerror = () => {
    flowerCaption.textContent = "Maaf, gambar buket gagal dimuat. Coba pilih warna lain.";
  };

  // Simpan isi surat dan warna ke alamat halaman
  const params = new URLSearchParams();
  params.set("from", data.from);
  params.set("to", data.to);
  params.set("message", data.message);
  params.set("color", data.color);

  history.replaceState(null, "", `${location.pathname}?${params.toString()}`);

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// TOMBOL BUAT BUKET
createBtn.addEventListener("click", () => {
  const from = senderInput.value.trim();
  const to = receiverInput.value.trim();
  const message = messageInput.value.trim();

  if (!from || !to || !message) {
    formStatus.textContent = "Isi nama pengirim, penerima, dan surat terlebih dahulu ya.";
    return;
  }

  formStatus.textContent = "";

  tampilkanSurat({
    from,
    to,
    message,
    color: selectedColor
  });
});

// BUKA DAN TUTUP AMPLOP
function toggleEnvelope() {
  const isOpen = envelope.classList.toggle("open");

  envelope.setAttribute("aria-expanded", String(isOpen));
  openText.textContent = isOpen
    ? "Klik amplop untuk menutup surat"
    : "Klik amplop untuk membuka surat";
}

envelope.addEventListener("click", toggleEnvelope);

envelope.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    toggleEnvelope();
  }
});

// BUAT LINK UNTUK DIBAGIKAN
function buatLink() {
  const params = new URLSearchParams();

  params.set("from", currentLetter.from);
  params.set("to", currentLetter.to);
  params.set("message", currentLetter.message);
  params.set("color", currentLetter.color);

  return `${location.origin}${location.pathname}?${params.toString()}`;
}

// SALIN LINK
copyBtn.addEventListener("click", async () => {
  const link = buatLink();

  try {
    await navigator.clipboard.writeText(link);
    statusText.textContent = "Link berhasil disalin! ♡";
  } catch (error) {
    const tempInput = document.createElement("textarea");
    tempInput.value = link;
    document.body.appendChild(tempInput);
    tempInput.select();

    const berhasil = document.execCommand("copy");
    tempInput.remove();

    statusText.textContent = berhasil
      ? "Link berhasil disalin! ♡"
      : "Tidak bisa menyalin link. Silakan salin dari alamat browser.";
  }
});

// BAGIKAN MELALUI WHATSAPP
whatsappBtn.addEventListener("click", () => {
  const link = buatLink();

  const text = `Hai ${currentLetter.to}, ada surat dan buket bunga khusus untukmu! Buka di sini ya: ${link}`;

  const whatsappLink = `https://wa.me/?text=${encodeURIComponent(text)}`;

  window.open(whatsappLink, "_blank", "noopener,noreferrer");
});

// BUAT SURAT BARU
resetBtn.addEventListener("click", () => {
  history.replaceState(null, "", location.pathname);
  location.reload();
});

// BUKA SURAT DARI LINK YANG DIBAGIKAN
function bacaLink() {
  const params = new URLSearchParams(location.search);

  const from = params.get("from");
  const to = params.get("to");
  const message = params.get("message");
  const color = params.get("color") || "pink";

  if (from && to && message) {
    selectedColor = bouquets[color] ? color : "pink";

    bouquetOptions.forEach((option) => {
      option.classList.toggle(
        "active",
        option.dataset.color === selectedColor
      );
    });

    tampilkanSurat({
      from,
      to,
      message,
      color: selectedColor
    });
  }
}

bacaLink();
