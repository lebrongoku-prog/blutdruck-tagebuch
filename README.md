# Blutdruck-Tagebuch

Eine einfache Web-App fürs iPhone, mit der man den Blutdruck viermal täglich festhält (Morgen, Mittag, Abend, Nacht).

- Alle Werte bleiben **nur auf dem iPhone** gespeichert. Es gibt keinen Server und kein Konto.
- **Sicherung:** *Einstellungen › Sicherung senden* erstellt eine CSV-Datei mit allen Werten und öffnet das Teilen-Menü. Dort *Mail* wählen, Empfänger eintragen, senden. Die Datei lässt sich in Excel oder Numbers öffnen.
- **Wiederherstellen:** Den Anhang der Sicherungs-Mail in «Dateien» sichern und unter *Einstellungen › Werte wiederherstellen* auswählen. Vorhandene Werte werden nicht überschrieben.
- **Alte Werte per Foto einlesen:** Unter *Übersicht* oder *Einstellungen* eine Liste fotografieren. Die App zeigt jede erkannte Zeile zum Prüfen und Korrigieren an, gespeichert wird nur, was bestätigt wurde. Die Texterkennung (Tesseract.js) läuft auf dem iPhone selbst. Beim ersten Mal wird sie aus dem Internet geladen, das Foto selbst wird nicht hochgeladen.
- **Bericht für die Ärztin:** Unter *Verlauf › Bericht für die Ärztin › Drucken / PDF*.

## Auf dem iPhone installieren

1. Die Adresse der App in **Safari** öffnen.
2. Unten auf das Teilen-Symbol (Quadrat mit Pfeil) tippen.
3. **«Zum Home-Bildschirm»** wählen und dann auf **«Hinzufügen»** tippen.
4. Die App ab jetzt immer über das neue Symbol mit dem Herz öffnen, nicht über Safari. Nur so bleiben die Werte im App-Speicher.

## Technik

Reines HTML/CSS/JavaScript ohne Build-Schritt. Gespeichert wird in `localStorage`, ein Service Worker macht die App offline-fähig. Wenn sich die App-Dateien ändern, die Versionsnummer `CACHE` in `sw.js` erhöhen.
