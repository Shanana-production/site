# Site Shanana Production

Site statique (HTML/CSS + un peu de JS), sans build. Publié par GitHub Pages sur `shanana-production.fr` (fichier `CNAME`).

- Pages FR à la racine, EN dans `en/`. Liens en chemins absolus (`/...`).
- Lien de paiement Polar : **un seul endroit**, `assets/js/config.js` (`checkoutUrl`).
- `app/version.json` : lu par l'appli pour annoncer les mises à jour (ne pas changer le format).
  Déposer l'APK dans `app/` et remplir `sha256` (`shasum -a 256 fichier.apk`).
- Tester en local : `python3 -m http.server 8765` puis http://localhost:8765/

## Champs à remplacer avant mise en ligne
- `assets/js/config.js` : `checkoutUrl` = lien de paiement Polar (vide = « Bientôt disponible »)
- Mentions légales : adresse « communiquée sur demande » tant qu'il n'y a pas de domiciliation ;
  médiateur de la consommation à désigner (`licence.html`, `en/license.html`)
- Textes juridiques à faire relire par un juriste.
- Polices auto-hébergées dans `assets/fonts/` (Archivo, Martian Mono, licence SIL OFL 1.1, fichiers `OFL-*.txt`).
- Après une modif de `style.css` ou `site.js`, augmenter le `?v=` des liens dans les pages (cache navigateur).
