// ===== Météo du Souss =====
// Version finale, après les finitions.
// On demande les données à Open-Meteo, on les affiche dans la page,
// et on montre toujours l'état de la demande : chargement, succès
// ou erreur. La dernière ville consultée est gardée dans
// localStorage pour la retrouver quand on rouvre la page.

// Les 4 boutons des villes
const boutons = document.querySelectorAll("#villes button");

// La ville affichée en ce moment (pour le cœur des favoris)
let villeAffichee = null;

// ===== Le code météo en icône =====
// Open-Meteo donne le temps sous forme d'un nombre (weather_code).
// Ce tableau de traduction vient du cours.
function iconeMeteo(code) {
  if (code === 0) {
    return { icone: "☀️", texte: "Ciel dégagé" };
  }
  if (code === 1) {
    return { icone: "🌤️", texte: "Peu nuageux" };
  }
  if (code === 2) {
    return { icone: "⛅", texte: "Partiellement nuageux" };
  }
  if (code === 3) {
    return { icone: "☁️", texte: "Couvert" };
  }
  if (code === 45 || code === 48) {
    return { icone: "🌫️", texte: "Brouillard" };
  }
  if (code >= 51 && code <= 57) {
    return { icone: "🌦️", texte: "Bruine" };
  }
  if (code >= 61 && code <= 67) {
    return { icone: "🌧️", texte: "Pluie" };
  }
  if (code >= 71 && code <= 77) {
    return { icone: "❄️", texte: "Neige" };
  }
  if (code >= 80 && code <= 82) {
    return { icone: "🌦️", texte: "Averses" };
  }
  if (code >= 95 && code <= 99) {
    return { icone: "⛈️", texte: "Orage" };
  }
  return { icone: "🌡️", texte: "Temps inconnu" };
}

// ===== Bonus : le fond change selon la météo =====
// Même idée que iconeMeteo : le weather_code choisit la couleur.
function changerFond(code) {
  let fond;

  if (code === 0) {
    fond = "linear-gradient(#ffe3a3, #fff6e0 240px)"; // soleil
  } else if (code === 1 || code === 2) {
    fond = "linear-gradient(#dff0fa, #eef6fb 240px)"; // peu nuageux
  } else if (code === 3) {
    fond = "linear-gradient(#d3dce4, #edf1f4 240px)"; // couvert
  } else if (code === 45 || code === 48) {
    fond = "linear-gradient(#dde2dd, #f1f3f1 240px)"; // brouillard
  } else if (code >= 51 && code <= 67) {
    fond = "linear-gradient(#aec9dd, #ddeaf3 240px)"; // bruine et pluie
  } else if (code >= 71 && code <= 77) {
    fond = "linear-gradient(#e6f2fa, #ffffff 240px)"; // neige
  } else if (code >= 80 && code <= 82) {
    fond = "linear-gradient(#bcd6e8, #e4eff7 240px)"; // averses
  } else if (code >= 95 && code <= 99) {
    fond = "linear-gradient(#9db2c6, #ccd8e2 240px)"; // orage
  } else {
    fond = "linear-gradient(#dff0fa, #eef6fb 240px)";
  }

  document.body.style.background = fond;
}

// ===== Afficher la météo actuelle =====
function afficherActuel(nomVille, actuel) {
  const temps = iconeMeteo(actuel.weather_code);

  document.querySelector("#ville-actuelle").textContent =
    "La météo actuelle — " + nomVille;
  document.querySelector("#temperature").textContent =
    Math.round(actuel.temperature_2m) + " °C";
  document.querySelector("#humidite").textContent =
    actuel.relative_humidity_2m + " %";
  document.querySelector("#vent").textContent =
    Math.round(actuel.wind_speed_10m) + " km/h";
  document.querySelector("#icone").textContent = temps.icone;
  document.querySelector("#description").textContent = temps.texte;

  changerFond(actuel.weather_code);
}

// ===== Créer une carte pour un jour =====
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

