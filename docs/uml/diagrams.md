# UML diagrams (Mermaid copies of the PlantUML sources)

Editable sources: `sequence-language-switch.puml`, `components.puml` (PlantUML) and the Mermaid blocks below.
Rendered SVG versions used in the report: `sequence-language-switch.svg`, `components.svg`.

```mermaid
sequenceDiagram
  actor V as Visitor
  participant B as Browser
  participant JS as main.js
  participant S as InfinityFree (static)
  participant LS as localStorage
  V->>B: open https://site/
  B->>S: GET /
  S-->>B: index.html (chooser)
  B->>JS: run
  JS->>LS: read site-lang
  alt saved or browser language is kk/ru/en
    JS->>B: location.replace(/lang/)
  else unknown or no JS
    B-->>V: show 3 language buttons
  end
  V->>B: click "English"
  B->>JS: click a[data-lang=en]
  JS->>LS: save site-lang=en
  B->>S: GET /en/projects/
  S-->>B: en/projects/index.html (lang="en")
```

```mermaid
flowchart LR
  subgraph Repo
    C[content/kk,ru,en.json] --> G[scripts/build.mjs]
    A[assets/style.css, main.js] --> D
    H[public/.htaccess] --> D
    T[tests/site.test.mjs] --> SV[scripts/serve.mjs]
  end
  G --> D[(dist/: 21 pages, chooser, 404, sitemap)]
  SV --> D
  D -->|upload| IF[InfinityFree htdocs]
  V((Visitor)) -->|HTTPS| IF
```
