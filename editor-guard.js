// editor-guard.js — add to editor.html so locked templates can't be opened by typing the URL.
// In editor.html, put this as the FIRST tag inside <head>:
//   <script type="module" src="editor-guard.js"></script>
import { auth, getMember, hasTier } from "./membership.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { LOCKED } from "./locked-templates.js";
import { PATHS } from "./membership-config.js";

const file = new URLSearchParams(location.search).get("t");
const lock = file && LOCKED[file];

if (lock) {
  document.documentElement.style.visibility = "hidden";          // hide until access is confirmed
  onAuthStateChanged(auth, async user => {
    if (!user) {
      location.replace(PATHS.login + "?next=" + encodeURIComponent(location.pathname + location.search));
      return;
    }
    const member = await getMember(user.uid);
    if (hasTier(member, lock.tier)) document.documentElement.style.visibility = "";
    else location.replace(PATHS.pricing);
  });
}
