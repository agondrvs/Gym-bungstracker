/*
  app.js = das "Programm" der Website (Sprache: JavaScript).
  Aufgaben:
    1. Die Tickets aus der Liste unten in das passende Kästchen setzen.
    2. Klick auf ein Ticket → Bearbeiten-Fenster öffnen.
    3. Speichern → Ticket wandert automatisch zu "Erledigt".

  WICHTIG für später:
  Im Moment sind die Tickets hier fest eingetragen ("Beispieldaten").
  Wenn später ein Backend mit Jira verbunden wird, kommt diese Liste
  stattdessen von dort. Der Rest des Codes kann dann gleich bleiben.
  (Lädt man die Seite neu, sind Änderungen noch weg – das Speichern
  übernimmt später das Backend.)
*/

// ===== 0. SCHALTER FÜR DIE ANIMATION =====
// true  = Ticket "fliegt" sichtbar ins Kästchen "Erledigt"
// false = Ticket springt sofort dorthin, ohne Bewegung
const ANIMATION_AN = true;

// ===== 1. BEISPIEL-TICKETS =====
// Eine Liste (in eckigen Klammern [ ]) mit mehreren Tickets.
// Jedes Ticket ist ein "Objekt" (in geschweiften Klammern { })
// mit Eigenschaften wie nummer, titel, status ...
//
// status kann sein: "bearbeitung", "zurueckgestellt" oder "erledigt"
// "let" statt "const", weil sich die Tickets jetzt ändern können.
let tickets = [
  { nummer: "PEP-101", titel: "Formular für Neukunden prüfen",      person: "Anna",  status: "bearbeitung" },
  { nummer: "PEP-102", titel: "Fahrzeugdaten automatisch ausfüllen", person: "Ben",   status: "bearbeitung" },
  { nummer: "PEP-095", titel: "Unterschrift-Feld einbauen",          person: "Clara", status: "zurueckgestellt", datum: "2026-12-15" },
  { nummer: "PEP-088", titel: "PDF-Export testen",                   person: "Anna",  status: "erledigt" },
  { nummer: "PEP-090", titel: "Pflichtfelder rot markieren",         person: "Ben",   status: "erledigt" },
];

// Merkt sich, welches Ticket gerade im Bearbeiten-Fenster offen ist
let aktuellesTicket = null;

// Die Teile des Bearbeiten-Fensters aus index.html heraussuchen
const dialog        = document.getElementById("bearbeiten-dialog");
const formular      = document.getElementById("bearbeiten-formular");
const feldTitel     = document.getElementById("feld-titel");
const feldPerson    = document.getElementById("feld-person");
const dialogNummer  = document.getElementById("dialog-nummer");
const knopfAbbrechen = document.getElementById("knopf-abbrechen");

// ===== 2. HILFSFUNKTION: Datum schön anzeigen =====
// Wandelt "2026-12-15" in "15.12.2026" um (deutsches Format).
function datumSchoen(datumText) {
  const teile = datumText.split("-");        // ergibt ["2026", "12", "15"]
  return teile[2] + "." + teile[1] + "." + teile[0];
}

// ===== 3. FUNKTION: Aus einem Ticket eine Karte bauen =====
function ticketKarteBauen(ticket) {
  // Die Karte ist ein <button>, damit man sie anklicken kann
  // (auch mit der Tastatur: Tab-Taste und dann Enter).
  const karte = document.createElement("button");
  karte.type = "button";
  karte.className = "ticket";

  // Jede Karte bekommt einen eindeutigen Namen für die Animation.
  // Daran erkennt der Browser: "Das ist dieselbe Karte wie vorher,
  // nur an einem anderen Ort" – und lässt sie dorthin gleiten.
  karte.style.viewTransitionName = "ticket-" + ticket.nummer;

  // Inhalt der Karte. Die `Backticks` erlauben es, mit ${...}
  // Werte aus dem Ticket direkt in den Text einzusetzen.
  // (In einem Button benutzt man <span> statt <div>.)
  karte.innerHTML = `
    <span class="ticket-nummer">${ticket.nummer}</span>
    <span class="ticket-titel">${ticket.titel}</span>
    <span class="ticket-info">Bearbeiter: ${ticket.person}</span>
  `;

  // Nur bei zurückgestellten Tickets: Datum zusätzlich anzeigen
  if (ticket.status === "zurueckgestellt" && ticket.datum) {
    karte.innerHTML += `<span class="ticket-datum">Zurückgestellt bis ${datumSchoen(ticket.datum)}</span>`;
  }

  // Das zuletzt bearbeitete Ticket bekommt eine Extra-Klasse.
  // Dadurch fliegt es bei der Animation ÜBER alle anderen Tickets hinweg.
  if (ticket === aktuellesTicket) {
    karte.classList.add("zuletzt-bearbeitet");
  }

  // Bei Klick auf die Karte: Bearbeiten-Fenster für dieses Ticket öffnen
  karte.addEventListener("click", () => dialogOeffnen(ticket));

  return karte;
}

