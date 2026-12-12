# Bingo Miss France 2027 : mise en ligne sur Render

Il faut un compte GitHub et un compte Render (gratuits).

1. Sur github.com, crée un nouveau dépôt (par exemple "bingo-miss-france"), en public.
2. Dans ce dépôt, clique sur "Add file" puis "Upload files", glisse TOUT le contenu de ce dossier
   (server.js, package.json, render.yaml, le dossier public) et valide ("Commit changes").
3. Sur render.com, clique sur "New", puis "Blueprint" (ou "Web Service"), et choisis ce dépôt.
   - Si tu prends "Web Service" : Runtime Node, Build Command vide ou "echo ok", Start Command "node server.js", plan Free.
4. Attends la fin du déploiement (2 à 3 minutes). Render te donne un lien du type https://bingo-miss-france.onrender.com
5. Ouvre ce lien. Mets "Amaury" comme prénom, ouvre la régie, entre le code, et vérifie le lien à partager (rempli tout seul).
6. Sur l'ordinateur du vidéoprojecteur, ouvre le même lien avec #ecran à la fin. Déverrouille d'abord la régie dans CE navigateur
   (prénom Amaury, code), puis ouvre #ecran dans le même navigateur : ça active les boutons de litige.

Notes
- Le plan gratuit s'endort après 15 minutes sans visite. Ouvre le lien 5 minutes avant le début pour le réveiller.
- Les données sont gardées en mémoire et dans un fichier temporaire. Un redémarrage de Render peut les effacer.
- L'heure de début est réglée sur le samedi 12 décembre 2026 à 21h10 (modifiable dans la régie).
