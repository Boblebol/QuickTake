# Guide de Configuration - Landing Page QuickTake

## 🚀 Configuration Rapide

### 1. Préparer le Fichier DMG

```bash
# Depuis la racine du projet
cd src-tauri
cargo build --release

# Le DMG doit être généré et placé dans:
cp /path/to/QuickTake-1.0.0.dmg ../landing/

# Vérifier que le fichier existe
ls -lh landing/QuickTake-1.0.0.dmg
```

### 2. Tester en Local

```bash
# Ouvrir un serveur local simple
cd landing

# Option 1: Python 3
python3 -m http.server 8000

# Option 2: Python 2
python -m SimpleHTTPServer 8000

# Option 3: Node.js avec http-server
npx http-server

# Option 4: PHP
php -S localhost:8000
```

Puis ouvrir: http://localhost:8000

### 3. Vérifier la Page

- ✅ Tous les liens fonctionnent
- ✅ Le téléchargement du DMG fonctionne
- ✅ Les animations scrollent bien
- ✅ Le responsive design fonctionne (F12 → Mobile)
- ✅ Les FAQ sont interactives
- ✅ Les boutons sont cliquables

## 📋 Checklist Avant Publication

### Contenu
- [ ] Titre et description corrects
- [ ] Logo actualisé
- [ ] Informations de contact
- [ ] Lien GitHub correct
- [ ] Version DMG correcte
- [ ] Instructions d'installation complètes
- [ ] FAQ à jour

### Techniques
- [ ] Responsive design testé
- [ ] Tous les liens valides
- [ ] Pas d'erreurs console (F12)
- [ ] Images optimisées
- [ ] Pas de contenu tiers malveillant

### Performance
- [ ] PageSpeed Insights > 90
- [ ] First Contentful Paint < 1s
- [ ] Largest Contentful Paint < 2.5s
- [ ] Cumulative Layout Shift < 0.1

### Accessibilité
- [ ] Contraste WCAG AA
- [ ] Navigation au clavier
- [ ] Screen reader compatible
- [ ] Alt text sur images/emojis

### Sécurité
- [ ] HTTPS activé
- [ ] Headers de sécurité
- [ ] Pas de contenu injecté
- [ ] Formulaires validés

## 🌐 Déploiement

### Option 1: GitHub Pages (Gratuit)

```bash
# 1. Créer un repository "quicktake-web" (ou "quicktake.github.io")
git init landing
cd landing
git add .
git commit -m "Initial landing page"
git branch -M main
git remote add origin https://github.com/your-username/quicktake-web.git
git push -u origin main

# 2. Dans GitHub: Settings → Pages
# Source: Deploy from a branch
# Branch: main
# Folder: / (root)

# 3. Attendre quelques minutes
# Votre site sera disponible sur:
# https://your-username.github.io/quicktake-web
# ou
# https://quicktake-web.github.io
```

### Option 2: Netlify (Gratuit, Recommandé)

```bash
# 1. Installer Netlify CLI
npm install -g netlify-cli

# 2. Se connecter et déployer
netlify login
netlify deploy --prod --dir=landing

# Votre site sera sur: https://quicktake-netlify-xxxxx.netlify.app
# Puis ajouter domaine custom
```

### Option 3: Vercel (Gratuit)

```bash
# 1. Installer Vercel CLI
npm install -g vercel

# 2. Déployer
cd landing
vercel --prod

# Votre site sera sur: https://quicktake.vercel.app
```

### Option 4: Serveur Personnel

```bash
# Via SSH
scp -r landing/* user@server.com:/var/www/quicktake/

# Via Git
cd /var/www/quicktake
git pull origin main
```

## 🎨 Personnalisation

### Changer les Couleurs

```css
/* landing/styles.css */
:root {
  --primary-color: #007AFF;      /* Bleu primaire */
  --primary-dark: #0051D5;       /* Bleu foncé */
  --secondary-color: #5AC8FA;    /* Bleu secondaire */
  --accent-color: #FF9500;       /* Orange accent */
  --success-color: #34C759;      /* Vert succès */
}
```

### Changer le Logo

```html
<!-- landing/index.html -->
<div class="logo">
  <span class="logo-icon">🎬</span>  <!-- Changer l'emoji -->
  <span class="logo-text">QuickTake</span>
</div>
```

### Mettre à Jour les Textes

