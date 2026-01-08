# Capcut Automation (Node.js V2)

Script d'automatisation généré par SpyBox Automation Builder V2.
Utilise Puppeteer + Browserless.io pour bypass Cloudflare.

## Pourquoi Node.js V2?

| Aspect | Python V1 | Node.js V2 |
|--------|-----------|------------|
| Bypass Cloudflare | Non | Oui |
| Déploiement | Docker + Xvfb | Node.js simple |
| Taille image | ~2GB | ~200MB |
| Temps build | ~5min | ~30sec |

## Installation

```bash
npm install
```

## Configuration

1. Copiez `.env.example` vers `.env`
2. Remplissez toutes les variables dans `.env`
3. Vérifiez que vous avez un token Browserless valide

## Utilisation

### En local (avec browser visible)
```bash
USE_BROWSERLESS=false node capcut_automation.js
```

### Avec Browserless.io (production)
```bash
USE_BROWSERLESS=true node capcut_automation.js
```

## Configuration

- **Type d'auth**: traditional
- **URL d'auth**: https://www.capcut.com/signup?redirect_url=https%3A%2F%2Fwww.capcut.com%2Fmy-edit&from_page=landing_page&enter_from=a1.b1.c1.0
- **URL post-auth**: https://www.capcut.com/my-edit?from_page=landing_page&start_tab=video
- **Storage types**: cookies, localstorage
- **Credential ID**: 101

## Structure des fichiers

```
capcut_automation/
├── capcut_automation.js  # Script principal
├── .env.example                       # Template de configuration
├── .env                               # Configuration (à créer)
├── package.json                       # Dépendances Node.js
├── render.yaml                        # Configuration Render
└── README.md                          # Ce fichier
```

## Déploiement sur Render

1. Créez un nouveau Web Service ou Cron Job sur Render
2. Connectez votre repository Git
3. Runtime: **Node**
4. Build Command: `npm install`
5. Start Command: `node capcut_automation.js`
6. Configurez les variables d'environnement (avec USE_BROWSERLESS=true)

Ou utilisez le fichier `render.yaml` fourni pour une configuration automatique.

## Dépannage

### Erreur de proxy
- Vérifiez que les credentials proxy sont corrects
- Testez la connexion manuellement avec `curl`

### Erreur Cloudflare (403)
- Assurez-vous d'utiliser `headless=false` même avec Browserless
- Vérifiez que `stealth=true` est dans l'URL WebSocket

### Erreur d'authentification
- Vérifiez les credentials dans .env
- Vérifiez que les sélecteurs CSS sont toujours valides
- Consultez les screenshots d'erreur générés

### Erreur de base de données
- Vérifiez la connexion MySQL
- Vérifiez que le credential_id existe

---
Généré le 2026-01-08 08:15:59
