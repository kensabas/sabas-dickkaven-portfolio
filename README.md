# JSON-Driven Personal Portfolio Website

**Author:** Dick Kaven Sabas
**Course:** IT 110 – Final Project
**Section:** AIBJ1

## Description

A personal portfolio website whose content (profile, about, skills, projects, experience, education, certifications, and contact links) is stored in one static JSON file, `data/portfolio.json`. JavaScript loads that file with `fetch()`, checks the response, parses it with `response.json()`, and builds every section in the page with DOM methods. Adding a new project, skill, social link, or education record only needs a change to the JSON file.

## Technologies

- HTML5 (semantic elements: header, nav, main, section, article, aside, footer)
- CSS3 (custom properties, Flexbox, CSS Grid, media queries)
- Vanilla JavaScript (fetch, async/await, try/catch, array methods, DOM manipulation)
- JSON (content source)
- GitHub and GitHub Pages (version control and hosting)

No frameworks or libraries are used.

## Features

**Core (data-driven)**
- All content loaded from `data/portfolio.json`
- Loading state while the data is fetched
- Visible error message with a "Try again" button if loading fails
- Repeating items (skills, projects, experience, education, certifications, social links) are generated with `forEach` and `map`

**Interactive features**
1. Mobile hamburger menu (closes on link click or the Escape key)
2. Dark/light mode toggle, remembered between visits
3. Project filter by category (buttons are created from the categories in the JSON) and live project search
4. Active navigation link that follows the section you are reading
5. Back-to-top button that appears after scrolling down

**Accessibility**
- Skip-to-content link and visible keyboard focus outlines
- Descriptive alt text for all images
- Buttons are real `<button>` elements with labels

## Folder structure

```
Sabas_DickKaven_AIBJ1/
├── index.html
├── README.md
├── data/portfolio.json
├── css/style.css
├── js/script.js
└── images/ (profile.jpg, project1.jpg, project2.jpg, project3.jpg)
```

## How to add a new project

1. Open `data/portfolio.json`.
2. Add a new object to the `projects` array with `title`, `description`, `image`, `imageAlt`, `technologies` (array), `category`, and `link`.
3. Save and refresh the page. The new card appears automatically.

## Running locally

`fetch()` does not work when the page is opened directly as a file. Use a local server, for example the VS Code Live Server extension, or run `python -m http.server` in this folder and open http://localhost:8000.

## Links

- **Repository:** https://github.com/kensabas/sabas-dickkaven-portfolio
- **Live site:** https://kensabas.github.io/sabas-dickkaven-portfolio/

## Credits

- Profile photo: my own.
- Project cover images: simple title cards made for this portfolio.
