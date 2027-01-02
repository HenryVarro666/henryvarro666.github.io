(() => {
  const key = "tx-private-sale:steps:1";
  const zh = el => el.closest(".tx-sale").lang.startsWith("zh");
  let done = new Set();
  let persistent = true;
  function restore() {
    try {
      const ids = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(ids)) done = new Set(ids);
    } catch { persistent = false; }
  }
  restore();

  // The paired reader can insert a translated copy or reattach the original.
  function save() {
    try { localStorage.setItem(key, JSON.stringify([...done])); }
    catch { persistent = false; }
    document.querySelectorAll("tx-handover").forEach(list => list.render());
  }

  class Handover extends HTMLElement {
    connectedCallback() {
      this.render();
      this.onchange = event => {
        const input = event.target.closest("[data-step]");
        if (!input) return;
        const step = input.dataset.step;
        if (input.checked) done.add(step);
        else done.delete(step);
        save();
      };
      this.querySelector("[data-reset]").onclick = () => {
        if (done.size && confirm(zh(this) ? "清除这份清单的全部勾选？" : "Clear all checkmarks?")) {
          done.clear();
          save();
        }
      };
    }
    render() {
      const steps = [...this.querySelectorAll("[data-step]")];
      steps.forEach(box => { box.checked = done.has(box.dataset.step); });
      const count = steps.filter(box => box.checked).length;
      const progress = this.querySelector("progress");
      progress.hidden = false;
      progress.value = count;
      this.querySelector("output").textContent = count + " / " + steps.length;
      this.querySelector("[data-reset]").hidden = false;
      if (!persistent) this.querySelector("[data-hint]").textContent =
        zh(this) ? "浏览器未允许保存，勾选仅在本页有效。" : "Storage unavailable. Checkmarks last until you leave.";
    }
  }
  if (customElements.get("tx-handover")) return;
  customElements.define("tx-handover", Handover);
  window.addEventListener("storage", event => {
    if (event.key !== key && event.key !== null) return;
    restore();
    document.querySelectorAll("tx-handover").forEach(list => list.render());
  });

  const prose = document.querySelector("article.post .prose");
  function showButtons() {
    prose.querySelectorAll("[data-copy]").forEach(b => { b.hidden = false; });
  }
  showButtons();
  new MutationObserver(showButtons).observe(prose, {childList: true});
  prose.addEventListener("click", async event => {
    const button = event.target.closest("[data-copy]");
    if (!button) return;
    const box = button.closest(".tx-sale");
    const text = box.querySelector("p");
    const status = box.querySelector('[role="status"]');
    try {
      await navigator.clipboard.writeText(text.textContent.trim());
      status.textContent = zh(box) ? "已复制英文。" : "Copied.";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(text);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = zh(box) ? "请手动复制选中的英文。" : "Copy the selected text manually.";
    }
  });
})();
