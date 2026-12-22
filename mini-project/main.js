// ===== Météo du Souss =====
// Étape : le premier fetch.
// On demande les données à Open-Meteo et on les regarde
// dans la console (F12). L'affichage viendra à l'étape suivante.

// Les 4 boutons des villes
const boutons = document.querySelectorAll("#villes button");

// Charger la météo d'une ville
async function chargerVille(bouton) {
  // Le bouton cliqué devient le bouton actif
  boutons.forEach(function (autreBouton) {
    autreBouton.classList.remove("actif");
  });
  bouton.classList.add("actif");

  // L'adresse de l'API, avec la latitude et la longitude de la ville.
  // current = la météo actuelle, daily = les prévisions sur 5 jours.
  const adresse = "https://api.open-meteo.com/v1/forecast"
    + "?latitude=" + bouton.dataset.lat
    + "&longitude=" + bouton.dataset.lon
    + "&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code"
    + "&daily=weather_code,temperature_2m_max,temperature_2m_min"
    + "&forecast_days=5&timezone=auto";

  // On envoie la demande et on attend la réponse
  const reponse = await fetch(adresse);

  // On transforme la réponse en objet JavaScript
  const donnees = await reponse.json();

  // Pour cette étape, on regarde seulement les données dans la console
  console.log("Météo de " + bouton.dataset.nom + " :");
  console.log(donnees);
  console.log("Actuelle :", donnees.current);
  console.log("Prévisions :", donnees.daily);
}

// Quand on clique sur un bouton, on charge sa ville
boutons.forEach(function (bouton) {
  bouton.addEventListener("click", function () {
    chargerVille(bouton);
  });
});

// Au démarrage, on charge la première ville : Belfaa
chargerVille(boutons[0]);
