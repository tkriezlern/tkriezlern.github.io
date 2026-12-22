# Vereins-Cloud (Nextcloud) – Anleitung

Die Trachtenkapelle Riezlern nutzt eine DSGVO-konforme Vereins-Cloud auf Basis von **Nextcloud** (gehostet bei Hetzner in Deutschland, *Storage Share NX11*, 1 TB Speicher).

## Adressen

| Zweck | Aktuelle Adresse | Geplant nach Domain-Umzug |
| :--- | :--- | :--- |
| **Vereins-Cloud (Vorstand & Archiv)** | `https://nx117485.your-storageshare.de` | `https://cloud.trachtenkapelle-riezlern.at` |
| **Medien-Cloud (Social Media)** | `https://nx117485.your-storageshare.de` | `https://media.trachtenkapelle-riezlern.at` |

---

## Ordnerstruktur & Berechtigungen (Team-Ordner)

Alle Vereinsdaten liegen in zentralen **Team-Ordnern (Group folders)**. Diese gehören direkt dem Verein – nicht einzelnen Benutzerkonten – und bleiben bei Vorstands- oder Rollenwechseln vollständig erhalten.

| Ordner | Berechtigte Gruppen | Typische Inhalte |
| :--- | :--- | :--- |
| **`Vorstand`** | `Vorstand` | Sitzungsprotokolle, Satzung, Vereinsdokumente, Finanzen |
| **`Notenarchiv`** | `Vorstand` | Noten-PDFs, Mappen-Inhaltsverzeichnisse, Partituren |
| **`Medien`** | `Vorstand`, `Social Media` | Konzertfotos, Flyer, Plakate, Material für Website & Instagram |

> **Wichtig:** Dateien für den Verein immer in einen der Team-Ordner legen – nicht in das eigene private Stammverzeichnis.

---

## 1. Einrichtung am Computer (Windows & macOS)

Mit dem offiziellen **Nextcloud Desktop Client** erscheinen die Vereinsordner wie gewohnt direkt im Windows Explorer bzw. macOS Finder, sodass Dateien einfach per Drag & Drop kopiert werden können.

### Installation
- **Windows (per Terminal):**
  ```powershell
  winget install --id Nextcloud.NextcloudDesktop -e
  ```
- **Windows / macOS (Download):** Offiziellen Client von `https://nextcloud.com/install/#install-clients` herunterladen und installieren.

### Verbinden
1. Nextcloud-App öffnen und auf **„Anmelden“** klicken.
2. Serveradresse eingeben:
   ```text
   https://nx117485.your-storageshare.de
   ```
   *(nach dem Domain-Umzug: `https://cloud.trachtenkapelle-riezlern.at`)*
3. Es öffnet sich der Browser → mit deinem Nextcloud-Konto anmelden und **„Zugriff gewähren“** bestätigen.
4. Im Einrichtungsdialog **„Virtuelle Dateien verwenden“** aktiviert lassen (empfohlen unter Windows): So siehst du alle Dateien sofort im Explorer, sie werden aber erst beim Öffnen heruntergeladen und belegen kaum lokalen Speicherplatz.

---

## 2. Einrichtung am Smartphone (iOS & Android)

1. Die offizielle **Nextcloud**-App aus dem Apple App Store oder Google Play Store installieren.
2. Auf **„Anmelden“** tippen und `https://nx117485.your-storageshare.de` (später `https://cloud.trachtenkapelle-riezlern.at`) eingeben.
3. Einloggen und Zugriff gewähren – danach stehen die freigegebenen Ordner (`Vorstand`, `Notenarchiv`, `Medien`) direkt am Handy bereit.

---

## 3. Hinweise für Admins

### Design & Grundeinstellungen
Unter **Profilbild → Verwaltungseinstellungen → Design (Theming)**:
- Primärfarbe: `#1a3a22` (Vereins-Dunkelgrün)
- Logo: `images/logo-gold.svg`
- Impressum / Datenschutz: `https://trachtenkapelle-riezlern.at/impressum.html`

### Gruppen & Team-Ordner verwalten
- **Gruppen & Benutzer:** `/settings/users`
- **Team-Ordner (App *Group folders*):** `/settings/admin/groupfolders`
- **Sicherheit:** Für Admin-Konten **2-Faktor-Authentifizierung (2FA)** unter *Persönliche Einstellungen → Sicherheit* aktivieren; den ursprünglichen Hetzner-Admin-Account als Notfall-Zugang sicher im Passwortmanager verwahren.

### Eigene Subdomains nach dem Domain-Umzug aufschalten
Sobald `trachtenkapelle-riezlern.at` bei Hetzner verwaltet wird:
1. Im Hetzner-DNS zwei **CNAME**-Einträge anlegen:
   - `cloud.trachtenkapelle-riezlern.at` → `nx117485.your-storageshare.de`
   - `media.trachtenkapelle-riezlern.at` → `nx117485.your-storageshare.de`
2. Beide Subdomains in der Hetzner `konsoleH` beim Storage Share als benutzerdefinierte Domains hinterlegen (SSL wird automatisch erstellt).
3. In `js/intern-api.js` die beiden URLs `cloudUrl` und `mediaCloudUrl` auf `cloud.` bzw. `media.` umstellen.

### Spätere Anmeldung per Single Sign-On (Phase 3)
Sobald das Mitgliederportal-Backend unter `api.trachtenkapelle-riezlern.at` läuft, wird in Nextcloud die offizielle App **OpenID Connect user backend (`user_oidc`)** installiert und mit der Portal-Discovery-URL verknüpft. Danach melden sich berechtigte Vorstands- und Social-Media-Mitglieder ohne separates Passwort an und werden automatisch der richtigen Gruppe (`Vorstand` bzw. `Social Media`) zugeordnet.

### Uploads per Skript / API (WebDAV)
Nextcloud unterstützt standardmäßig **WebDAV**:
```text
https://nx117485.your-storageshare.de/remote.php/dav/files/<BENUTZERNAME>/
```
Für Skripte oder Automatisierungen niemals das Hauptpasswort verwenden, sondern unter **Persönliche Einstellungen → Sicherheit → Geräte & Sitzungen** ein separates **App-Passwort** erzeugen und ausschließlich lokal oder in GitHub Secrets speichern.
