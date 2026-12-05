# Saurabh Kumar Sonkar · 3D Portfolio

An English portfolio built on [About Sen](https://github.com/dayinji/sen-3d-resume) by **Sen Zheng (@dayinji)**. The portfolio opens with Sen’s scroll-driven scene, camera, and résumé timeline. Saurabh’s three projects have interactive exhibits in the horizontal gallery, followed by vertical skills and competition chapters.

## Preview locally

```sh
cd web
npm ci
npm run dev -- --host 127.0.0.1
```

Open [http://127.0.0.1:5173/](http://127.0.0.1:5173/). Use `npm run build` and `npm run lint` to check changes.

The preview uses a local model and environment map. Blender sources and upstream art are Git-ignored. See [LICENSE](LICENSE) and [NOTICE](NOTICE) for attribution and asset terms.

## Edit content

- [About and résumé](web/src/data/profile.ts)
- [Project exhibits](web/src/data/works.ts), [case studies](web/src/content/works/), and [skills and results](web/src/data/credentials.ts)
