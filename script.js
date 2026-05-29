const searchInput = document.querySelector("#assetSearch");
const statusCards = document.querySelectorAll(".kpi-row article");

if (searchInput) {
  searchInput.addEventListener("focus", () => {
    statusCards.forEach((card, index) => {
      card.style.transform = index === 0 ? "translateY(-4px)" : "translateY(0)";
      card.style.transition = "transform 180ms ease";
    });
  });

  searchInput.addEventListener("blur", () => {
    statusCards.forEach((card) => {
      card.style.transform = "translateY(0)";
    });
  });
}
