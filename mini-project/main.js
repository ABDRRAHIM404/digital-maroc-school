const boutons = document.querySelectorAll("#villes button");
const champVille = document.querySelector("#champ-ville");
const boutonRecherche = document.querySelector("#recherche button");
let villeAffichee = null;

// ===== Étape affichage : montrer les données dans la page =====

// Transforme le code météo de l'API en icône et en texte.
function iconeMeteo(code) {
  if (code === 0) return { icone: "☀️", texte: "Ciel dégagé" };
  if (code === 1) return { icone: "🌤️", texte: "Peu nuageux" };
  if (code === 2) return { icone: "⛅", texte: "Partiellement nuageux" };
  if (code === 3) return { icone: "☁️", texte: "Couvert" };
  if (code === 45 || code === 48) return { icone: "🌫️", texte: "Brouillard" };
  if (code >= 51 && code <= 57) return { icone: "🌦️", texte: "Bruine" };
  if (code >= 61 && code <= 67) return { icone: "🌧️", texte: "Pluie" };
  if (code >= 71 && code <= 77) return { icone: "❄️", texte: "Neige" };
  if (code >= 80 && code <= 82) return { icone: "🌦️", texte: "Averses" };
  if (code >= 95 && code <= 99) return { icone: "⛈️", texte: "Orage" };
  return { icone: "🌡️", texte: "Temps inconnu" };
}

// Affiche la météo actuelle de la ville dans la page.
function afficherActuel(nomVille, actuel) {
  const temps = iconeMeteo(actuel.weather_code);
  document.querySelector("#ville-actuelle").textContent = "La météo actuelle — " + nomVille;
  document.querySelector("#temperature").textContent = Math.round(actuel.temperature_2m) + " °C";
  document.querySelector("#humidite").textContent = actuel.relative_humidity_2m + " %";
  document.querySelector("#vent").textContent = Math.round(actuel.wind_speed_10m) + " km/h";
  document.querySelector("#icone").textContent = temps.icone;
  document.querySelector("#description").textContent = temps.texte;
  changerFond(actuel.weather_code);
}

// Crée la carte d'un jour avec son nom, son icône et ses températures.
function creerCarte(nomJour, code, temperatureMax, temperatureMin) {
  const carte = document.createElement("div");
  carte.className = "jour";

  const nom = document.createElement("p");
  nom.className = "jour-nom";
  nom.textContent = nomJour;

  const icone = document.createElement("p");
  icone.className = "jour-icone";
  icone.textContent = iconeMeteo(code).icone;

  const temperatures = document.createElement("p");
  const max = document.createElement("span");
  max.className = "max";
  max.textContent = Math.round(temperatureMax) + "°";
  const min = document.createElement("span");
  min.className = "min";
  min.textContent = " " + Math.round(temperatureMin) + "°";
  temperatures.append(max, min);

  carte.append(nom, icone, temperatures);
  return carte;
}

// Affiche les cartes des 5 jours de prévisions.
function afficherJours(previsions) {
  const zone = document.querySelector("#jours");
  zone.innerHTML = "";
  for (let i = 0; i < previsions.time.length; i++) {
    let nomJour = "Auj.";
    if (i > 0) {
      nomJour = new Date(previsions.time[i]).toLocaleDateString("fr-FR", { weekday: "short" });
    }
    const carte = creerCarte(
      nomJour,
      previsions.weather_code[i],
      previsions.temperature_2m_max[i],
      previsions.temperature_2m_min[i]
    );
    zone.append(carte);
  }
}


// ===== Étape trois états + localStorage : chargement, succès, erreur =====

// Affiche un message d'état : chargement, succès ou erreur.
function afficherMessage(texte, type) {
  const message = document.querySelector("#message");
  message.textContent = texte;
  if (type === "chargement") {
    message.className = "";
  } else {
    message.className = type;
  }
}

// Marque le bouton de la ville choisie, ou aucun si on donne null.
function marquerActif(boutonChoisi) {
  for (let i = 0; i < boutons.length; i++) {
    boutons[i].classList.remove("actif");
  }
  if (boutonChoisi) {
    boutonChoisi.classList.add("actif");
  }
}

