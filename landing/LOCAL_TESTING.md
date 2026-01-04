# 🧪 Guide de Test Local - Landing Page QuickTake

## Tester la Page en Local

### Option 1: Python (Recommandé, Simple)

```bash
cd /Users/alexandre/Projects/QuickTake/landing

# Python 3
python3 -m http.server 8000

# Puis ouvrir: http://localhost:8000
```

### Option 2: Node.js avec http-server

```bash
cd landing

# Installer (une seule fois)
npm install -g http-server

# Lancer
http-server

# Ouvrir: http://localhost:8080
```

### Option 3: PHP (si installé)

```bash
cd landing
php -S localhost:8000

# Ouvrir: http://localhost:8000
```

### Option 4: Live Server VS Code

```bash
# Dans VS Code
1. Extensions → Chercher "Live Server"
2. Installer l'extension
3. Clic droit sur index.html → "Open with Live Server"
# Ouvre automatiquement le navigateur
```

---

## Checklist de Test

### 🔗 Navigation & Liens

- [ ] Logo cliquable (revenir au haut)
- [ ] Lien "Fonctionnalités" scroll vers section
- [ ] Lien "Télécharger" scroll vers section
- [ ] Lien "Installation" scroll vers section
- [ ] Lien "FAQ" scroll vers section
- [ ] Tous les liens internes working
- [ ] Smooth scroll (pas jump)
- [ ] Animations fluides

### 📥 Téléchargement

- [ ] Bouton "Télécharger DMG" visible
- [ ] Bouton cliquable
- [ ] Lien pointe vers `./QuickTake-1.0.0.dmg`
- [ ] Message de démo si DMG absent
- [ ] Taille correcte affichée (~150MB)

### 🎨 Design & Layout

