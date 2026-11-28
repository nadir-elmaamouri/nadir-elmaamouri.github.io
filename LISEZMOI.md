# Portfolio – mode d'emploi

Ouvrir `index.html` dans un navigateur (ou héberger le dossier sur GitHub Pages / Netlify).

## Photos des réalisations → `assets/realisations/`
Tant qu'une photo manque, une illustration s'affiche à sa place.

| Carte | Nom du fichier |
|---|---|
| GTTC 2026 Hanau | `gttc-2026.jpg` |
| AVL TechDay 2026 | `avl-techday-2026.jpg` |
| Charge rapide HiL | `charge-rapide-hil.jpg` |
| Corrélation essais | `correlation-essais.jpg` |
| Post-traitement | `post-traitement.jpg` |
| CFD Stellantis | `cfd-stellantis.jpg` |

Format conseillé : paysage 16/9, ~1600 px de large, < 400 Ko.

## Certificats PDF → `certificats/`
- `amesim-siemens.pdf`
- `model-connect-avl.pdf`
- `attestation-fluides-frigorigenes-cat1.pdf`

Pour Python 3, MS Project et Power BI, les boutons pointent vers les posts LinkedIn ; remplacer le `href` par `certificats/xxx.pdf` si vous ajoutez les PDF.

## Ajouter une réalisation
Copier un bloc `<article class="card">` dans `index.html` (section Réalisations) et changer l'image, le texte et les liens.

## Banc VTMS AVL ThermalLab (section « Projet phare »)
- Visuels dans `assets/avl/` (© AVL, téléchargés depuis avl.com). Pour mettre tes propres photos du banc DANA, remplace ces fichiers en gardant les mêmes noms, ou change les `src` dans `index.html`. Retire alors la ligne de crédit AVL.
- Clic sur une photo = agrandissement.

## Logos
- `assets/logos/gamma-technologies.svg` : logo de l'éditeur de GT-SUITE (repris de gtisoft.com).
- `assets/logos/siemens.svg` : logo Siemens (Wikimedia Commons). Siemens n'a pas de logo distinct pour Amesim et STAR-CCM+.
