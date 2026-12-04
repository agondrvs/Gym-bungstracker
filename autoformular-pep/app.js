/*
  app.js = das "Programm" der Website (Sprache: JavaScript).
  Aufgabe: Die Tickets aus der Liste unten nehmen und
  in das passende Kästchen auf der Seite setzen.

  WICHTIG für später:
  Im Moment sind die Tickets hier fest eingetragen ("Beispieldaten").
  Wenn später ein Backend mit Jira verbunden wird, kommt diese Liste
  stattdessen von dort. Der Rest des Codes kann dann gleich bleiben.
*/

// ===== 1. BEISPIEL-TICKETS =====
// Eine Liste (in eckigen Klammern [ ]) mit mehreren Tickets.
// Jedes Ticket ist ein "Objekt" (in geschweiften Klammern { })
// mit Eigenschaften wie nummer, titel, status ...
//
// status kann sein: "bearbeitung", "zurueckgestellt" oder "erledigt"
const tickets = [
  { nummer: "PEP-101", titel: "Formular für Neukunden prüfen",      person: "Anna",  status: "bearbeitung" },
  { nummer: "PEP-102", titel: "Fahrzeugdaten automatisch ausfüllen", person: "Ben",   status: "bearbeitung" },
  { nummer: "PEP-095", titel: "Unterschrift-Feld einbauen",          person: "Clara", status: "zurueckgestellt", datum: "2026-12-15" },
  { nummer: "PEP-088", titel: "PDF-Export testen",                   person: "Anna",  status: "erledigt" },
  { nummer: "PEP-090", titel: "Pflichtfelder rot markieren",         person: "Ben",   status: "erledigt" },
];

// ===== 2. HILFSFUNKTION: Datum schön anzeigen =====
// Wandelt "2026-12-15" in "15.12.2026" um (deutsches Format).
function datumSchoen(datumText) {
  const teile = datumText.split("-");        // ergibt ["2026", "12", "15"]
  return teile[2] + "." + teile[1] + "." + teile[0];
}

// ===== 3. FUNKTION: Aus einem Ticket eine Karte (HTML) bauen =====
function ticketKarteBauen(ticket) {
  // Neues <div>-Element erzeugen (ein leerer Kasten)
  const karte = document.createElement("div");
  karte.className = "ticket";   // bekommt das Aussehen von .ticket aus style.css

  // Inhalt der Karte. Die `Backticks` erlauben es, mit ${...}
  // Werte aus dem Ticket direkt in den Text einzusetzen.
  karte.innerHTML = `
    <div class="ticket-nummer">${ticket.nummer}</div>
    <div class="ticket-titel">${ticket.titel}</div>
    <div class="ticket-info">Bearbeiter: ${ticket.person}</div>
  `;

  // Nur bei zurückgestellten Tickets: Datum zusätzlich anzeigen
  if (ticket.status === "zurueckgestellt" && ticket.datum) {
    karte.innerHTML += `<div class="ticket-datum">Zurückgestellt bis ${datumSchoen(ticket.datum)}</div>`;
  }

  return karte;
}

// ===== 4. FUNKTION: Ein Kästchen füllen =====
// status = welches Kästchen, z.B. "erledigt"
function kaestchenFuellen(status) {
  // Die passenden Stellen in index.html über ihre id finden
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

  // Für jedes Ticket eine Karte bauen und ins Kästchen setzen
  for (const ticket of passendeTickets) {
    liste.appendChild(ticketKarteBauen(ticket));
  }
}

// ===== 5. START: alle drei Kästchen füllen =====
kaestchenFuellen("bearbeitung");
kaestchenFuellen("zurueckgestellt");
kaestchenFuellen("erledigt");
