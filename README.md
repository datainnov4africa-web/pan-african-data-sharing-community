<div align="center">

<a href="https://datainnov4africa-web.github.io/pan-african-data-sharing-community/">
  <img src="docs/readme/banner.png" alt="Pan-African Data Sharing Community – home page with a 3D globe centred on Africa" width="100%">
</a>

<h1>Pan-African Data Sharing Community</h1>

<p><em>Uniting Data, Empowering Africa's Future</em><br>
<em>Unir les données. Construire l'avenir de l'Afrique</em></p>

<p>
  <a href="https://datainnov4africa-web.github.io/pan-african-data-sharing-community/"><img src="https://img.shields.io/badge/Visit_the_website-0b3d2e?style=for-the-badge&logo=googlechrome&logoColor=e8c96c" alt="Visit the website"></a>
  <a href="https://datainnov4africa-web.github.io/pan-african-data-sharing-community/?lang=fr"><img src="https://img.shields.io/badge/Version_fran%C3%A7aise-c9a13a?style=for-the-badge&logoColor=white" alt="Version française"></a>
</p>

<p>
  <img src="https://img.shields.io/badge/languages-EN_%7C_FR-12855a?style=flat-square" alt="Languages: English and French">
  <img src="https://img.shields.io/badge/built_with-HTML_%C2%B7_CSS_%C2%B7_JavaScript-0b3d2e?style=flat-square" alt="Built with HTML, CSS and JavaScript">
  <img src="https://img.shields.io/badge/dependencies-none-12855a?style=flat-square" alt="No dependencies">
  <img src="https://img.shields.io/badge/hosting-GitHub_Pages-0b3d2e?style=flat-square&logo=github" alt="Hosted on GitHub Pages">
  <img src="https://img.shields.io/badge/responsive-mobile_%E2%86%92_desktop-12855a?style=flat-square" alt="Responsive from mobile to desktop">
</p>

</div>

---

## About

In December 2024, the Committee of Directors-General (CoDG) agreed to set up a **Pan-African Data Sharing Community**. Its job is to harmonize tools, put data and metadata standards (SDMx, DDI) into practice, and make African statistics exchangeable and AI-ready, in line with SHaSA 2.

The Community is built around the **Open Data Platform 2.0 (ODP 2.0)**, which the African Development Bank, in collaboration with other Pan-African institutions and regional and subregional organizations, provides to all African countries as a regional public good.

This repository holds the Community's presentation website: a single bilingual page, published with GitHub Pages.

<div align="center">
  <img src="docs/readme/partners.png" alt="ODP 2.0, African Development Bank Group, AU-STATAFRIC, United Nations Economic Commission for Africa" width="820">
</div>

## The Community in figures

<table>
  <tr>
    <td align="center" width="20%"><h2>50</h2>SDMx and ODP 2.0<br>missions and workshops</td>
    <td align="center" width="20%"><h2>46</h2>African countries<br>reached</td>
    <td align="center" width="20%"><h2>8</h2>Regional Economic<br>Communities reached</td>
    <td align="center" width="20%"><h2>26</h2>countries moving their<br>data to ODP 2.0</td>
    <td align="center" width="20%"><h2>10</h2>regional institutions moving<br>their data to ODP 2.0</td>
  </tr>
</table>

<sub>Source: AfDB, Africa Information Highway – ODP 2.0 implementations tracker, December 2026.</sub>

## A tour of the site

<table>
  <tr>
    <td width="50%"><img src="docs/readme/response.png" alt="The response: ODP 2.0 and the full data lifecycle"><br><b>The response</b><br>ODP 2.0 at the centre of the full data lifecycle: management, warehousing, dissemination and exchange.</td>
    <td width="50%"><img src="docs/readme/progress.png" alt="Progress: key figures and a map of ODP 2.0 deployments by status"><br><b>Progress</b><br>Animated key figures and an interactive map of ODP 2.0 deployments, coloured by status.</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/readme/pillars.png" alt="Three pillars, with AI readiness as a cross-cutting priority"><br><b>Three pillars</b><br>Technical harmonization, knowledge and capacity, data-driven regional integration, with AI readiness across all three.</td>
    <td width="50%"><img src="docs/readme/membership.png" alt="Membership: three steps, three member categories and ways to contribute"><br><b>Membership</b><br>Simple and voluntary: a short Community Charter, two focal points, no financial obligation.</td>
  </tr>
</table>

