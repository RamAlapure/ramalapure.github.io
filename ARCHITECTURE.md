# Architecture

This repository is a static Astro portfolio with a React-based learning playground. Astro generates the portfolio and learning pages at build time; the learning experience runs in the browser and persists its data locally.

```mermaid
flowchart TB
    User["Visitor / Parent"]

    subgraph Sources["Build-time content"]
        LinkedIn["LinkedIn post source"]
        ProjectMD["Project Markdown"]
        WritingMD["Writing Markdown"]
        ActivityJSON["Learning activity packs<br/>Nursery / JKG / SKG / Grade 1"]
        Assets["Public images, worksheets, and PWA icons"]
    end

    subgraph Build["Astro build pipeline"]
        Split["split-posts.mjs"]
        Content["Astro Content Collections"]
        Validation["Vitest and content validation"]
        Compile["Astro static generation"]
        PWA["Vite PWA / Workbox"]
    end

    subgraph Pages["Generated static application"]
        Portfolio["Portfolio pages<br/>Home / Writing / Projects / About"]
        LearnPage["/learn/ page<br/>Astro host"]
        WorksheetPages["Worksheet routes"]
        Mermaid["Mermaid diagram rendering"]
    end

    subgraph LearnRuntime["Learning playground runtime"]
        React["LearnApp React client"]
        Screens["Welcome / Home / Activity / Results / Parent / Worksheets"]
        ActivityEngine["Activity engine and renderers"]
        Curriculum["Curriculum, subjects, skill graph, and sessions"]
        Adaptive["Adaptive engine"]
        Progress["Mastery and reward calculations"]
        I18n["English / Hindi / Marathi localization"]
        Audio["Browser speech synthesis"]
    end

    subgraph Browser["Browser persistence"]
        LocalStore["localStorage<br/>Profiles, preferences, mastery, rewards"]
        SessionStore["sessionStorage<br/>Current session draft"]
        Cache["Service worker cache"]
    end

    subgraph Delivery["Hosting and external services"]
        Actions["GitHub Actions"]
        GitHubPages["GitHub Pages"]
        Cloudflare["Cloudflare Web Analytics"]
        Web3Forms["Web3Forms feedback API"]
    end

    LinkedIn --> Split --> WritingMD
    ProjectMD --> Content
    WritingMD --> Content
    ActivityJSON --> Compile
    Assets --> Compile
    Content --> Compile
    Validation --> Compile
    Compile --> PWA --> Pages

    Actions -->|Deploy dist| GitHubPages
    Compile -->|dist artifact| Actions
    GitHubPages -->|Static HTML, CSS, JS, assets| User

    User --> Portfolio
    User --> LearnPage
    User --> WorksheetPages
    Portfolio --> Mermaid

    LearnPage --> React
    React --> Screens
    Screens --> ActivityEngine
    ActivityEngine --> Adaptive
    Adaptive --> Curriculum
    Curriculum --> ActivityJSON
    Adaptive --> Progress
    Progress --> LocalStore
    React --> LocalStore
    React --> SessionStore
    React --> I18n
    React --> Audio

    PWA --> Cache
    Cache --> LearnPage

    LearnRuntime --> Web3Forms
    Portfolio --> Cloudflare
    LearnPage --> Cloudflare
```

## Key components

- **Portfolio surface:** Astro pages in `src/pages/` use the shared `BaseLayout`, with writing and project content loaded from Astro Content Collections.
- **Learning surface:** `/learn/` hydrates `LearnApp` as a React island. Most interaction, state, and calculations stay in the browser.
- **Content system:** JSON activity packs are loaded, localized, validated, compiled, and cached by level and subject.
- **Adaptive sessions:** `curriculum/session.ts` delegates to the adaptive engine, which combines prerequisites, mastery, freshness, difficulty, and previous-level remediation.
- **Persistence:** `learn-store-v3` in `localStorage` stores multiple learner profiles, progress, rewards, preferences, and settings. `sessionStorage` preserves an interrupted session draft.
- **PWA:** the Astro PWA integration creates the manifest and service worker; learning routes use a network-first navigation strategy.
- **Build and deploy:** GitHub Actions runs tests, content validation, and Astro build before uploading `dist/` to GitHub Pages.
- **Optional integrations:** Cloudflare Web Analytics receives page analytics, and Web3Forms receives parent feedback when its public access key is configured.
