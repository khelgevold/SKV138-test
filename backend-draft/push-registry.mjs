export const pushTypes = Object.freeze({
  "gate-contact-lost": {
    "id": "gate-contact-lost",
    "category": "Bom",
    "kind": "skv138-gate-contact",
    "title": "SKV138: Bomtelefonen har ikke rapportert",
    "body": "Det har gått minst 45 minutter siden siste statusmelding fra bomtelefonen.",
    "critical": true
  },
  "gate-contact-restored": {
    "id": "gate-contact-restored",
    "category": "Bom",
    "kind": "skv138-gate-contact",
    "title": "SKV138: Bomtelefonen rapporterer igjen",
    "body": "SKV138 har mottatt en ny statusmelding fra bomtelefonen.",
    "critical": true
  },
  "gate-charger": {
    "id": "gate-charger",
    "category": "Bom",
    "kind": "skv138-gate-charger",
    "title": "SKV138: Bomtelefonen er koblet fra laderen",
    "body": "Laderen har vært rapportert frakoblet i minst 15 minutter.",
    "critical": true
  },
  "gate-battery": {
    "id": "gate-battery",
    "category": "Bom",
    "kind": "skv138-gate-battery",
    "title": "SKV138: Lavt batteri på bomtelefonen",
    "body": "Batteriet på bomtelefonen er under 20 %.",
    "critical": true
  },
  "door-contact-lost": {
    "id": "door-contact-lost",
    "category": "Dørlås",
    "kind": "skv138-door-contact",
    "title": "SKV138: Dørlåsen har ikke rapportert",
    "body": "Det har gått minst 15 minutter siden siste statusmelding fra Homey for dørlåsen.",
    "critical": true
  },
  "door-contact-restored": {
    "id": "door-contact-restored",
    "category": "Dørlås",
    "kind": "skv138-door-contact",
    "title": "SKV138: Dørlåsen rapporterer igjen",
    "body": "SKV138 har mottatt en ny statusmelding fra Homey for dørlåsen.",
    "critical": true
  },
  "door-command-unconfirmed": {
    "id": "door-command-unconfirmed",
    "category": "Dørlås",
    "kind": "skv138-door-contact",
    "title": "SKV138: Låsekommando ikke bekreftet",
    "body": "Kontroller dørlåsen hjemme. Ønsket låsestatus er ikke sikkert bekreftet.",
    "critical": true
  },
  "calendar-new-booking": {"id":"calendar-new-booking","category":"Bookinger og kalender","kind":"skv138-calendar","title":"SKV138 – ny booking","body":"En booking fra {platform} venter på registrering.","critical":false},
  "task-reminder": {
    "id": "task-reminder",
    "category": "Oppgaver",
    "kind": "skv138-task",
    "title": "SKV138: {taskTitle}",
    "body": "Du har en oppgave som nærmer seg.",
    "critical": false
  }
});
export function resolvePushType(id, preferences = {}, variables = {}) {
  if (!Object.hasOwn(pushTypes,id)) throw new Error('unknown_push_type');
  const type = pushTypes[id];
  const render = value => value.replace(/\{taskTitle\}/g, () => String(variables.taskTitle ?? 'Oppgave')).replace(/\{platform\}/g, () => String(variables.platform ?? 'Testplattform'));
  return { ...type, enabled: type.critical || preferences.enabled !== false, title: render(preferences.title_override ?? type.title).slice(0,120), body: render(preferences.body_override ?? type.body).slice(0,240) };
}
