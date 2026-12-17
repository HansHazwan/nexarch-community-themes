function createLinks(containerId, profiles, nameField) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.replaceChildren();

  if (!Array.isArray(profiles)) return;

  profiles.forEach((item) => {
    if (!item || typeof item !== "object") return;

    const url =
      item.profileUrl ||
      item.url ||
      (item.baseUrl && item.username
        ? `${item.baseUrl}${item.username}`
        : "");

    if (typeof url !== "string") return;

    let parsedUrl;

    try {
      parsedUrl = new URL(url);
    } catch {
      return;
    }

    if (!["https:", "http:"].includes(parsedUrl.protocol)) {
      return;
    }

    const link = document.createElement("a");

    link.textContent =
      item[nameField] || item.username || "Profile";

    link.href = parsedUrl.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    container.appendChild(link);
  });
}

function renderProfile(profile) {
  const username = document.getElementById("username");
  const description = document.getElementById("description");

  if (username) {
    username.textContent = profile.username || "Anonymous";
  }

  if (description) {
    description.textContent =
      profile.description ||
      profile.phoneNumber ||
      profile.email ||
      "";
  }

  createLinks(
    "social-links",
    profile.socialMediaProfiles,
    "platformName"
  );

  createLinks(
    "game-profiles",
    profile.gameProfiles,
    "gameName"
  );
}

window.addEventListener("message", (event) => {
  if (event.source !== window.parent) return;
  if (event.data?.type !== "PROFILE_DATA") return;

  renderProfile(event.data.payload);
});

window.parent.postMessage({ type: "THEME_READY" }, "*");