function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

function addField(list, label, value, linkValue) {
  const content = text(value);
  if (!content) return false;

  const item = document.createElement("div");
  item.className = "field";
  const term = document.createElement("dt");
  term.textContent = label;
  const description = document.createElement("dd");
  if (linkValue) {
    const link = document.createElement("a");
    link.href = linkValue;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = content;
    description.appendChild(link);
  } else {
    description.textContent = content;
  }
  item.append(term, description);
  list.appendChild(item);
  return true;
}

function safeHttpUrl(value) {
  const url = text(value);
  if (!url) return "";
  try {
    const parsedUrl = new URL(url);
    return ["http:", "https:"].includes(parsedUrl.protocol)
      ? parsedUrl.href
      : "";
  } catch {
    return "";
  }
}

function createSocialEntry(profile, index) {
  const fields = document.createElement("dl");
  fields.className = "entry-details";
  addField(fields, "Username", profile.username);
  addField(fields, "Description", profile.description);
  addField(fields, "Profile ID", profile.profileId);
  addField(fields, "Social media ID", profile.registeredSocialMediaId);
  if (!fields.childElementCount) return null;

  const entry = document.createElement("article");
  entry.className = "story-entry";
  const number = document.createElement("span");
  number.className = "entry-index";
  number.textContent = String(index + 1).padStart(2, "0");
  entry.append(number, fields);
  return entry;
}

function createGameEntry(profile, index) {
  const fields = document.createElement("dl");
  fields.className = "entry-details";
  addField(fields, "Game", profile.gameName);
  addField(fields, "Game ID", profile.gameId);
  addField(fields, "Profile ID", profile.profileId);
  const url = text(profile.url);
  addField(fields, "Profile URL", url, safeHttpUrl(url));
  if (!fields.childElementCount) return null;

  const entry = document.createElement("article");
  entry.className = "story-entry";
  const number = document.createElement("span");
  number.className = "entry-index";
  number.textContent = String(index + 1).padStart(2, "0");
  entry.append(number, fields);
  return entry;
}

function renderList(sectionId, listId, profiles, createEntry) {
  const section = document.getElementById(sectionId);
  const list = document.getElementById(listId);
  list.replaceChildren();

  if (Array.isArray(profiles)) {
    profiles.forEach((profile, index) => {
      if (!profile || typeof profile !== "object") return;
      const entry = createEntry(profile, index);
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
  document.getElementById("footer-name").textContent = username || "—";

  const contactDetails = document.getElementById("contact-details");
  contactDetails.replaceChildren();
  addField(contactDetails, "Email", userProfile.email);
  addField(contactDetails, "Phone", userProfile.phoneNumber);
  document.getElementById("contact-section").hidden =
    contactDetails.childElementCount === 0;

  renderList(
    "social-section",
    "social-profiles",
    data.socialMediaProfiles,
    createSocialEntry
  );
  renderList("game-section", "game-profiles", data.gameProfiles, createGameEntry);
}

window.addEventListener("message", (event) => {
  if (event.source !== window.parent) return;
  if (event.data?.type !== "PROFILE_DATA") return;
  renderProfile(event.data.payload);
});

window.parent.postMessage({ type: "THEME_READY" }, "*");