// ===== Afficher les prévisions des 5 jours =====
function afficherJours(previsions) {
  const zone = document.querySelector("#jours");

  // On vide les anciennes cartes avant d'ajouter les nouvelles
  zone.innerHTML = "";

  // previsions contient 4 tableaux de même longueur :
  // time, weather_code, temperature_2m_max, temperature_2m_min.
  // Le jour numéro i se lit à la même position dans chaque tableau.
  for (let i = 0; i < previsions.time.length; i++) {
    let nomJour;
    if (i === 0) {
      nomJour = "Auj.";
    } else {
      nomJour = new Date(previsions.time[i]).toLocaleDateString("fr-FR", {
        weekday: "short"
      });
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

// ===== Afficher un message d'état =====
// Le message est à côté du titre, comme sur la maquette papier.
function afficherMessage(texte, type) {
  const message = document.querySelector("#message");
  message.textContent = texte;

  // type vaut "chargement", "succes" ou "erreur".
  // Le CSS donne la couleur : gris, vert ou rouge.
  if (type === "chargement") {
    message.className = "";
  } else {
    message.className = type;
  }
}

// ===== Marquer le bouton actif =====
function marquerActif(boutonChoisi) {
  boutons.forEach(function (bouton) {
    bouton.classList.remove("actif");
  });

  if (boutonChoisi) {
    boutonChoisi.classList.add("actif");
  }
}

// ===== Charger la météo d'une ville =====
// On donne le nom et les coordonnées : ça marche pour les
// 4 boutons et aussi pour la recherche de ville (bonus).
async function chargerVille(nomVille, latitude, longitude) {

  // État 1 : chargement.
  // On bloque les boutons pendant l'attente, pour éviter
  // de lancer plusieurs demandes en même temps.
  afficherMessage("Chargement…", "chargement");
  boutons.forEach(function (bouton) {
    bouton.disabled = true;
  });
  document.querySelector("#champ-ville").disabled = true;
  document.querySelector("#recherche button").disabled = true;

  try {
    // L'adresse de l'API, avec la latitude et la longitude de la ville.
    // current = la météo actuelle, daily = les prévisions sur 5 jours.
    const adresse = "https://api.open-meteo.com/v1/forecast"
      + "?latitude=" + latitude
      + "&longitude=" + longitude
      + "&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code"
      + "&daily=weather_code,temperature_2m_max,temperature_2m_min"
      + "&forecast_days=5&timezone=auto";

    // On envoie la demande et on attend la réponse
    const reponse = await fetch(adresse);

    // Si le serveur répond avec une erreur, on va dans le catch
    if (!reponse.ok) {
      throw new Error("Erreur " + reponse.status);
    }

    // On transforme la réponse en objet JavaScript
    const donnees = await reponse.json();

    console.log("Météo de " + nomVille + " :", donnees);

    // On affiche les vraies données dans la page
    afficherActuel(nomVille, donnees.current);
    afficherJours(donnees.daily);

    // État 2 : succès
    afficherMessage("✅ Météo à jour", "succes");

    // On garde cette ville pour la prochaine ouverture de la page,
    // avec ses coordonnées pour la recherche aussi
    localStorage.setItem("derniereVille", nomVille);
    localStorage.setItem("derniereLatitude", latitude);
    localStorage.setItem("derniereLongitude", longitude);

    villeAffichee = { nom: nomVille, latitude: latitude, longitude: longitude };
    mettreCoeurAJour();
  } catch (erreur) {
    // État 3 : erreur
    console.error(erreur);
    afficherMessage(
      "❌ Impossible de charger la météo. Vérifiez votre connexion.",
      "erreur"
    );
  } finally {
    // Dans tous les cas, on débloque les boutons
    boutons.forEach(function (bouton) {
      bouton.disabled = false;
    });
    document.querySelector("#champ-ville").disabled = false;
    document.querySelector("#recherche button").disabled = false;
  }
}

// ===== Bonus : les villes favorites =====
// Les favoris sont gardés dans localStorage, sous forme de liste :
// [{ nom, latitude, longitude }, ...]
function lireFavoris() {
  const texte = localStorage.getItem("favoris");

  if (!texte) {
    return [];
  }
  return JSON.parse(texte);
}

function enregistrerFavoris(favoris) {
  localStorage.setItem("favoris", JSON.stringify(favoris));
}

function estFavori(nomVille) {
  const favoris = lireFavoris();

  for (let i = 0; i < favoris.length; i++) {
    if (favoris[i].nom === nomVille) {
      return true;
    }
  }
  return false;
}

// Le cœur est plein si la ville affichée est déjà en favori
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

// Afficher les boutons des villes favorites
function afficherFavoris() {
  const zone = document.querySelector("#favoris");
  const favoris = lireFavoris();

  zone.innerHTML = "";

  favoris.forEach(function (favori) {
    const bloc = document.createElement("div");
    bloc.className = "favori";

    const boutonVille = document.createElement("button");
    boutonVille.type = "button";
    boutonVille.textContent = "❤️ " + favori.nom;
    boutonVille.addEventListener("click", function () {
      marquerActif(null);
      boutons.forEach(function (bouton) {
        if (bouton.dataset.nom === favori.nom) {
          marquerActif(bouton);
        }
      });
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
  });
}

function retirerFavori(nomVille) {
  const favoris = lireFavoris().filter(function (favori) {
    return favori.nom !== nomVille;
  });

  enregistrerFavoris(favoris);
  afficherFavoris();
  mettreCoeurAJour();
}

// Cliquer le cœur : ajouter la ville affichée, ou la retirer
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

// ===== Bonus : chercher une ville par son nom =====
// L'API de géocodage du cours transforme un nom de ville
// en latitude et longitude. Ensuite, chargerVille fait le reste.
async function chercherVille() {
  const nomSaisi = document.querySelector("#champ-ville").value.trim();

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

    // Si la ville n'existe pas, il n'y a pas de results
    if (!donnees.results || donnees.results.length === 0) {
      afficherMessage("❌ Ville introuvable : " + nomSaisi, "erreur");
      return;
    }

    const ville = donnees.results[0];
    console.log("Ville trouvée :", ville);

    // Aucun des 4 boutons n'est actif pour une ville cherchée
    marquerActif(null);
    chargerVille(ville.name, ville.latitude, ville.longitude);
  } catch (erreur) {
    console.error(erreur);
    afficherMessage(
      "❌ Impossible de chercher la ville. Vérifiez votre connexion.",
      "erreur"
    );
  }
}

// Quand on clique sur un bouton, on charge sa ville
boutons.forEach(function (bouton) {
  bouton.addEventListener("click", function () {
    marquerActif(bouton);
    chargerVille(bouton.dataset.nom, bouton.dataset.lat, bouton.dataset.lon);
  });
});

// Quand on envoie le formulaire de recherche
document.querySelector("#recherche").addEventListener("submit", function (evenement) {
  // On empêche la page de se recharger
  evenement.preventDefault();
  chercherVille();
});

// Le cœur dans le coin ajoute ou enlève la ville des favoris
document.querySelector("#coeur").addEventListener("click", basculerFavori);

// Au démarrage, on affiche les favoris gardés dans localStorage
afficherFavoris();

// Au démarrage, on charge la dernière ville consultée.
// Si c'est la première visite, on charge Belfaa.
const derniereVille = localStorage.getItem("derniereVille");
const derniereLatitude = localStorage.getItem("derniereLatitude");
const derniereLongitude = localStorage.getItem("derniereLongitude");

if (derniereVille && derniereLatitude && derniereLongitude) {
  // Si la dernière ville est un des 4 boutons, on le marque actif
  boutons.forEach(function (bouton) {
    if (bouton.dataset.nom === derniereVille) {
      marquerActif(bouton);
    }
  });
  chargerVille(derniereVille, derniereLatitude, derniereLongitude);
} else {
  marquerActif(boutons[0]);
  chargerVille(boutons[0].dataset.nom, boutons[0].dataset.lat, boutons[0].dataset.lon);
}
