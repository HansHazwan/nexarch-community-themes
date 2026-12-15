const ALLOWED_PARENT_ORIGIN = "http://localhost:5173";

function createLinks(containerId, profiles, nameField) {
  const container = document.getElementById(containerId);
  container.replaceChildren();

  if (!Array.isArray(profiles)) return;

  profiles.forEach((item) => {
    if (!item || typeof item !== "object") return;

    const url = item.profileUrl;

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
  document.getElementById("username").textContent =
    profile.username || "Anonymous";

  document.getElementById("description").textContent =
    profile.description || "";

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

  if (event.origin !== ALLOWED_PARENT_ORIGIN) return;

  if (event.data?.type !== "PROFILE_DATA") return;

  renderProfile(event.data.payload);
});