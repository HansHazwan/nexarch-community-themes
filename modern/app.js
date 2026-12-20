function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

function setValue(element, value) {
  const content = text(value);
  if (!content) return false;
  element.textContent = content;
  return true;
}

function addDetail(list, label, value) {
  const content = text(value);
  if (!content) return false;

  const item = document.createElement("div");
  item.className = "detail";
  const term = document.createElement("dt");
  term.textContent = label;
  const description = document.createElement("dd");
  description.textContent = content;
  item.append(term, description);
  list.appendChild(item);
  return true;
}

function createSocialCard(profile) {
  const details = document.createElement("dl");
  details.className = "details";
  addDetail(details, "Username", profile.username);
  addDetail(details, "Description", profile.description);
  addDetail(details, "Profile ID", profile.profileId);
  addDetail(details, "Social media ID", profile.registeredSocialMediaId);
  if (!details.childElementCount) return null;

  const card = document.createElement("article");
  card.className = "item-card";
  card.appendChild(details);
  return card;
}

function createGameCard(profile) {
  const details = document.createElement("dl");
  details.className = "details";
  addDetail(details, "Game", profile.gameName);
  addDetail(details, "Game ID", profile.gameId);
  addDetail(details, "Profile ID", profile.profileId);

  const url = text(profile.url);
  if (url) {
    const item = document.createElement("div");
    item.className = "detail";
    const term = document.createElement("dt");
    term.textContent = "Profile URL";
    const description = document.createElement("dd");
    let safeUrl;
    try {
      const parsedUrl = new URL(url);
      if (["http:", "https:"].includes(parsedUrl.protocol)) {
        safeUrl = parsedUrl.href;
      }
    } catch {
      safeUrl = undefined;
    }

    if (safeUrl) {
      const link = document.createElement("a");
      link.href = safeUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = url;
      description.appendChild(link);
    } else {
      description.textContent = url;
    }
    item.append(term, description);
    details.appendChild(item);
  }

  if (!details.childElementCount) return null;
  const card = document.createElement("article");
  card.className = "item-card";
  card.appendChild(details);
  return card;
}

function renderProfiles(sectionId, containerId, profiles, createCard) {
  const section = document.getElementById(sectionId);
  const container = document.getElementById(containerId);
  container.replaceChildren();

  if (Array.isArray(profiles)) {
    profiles.forEach((profile) => {
      if (!profile || typeof profile !== "object") return;
      const card = createCard(profile);
      if (card) container.appendChild(card);
    });
  }

  section.hidden = container.childElementCount === 0;
}

function renderProfile(data) {
  if (!data || typeof data !== "object") return;

  const userProfile = data.userProfile || {};
  const name = document.getElementById("username");
  const identity = document.getElementById("identity");
  identity.hidden = !setValue(name, userProfile.username);

  const contacts = document.getElementById("contact-details");
  contacts.replaceChildren();
  addDetail(contacts, "Email", userProfile.email);
  addDetail(contacts, "Phone", userProfile.phoneNumber);
  document.getElementById("contact-section").hidden =
    contacts.childElementCount === 0;

  renderProfiles(
    "social-section",
    "social-profiles",
    data.socialMediaProfiles,
    createSocialCard
  );
  renderProfiles(
    "game-section",
    "game-profiles",
    data.gameProfiles,
    createGameCard
  );
}

window.addEventListener("message", (event) => {
  if (event.source !== window.parent) return;
  if (event.data?.type !== "PROFILE_DATA") return;
  renderProfile(event.data.payload);
});

window.parent.postMessage({ type: "THEME_READY" }, "*");