Rechercher et remplacer dans `landing/index.html`:
- "QuickTake" → Votre nom
- "macOS" → Votre système cible
- Toutes les descriptions

### Ajouter Votre Logo Image

```html
<img src="./logo.png" alt="QuickTake Logo" class="logo-img">
```

```css
.logo-img {
  height: 40px;
  width: auto;
}
```

## 📊 Monitoring

### Google Analytics

```html
<!-- Ajouter avant </head> -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

### Tester la Performance

```bash
# Utiliser Google PageSpeed Insights
# https://pagespeed.web.dev/?url=votre-domaine

# Checklist:
# ✅ Performance > 90
# ✅ Accessibility > 95
# ✅ Best Practices > 90
# ✅ SEO > 90
```

## 🔐 Sécurité

### Headers Recommandés

Pour Netlify, créer `landing/netlify.toml`:
```toml
[[headers]]
  for = "/*"
  [headers.values]
    X-Content-Type-Options = "nosniff"
    X-Frame-Options = "DENY"
    X-XSS-Protection = "1; mode=block"
    Referrer-Policy = "strict-origin-when-cross-origin"
    Content-Security-Policy = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';"
```

Pour Apache, créer `.htaccess`:
```apache
<IfModule mod_headers.c>
  Header set X-Content-Type-Options "nosniff"
  Header set X-Frame-Options "DENY"
  Header set X-XSS-Protection "1; mode=block"
</IfModule>
```

## 📧 Support & Feedback

### Ajouter Formulaire de Contact

Option 1: Formspree
```html
<form action="https://formspree.io/f/YOUR_FORM_ID" method="POST">
  <input type="email" name="email" required>
  <textarea name="message" required></textarea>
  <button type="submit">Envoyer</button>
</form>
```

Option 2: Netlify Forms
```html
<form name="contact" method="POST" netlify>
  <input type="email" name="email" required>
  <textarea name="message" required></textarea>
  <button type="submit">Envoyer</button>
</form>
```

## 🐛 Dépannage

### Les fichiers CSS/JS ne chargent pas
- Vérifier les chemins (chemins relatifs: `./styles.css`)
- Vérifier les permissions (chmod 644 *.css *.js)
- Vérifier le serveur (doit servir fichiers statiques)

### Le DMG ne télécharge pas
- Vérifier que le fichier existe: `landing/QuickTake-1.0.0.dmg`
- Vérifier les permissions: `chmod 644 *.dmg`
- Vérifier le lien: `href="./QuickTake-1.0.0.dmg"`

### Page lente
- Minifier CSS/JS
- Optimiser images (mais y'en a pas!)
- Utiliser CDN
- Activer GZIP compression

### Pas de responsive design
- Vérifier la balise viewport: `<meta name="viewport">`
- Vérifier media queries en CSS
- Tester avec DevTools (F12)

## 🎯 Domaine Custom

### Avec GitHub Pages
```
# Ajouter CNAME dans le repo
echo "quicktake.dev" > CNAME

# Configurer dans GitHub: Settings → Pages → Custom domain
# Puis configurer DNS:
# A: 185.199.108.153
# A: 185.199.109.153
# A: 185.199.110.153
# A: 185.199.111.153
```

### Avec Netlify
```
# Dans Netlify: Site settings → Domain management
# Ajouter domaine custom et suivre les instructions DNS
```

### Avec Vercel
```
# Très facile: ajouter juste le domaine dans Settings
# Vercel gère les DNS automatiquement
```

## 📚 Ressources

- [MDN Web Docs](https://developer.mozilla.org/)
- [Google PageSpeed Insights](https://pagespeed.web.dev/)
- [WebAIM WCAG Checker](https://webaim.org/articles/contrast/)
- [GitHub Pages Docs](https://pages.github.com/)
- [Netlify Docs](https://docs.netlify.com/)

## ✅ Checklist Finale

Avant de lancer:
- [ ] Page chargée sans erreurs
- [ ] Tous les liens fonctionnent
- [ ] Téléchargement DMG fonctionne
- [ ] Design responsive OK
- [ ] Performance > 90
- [ ] Accessible (WCAG)
- [ ] HTTPS activé
- [ ] Analytics configuré
- [ ] Domaine custom (optionnel)
- [ ] Support email configuré
- [ ] README mis à jour
- [ ] Annonce sur socials

---

**QuickTake Landing Page Setup Guide**
**Version 1.0.0 - Ready for Launch! 🚀**
