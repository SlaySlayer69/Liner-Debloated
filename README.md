<div align="center">

# Liner Debloated

**Persönliche Version des Musikplayers [Liner](https://github.com/tryliner/desktop): schlanker, mit Statistiken, Spotify-Sync und dem klassischen Design zum Umschalten.**

[Funktionen](#was-anders-ist-als-im-original) • [Installation](#installation--updates) • [Einstellungen](#einstellungen-dieser-version) • [Entwicklung](#entwicklung) • [Original](#verhältnis-zum-original) • [Lizenz](#lizenz)

</div>

---

> [!NOTE]
> Das hier ist ein privater Fork von [`tryliner/desktop`](https://github.com/tryliner/desktop) für den persönlichen, nicht-kommerziellen Gebrauch. Er nutzt die offiziellen Liner-Server und braucht ein Liner-Konto. Fertige Installer gibt es nur als **Release-Entwürfe**, die öffentlich nicht sichtbar sind (siehe [Lizenz](#lizenz)).

Aktuelle Version: **2.2.14** (Windows), auf dem Stand des Originals vom 14. Dezember 2026

---

## Was anders ist als im Original

**Startseite**

- Ohne Daily Mixes, „Wird gerade gehört“ und „Meistgehört aller Zeiten“
- **Statistiken** unter „Weiter geht's“: Wiedergabezeit pro Tag, Woche, Monat, Jahr und gesamt, dazu Top-Künstler, Top-Songs, Anzahl der Wiedergaben und Top-Genres, mit Blättern durch frühere Zeiträume

**Bibliothek & Wiedergabe**

- **Anheften** von Alben und Künstlern in der Seitenleiste (Playlists über die Pins des Originals)
- **Radio** aus einer Playlist, einem Album oder Künstler: die eigenen Songs gemischt mit ähnlichen
- **Vorschläge unter Playlists**: Klick spielt ab, Doppelklick fügt hinzu, mit Neu-laden-Button
- **Song-Infos** im Drei-Punkte-Menü, inklusive Genre
- **F11** für echtes Vollbild (Taskleiste verschwindet)

**Spotify**

- **Konto-Sync**: Lieblingssongs, Alben, gefolgte Künstler und Playlists (alle oder ausgewählte), mit Prüfung auf Änderungen alle paar Minuten. Braucht eine eigene Spotify-Entwickler-App, deren Besitzer Spotify Premium hat.
- **Öffentliche Links ohne Anmeldung**: öffentliche Playlists und Alben per Link einfügen; Liner hält sie aktuell
- Entfernt wird nur, was der Sync selbst hinzugefügt hat. Eigene Likes bleiben immer erhalten.
- **„Doppelte Playlists aufräumen“** entfernt leere Kopien einer Playlist

**Design** (alles umschaltbar, siehe unten)

- Klassisches Layout: Logo in der oberen Leiste, durchgehende Seitenleiste
- Fortschritt über den ganzen Player, gefärbt nach dem Cover
- Weiß statt Akzentfarbe
- Einfache Popups (Suche, Equalizer, Geschwindigkeit blenden nur ein)
- Keine Scrollbalken
- Einfache Theme-Auswahl, normale Textauswahl, frühere Schriftdarstellung
- Neues aus dem Original einzeln abschaltbar: neueste Veröffentlichung auf Künstlerseiten, Mit Freunden teilen, Warteschlange neben der Seite

**Updates**

- Updates kommen aus **diesem** Repository, nie aus dem Original, und lassen sich direkt in der App installieren
- Jedes Update installiert sich über die alte Version; Einstellungen, Login und Bibliothek bleiben erhalten

**Sonstiges**

- F12 öffnet die Entwicklertools, praktisch zur Fehlersuche

---

## Installation & Updates

1. Unter [Releases](https://github.com/SlaySlayer69/Liner-Debloated/releases) den neuesten Entwurf öffnen (nur mit Anmeldung als Repo-Besitzer sichtbar).
2. `Liner-Setup-<version>.exe` herunterladen und installieren, auch einfach über eine ältere Version.

**Updates in der App** (ab 2.2.2):

1. Einen [Fine-grained Token](https://github.com/settings/personal-access-tokens/new) erstellen:
   - Repository access: _Only select repositories_ → `Liner-Debloated`
   - Permissions: _Contents_ → **Read and write**. GitHub zeigt Entwürfe nur mit Schreibrecht.
2. In Liner unter **Einstellungen → Über** den Token speichern. Er wird verschlüsselt auf dem Gerät abgelegt.
3. Liner sucht 8 Sekunden nach dem Start und danach alle 6 Stunden selbst nach Updates, oder sofort über „Nach Updates suchen“. Ein Update lädt mit Fortschrittsanzeige, installiert sich und startet Liner neu.

**Wie Releases entstehen:** Jeder Pull Request, der in `main` gemergt wird, baut automatisch den Windows-Installer und legt einen Release-Entwurf an. Die Version zählt dabei selbst hoch (2.2.2 → 2.2.3 …). Über _Actions → Build & Release → Run workflow_ geht es auch von Hand.

---

## Einstellungen dieser Version

| Wo                                     | Was                                                                                                                                                                                                                                        |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Darstellung → **Design**               | „Neu“ / „Klassisch“ auf einmal, oder einzeln: klassisches Layout, Fortschritt über den ganzen Player, Weiß statt Akzentfarbe, einfache Popups, keine Scrollbalken, einfache Theme-Auswahl, normale Textauswahl, frühere Schriftdarstellung |
| Darstellung → **Neu aus dem Original** | Neueste Veröffentlichung auf Künstlerseiten, Mit Freunden teilen, Warteschlange neben der Seite                                                                                                                                            |
| Darstellung                            | Sprache, Theme, Akzentfarbe (ausgeblendet bei „Weiß statt Akzentfarbe“), Seitenleiste                                                                                                                                                      |
| **Spotify**                            | Konto verbinden, was synchronisiert wird, Playlist-Auswahl, öffentliche Links, Intervall, „Jetzt synchronisieren“, „Doppelte Playlists aufräumen“                                                                                          |
| **Über**                               | Version, Nach Updates suchen, GitHub-Token, Links zu diesem Repo und zum Original                                                                                                                                                          |

Neue Funktionen aus dem Original werden in diesem Fork so eingebaut, dass sie sich in den Einstellungen umschalten lassen.

---

## Entwicklung

Voraussetzungen: **Node.js 22+**, **pnpm 10+**, Windows 10/11 zum Bauen des Installers.

```bash
git clone https://github.com/SlaySlayer69/Liner-Debloated.git
cd Liner-Debloated
pnpm install

pnpm dev                 # App mit Hot Reload
pnpm check               # Lint, Format, Typen, Build, Tests (wie die CI)
pnpm electron:build:win  # Windows-Installer nach release/
```

Aufbau wie im Original ([Feature-Sliced Design](https://feature-sliced.design)). Eigene Teile dieser Version:

```
electron/
├── spotify/             # Spotify-Anmeldung (PKCE), Token verschlüsselt im Hauptprozess
└── fork-updater/        # Updates aus den Releases dieses Repos, Download & Installation
src/features/
├── spotify-sync/        # Sync-Engine, öffentliche Links, Aufräumen
├── stats/               # Wiedergabe-Statistiken (lokal gespeichert)
└── settings/            # u. a. Design-Schalter (designPrefsStore), Spotify-Tab
.github/workflows/
└── release.yml          # Merge → Windows-Build → Release-Entwurf
```

Weitere Doku: [Datenschutz](./docs/PRIVACY.md) (alles, was die App sendet, inklusive Spotify und Update-Prüfung), [Speicher](./docs/STORAGE.md), [Übersetzungen](./docs/I18N.md).

---

## Verhältnis zum Original

- Neuerungen aus [`tryliner/desktop`](https://github.com/tryliner/desktop) werden regelmäßig übernommen. Einmal pro Woche wird geprüft, ob es dort etwas Neues gibt.
- Änderungen des Originals, die das Aussehen betreffen, bleiben über die Design-Einstellungen abschaltbar.
- Fehler, die auch im Original auftreten, gehören in dessen [Issues](https://github.com/tryliner/desktop/issues).

**Danke** an das Liner-Team und an [`@braccato/core`](https://github.com/better-lyrics/braccato), [Kawarp](https://github.com/better-lyrics/kawarp), [Solar Icons](https://solar-icons.com) und [MingCute Icons](https://www.mingcute.com).

---

## Lizenz

Es gilt die Lizenz des Originals, die **Liner Source-Available & Non-Commercial Contribution License** ([LICENSE](./LICENSE)):

- **Erlaubt:** persönliche, nicht-kommerzielle Nutzung und eigene Builds
- **Nicht erlaubt:** kommerzielle Verbreitung, öffentliche konkurrierende Forks, Builds gegen andere als die offiziellen Liner-Server

Deshalb gibt es fertige Installer nur als nicht öffentliche Release-Entwürfe, und ein Gastmodus ohne Liner-Konto ist nicht eingebaut.
