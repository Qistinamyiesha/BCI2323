/* =========================================================
   Exhibitions page - list, search and filter exhibitions
   ========================================================= */

const EXHIBITIONS = [
  {
    title: "Weaving Love and Faith",
    image: "images/exh-syed-thajudeen.jpg",
    artist: "Syed Thajudeen Shaikh Abu Talib",
    type: "solo",
    dates: "Nov 2024 - Feb 2025",
    icon: "💞", theme: "t1",
    text: "A solo exhibition by the well-known Malaysian painter, known for his colourful figurative paintings on themes of love, faith and culture."
  },
  {
    title: "Nik Zainal: Wayang Dunia (The World as a Stage)",
    image: "images/exh-nik-zainal.jpg",
    artist: "Nik Zainal",
    type: "solo",
    dates: "19 May - 30 Nov 2025",
    icon: "🎭", theme: "t2",
    text: "Around 40 works by the late Nik Zainal. Best known for wayang kulit figures, the show also highlights his lesser-known landscapes and abstract paintings."
  },
  {
    title: "When Craft Becomes Attitude",
    image: "images/exh-craft.jpg",
    artist: "Anniketyni Madian, Faizal Yunus, Saiful Razman, Zulkifli Lee",
    type: "group",
    dates: "19 May - 30 Nov 2025",
    icon: "🧵", theme: "t4",
    text: "Eleven new works by four contemporary artists, from sculpture inspired by Iban Pua Kumbu to works made with tissue, gauze and natural materials."
  },
  {
    title: "Jawi: Art Heritage for the Future",
    image: "images/exh-jawi.jpg",
    artist: "Akademi Jawi Malaysia",
    type: "heritage",
    dates: "21 May - 31 Dec 2025",
    icon: "✒️", theme: "t3",
    text: "A showcase of Jawi script as an art form, and why this writing heritage matters for future generations."
  },
  {
    title: "Tun Teja: A Tapestry of Heritage, Empowerment, and Artistry",
    image: "images/exh-tun-teja.jpg",
    artist: "Norfazlin Zulkifli",
    type: "heritage",
    dates: "21 May - 31 Dec 2025",
    icon: "👘", theme: "t5",
    text: "Art and textiles telling the story of Tun Teja, the legendary Pahang princess, as a symbol of heritage and women's empowerment."
  }
];

const TYPE_LABEL = { solo: "Solo", group: "Group", heritage: "Heritage" };

function renderExhibitions(list) {
  const box = document.getElementById("exhibitionList");
  document.getElementById("resultCount").textContent =
    `Showing ${list.length} of ${EXHIBITIONS.length} exhibitions`;

  if (list.length === 0) {
    box.innerHTML = `<p>No exhibitions match your search.</p>`;
    return;
  }
  box.innerHTML = list.map(e => `
    <div class="card">
      <div class="thumb ${e.theme}" style="--img:url('${e.image}')" data-label="${TYPE_LABEL[e.type] + " exhibition"}"></div>
      <div class="body">
        <span class="tag">${TYPE_LABEL[e.type]}</span>
        <h3>${escapeHtml(e.title)}</h3>
        <p>${escapeHtml(e.text)}</p>
        <div class="meta"><strong>Artist:</strong> ${escapeHtml(e.artist)}<br>
          <strong>Dates:</strong> ${e.dates}</div>
      </div>
    </div>`).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  renderExhibitions(EXHIBITIONS);

  const form = document.getElementById("filterForm");
  const errorBox = document.getElementById("searchError");

  form.addEventListener("submit", e => {
    e.preventDefault();
    const text = document.getElementById("searchText").value.trim();
    const type = document.getElementById("typeFilter").value;

    // Validation: search text optional, but if typed it needs 2+ letters and no symbols
    if (text.length === 1) {
      showAlert(errorBox, "error", "Please type at least 2 characters to search.");
      return;
    }
    if (text && !/^[A-Za-z0-9 :'\-]+$/.test(text)) {
      showAlert(errorBox, "error", "Search can only contain letters, numbers and spaces.");
      return;
    }
    errorBox.className = "alert";

    const query = text.toLowerCase();
    const result = EXHIBITIONS.filter(ex =>
      (type === "all" || ex.type === type) &&
      (ex.title.toLowerCase().includes(query) || ex.artist.toLowerCase().includes(query))
    );
    renderExhibitions(result);
  });
});
