const contacts = [
  {
    name: "Suman",
    country: "Nepal",
    role: "Team lead",
    phone: "+41764678511",
    online: "online now",
    accent: ["#0f9f72", "#2878d6"],
    unread: 0,
    lastCall: true
  },
  { name: "Luca", country: "Italy", role: "Kitchen crew", phone: "+41790001001", online: "last seen 5 min ago", accent: ["#2eb67d", "#f36b5f"], unread: 2 },
  { name: "Celik", country: "Turkey", role: "Operations", phone: "+41790001002", online: "online now", accent: ["#f36b5f", "#7b61d1"], unread: 0, lastCall: true },
  { name: "Barbara", country: "Italy", role: "Planning", phone: "+41790001003", online: "last seen today at 16:42", accent: ["#2878d6", "#f4b942"], unread: 1 },
  { name: "Violca", country: "Albania", role: "Support", phone: "+41790001004", online: "online now", accent: ["#e23e57", "#16202a"], unread: 0 },
  { name: "Cigdem", country: "Turkey", role: "Coordinator", phone: "+41790001005", online: "last seen yesterday", accent: ["#f36b5f", "#0f9f72"], unread: 0 },
  { name: "Severin", country: "Switzerland", role: "Delivery", phone: "+41790001006", online: "online now", accent: ["#e23e57", "#ffffff"], unread: 3, lastCall: true },
  { name: "Torsten", country: "Germany", role: "Finance", phone: "+41790001007", online: "last seen 12 min ago", accent: ["#16202a", "#f4b942"], unread: 0 },
  { name: "Miguel", country: "Serbia", role: "Logistics", phone: "+41790001008", online: "online now", accent: ["#2878d6", "#e23e57"], unread: 0 },
  { name: "Umit", country: "Turkey", role: "Restaurant contact", phone: "+41790001009", online: "last seen today at 14:18", accent: ["#0f9f72", "#f36b5f"], unread: 0 },
  { name: "Nesrin", country: "Turkey", role: "Customer care", phone: "+41790001010", online: "online now", accent: ["#7b61d1", "#2878d6"], unread: 1 }
];

const conversations = Object.fromEntries(
  contacts.map((contact, index) => [
    contact.name,
    [
      {
        from: "them",
        text: `Hi, this is ${contact.name}. I am available here whenever you need me.`,
        time: index % 2 === 0 ? "09:14" : "10:22"
      },
      {
        from: "me",
        text: "Perfect, I will message or call you from this app.",
        time: index % 2 === 0 ? "09:16" : "10:24"
      },
      {
        from: "them",
        text: index % 3 === 0 ? "Sounds good. Send me the details when ready." : "Great. I will keep an eye on notifications.",
        time: index % 2 === 0 ? "09:17" : "10:27"
      }
    ]
  ])
);

let activeContact = contacts[0].name;
let activeFilter = "all";

const appShell = document.querySelector(".app-shell");
const contactList = document.getElementById("contactList");
const searchInput = document.getElementById("searchInput");
const chatBody = document.getElementById("chatBody");
const activeAvatar = document.getElementById("activeAvatar");
const activeName = document.getElementById("activeName");
const activeStatus = document.getElementById("activeStatus");
const voiceCallButton = document.getElementById("voiceCallButton");
const videoCallButton = document.getElementById("videoCallButton");
const messageForm = document.getElementById("messageForm");
const messageInput = document.getElementById("messageInput");
const detailsPanel = document.getElementById("detailsPanel");
const detailsAvatar = document.getElementById("detailsAvatar");
const detailsName = document.getElementById("detailsName");
const detailsMeta = document.getElementById("detailsMeta");
const detailsPhone = document.getElementById("detailsPhone");
const detailsCountry = document.getElementById("detailsCountry");
const detailsStatus = document.getElementById("detailsStatus");
const detailsCall = document.getElementById("detailsCall");
const detailsText = document.getElementById("detailsText");
const teamCallPanel = document.getElementById("teamCallPanel");
const teamCallList = document.getElementById("teamCallList");
const groupMessageButton = document.getElementById("groupMessageButton");

function getContact(name) {
  return contacts.find((contact) => contact.name === name) || contacts[0];
}