// ===== 4. FUNKTION: Ein Kästchen füllen =====
// status = welches Kästchen, z.B. "erledigt"
function kaestchenFuellen(status) {
  const liste = document.getElementById("liste-" + status);
  const anzahl = document.getElementById("anzahl-" + status);

  // Nur die Tickets mit diesem Status heraussuchen
  const passendeTickets = tickets.filter(t => t.status === status);

  // Zahl oben rechts im Kästchen eintragen
  anzahl.textContent = passendeTickets.length;

  // Kästchen erst leeren, dann neu befüllen
  liste.innerHTML = "";

  if (passendeTickets.length === 0) {
    liste.innerHTML = '<div class="leer">Keine Tickets</div>';
    return;  // Funktion hier beenden
  }

  for (const ticket of passendeTickets) {
    liste.appendChild(ticketKarteBauen(ticket));
  }
}

// ===== 5. FUNKTION: Alle drei Kästchen neu füllen =====
function allesAnzeigen() {
  kaestchenFuellen("bearbeitung");
  kaestchenFuellen("zurueckgestellt");
  kaestchenFuellen("erledigt");
}

// ===== 6. FUNKTION: Bearbeiten-Fenster öffnen =====
function dialogOeffnen(ticket) {
  aktuellesTicket = ticket;                // merken, welches Ticket es ist
  dialogNummer.textContent = ticket.nummer;
  feldTitel.value = ticket.titel;          // Felder mit den jetzigen Werten füllen
  feldPerson.value = ticket.person;
  dialog.showModal();                      // Fenster anzeigen (Seite dahinter wird abgedunkelt)
}

// ===== 7. SPEICHERN =====
// "submit" passiert, wenn man auf "Speichern" klickt oder Enter drückt.
formular.addEventListener("submit", (ereignis) => {
  ereignis.preventDefault();   // verhindert, dass der Browser die Seite neu lädt

  // Neue Werte ins Ticket schreiben ...
  aktuellesTicket.titel = feldTitel.value.trim();   // trim = Leerzeichen am Rand weg
  aktuellesTicket.person = feldPerson.value.trim();
  // ... und das Ticket automatisch auf "erledigt" setzen
  aktuellesTicket.status = "erledigt";
  delete aktuellesTicket.datum;   // "zurückgestellt bis" ist jetzt egal

  dialog.close();   // Fenster schließen

  // Soll animiert werden? Nur wenn:
  //  - der Schalter oben an ist,
  //  - der Browser die Animation kann (ältere Browser können es nicht),
  //  - am Gerät NICHT "Bewegung reduzieren" eingeschaltet ist.
  const bewegungReduziert = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (ANIMATION_AN && document.startViewTransition && !bewegungReduziert) {
    // "View Transition": Der Browser merkt sich, wo alles war,
    // wir bauen die Seite neu, und er lässt alles weich
    // an den neuen Platz gleiten. Mehr Code ist nicht nötig.
    document.startViewTransition(() => allesAnzeigen());
  } else {
    allesAnzeigen();   // ohne Animation: einfach sofort neu anzeigen
  }
});

// ===== 8. ABBRECHEN =====
knopfAbbrechen.addEventListener("click", () => dialog.close());

// ===== 9. START: alle Kästchen füllen =====
allesAnzeigen();
