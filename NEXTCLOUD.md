# Vereins-Cloud (Nextcloud)

Unsere gemeinsame Vereins-Cloud läuft DSGVO-konform bei Hetzner in Deutschland (*Storage Share NX11*, 1 TB Speicher).

- **Aktuelle Adresse:** `https://nx117485.your-storageshare.de`
- **Nach Domain-Umzug:** `https://cloud.trachtenkapelle-riezlern.at` *(Social Media: `media.trachtenkapelle-riezlern.at`)*

---

## Gemeinsame Ordner (Team-Ordner)

| Ordner | Berechtigte | Inhalte |
| :--- | :--- | :--- |
| **`Vorstand`** | Vorstand | Sitzungsprotokolle, Satzung, Verträge, Vereinsdokumente |
| **`Notenarchiv`** | Vorstand | Noten-PDFs, Stückelisten, Partituren |
| **`Medien`** | Vorstand, Social Media | Fotos, Flyer, Plakate, Material für Website & Instagram |

> **Wichtig:** Dateien für den Verein immer in einen dieser drei Team-Ordner legen – nicht „lose“ davor speichern. Alles, was dort geändert oder gelöscht wird, ändert sich für alle (gelöschte Dateien bleiben 30 Tage im Papierkorb).

---

## 1. Direkt im Browser (ohne Installation)

1. Im Browser **`https://nx117485.your-storageshare.de`** öffnen *(nach dem Domain-Wechsel: **`https://cloud.trachtenkapelle-riezlern.at`**)* und am besten als Lesezeichen speichern.
2. Mit Benutzername und Passwort anmelden.
3. Dateien per Maus ins Fenster ziehen oder über **`+` → „Datei hochladen“** hinzufügen.

---

## 2. Lokal am Computer installieren (Windows & Mac)

Mit dem kostenlosen Nextcloud-Programm erscheinen unsere Vereinsordner direkt wie normale Ordner im **Windows Explorer** bzw. **Mac Finder**.

1. **Herunterladen & installieren:** Unter **`https://nextcloud.com/install/#install-clients`** auf **„Download for Desktop“** → **Windows 10/11 64 bit** (oder **macOS**) klicken und die heruntergeladene Datei installieren *(Windows-Terminal alternativ: `winget install --id Nextcloud.NextcloudDesktop -e`)*.
2. **Verbinden:** Nextcloud öffnen → **„Anmelden“** → Adresse **`https://nx117485.your-storageshare.de`** eingeben *(nach dem Domain-Wechsel: **`https://cloud.trachtenkapelle-riezlern.at`**)* → **„Weiter“**.
3. **Freigeben:** Im Browser mit Benutzername & Passwort anmelden und auf **„Zugriff gewähren“** klicken (Browserfenster danach schließen).
4. **Ordner wählen:** Haken bei **„Virtuelle Dateien verwenden“** gesetzt lassen *(spart Speicherplatz: Fotos/Dateien werden erst beim Öffnen geladen)* → **„Verbinden“**.

Im Explorer/Finder links unter **Nextcloud** findest du nun `Vorstand`, `Notenarchiv` und `Medien`.  
**Symbole:** ☁️ liegt in der Cloud · ✅ offline auf dem PC · 🔄 wird gerade hoch-/heruntergeladen.

---

## 3. App am Smartphone (iOS & Android)

1. Kostenlose App **„Nextcloud“** im App Store oder Google Play Store installieren.
2. **„Anmelden“** → **`https://nx117485.your-storageshare.de`** eingeben *(nach dem Domain-Wechsel: **`https://cloud.trachtenkapelle-riezlern.at`**)* → einloggen und **„Zugriff gewähren“**.

---

## 4. Hinweise für Admins

- **Design (`/settings/admin/theming`):** Primärfarbe `#1a3a22`, Logo `images/logo-gold.svg`, Impressum `https://trachtenkapelle-riezlern.at/impressum.html`.
- **Benutzer & Team-Ordner:** `/settings/users` und `/settings/admin/groupfolders`. Für Admin-Konten **2FA** aktivieren; Hetzner-Admin-Zugang sicher verwahren.
- **Subdomains nach Domain-Umzug:** CNAMEs `cloud.` und `media.trachtenkapelle-riezlern.at` → `nx117485.your-storageshare.de` anlegen, in `konsoleH` beim Storage Share hinterlegen und `cloudUrl` / `mediaCloudUrl` in `js/intern-api.js` anpassen.
- **SSO (Phase 3) & WebDAV:** Später über `user_oidc` mit `api.trachtenkapelle-riezlern.at` verknüpfen. Für Skripte/WebDAV (`.../remote.php/dav/files/<BENUTZER>/`) immer ein separates **App-Passwort** unter *Sicherheit → Geräte & Sitzungen* nutzen.