function getAvatar(contact) {
  if (contact.photo) {
    return contact.photo;
  }

  const initials = contact.name.slice(0, 2).toUpperCase();
  const [primary, secondary] = contact.accent;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <defs>
        <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="${primary}"/>
          <stop offset="1" stop-color="${secondary}"/>
        </linearGradient>
      </defs>
      <rect width="96" height="96" rx="48" fill="url(#g)"/>
      <circle cx="48" cy="38" r="17" fill="#fff" opacity=".92"/>
      <path d="M20 84c5-22 19-34 28-34s23 12 28 34" fill="#fff" opacity=".92"/>
      <text x="48" y="84" text-anchor="middle" font-size="20" font-family="Arial, Helvetica, sans-serif" font-weight="800" fill="#16202a">${initials}</text>
    </svg>
  `;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function getLastMessage(name) {
  const messages = conversations[name] || [];
  return messages[messages.length - 1]?.text || "No messages yet";
}

function getLastTime(name) {
  const messages = conversations[name] || [];
  return messages[messages.length - 1]?.time || "";
}

function contactMatchesSearch(contact, query) {
  if (!query) {
    return true;
  }

  const haystack = [
    contact.name,
    contact.country,
    contact.role,
    contact.online,
    ...conversations[contact.name].map((message) => message.text)
  ].join(" ").toLowerCase();

  return haystack.includes(query.toLowerCase());
}

function contactMatchesFilter(contact) {
  if (activeFilter === "unread") {
    return contact.unread > 0;
  }

  if (activeFilter === "calls") {
    return Boolean(contact.lastCall);
  }

  return true;
}

function renderContacts() {
  const query = searchInput.value.trim();
  const visibleContacts = contacts.filter((contact) => contactMatchesFilter(contact) && contactMatchesSearch(contact, query));

  contactList.innerHTML = "";

  if (visibleContacts.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No chats found.";
    contactList.appendChild(empty);
    return;
  }

  visibleContacts.forEach((contact) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `contact-card${contact.name === activeContact ? " active" : ""}`;
    button.innerHTML = `
      <img class="contact-avatar" src="${getAvatar(contact)}" alt="${contact.name}">
      <span class="contact-main">
        <span class="contact-top">
          <span class="contact-name">${contact.name}</span>
          <span class="contact-time">${getLastTime(contact.name)}</span>
        </span>
        <span class="contact-bottom">
          <span class="contact-message">${getLastMessage(contact.name)}</span>
        </span>
      </span>
      ${contact.unread ? `<span class="unread-badge">${contact.unread}</span>` : ""}
    `;
    button.addEventListener("click", () => {
      activeContact = contact.name;
      contact.unread = 0;
      appShell.classList.add("chat-open");
      render();
    });
    contactList.appendChild(button);
  });
}

function renderChat() {
  const contact = getContact(activeContact);
  activeAvatar.src = getAvatar(contact);
  activeAvatar.alt = contact.name;
  activeName.textContent = contact.name;
  activeStatus.textContent = contact.online;
  voiceCallButton.href = `tel:${contact.phone}`;
  videoCallButton.href = `tel:${contact.phone}`;

  chatBody.innerHTML = "";

  const chip = document.createElement("div");
  chip.className = "day-chip";
  chip.textContent = "Today";
  chatBody.appendChild(chip);

  conversations[contact.name].forEach((message) => {
    const row = document.createElement("div");
    row.className = `message-row ${message.from === "me" ? "mine" : "theirs"}`;
    const bubble = document.createElement("div");
    const text = document.createElement("div");
    const time = document.createElement("span");
    bubble.className = "message-bubble";
    text.className = "message-text";
    time.className = "message-time";
    text.textContent = message.text;
    time.textContent = message.time;
    bubble.append(text, time);
    row.appendChild(bubble);
    chatBody.appendChild(row);
  });

  requestAnimationFrame(() => {
    chatBody.scrollTop = chatBody.scrollHeight;
  });
}

function renderDetails() {
  const contact = getContact(activeContact);
  detailsAvatar.src = getAvatar(contact);
  detailsAvatar.alt = contact.name;
  detailsName.textContent = contact.name;
  detailsMeta.textContent = contact.role;
  detailsPhone.textContent = contact.phone;
  detailsCountry.textContent = contact.country;
  detailsStatus.textContent = contact.online;
  detailsCall.href = `tel:${contact.phone}`;
  detailsText.href = `sms:${contact.phone}`;
}

function renderTeamCall() {
  teamCallList.innerHTML = "";

  contacts.forEach((contact) => {
    const item = document.createElement("article");
    const profile = document.createElement("div");
    const name = document.createElement("strong");
    const meta = document.createElement("span");
    const avatar = document.createElement("img");
    const call = document.createElement("a");

    item.className = "team-call-person";
    avatar.src = getAvatar(contact);
    avatar.alt = contact.name;
    name.textContent = contact.name;
    meta.textContent = `${contact.role} - ${contact.phone}`;
    call.href = `tel:${contact.phone}`;
    call.textContent = "Call";
    call.setAttribute("aria-label", `Call ${contact.name}`);

    profile.append(name, meta);
    item.append(avatar, profile, call);
    teamCallList.appendChild(item);
  });

  const phones = contacts.map((contact) => contact.phone).join(",");
  const body = encodeURIComponent("Hi team, please join the Team-call&chat call.");
  groupMessageButton.href = `sms:${phones}?body=${body}`;
}

function render() {
  renderContacts();
  renderChat();
  renderDetails();
  renderTeamCall();
}

function getCurrentTime() {
  return new Intl.DateTimeFormat("en", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(new Date());
}

messageForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = messageInput.value.trim();
  if (!text) {
    return;
  }

  conversations[activeContact].push({
    from: "me",
    text,
    time: getCurrentTime()
  });
  messageInput.value = "";
  render();
});

searchInput.addEventListener("input", renderContacts);

document.querySelectorAll(".filter-tabs button").forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll(".filter-tabs button").forEach((tab) => {
      tab.classList.toggle("active", tab === button);
    });
    renderContacts();
  });
});

document.getElementById("detailsButton").addEventListener("click", () => {
  detailsPanel.classList.add("open");
});

document.getElementById("closeDetailsButton").addEventListener("click", () => {
  detailsPanel.classList.remove("open");
});

document.getElementById("backButton").addEventListener("click", () => {
  appShell.classList.remove("chat-open");
});

document.getElementById("newChatButton").addEventListener("click", () => {
  searchInput.focus();
});

document.getElementById("teamCallButton").addEventListener("click", () => {
  teamCallPanel.classList.add("open");
  teamCallPanel.setAttribute("aria-hidden", "false");
});

document.getElementById("closeTeamCallButton").addEventListener("click", () => {
  teamCallPanel.classList.remove("open");
  teamCallPanel.setAttribute("aria-hidden", "true");
});

teamCallPanel.addEventListener("click", (event) => {
  if (event.target === teamCallPanel) {
    teamCallPanel.classList.remove("open");
    teamCallPanel.setAttribute("aria-hidden", "true");
  }
});

render();
