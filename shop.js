document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("searchInput");
  const searchBtn = document.getElementById("searchBtn");

  // create "not available" message
  const message = document.createElement("p");
  message.textContent = "Not available in store — contact the store";
  message.style.display = "none";
  message.style.marginTop = "8px";
  message.style.textAlign = "center";
  message.style.fontWeight = "bold";
  message.style.color = "red";

  // insert message right below search bar
  searchInput.parentNode.insertBefore(message, searchInput.nextSibling);

  // 🔍 search function
  function runSearch() {
    let filter = searchInput.value.toLowerCase().trim();
    let wineCards = document.querySelectorAll(".wine-card");
    let found = null;

    if (filter === "") {
      message.style.display = "none";
      return;
    }

    wineCards.forEach((card) => {
      let name = card.querySelector("h3").textContent.toLowerCase();
      let desc = card.querySelectorAll("p")[1].textContent.toLowerCase();

      if ((name.includes(filter) || desc.includes(filter)) && !found) {
        found = card; // first match only
      }
    });

    if (found) {
      message.style.display = "none";
      found.scrollIntoView({ behavior: "smooth", block: "center" }); // jump to wine
      found.style.outline = "3px solid red"; // highlight match
      setTimeout(() => {
        found.style.outline = "none";
      }, 2000); // remove highlight after 2s
    } else {
      message.style.display = "block"; // show "not available" message
    }
  }
  // 🔘 click search icon
  searchBtn.addEventListener("click", runSearch);
  // ⌨️ press ENTER in input
  searchInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      runSearch();
    }
  });
});
