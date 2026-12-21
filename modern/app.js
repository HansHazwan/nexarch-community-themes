/** @param {import("../public-profile-data").PublicProfileData} data */
function renderProfile(data) {
  if (!data || typeof data !== "object") return;

  const getValue = (path, scope = data) => {
    const parts = path.split(".");
    if (parts.length === 1) {
      if (scope !== data) {
        return scope && Object.prototype.hasOwnProperty.call(scope, path)
          ? scope[path]
          : undefined;
      }
      if (Object.prototype.hasOwnProperty.call(data, path)) {
        return data[path];
      }
      if (data.userProfile && Object.prototype.hasOwnProperty.call(data.userProfile, path)) {
        return data.userProfile[path];
      }
      return undefined;
    }

    let value = data;
    for (const part of parts) {
      if (!value || typeof value !== "object") return undefined;
      value = value[part];
    }
    return value;
  };

  const displayValue = (value) => typeof value === "string" ? value.trim() : "";
  const bindElement = (element, scope, removeId = false) => {
    const key = element.dataset.bind || element.id;
    if (!key || element.dataset.bind === "none") return false;
    const value = getValue(key, scope);
    const content = displayValue(value);
    const row = element.closest("[data-field-row]");
    if (!content) {
      if (row) row.hidden = true;
      if (removeId) element.removeAttribute("id");
      return false;
    }

    if (row) row.hidden = false;
    if (key === "url" && /^https?:\/\//i.test(content)) {
      try {
        const url = new URL(content);
        if (["http:", "https:"].includes(url.protocol)) {
          const link = document.createElement("a");
          link.href = url.href;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = content;
          element.replaceChildren(link);
        } else {
          element.textContent = content;
        }
      } catch {
        element.textContent = content;
      }
    } else {
      element.textContent = content;
    }

    if (removeId) element.removeAttribute("id");
    return true;
  };

  const repeatCounts = new Map();
  document.querySelectorAll("[data-repeat]").forEach((container) => {
    const template = container.querySelector(":scope > template");
    if (!template) return;
    container.querySelectorAll(":scope > [data-generated]").forEach((item) => item.remove());

    const values = getValue(container.dataset.repeat);
    if (!Array.isArray(values)) return;
    let generatedCount = 0;
    values.forEach((value) => {
      if (!value || typeof value !== "object") return;
      const fragment = template.content.cloneNode(true);
      const fields = fragment.querySelectorAll("[id], [data-bind]");
      let populated = 0;
      fields.forEach((element) => {
        if (bindElement(element, value, true)) populated += 1;
      });
      if (!populated) return;
      fragment.querySelectorAll("[data-index]").forEach((element) => {
        element.textContent = String(generatedCount + 1).padStart(2, "0");
      });
      const item = fragment.firstElementChild;
      if (!item) return;
      item.dataset.generated = "true";
      container.appendChild(fragment);
      generatedCount += 1;
    });
    repeatCounts.set(container.dataset.repeat, generatedCount);
  });

  document.querySelectorAll("[id], [data-bind]").forEach((element) => {
    if (element.closest("template")) return;
    bindElement(element, data);
  });

  document.querySelectorAll("[data-show-if]").forEach((element) => {
    const paths = element.dataset.showIf.split(",").map((path) => path.trim());
    element.hidden = !paths.some((path) => {
      if (repeatCounts.has(path)) return repeatCounts.get(path) > 0;
      const value = getValue(path);
      if (Array.isArray(value)) return value.length > 0;
      return Boolean(displayValue(value));
    });
  });
}

window.addEventListener("message", (event) => {
  if (event.source !== window.parent) return;
  if (event.data?.type !== "PROFILE_DATA") return;
  renderProfile(event.data.payload);
});

window.parent.postMessage({ type: "THEME_READY" }, "*");