<table>
  <tr>
    <td width="30%" align="center"><img src="docs/readme/mobile.png" alt="The site on a phone" width="240"></td>
    <td width="70%">
      <h3>What the page offers</h3>
      <p>🌍 <b>3D globe</b><br>Africa at the centre, with data flowing between countries. Drag to rotate.</p>
      <p>🗺️ <b>Deployment map</b><br>Each country coloured by status: Live, Beta, Alpha, Coming soon. Click a status to highlight it.</p>
      <p>🌐 <b>Two languages</b><br>English by default, French in one click. The choice is remembered.</p>
      <p>🎬 <b>Video</b><br>A five-minute presentation, in the language of the page.</p>
      <p>📱 <b>Responsive</b><br>Laid out for phones, tablets and desktops.</p>
      <p>♿ <b>Accessible</b><br>Keyboard navigation, text alternatives, colour-blind-safe status palette, reduced-motion mode.</p>
    </td>
  </tr>
</table>

## Sections

| # | Section | Content |
|---|---|---|
| 1 | **The challenge** | Why AI needs harmonized, machine-readable and documented statistics |
| 2 | **The response** | The CoDG decision and ODP 2.0 as a regional public good |
| 3 | **Progress** | Key figures, deployment map, work delivered with partners |
| 4 | **Pillars** | The three pillars and the AI-readiness checklist |
| 5 | **Governance** | Steering Committee, Technical Steering Group, Secretariat, Knowledge Sharing Network |
| 6 | **Membership** | Member categories and ways to contribute |
| 7 | **Video** | Presentation video, English or French |

## Project structure

```text
.
├── index.html                  Page structure
├── assets
│   ├── css/style.css           Styles and responsive layout
│   ├── js
│   │   ├── i18n.js             All texts (EN and FR) and deployment status by country
│   │   ├── app.js              Language switch, map, counters, interactions
│   │   ├── globe.js            3D globe (Canvas 2D, no library)
│   │   ├── africa-geojson.js   Country outlines
│   │   └── africa-geo.js       Country names (EN and FR) and coordinates
│   ├── img                     Logos, icons and video posters
│   └── video                   Presentation video, EN and FR
└── docs/readme                 Images used in this README
```

## Run locally

The site is static: no build step and no dependency to install.

```bash
git clone https://github.com/datainnov4africa-web/pan-african-data-sharing-community.git
cd pan-african-data-sharing-community
python -m http.server 8000
```

Then open <http://localhost:8000>. Add `?lang=fr` to the address to open the French version directly.

## Update the content

| To change | Edit |
|---|---|
| A text, in English or French | `assets/js/i18n.js` |
| A country's deployment status | `ODP_STATUS` at the end of `assets/js/i18n.js` |
| The figures on the status tiles | `ODP_COUNTS` at the end of `assets/js/i18n.js` |
| A logo or a video poster | `assets/img/` |
| A video | `assets/video/odp2-en.mp4` and `assets/video/odp2-fr.mp4` |

Every text exists in both languages: update the `en` and `fr` entries together.

## Sources and credits

- **Content:** Executive Summary and Concept Note of the Pan-African Data Sharing Community, December 2026.
- **Deployment data:** AfDB, Africa Information Highway – ODP 2.0 implementations tracker, December 2026.
- **Country outlines:** [Natural Earth](https://www.naturalearthdata.com/), public domain, adapted.
- **Typefaces:** [Lora](https://fonts.google.com/specimen/Lora) and [Inter](https://fonts.google.com/specimen/Inter), SIL Open Font License.
- **Logos:** each logo belongs to its institution.

---

<details>
<summary><b>🇫🇷 Version française</b></summary>

<br>

En décembre 2024, le Comité des Directeurs généraux (CoDG) a décidé de créer une **Pan-African Data Sharing Community**. Sa mission : harmoniser les outils, mettre en pratique les standards de données et de métadonnées (SDMx, DDI) et rendre les statistiques africaines échangeables et prêtes pour l'IA, en cohérence avec SHaSA 2.

La Communauté s'articule autour de l'**Open Data Platform 2.0 (ODP 2.0)**, que la Banque africaine de développement, en collaboration avec d'autres institutions panafricaines et des organisations régionales et sous-régionales, met à la disposition de tous les pays africains comme bien public régional.

Ce dépôt contient le site de présentation de la Communauté : une page unique, bilingue, publiée avec GitHub Pages.

- **Site :** <https://datainnov4africa-web.github.io/pan-african-data-sharing-community/?lang=fr>
- **Langues :** anglais par défaut, français en un clic ; le choix est mémorisé.
- **Contenu :** le défi, la réponse, l'avancement, les trois piliers, la gouvernance, l'adhésion et la vidéo de présentation.
- **Mise à jour des textes :** tout se trouve dans `assets/js/i18n.js`, en anglais et en français.
- **Lancement en local :** `python -m http.server 8000`, puis ouvrir <http://localhost:8000/?lang=fr>.

</details>

<div align="center">
  <sub>Pan-African Data Sharing Community · Uniting Data, Empowering Africa's Future</sub>
</div>
