const themeSwitch = document.getElementById("theme-switch");
const filters = document.querySelector(".filter-controls");

function enableDarkmode() {
  document.body.classList.add('darkmode');
  localStorage.setItem('darkmode', 'active');
}

function disableDarkmode() {
  document.body.classList.remove('darkmode');
  localStorage.removeItem('darkmode');
}

if (localStorage.getItem('darkmode') === 'active') enableDarkmode();

themeSwitch.addEventListener('click', () => {
  document.body.classList.contains("darkmode")
    ? disableDarkmode()
    : enableDarkmode();
});

const extensionList = document.querySelector(".extension-list");

let appState = {
  extensions: [],
  filter: "all"
}

// Fetch Extensions, save current state and render UI
async function initApp() {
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
initApp();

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
    updateFilterState("filterActive");
  } else if (filterBtn.name === "inactive") {
    updateFilterState("filterInactive");
  } else {
    updateFilterState("filterAll");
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
  const {logo, name, description, isActive} = data;
  const card = document.createElement("LI");
  card.classList.add("extension-card");
  card.setAttribute("data-card-id", `${key}`);

  // Card Details
  const cardDetails = document.createElement("DIV");
  cardDetails.classList.add("card-details");

  const logoImg = document.createElement("IMG");
  const logoImgSrc = `${logo}`;
  const logoAltText = `${name} logo`;
  logoImg.setAttribute("src", logoImgSrc);
  logoImg.setAttribute("alt", logoAltText);

  // Card Description
  const cardDesc = document.createElement("DIV");
  cardDesc.classList.add("card-desc");

  const title = document.createElement("H3");
  title.textContent = `${name}`;

  const desc = document.createElement("P");
  desc.textContent = `${description}`;

  const extensionControls = document.createElement("DIV");
  extensionControls.classList.add("extension-control");

  const button = document.createElement("BUTTON");
  button.classList.add("remove-btn");
  button.textContent = "Remove";

  const extensionSwitchBtn = document.createElement("BUTTON");
  extensionSwitchBtn.classList.add("extension-switch");
  if (isActive) extensionSwitchBtn.classList.add('switch-on');
  extensionSwitchBtn.innerHTML = `<span class="switch-toggle"></span>`;

  cardDesc.append(title, desc);
  cardDetails.append(logoImg, cardDesc);
  extensionControls.append(button, extensionSwitchBtn);
  card.append(cardDetails, extensionControls);

  return card;
}
const updateFilterState = (action) => {
  if (action === "filterActive") {
    appState.filter = "active";
    renderUI();
  } else if (action === "filterInactive") {
      appState.filter = "inactive";
      renderUI();
  } else if (action === "filterAll") {
      appState.filter = "all";
      renderUI();
  }
};
const updateState = (action, extensionId) => {
  const extId = parseInt(extensionId);
  const extension = appState.extensions.find(ext => ext.id === extId);
  
  if (!extension) return; 

  if (action === "remove") {
    const newExts = appState.extensions.filter((item) => item.id !== extension.id);
    appState.extensions = newExts;
    renderUI();
  } else if (action === "toggle") {
    if (extension.isActive === true) {
      extension.isActive = false;
    } else if (extension.isActive === false) {
      extension.isActive = true;
    }
    renderUI();
  }
};