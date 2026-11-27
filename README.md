# Site Shanana Production

Site statique (HTML/CSS + un peu de JS), sans build. Publié par GitHub Pages sur `shanana-production.fr` (fichier `CNAME`).

- Pages FR à la racine, EN dans `en/`. Liens en chemins absolus (`/...`).
- Lien de paiement Polar : **un seul endroit**, `assets/js/config.js` (`checkoutUrl`).
- `app/version.json` : lu par l'appli pour annoncer les mises à jour (ne pas changer le format).
  Déposer l'APK dans `app/` et remplir `sha256` (`shasum -a 256 fichier.apk`).
- Tester en local : `python3 -m http.server 8765` puis http://localhost:8765/

## Champs à remplacer avant mise en ligne
- `assets/js/config.js` : lien Polar `https://buy.polar.sh/REMPLACER-LIEN-CHECKOUT`
- `mentions-legales.html` / `en/legal-notice.html` : `[NOM PRÉNOM]`, `[ADRESSE]`, `[SIRET]`, `[TÉLÉPHONE]`
- `licence.html` / `en/license.html` : `[NOM PRÉNOM]`, `[DATE]`, `[MÉDIATEUR DE LA CONSOMMATION]`
- `confidentialite.html` / `en/privacy.html` : `[NOM PRÉNOM]`, `[ADRESSE]`
- Textes juridiques à faire relire par un juriste.
