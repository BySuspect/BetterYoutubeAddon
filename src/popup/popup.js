"use strict";

async function render() {
  const settings = await loadSettings();
  const rows = FEATURES.map(({ id, label }) => {
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = id;
    checkbox.checked = settings[id];
    checkbox.addEventListener("change", () => {
      browser.storage.local.set({ [id]: checkbox.checked });
    });

    const row = document.createElement("label");
    row.append(label, checkbox);
    return row;
  });
  document.getElementById("features").replaceChildren(...rows);
}

render();
