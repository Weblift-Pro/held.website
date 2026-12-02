/* =========================================================
   Friseurstudio Held · ZENTRALE EINSTELLUNGEN
   Alle veränderlichen Daten an EINER Stelle.
   Änderungen wirken automatisch auf allen Seiten.
   ========================================================= */
window.HELD_CONFIG = {

  /* ---------- Öffnungszeiten ----------
     null = geschlossen / Ruhetag
     Mehrere Zeitfenster: [["09:00","12:00"],["14:00","18:00"]] */
  hours: {
    mo: null,
    di: [["09:00","18:00"]],
    mi: [["09:00","18:00"]],
    do: [["09:00","18:00"]],
    fr: [["09:00","18:00"]],
    sa: [["08:00","13:00"]],
    so: null
  },
  /* Kleine Zusatzinfo je Tag (optional) */
  dayNotes: { mi: "Studententag", sa: "schon ab 8 Uhr" },
  hoursNote: "Termine nur nach Vereinbarung – so haben wir Zeit für Sie.",

  /* ---------- WhatsApp-Terminanfrage ----------
     Handynummer des Studios mit WhatsApp, international ohne + und ohne 0,
     z. B. "491701234567". Solange leer, läuft die Seite im Vorführ-Modus
     (Nachricht wird nur gezeigt, nicht verschickt). */
  whatsapp: "",

  /* ---------- Kontakt ---------- */
  name: "Friseurstudio Held",
  phoneDisplay: "07351 17778",
  phoneHref: "tel:+49735117778",
  addressLine: "Theaterstraße 15, 88400 Biberach an der Riß",
  mapsQuery: "Friseurstudio Held, Theaterstraße 15, 88400 Biberach an der Riß"
};
