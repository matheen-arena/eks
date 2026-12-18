# eks

**EKS kubectl cheat sheet**, served at **https://eks.matheenaiops.com**.

A searchable reference of kubectl commands for Amazon EKS, grouped into categories (Connect, Access entries, Contexts, Nodes, Pods, Deployments, Networking, Storage, RBAC & IAM, Troubleshooting, Add-ons, Upgrades and more).

- **Hover** a command (or tap it on a phone) to see what it does.
- **Copy** copies the command. Replace `<placeholders>` with your own values.
- **Search** with the box at the top (press `/`). `?q=logs` in the URL pre-fills it.
- The **side menu** jumps to a category and highlights the one you're reading.
- Light and dark mode follow your system, or use the moon button.
- The top-left logo and the browser-tab icon are the official Amazon EKS service icon (`logo.svg`).

EKS is standard Kubernetes, so these are plain `kubectl` commands. The only AWS CLI commands are for connecting (`aws eks update-kubeconfig`), access entries, add-ons and upgrades. No eksctl.

## Editing

All commands live in `commands.js`. Each category is:

```js
{ id: "pods", name: "Pods", intro: "optional one-line note", cmds: [
  { c: "kubectl logs -f <pod>", t: "Follow live logs", d: "What it does, shown on hover. `code` in backticks is formatted." }
] }
```

Plain HTML, CSS and JavaScript with no build step. Preview locally with `python3 -m http.server` and open http://localhost:8000.

## Hosting (GitHub Pages + subdomain)

1. **Settings → Pages**: *Deploy from a branch*, branch `main`, folder `/ (root)`.
2. The `CNAME` file already contains `eks.matheenaiops.com`.
3. At your DNS provider, add a **CNAME** record: name `eks`, value `matheen-arena.github.io`.
4. Back in **Settings → Pages**, tick **Enforce HTTPS** once the certificate is issued (can take up to an hour).
