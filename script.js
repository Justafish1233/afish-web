// 手機版選單開關，以及頁尾自動更新年份
(function () {
  var nav = document.querySelector(".site-nav");
  var button = document.querySelector(".nav-toggle");

  if (nav && button) {
    button.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("open");
      button.setAttribute("aria-expanded", String(isOpen));
    });
  }

  var year = document.getElementById("year");
  if (year) {
    year.textContent = new Date().getFullYear();
  }
})();
