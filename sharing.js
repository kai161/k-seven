import { icon } from "./ui.js";

const systemLabels = [
  "Share via device",
  "系统分享",
  "Compartir con el dispositivo",
  "Compartilhar pelo dispositivo",
  "Bagikan lewat perangkat",
  "مشاركة عبر الجهاز",
  "Partager via l’appareil",
  "Über Gerät teilen",
  "端末で共有",
  "Delen via apparaat",
  "Condividi dal dispositivo",
  "기기로 공유",
];

export function shareDialog(L, languageIndex) {
  return `<dialog class="share-dialog" aria-labelledby="share-title">
 <div class="row"><h3 id="share-title">${L[3]}</h3>
 <button data-action="close" aria-label="${L[12]}">${icon("close")}</button></div>
 <p class="share-page"></p>
 <textarea rows="2" readonly dir="auto" aria-labelledby="share-title"></textarea>
 <div class="share-buttons">
 <button data-action="clipboard" class="dark">${icon("copy")}<span aria-live="polite">${L[11]}</span></button>
 <button data-native class="line" hidden>${icon("share")}${systemLabels[languageIndex]}</button>
 </div></dialog>`;
}

export function initSharing(L, pageName) {
  const panel = document.querySelector(".share-dialog");
  const field = panel.querySelector("textarea");
  const native = panel.querySelector("[data-native]");
  const status = panel.querySelector("[data-action=clipboard] span");
  const title = panel.querySelector("h3");
  const page = panel.querySelector(".share-page");
  let payload;

  function open(value, shareLink = true) {
    payload = shareLink
      ? { url: value, title: document.title, text: pageName }
      : null;
    field.value = value;
    title.textContent = shareLink ? L[3] : L[34];
    page.textContent = shareLink ? pageName : "";
    status.textContent = shareLink ? L[11] : L[46];
    native.hidden = !shareLink || typeof navigator.share !== "function";
    if (!panel.open) panel.showModal();
    field.select();
  }
  native.onclick = async () => {
    try {
      await navigator.share(payload);
    } catch (err) {
      // Keep the copy option available even when the OS chooser is dismissed.
      if (err.name !== "AbortError") native.hidden = true;
    }
  };
  panel.querySelector("[data-action=close]").onclick = () => panel.close();
  panel.querySelector("[data-action=clipboard]").onclick = async () => {
    try {
      await navigator.clipboard.writeText(field.value);
      status.textContent = L[13] + " ✓";
    } catch {
      field.focus();
      field.select();
      status.textContent = L[46];
    }
  };
  return open;
}