// Marque le bouton qui porte ce nom de ville, s'il existe.
function marquerVille(nomVille) {
  marquerActif(null);
  for (let i = 0; i < boutons.length; i++) {
    if (boutons[i].dataset.nom === nomVille) {
      marquerActif(boutons[i]);
    }
  }
}

// Bloque ou débloque les boutons et la recherche pendant l'attente.
function bloquerBoutons(bloque) {
  for (let i = 0; i < boutons.length; i++) {
    boutons[i].disabled = bloque;
  }
  champVille.disabled = bloque;
  boutonRecherche.disabled = bloque;
}

// Demande la météo d'une ville à l'API et l'affiche dans la page.
async function chargerVille(nomVille, latitude, longitude) {
  afficherMessage("Chargement…", "chargement");
  bloquerBoutons(true);
  try {
    const adresse = "https://api.open-meteo.com/v1/forecast"
      + "?latitude=" + latitude
      + "&longitude=" + longitude
      + "&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code"
      + "&daily=weather_code,temperature_2m_max,temperature_2m_min"
      + "&forecast_days=5&timezone=auto";
    const reponse = await fetch(adresse);
    if (!reponse.ok) {
      throw new Error("Erreur " + reponse.status);
    }
    const donnees = await reponse.json();
    afficherActuel(nomVille, donnees.current);
    afficherJours(donnees.daily);
    afficherMessage("✅ Météo à jour", "succes");
    localStorage.setItem("derniereVille", nomVille);
    localStorage.setItem("derniereLatitude", latitude);
    localStorage.setItem("derniereLongitude", longitude);
    villeAffichee = { nom: nomVille, latitude: latitude, longitude: longitude };
    mettreCoeurAJour();
  } catch (erreur) {
    afficherMessage("❌ Impossible de charger la météo. Vérifiez votre connexion.", "erreur");
  } finally {
    bloquerBoutons(false);
  }
}


// ===== Bonus recherche de ville =====

// Cherche une ville par son nom, puis charge sa météo.
async function chercherVille() {
  const nomSaisi = champVille.value.trim();
  if (nomSaisi === "") {
    return;
  }
  afficherMessage("Recherche de " + nomSaisi + "…", "chargement");
  try {
    const adresse = "https://geocoding-api.open-meteo.com/v1/search"
      + "?name=" + encodeURIComponent(nomSaisi)
      + "&count=1&language=fr";
    const reponse = await fetch(adresse);
    if (!reponse.ok) {
      throw new Error("Erreur " + reponse.status);
    }
    const donnees = await reponse.json();
    if (!donnees.results || donnees.results.length === 0) {
      afficherMessage("❌ Ville introuvable : " + nomSaisi, "erreur");
      return;
    }
    const ville = donnees.results[0];
    marquerActif(null);
    chargerVille(ville.name, ville.latitude, ville.longitude);
  } catch (erreur) {
    afficherMessage("❌ Impossible de chercher la ville. Vérifiez votre connexion.", "erreur");
  }
}


// ===== Bonus villes favorites =====

// Lit la liste des villes favorites gardée dans localStorage.
function lireFavoris() {
  const texte = localStorage.getItem("favoris");
  if (!texte) {
    return [];
  }
  return JSON.parse(texte);
}

// Garde la liste des villes favorites dans localStorage.
function enregistrerFavoris(favoris) {
  localStorage.setItem("favoris", JSON.stringify(favoris));
}

// Dit si une ville est déjà dans les favoris.
function estFavori(nomVille) {
  const favoris = lireFavoris();
  for (let i = 0; i < favoris.length; i++) {
    if (favoris[i].nom === nomVille) {
      return true;
    }
  }
  return false;
}

// Met le cœur plein si la ville affichée est en favori, vide sinon.
function mettreCoeurAJour() {
  const coeur = document.querySelector("#coeur");
  if (villeAffichee && estFavori(villeAffichee.nom)) {
    coeur.textContent = "❤️";
    coeur.title = "Retirer des favoris";
  } else {
    coeur.textContent = "♡";
    coeur.title = "Ajouter aux favoris";
  }
}