- [ ] Hero section bien formé
- [ ] Features cards alignées
- [ ] Installation steps lisibles
- [ ] Accordéon FAQ fonctionnel
- [ ] Couleurs correctes (bleu #007AFF)
- [ ] Polices system correctes
- [ ] Espacements cohérents

### 📱 Responsive Design

**Desktop (> 1200px)**
- [ ] 2 colonnes hero (texte + mockup)
- [ ] Features grid 3 colonnes
- [ ] Download card horizontal

**Tablet (768px - 1200px)**
- [ ] Hero content adapté
- [ ] Features grid 2 colonnes
- [ ] Download card peut être vertical
- [ ] Navigation ok

**Mobile (< 768px)**
- [ ] Hero section empilé
- [ ] Features grid 1 colonne
- [ ] Download card vertical
- [ ] Boutons taille tactile (min 44px)
- [ ] Texte lisible (16px+)
- [ ] Pas d'horizontal scroll

**Test Responsive:**
```bash
# Chrome/Firefox DevTools
F12 → Ctrl+Shift+M (ou Cmd+Shift+M sur Mac)
Tester:
- 320px (iPhone SE)
- 375px (iPhone)
- 768px (Tablet)
- 1024px (Desktop)
- 1920px (Desktop complet)
```

### 🎯 Interactivité

- [ ] Hover effects sur boutons
- [ ] Hover effects sur feature cards
- [ ] FAQ accordéon ouvre/ferme
- [ ] Clic sur FAQ question ouvre
- [ ] ESC ferme FAQ ouvert
- [ ] Scroll-to-top button apparaît (scroll > 300px)
- [ ] Scroll-to-top button scroll vers haut

### ✨ Animations

- [ ] Feature cards slide-up au scroll
- [ ] Step cards slide-up au scroll
- [ ] Detail items slide-up au scroll
- [ ] FAQ items slide-up au scroll
- [ ] Pas de lag/stuttering
- [ ] Performance 60fps

### ♿ Accessibilité

**Keyboard Navigation:**
- [ ] Tab traverse tous les éléments
- [ ] Focus visible (outline blue)
- [ ] Boutons activables avec Space/Return
- [ ] FAQ activable avec keyboard
- [ ] Scroll-to-top activable avec keyboard

**Screen Reader (VoiceOver sur Mac):**
```bash
Cmd+F5 pour activer VoiceOver
- Textes lus correctement
- Headings reconnus
- Boutons annoncés
- Images/emojis describés
```

**Contraste:**
- [ ] Texte dark sur fond light (WCAG AA)
- [ ] Boutons blue suffisamment contrastés
- [ ] Focus rings visibles

### 📊 Performance

**Metrics (F12 → Lighthouse):**
- [ ] Performance > 90
- [ ] Accessibility > 95
- [ ] Best Practices > 90
- [ ] SEO > 90

**Vitesse:**
- [ ] Page charge < 1 seconde
- [ ] Pas de jumps de layout
- [ ] Pas de lag lors du scroll
- [ ] Images load instantly (emojis)

**Network:**
```bash
F12 → Network → Reload
- HTML: ~17 KB
- CSS: ~15 KB
- JS: ~5.5 KB
- Total: ~37 KB
- Temps: < 100ms (sans DMG)
```

### 🔒 Sécurité

**Console (F12 → Console):**
- [ ] Pas d'erreurs JavaScript
- [ ] Pas de warnings critiques
- [ ] Pas de XSS attempts
- [ ] CSP headers visible

**Headers (F12 → Network → index.html):**
- [ ] X-Content-Type-Options: nosniff
- [ ] X-Frame-Options: DENY
- [ ] Content-Security-Policy présent

### 🌐 Crosspilateur

Tester sur:
- [ ] Chrome/Chromium (Windows/Mac/Linux)
- [ ] Firefox
- [ ] Safari (Mac)
- [ ] Edge (Windows)
- [ ] Mobile Safari (iPhone)
- [ ] Chrome Mobile (Android)

### 📄 Contenu

- [ ] Titres sans typos
- [ ] Descriptions claires
- [ ] Instructions complètes
- [ ] FAQ réponses précises
- [ ] Liens corrects
- [ ] Version DMG correct
- [ ] Toutes les 6 étapes présentes

### 🔧 Configuration

- [ ] netlify.toml correct
- [ ] .htaccess correct (si Apache)
- [ ] script.js charge sans erreur
- [ ] styles.css charge sans erreur
- [ ] Images/emojis s'affichent

---

## Tests Détaillés

### Test 1: Navigation Fluide

```
1. Ouvrir http://localhost:8000
2. Cliquer "Fonctionnalités"
   → Scroll fluide vers section
   → Pas de jump
3. Cliquer "Télécharger"
   → Scroll fluide vers section
4. Cliquer "Installation"
   → Scroll fluide vers section
5. Cliquer "FAQ"
   → Scroll fluide vers section
```

### Test 2: FAQ Accordéon

```
1. Scroller vers FAQ
2. Cliquer sur 1ère question
   → Déplie réponse avec animation
3. Cliquer sur 2ème question
   → 1ère se ferme (optionnel)
   → 2ème s'ouvre
4. Appuyer ESC
   → Toutes les FAQs se ferment
5. Cliquer de nouveau
   → Ré-ouvre correctement
```

### Test 3: Responsive Mobile

```
1. Ouvrir DevTools (F12)
2. Cliquer sur icône mobile
3. Choisir "iPhone 12" (390x844)
4. Tester:
   - Hero content empilé
   - Boutons taille correcte
   - Texte lisible (pas zoomer)
   - Pas horizontal scroll
   - Features grid 1 colonne
5. Tester installation steps
   - Substeps visibles
   - Code blocks scrollable
   - Images responsive
```

### Test 4: Performance

```bash
1. Ouvrir DevTools (F12)
2. Onglet Lighthouse
3. Cliquer "Analyze page load"
4. Vérifier:
   - Performance > 90
   - Accessibility > 95
   - SEO > 90
5. Vérifier metrics:
   - FCP < 1s
   - LCP < 2.5s
   - CLS < 0.1
```

### Test 5: Téléchargement DMG

```
1. Cliquer "Télécharger Maintenant" (hero)
2. Scroller vers section Télécharger
3. Cliquer "Télécharger DMG"
4. Vérifier:
   - Téléchargement commence
   - Fichier: QuickTake-1.0.0.dmg
   - Taille correcte
5. Cliquer "Télécharger DMG" (SETUP.md)
6. Même vérification
```

---

## Bugs Courants & Solutions

### Issue: Liens ne scrollent pas

**Symptôme:** Cliquer lien, pas de scroll
**Solution:**
- Vérifier anchor ids dans HTML
- Vérifier href dans liens
- Vérifier script.js charge

```bash
F12 → Console
# Taper:
document.querySelectorAll('a[href^="#"]').length
# Doit être > 10
```

### Issue: FAQ accordéon ne fonctionne pas

**Symptôme:** Cliquer FAQ, rien ne se passe
**Solution:**
- Vérifier JS charger (F12 → Sources)
- Vérifier checkboxes dans HTML
- Tester dans Console:
```javascript
document.querySelectorAll('.faq-checkbox').length
// Doit être 7
```

### Issue: Page très lente au scroll

**Symptôme:** Lag lors du scroll
**Solution:**
- Réduire animations
- Vérifier pas de script externe
- Tester dans autre navigateur

### Issue: Mobile layout cassé

**Symptôme:** Horizontal scroll, text overflow
**Solution:**
```css
/* Vérifier viewport meta tag: */
<meta name="viewport" content="width=device-width, initial-scale=1.0">

/* Tester media queries */
F12 → Responsive mode
Redimensionner → layout doit s'adapter
```

### Issue: Images ne chargent pas

**Symptôme:** Images broken
**Solution:**
- Page utilise emojis, pas images
- Si images ajoutées, vérifier paths
- Vérifier fichiers existent

---

## Logs & Debugging

### Afficher Console Logs

```javascript
// Dans browser console (F12)

// Vérifier smooth scroll
console.log('Smooth scroll listeners:', document.querySelectorAll('a[href^="#"]').length);

// Vérifier FAQ
console.log('FAQ items:', document.querySelectorAll('.faq-item').length);

// Vérifier script chargé
console.log('JavaScript loaded');

// Vérifier animations
console.log('Intersection observer active');
```

### Test Accessibility

```bash
# Chrome extension: Axe DevTools
1. Installer l'extension
2. Cliquer l'icône Axe
3. Lancer scan
4. Vérifier pas d'erreurs critiques

# WAVE extension
1. Installer extension
2. Cliquer l'icône WAVE
3. Vérifier pas d'erreurs
```

---

## Checklist Finale Avant Deploy

- [ ] Tous les tests passent
- [ ] Pas d'erreurs console
- [ ] Performance > 90
- [ ] Mobile responsive OK
- [ ] Tous les liens fonctionnent
- [ ] Contenu correct & à jour
- [ ] DMG ajouté et accessible
- [ ] Domaine décidé
- [ ] Analytics configuré (optionnel)
- [ ] Test sur plusieurs navigateurs
- [ ] Test sur iPhone/Android

---

## Déploiement

Une fois tous les tests passent:

```bash
# GitHub Pages
git add .
git commit -m "Landing page ready for deployment"
git push origin main

# Netlify
netlify deploy --prod --dir=landing

# Vercel
vercel --prod
```

---

✅ **Page testée et validée = prête au déploiement! 🚀**
