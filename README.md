# eks

**EKS kubectl cheat sheet**, served at **https://eks.matheenaiops.com**.

A searchable reference of kubectl commands for Amazon EKS. EKS is standard Kubernetes, so these are plain `kubectl` commands; the only AWS CLI commands are for connecting (`aws eks update-kubeconfig`), access entries, add-ons and upgrades. No eksctl.

Categories today: Connect to EKS, EKS access entries, Contexts & config, Nodes, Namespaces, Pods, Deployments & rollouts, Other workloads, Services & networking, ConfigMaps & Secrets, Storage, RBAC & IAM for pods, Create, apply & edit, Inspect & output, Troubleshooting, EKS add-ons, Upgrades & maintenance, Delete & clean up. The side menu always lists the current ones, so nothing here needs updating when you add or remove commands.

Plain HTML, CSS and JavaScript with no build step and no dependencies. Part of [matheenaiops.com](https://matheenaiops.com) (linked from its *Field notes* section).

---

## Using the page

- **Hover** a command (or tap it on a phone) to see what it does.
- **Copy** copies the command. Replace the `<placeholders>` with your own values.
- **Search** with the box at the top (press `/`). It matches the command, its title, its explanation and the category. `?q=logs` in the URL pre-fills it.
- The **side menu** jumps to a category and highlights the one you're reading.
- Light and dark mode follow your system, or use the moon button (remembered per browser).

---

## Files

| File | What it is | Edit it to… |
| --- | --- | --- |
| `commands.js` | **All the content**: every category and command | add, change or remove commands and categories |
| `index.html` | Page layout: header text, search placeholder, page title | change the header or the browser-tab title |
| `app.js` | Renders `commands.js` (search, side menu, copy, tooltips) | normally never |
| `styles.css` | Colours and layout (light and dark) | change the look |
| `logo.svg` | Header logo and browser-tab icon (the official Amazon EKS service icon (AWS Architecture Icons)) | change the logo |
| `CNAME` | The custom domain (`eks.matheenaiops.com`) | only if the domain changes |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are | never |

---

## Editing commands (`commands.js`)

`commands.js` is a list of **categories**; each category has a list of **commands**:

```js
window.CHEATSHEET = [
  {
    id: "pods",          // short unique id, lower case, no spaces (used for the side-menu link)
    name: "Category name",             // shown in the side menu and as the heading
    intro: "Optional one-line note shown under the heading.",
    cmds: [
      { c: "kubectl logs -f <pod>", t: "Follow live logs", d: "Streams the pod's logs until you press Ctrl+C. Add `-c <container>` for a multi-container pod." }
    ]
  },
  // next category…
];
```

| Field | Required | Meaning |
| --- | --- | --- |
| `c` | yes | The command exactly as it should be copied. Words in `<angle brackets>` are placeholders |
| `t` | yes | A short title (a few words), shown next to the command |
| `d` | yes | The explanation shown on hover. Text in \`backticks\` is shown as code |
| `intro` | no | A note under the category heading |
| `icon` | no | Not used by the page; safe to keep or remove |

Order in the file = order on the page.

### Add a command

Copy an existing line inside the right category's `cmds: [ … ]`, paste it below, and change `c`, `t` and `d`. Every line except the last in a list ends with a comma.

### Change a command

Edit its `c`, `t` or `d` text in place.

### Remove a command

Delete its whole `{ c: …, t: …, d: … },` line.

### Add a category

Copy a whole category block (from `{` to `},`), give it a new unique `id` and `name`, and replace its commands. It appears in the side menu automatically.

### Remove a category

Delete its whole block, from its `{` to the matching `},`.

### Writing rules (JavaScript strings)

- Text is in double quotes: `"…"`. A double quote **inside** the text must be written `\"` (e.g. `c: "echo \"hi\""`).
- A backslash is written `\\`.
- A multi-line command (e.g. an HCL block) uses `\n` for each line break: `c: "moved {\n  from = <old>\n  to   = <new>\n}"`.
- Keep the commas between items; a missing or extra comma stops the page from loading. Opening the page and checking that the categories appear is the quickest test.

### Keep it accurate

Check commands against the official docs before adding them: https://kubernetes.io/docs/reference/kubectl/ and https://docs.aws.amazon.com/eks/.

---

## Preview and publish

1. **Preview:** in this folder run `python3 -m http.server 8000` and open http://localhost:8000. Refresh after each edit.
2. **Publish:** commit and push to `main`. GitHub Pages updates https://eks.matheenaiops.com within a minute or two. If you still see the old version, hard-refresh (Ctrl+Shift+R / Cmd+Shift+R).

You can also edit `commands.js` directly on GitHub (pencil icon → *Commit changes*); it publishes the same way.

---

## Hosting (GitHub Pages + subdomain) — already set up

1. **Settings → Pages**: *Deploy from a branch*, branch `main`, folder `/ (root)`.
2. The `CNAME` file contains `eks.matheenaiops.com`.
3. Cloudflare DNS: a **CNAME** record, name `eks`, value `matheen-arena.github.io`, **DNS only** (grey cloud).
4. **Settings → Pages → Enforce HTTPS** is ticked once the certificate is issued.
