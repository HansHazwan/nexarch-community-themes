function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

function addField(list, label, value) {
  const content = text(value);
  if (!content) return false;

  const item = document.createElement("div");
  item.className = "field";
  const term = document.createElement("dt");
  term.textContent = label;
  const description = document.createElement("dd");
  description.textContent = content;
  item.append(term, description);
  list.appendChild(item);
  return true;
}

function addSocialProfile(profile) {
  const article = document.createElement("article");
  article.className = "profile-entry";
  const fields = document.createElement("dl");
  addField(fields, "Username", profile.username);
  addField(fields, "Description", profile.description);
  addField(fields, "Profile ID", profile.profileId);
  addField(fields, "Social media ID", profile.registeredSocialMediaId);
  if (!fields.childElementCount) return null;
  article.appendChild(fields);
  return article;
}

function addGameProfile(profile) {
  const article = document.createElement("article");
  article.className = "profile-entry";
  const fields = document.createElement("dl");
  addField(fields, "Game", profile.gameName);
  addField(fields, "Game ID", profile.gameId);
  addField(fields, "Profile ID", profile.profileId);

  const url = text(profile.url);
  if (url) {
    const item = document.createElement("div");
    item.className = "field";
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
    fields.appendChild(item);
  }

  if (!fields.childElementCount) return null;
  article.appendChild(fields);
  return article;
}

function renderList(sectionId, listId, profiles, createEntry) {
  const section = document.getElementById(sectionId);
  const list = document.getElementById(listId);
  list.replaceChildren();

  if (Array.isArray(profiles)) {
    profiles.forEach((profile) => {
      if (!profile || typeof profile !== "object") return;
      const entry = createEntry(profile);
      if (entry) list.appendChild(entry);
    });
  }

  section.hidden = list.childElementCount === 0;
}

function renderProfile(data) {
  if (!data || typeof data !== "object") return;

  const userProfile = data.userProfile || {};
  const username = text(userProfile.username);
  const identity = document.getElementById("identity");
  identity.hidden = !username;
  document.getElementById("username").textContent = username;

  const contacts = document.getElementById("contact-details");
  contacts.replaceChildren();
  addField(contacts, "Email", userProfile.email);
  addField(contacts, "Phone", userProfile.phoneNumber);
  document.getElementById("contact-section").hidden =
    contacts.childElementCount === 0;

  renderList(
    "social-section",
    "social-profiles",
    data.socialMediaProfiles,
    addSocialProfile
  );
  renderList("game-section", "game-profiles", data.gameProfiles, addGameProfile);
}

window.addEventListener("message", (event) => {
  if (event.source !== window.parent) return;
  if (event.data?.type !== "PROFILE_DATA") return;
  renderProfile(event.data.payload);
});

window.parent.postMessage({ type: "THEME_READY" }, "*");