// Affiche un bouton pour chaque ville favorite.
function afficherFavoris() {
  const zone = document.querySelector("#favoris");
  const favoris = lireFavoris();
  zone.innerHTML = "";
  for (let i = 0; i < favoris.length; i++) {
    const favori = favoris[i];

    const bloc = document.createElement("div");
    bloc.className = "favori";

    const boutonVille = document.createElement("button");
    boutonVille.type = "button";
    boutonVille.textContent = "❤️ " + favori.nom;
    boutonVille.addEventListener("click", function () {
      marquerVille(favori.nom);
      chargerVille(favori.nom, favori.latitude, favori.longitude);
    });

    const boutonRetirer = document.createElement("button");
    boutonRetirer.type = "button";
    boutonRetirer.className = "retirer";
    boutonRetirer.textContent = "✕";
    boutonRetirer.title = "Retirer " + favori.nom + " des favoris";
    boutonRetirer.addEventListener("click", function () {
      retirerFavori(favori.nom);
    });

    bloc.append(boutonVille, boutonRetirer);
    zone.append(bloc);
  }
}

// Retire une ville des favoris.
function retirerFavori(nomVille) {
  const favoris = lireFavoris();
  const nouvelleListe = [];
  for (let i = 0; i < favoris.length; i++) {
    if (favoris[i].nom !== nomVille) {
      nouvelleListe.push(favoris[i]);
    }
  }
  enregistrerFavoris(nouvelleListe);
  afficherFavoris();
  mettreCoeurAJour();
}

// Ajoute la ville affichée aux favoris, ou la retire si elle y est déjà.
function basculerFavori() {
  if (!villeAffichee) {
    return;
  }
  if (estFavori(villeAffichee.nom)) {
    retirerFavori(villeAffichee.nom);
  } else {
    const favoris = lireFavoris();
    favoris.push(villeAffichee);
    enregistrerFavoris(favoris);
    afficherFavoris();
    mettreCoeurAJour();
  }
}


// ===== Bonus fond selon la météo =====

// Change la couleur du fond selon le code météo.
function changerFond(code) {
  let fond = "linear-gradient(#dff0fa, #eef6fb 240px)";
  if (code === 0) fond = "linear-gradient(#ffe3a3, #fff6e0 240px)";
  else if (code === 3) fond = "linear-gradient(#d3dce4, #edf1f4 240px)";
  else if (code === 45 || code === 48) fond = "linear-gradient(#dde2dd, #f1f3f1 240px)";
  else if (code >= 51 && code <= 67) fond = "linear-gradient(#aec9dd, #ddeaf3 240px)";
  else if (code >= 71 && code <= 77) fond = "linear-gradient(#e6f2fa, #ffffff 240px)";
  else if (code >= 80 && code <= 82) fond = "linear-gradient(#bcd6e8, #e4eff7 240px)";
  else if (code >= 95 && code <= 99) fond = "linear-gradient(#9db2c6, #ccd8e2 240px)";
  document.body.style.background = fond;
}


// ===== Démarrage =====

// Au démarrage : affiche les favoris et charge la dernière ville, ou Belfaa.
function demarrer() {
  afficherFavoris();
  const derniereVille = localStorage.getItem("derniereVille");
  const derniereLatitude = localStorage.getItem("derniereLatitude");
  const derniereLongitude = localStorage.getItem("derniereLongitude");
  if (derniereVille && derniereLatitude && derniereLongitude) {
    marquerVille(derniereVille);
    chargerVille(derniereVille, derniereLatitude, derniereLongitude);
  } else {
    marquerActif(boutons[0]);
    chargerVille(boutons[0].dataset.nom, boutons[0].dataset.lat, boutons[0].dataset.lon);
  }
}

for (let i = 0; i < boutons.length; i++) {
  boutons[i].addEventListener("click", function () {
    marquerActif(boutons[i]);
    chargerVille(boutons[i].dataset.nom, boutons[i].dataset.lat, boutons[i].dataset.lon);
  });
}

document.querySelector("#recherche").addEventListener("submit", function (evenement) {
  evenement.preventDefault();
  chercherVille();
});

document.querySelector("#coeur").addEventListener("click", basculerFavori);

demarrer();
