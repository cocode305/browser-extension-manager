const themeSwitch = document.getElementById("theme-switch");
const filters = document.querySelector(".filter-controls");
let darkmode = localStorage.getItem('darkmode');

function enableDarkmode() {
    document.body.classList.add('darkmode');
    localStorage.setItem('darkmode', 'active')
}

function disableDarkmode() {
    document.body.classList.remove('darkmode');
    localStorage.setItem('darkmode', null)
}

if (darkmode !== 'active') enableDarkmode();

themeSwitch.addEventListener('click', () => {
    darkmode = localStorage.getItem('darkmode');
    darkmode !== 'active' ? enableDarkmode() : disableDarkmode();
});

const extensionList = document.querySelector(".extension-list");

let appState = {
  extensions: [],
  filter: "all"
}

// Fetch Extensions, save current state and render UI
async function getExtensions() {
  try {
    let response = await fetch('./data/data.json');

    if (!response.ok) {
      throw new Error("Could not fetch extensions");
    }

    const data = await response.json();
    const extensions = data.map((ext, idx) => {
      ext.id = idx;
      return ext;
    });
    appState.extensions = extensions;
    renderUI();
  } catch(err) {
    extensionList.innerHTML = 
    `<h2>${err.message}</h2>`
  }
}
getExtensions();

// User Interaction
extensionList.addEventListener("click", (e) => {
  if (!e.target.closest(".extension-card")) return;
  const extensionCard = e.target.closest(".extension-card");
  const extensionId = extensionCard.dataset.cardId;

  if (e.target.closest(".remove-btn")) {
    updateState("remove", extensionId);
  } else if (e.target.closest(".extension-switch")) {
    updateState("toggle", extensionId);
  }
});
// Event listener for filter buttons
filters.addEventListener("click", (e) => {
  if (!e.target.closest(".filter-btn")) return;

  const filterBtn = e.target.closest(".filter-btn");
  const activeFilterBtn = filters.querySelector(".filter-btn.active");

  activeFilterBtn.classList.remove("active");
  filterBtn.classList.add("active");

  if (filterBtn.name === "active") {
    updateFilterState("displayActive");
  } else if (filterBtn.name === "inactive") {

    updateFilterState("displayInactive");
  } else {
    updateFilterState("displayAll");
  }
});

const renderUI = () => {
  extensionList.innerHTML = "";

  const fragment = document.createDocumentFragment();
  let extensions = appState.extensions;

  if (appState.filter === "active") {
    extensions = appState.extensions.filter(ext => ext.isActive === true);
  } else if (appState.filter === "inactive") {
    extensions = appState.extensions.filter(ext => ext.isActive !== true);
  }
    
  extensions.forEach((extension) => {
    const extensionId = extension.id;
    const card = createExtensionCard(extension, extensionId);
    fragment.append(card);
  });

  extensionList.append(fragment);
}
const createExtensionCard = (data, key) => {
  const card = document.createElement("LI");
  card.classList.add("extension-card");
  card.setAttribute("data-card-id", `${key}`);

  // Card Details
  const cardDetails = document.createElement("DIV");
  cardDetails.classList.add("card-details");

  const logo = document.createElement("IMG");
  const logoSrc = `${data.logo}`;
  const logoAltText = `${data.name} logo`;
  logo.setAttribute("src", logoSrc);
  logo.setAttribute("alt", logoAltText);

  // Card Description
  const cardDesc = document.createElement("DIV");
  cardDesc.classList.add("card-desc");

  const title = document.createElement("H3");
  title.textContent = `${data.name}`;

  const desc = document.createElement("P");
  desc.textContent = `${data.description}`;

  const extensionControls = document.createElement("DIV");
  extensionControls.classList.add("extension-control");

  const button = document.createElement("BUTTON");
  button.classList.add("remove-btn");
  button.textContent = "Remove";

  const extensionSwitchBtn = document.createElement("BUTTON");
  extensionSwitchBtn.classList.add("extension-switch");
  if (data.isActive) extensionSwitchBtn.classList.add('switch-on');
  extensionSwitchBtn.innerHTML = `<span class="switch-toggle"></span>`;

  cardDesc.append(title, desc);
  cardDetails.append(logo, cardDesc);
  extensionControls.append(button, extensionSwitchBtn);
  card.append(cardDetails, extensionControls);

  return card;
}
const updateFilterState = (action) => {
  if (action === "displayActive") {
    appState.filter = "active";
    renderUI();
  } else if (action === "displayInactive") {
      appState.filter = "inactive";
      renderUI();
  } else if (action === "displayAll") {
      appState.filter = "all";
      renderUI();
  }
};
const updateState = (action, extensionId) => {
  if (!appState.extensions[extensionId]) return; 

  const extension = appState.extensions[extensionId];

  if (action === "remove") {
    console.log("Deleted: ", extensionId);
  } else if (action === "toggle") {
    if (extension.isActive === true) {
      extension.isActive = false;
    } else if (extension.isActive === false) {
      extension.isActive = true;
    }
    renderUI();
  }
};