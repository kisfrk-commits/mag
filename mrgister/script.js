/* ---------------------------------------------------------
   Magister-login — statische kopie van accounts.magister.net
   Met echte logo's, foto's en de originele stylesheet.

   Dit is een lokale demo: er wordt niets verstuurd en er is
   geen verbinding met Magister. De velden werken alleen in de
   browser en de waarden worden nergens opgeslagen.
   --------------------------------------------------------- */
(() => {
  "use strict";

  /* ---------- begroeting (zelfde logica als het origineel) ---------- */

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 6) return "Goedenacht";
    if (hour > 5 && hour < 12) return "Goedemorgen";
    if (hour > 11 && hour < 18) return "Goedemiddag";
    return "Goedenavond";
  };

  const greeting = getGreeting();

  /* ---------- achtergrond: wisselt bij elke refresh ---------- */

  const BACKGROUNDS = ["bg10_webp", "bg11_webp", "bg12_webp", "bg13_webp"];
  const STORAGE_KEY = "CARROUSEL_INDEX";
  const appContainer = document.querySelector(".app-container");

  function nextBackground() {
    let index = parseInt(window.localStorage.getItem(STORAGE_KEY) ?? "0", 10);
    const last = BACKGROUNDS.length - 1;

    if (isNaN(index) || index < 0 || index > last) {
      index = Math.round(Math.random() * last);          // eerste bezoek: willekeurig
    } else {
      index += 1;                                        // daarna steeds de volgende
      if (index > last) index = 0;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, String(index));
    } catch (error) {
      /* privémodus: geen probleem */
    }

    return BACKGROUNDS[index];
  }

  if (appContainer) {
    appContainer.classList.remove(...BACKGROUNDS);
    appContainer.classList.add(nextBackground());
  }

  /* ---------- schermen ---------- */

  const schoolView = document.getElementById("school-view");
  const loginView = document.getElementById("login-view");
  const schoolTitle = schoolView.querySelector("h1");
  const loginTitle = document.getElementById("login-title");
  const loginSub = document.getElementById("login-sub");
  const loginSchool = document.getElementById("login-school");
  const loginError = document.getElementById("login-error");

  const schoolInput = schoolView.querySelector("input[slot=input]");
  const schoolFormField = schoolView.querySelector("sl-form-field");

  const username = document.getElementById("login-username");
  const password = document.getElementById("login-password");
  const userField = document.getElementById("field-username");
  const passField = document.getElementById("field-password");

  schoolTitle.textContent = greeting + ",";
  loginTitle.textContent = greeting + ",";

  function showLogin(school) {
    schoolView.hidden = true;
    loginView.hidden = false;

    const name = (school || "").trim();

    loginSub.textContent = name || "Inloggen";
    loginSchool.textContent = name;
    loginSchool.hidden = !name;

    loginError.hidden = true;
    loginError.textContent = "";
    userField.removeAttribute("show-validity");
    passField.removeAttribute("show-validity");

    window.setTimeout(() => username.focus(), 30);
  }

  function showSchool() {
    loginView.hidden = true;
    schoolView.hidden = false;

    password.value = "";
    loginError.hidden = true;
    userField.removeAttribute("show-validity");
    passField.removeAttribute("show-validity");

    window.setTimeout(() => schoolInput.focus(), 30);
  }

  document.getElementById("link-back").addEventListener("click", (event) => {
    event.preventDefault();
    showSchool();
  });

  /* ---------- schoolzoeker ---------- */

  const SCHOOLS = [
    "Cals College",
    "Calvijn met Junior College",
    "Caland Lyceum",
    "Het Stedelijk Lyceum",
    "Montessori College",
    "Sint-Janslyceum",
    "Christelijk Lyceum Delft",
    "Bonhoeffer College",
    "Varendonck College",
    "Sondervick College",
    "Het Erasmus",
    "Roelof van Echten College",
    "Dockinga College",
    "CSG Bogerman",
    "Openbaar Lyceum Zeist",
    "Stedelijk Gymnasium Haarlem",
    "Regius College",
    "Cambium College",
    "Het Perron",
    "Baudartius College",
    "Isendoorn College",
    "Pieter Zandt Scholengemeenschap",
    "Van Maerlant",
    "Zwijsen College",
    "Oostvaarders College",
    "Almere College",
    "Ichthus College",
    "Pieter Groen",
    "Farel College",
    "Greijdanus",
    "Gomarus College",
    "Wartburg College",
    "Driestar College",
    "Penta College",
    "Dalton Voorburg",
    "Maerlant-Lyceum",
    "Segbroek College",
    "Haags Montessori Lyceum",
    "Sint-Maartenscollege",
    "Hofstad Lyceum",
    "Thorbecke Scholengemeenschap",
    "Porteum",
    "Veluws College",
    "Johannes Fontanus College",
    "Het Nieuwe Eemland",
    "Meander College",
    "Corderius College",
    "'t Atrium",
    "Frits Philips Lyceum",
    "Hertog Jan College",
    "Were Di",
    "Schaersvoorde",
    "Twents Carmel College",
    "Carmel College Salland",
    "Stanislas College",
    "Erasmiaans Gymnasium",
    "Libanon Lyceum",
    "Wolfert College",
    "Emmauscollege",
    "Krimpenerwaard College",
    "CSG Willem van Oranje",
    "Hermann Wesselink College",
    "Keizer Karel College",
    "Sint-Nicolaaslyceum",
    "Wateringse Veld College",
    "Zandvliet Lyceum",
    "Johan de Witt College",
    "Sint-Janscollege",
    "Bisschoppelijk College",
    "Sint-Lucas College",
    "Vellesan College",
    "Ir. Lely Lyceum",
    "Hyperion Lyceum",
    "4e Gymnasium",
    "Barlaeus Gymnasium",
    "Vossius Gymnasium",
    "Spinoza Lyceum",
    "Montessori Lyceum Amsterdam",
    "Berlage Lyceum",
    "Calandlyceum Amsterdam"
  ];

  const MAX_RESULTS = 8;

  const container = document.createElement("div");
  container.className = "input-drop-down-container";

  const list = document.createElement("div");
  list.className = "input-drop-down-list";
  container.appendChild(list);

  schoolFormField.appendChild(container);

  let results = [];
  let activeIndex = -1;
  let selectedSchool = "";
  let hideTimer = 0;

  const normalize = (value) =>
    value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

  function closeList() {
    window.clearTimeout(hideTimer);
    container.remove();
  }

  function openList() {
    if (container.parentNode) return;
    schoolFormField.appendChild(container);
  }

  function setActive(nextIndex) {
    const items = [...list.querySelectorAll(".input-drop-down-list-item")];
    if (!items.length) return;

    activeIndex = (nextIndex + items.length) % items.length;

    items.forEach((item, index) => {
      item.classList.toggle("selected", index === activeIndex);
    });

    items[activeIndex].scrollIntoView({ block: "nearest" });
  }

  function selectSchool(name) {
    selectedSchool = name;
    schoolInput.value = name;
    results = [];
    activeIndex = -1;
    closeList();
    showLogin(name);
  }

  function render() {
    const query = normalize(schoolInput.value);

    list.textContent = "";
    results = [];
    activeIndex = -1;

    if (!query) {
      closeList();
      return;
    }

    results = SCHOOLS.filter((school) => normalize(school).includes(query)).slice(0, MAX_RESULTS);

    if (!results.length) {
      const empty = document.createElement("div");
      empty.className = "input-drop-down-no-results";
      empty.textContent = "Geen scholen gevonden";
      list.appendChild(empty);
      openList();
      return;
    }

    results.forEach((school, index) => {
      const item = document.createElement("div");
      item.className = "input-drop-down-list-item";
      item.textContent = school;

      item.addEventListener("mousedown", (event) => {
        event.preventDefault();
        selectSchool(school);
      });

      if (index === 0) {
        item.classList.add("selected");
        activeIndex = 0;
      }

      list.appendChild(item);
    });

    openList();
  }

  schoolInput.addEventListener("input", () => {
    selectedSchool = "";
    render();
  });

  schoolInput.addEventListener("focus", () => {
    if (schoolInput.value.trim()) render();
  });

  schoolInput.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (container.parentNode) setActive(activeIndex + 1);
      else render();
      return;
    }

    if (event.key === "ArrowUp") {
      if (!container.parentNode) return;
      event.preventDefault();
      setActive(activeIndex - 1);
      return;
    }

    if (event.key === "Escape") {
      closeList();
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();

      if (container.parentNode && activeIndex >= 0 && results[activeIndex]) {
        selectSchool(results[activeIndex]);
        return;
      }

      const exact = SCHOOLS.find((school) => normalize(school) === normalize(schoolInput.value));
      if (exact) selectSchool(exact);
    }
  });

  document.addEventListener("pointerdown", (event) => {
    if (!container.parentNode) return;
    if (event.target === schoolInput || container.contains(event.target)) return;
    hideTimer = window.setTimeout(closeList, 0);
  });

  document.querySelector("#use_fido_link").addEventListener("click", () => {
    showLogin(selectedSchool || schoolInput.value.trim());
  });

  /* ---------- inloggen ---------- */

  const loginForm = document.getElementById("login-form");
  const loginButton = document.getElementById("btn-login");

  const clearError = () => {
    loginError.hidden = true;
    loginError.textContent = "";
    userField.removeAttribute("show-validity");
    passField.removeAttribute("show-validity");
  };

  [username, password].forEach((input) => {
    input.addEventListener("input", clearError);
  });

  const submitLogin = () => {
    const user = username.value.trim();
    const pass = password.value;

    clearError();

    if (!user || !pass) {
      loginError.textContent = "Vul je gebruikersnaam en wachtwoord in.";
      loginError.hidden = false;

      if (!user) userField.setAttribute("show-validity", "invalid");
      if (!pass) passField.setAttribute("show-validity", "invalid");

      (user ? password : username).focus();
      return;
    }

    loginError.textContent = "Dit is een lokale demo: er is niets verstuurd.";
    loginError.hidden = false;
  };

  loginButton.addEventListener("click", submitLogin);

  loginButton.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      submitLogin();
    }
  });

  [username, password].forEach((input) => {
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        submitLogin();
      }
    });
  });

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    submitLogin();
  });
})();
