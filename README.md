# Media Hub

A clickable front-end prototype for the school media team: tasks, a shared asset
library, team pages, an assistant, and a course-to-application flow for guests.
No backend, no build step, no dependencies. Every screen runs on mock data in
`js/data.js`.

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

`standalone.html` is the same app with every asset inlined, for hosts where only a
single file can be uploaded. Regenerate it with `python3 tools/build-standalone.py`.

## Structure

```
index.html              markup shell, loads the css and js below
css/
  base.css              tokens, reset, shell layout, shared components
  screens.css           editorial composition: hero, mosaic, lanes, auth, themes
js/
  data.js               mock data: people, teams, tasks, subtasks, assets, activity
  views.js              one render function per screen
  app.js                state, hash router, events, theme, swipe, sheet, toasts
assets/
  img/                  photography used across the app
  fonts/                self-hosted Inter and Space Grotesk (woff2)
tools/
  build-standalone.py   inlines everything into standalone.html
screenshots/            reference captures of the current build
```

All URLs are relative, so the folder works unchanged from a GitHub Pages project
path such as `/frame-media-team-preview/`.

## Demo accounts

Pick any account on the sign-in screen, or deep-link with `?u=<id>`:

| id | who | role |
| --- | --- | --- |
| `maha` | Miss Maha Hassan | admin: every team, approvals, library management |
| `omar` | Omar Khaled | lead: Graphic Design, can create and assign inside the team |
| `salma` | Salma Tamer | member: own team's tasks, library, assistant |
| `hamza` | Hamza Moustafa | guest: course and own application only |

Other ids: `nour`, `youssef`, `ali`, `jana`, `ziad`, `mariam`, `kareem`, `laila`.

## What is in it

- Create task: title, description, task type (normal or tree), team, assignee
  (defaults to unassigned), and an optional due date. A tree task gets subtasks and a
  progress bar; a normal task keeps one status.
- Library is split into **Team Drive** (every file in the team, where uploads land) and
  **Assets** (reusable brand material), with a segmented control at the top.

## Notes

- The theme switch is in the header on every screen after sign-in, and in
  Profile → Appearance. The choice is saved in `localStorage` (`mh-theme`); a first
  visit follows the device preference. Force one with `?theme=light` or `?theme=dark`.
- Deep links: `#/home`, `#/tasks`, `#/tasks/t1`, `#/library`, `#/team`, `#/assistant`,
  `#/profile`, `#/requests` (admin), `#/course` (guest). Extras: `&notif=1`,
  `&skel=1`, `&share=task:t11`, `&share=asset:a5`.
- Nothing is sent anywhere. There are no real accounts and no stored data.
