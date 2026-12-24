/* Shared behavior for footer actions; the homepage owns the actual modal UI. */
(function () {
  "use strict";
  var isHome = location.pathname === "/" || /\/index\.html$/.test(location.pathname);
  var actionParam = new URLSearchParams(location.search).get("footerAction");

  if (isHome && actionParam) {
    if (actionParam === "suggest" || actionParam === "submit") {
      var actionButton = document.querySelector('.site-footer [data-idea="' + actionParam + '"]');
      if (actionButton) actionButton.click();
    } else if (actionParam === "contact") {
      var contactLink = Array.from(document.querySelectorAll(".site-footer a"))
        .find(function (link) { return link.textContent.trim().toLowerCase() === "contact"; });
      if (contactLink) contactLink.click();
    }
    history.replaceState({}, "", location.pathname + location.hash);
  }

  document.addEventListener("click", function (event) {
    var action = event.target.closest(".site-footer [data-idea]");
    if (action && !isHome) {
      event.preventDefault();
      location.href = "/?footerAction=" + encodeURIComponent(action.getAttribute("data-idea"));
      return;
    }
    var contact = event.target.closest(".site-footer a");
    if (contact && contact.textContent.trim().toLowerCase() === "contact" && !isHome) {
      event.preventDefault();
      location.href = "/?footerAction=contact";
    }
  });
})();
