// All copy comes from the current sincantwerpen.be homepage. Change text here, not in the components.

export const siteMeta = {
  title: "SINC | Voor en door studenten met ondernemingszin",
  description:
    "SINC wil studenten laten zien dat ondernemen geen ver-van-mijn-bedshow hoeft te zijn. Inspiratie, tools en netwerk voor studenten met ondernemingszin in Antwerpen.",
  ogLocale: "nl_BE",
  /** Shown on the language switch for screen readers. */
  switchLabel: "Kies je taal",
  /** Page names in the browser tab: "<name> | SINC Antwerpen". */
  pages: {
    events: "Events",
    partners: "Partners",
    community: "Community",
    overSinc: "Over SINC",
    team: "Het team",
    contact: "Contact",
    privacy: "Privacyverklaring",
    notFound: "Pagina niet gevonden",
  },
};

export const nav = {
  links: [
    { label: "Home", href: "/" },
    { label: "Events", href: "/events" },
    { label: "Partners", href: "/partners" },
    { label: "Community", href: "/community" },
    { label: "Over SINC", href: "/over-sinc" },
    { label: "Het Team", href: "/het-team" },
  ],
  cta: { label: "Contact", href: "/contact" },
  /** For screen readers. */
  menuLabel: "Hoofdmenu",
  openMenu: "Open menu",
  closeMenu: "Sluit menu",
  homeLabel: "SINC home",
};

export const hero = {
  eyebrow: "Voor en door studenten met ondernemingszin",
  title: "Students for Innovation & Cooperation",
  lead: "Bij SINC willen we studenten ondernemender door het leven laten gaan. We geven studenten de nodige dosis inspiratie, de juiste tools om van start te gaan, en het nodige netwerk om hen daarbij te helpen.",
  primary: { label: "Aankomende events", href: "/events" },
  secondary: { label: "Join onze community", href: "/community" },
  photos: [
    { src: "/images/hero/erika.jpg", alt: "Erika, SINC team" },
    { src: "/images/hero/mathis.jpg", alt: "Mathis, SINC team" },
    { src: "/images/hero/hayi.jpg", alt: "Hayi, SINC team" },
    { src: "/images/hero/naoufal.jpg", alt: "Naoufal, SINC team" },
    { src: "/images/hero/lara.jpg", alt: "Lara, SINC team" },
    { src: "/images/hero/michelle.jpg", alt: "Michelle, SINC team" },
  ],
};

export const about = {
  eyebrow: "Over SINC",
  /** Tag on each pillar card: "Pijler 01". */
  pillarLabel: "Pijler",
  title: "Een studenten-organisatie met één duidelijke missie",
  lead: "SINC inspireert, informeert, connecteert en activeert studenten om ondernemender te zijn en als go-getter door het leven te gaan.",
  cta: { label: "Meer over SINC", href: "/over-sinc" },
  pillars: [
    {
      n: "01",
      title: "Inspireren",
      text: "We inspireren studenten door events te organiseren, inspirerende content te delen en student-ondernemers in de kijker te zetten.",
      image: "/images/pillars/inspireren.webp",
    },
    {
      n: "02",
      title: "Informeren",
      text: "We informeren studenten over ondernemerschap met interessante talks op events en antwoorden op al hun vragen.",
      image: "/images/pillars/informeren.webp",
    },
    {
      n: "03",
      title: "Connecteren",
      text: "We connecteren studenten met andere studenten, ondernemers, onze partners, het ecosysteem in Antwerpen en veel andere inspirerende personen.",
      image: "/images/pillars/connecteren.webp",
    },
    {
      n: "04",
      title: "Activeren",
      text: "We activeren studenten om ondernemender aan te slag te gaan in hun dagelijkse leven en professionele carrière.",
      image: "/images/pillars/activeren.webp",
    },
  ],
};

export const events = {
  eyebrow: "Events",
  title: "Aankomende events",
  lead: "We organiseren verschillende events waar onze vier pijlers (inspireren, informeren, connecteren en activeren) centraal staan. Ontdek hier welke interessante events op onze planning staan.",
  cta: { label: "Ontdek al onze events", href: "/events" },
  empty: "We hebben momenteel geen events gepland. Kom zeker later terug!",
};

export const community = {
  eyebrow: "Community",
  title: "De community voor ondernemingsgezinden",
  lead: "Een netwerk is één van de belangrijkste krachten van een ondernemer. Daarom bouwen wij aan een community van studenten met ondernemingszin.",
  cta: { label: "Join onze community", href: "/community" },
  image: "/images/community.jpg",
  imageAlt: "De SINC community op een groepsfoto",
};

export const newsletter = {
  title: "Blijf op de hoogte!",
  text: "Schrijf je in op onze nieuwsbrief en mis niets van onze events en het laatste nieuws omtrent student ondernemerschap.",
  fields: { email: "Email", firstName: "Voornaam", lastName: "Achternaam" },
  submit: "Abonneer",
  success: "Bedankt! Je bent ingeschreven.",
  error: "Er ging iets mis. Probeer het opnieuw.",
};

export const partners = {
  title: "SINC Partners",
  text: "Dankzij onze partners kunnen wij een toegankelijk platform bieden voor studenten met ondernemingszin. Ontdek onze partners hier.",
  cta: { label: "Meer over onze partners", href: "/partners" },
  logos: [
    { name: "De Cronos Groep", src: "/images/partners/de-cronos-groep.webp", href: "https://cronos-groep.be/" },
    { name: "Stad Antwerpen", src: "/images/partners/stad-antwerpen.webp", href: "https://www.antwerpen.be/ondernemers-en-bedrijven" },
    { name: "Pitchdrive", src: "/images/partners/cards/pitchdrive.png", href: "https://pitchdrive.com/" },
    { name: "Xerius", src: "/images/partners/xerius.webp", href: "https://www.xerius.be/nl-be" },
    { name: "Winfakt", src: "/images/partners/winfakt.png", href: "https://www.winfakt.be" },
    { name: "The Beacon", src: "/images/partners/the-beacon.webp", href: "https://www.thebeacon.eu/" },
    { name: "Humgy", src: "/images/partners/humgy.webp", href: "https://www.humgy.com/" },
    { name: "Vlajo", src: "/images/partners/vlajo.webp", href: "https://www.vlajo.org/" },
    { name: "Flexmail", src: "/images/partners/flexmail.webp", href: "https://flexmail.be/nl/" },
    { name: "StoryChief", src: "/images/partners/storychief.webp", href: "https://www.storychief.io/" },
    { name: "TakeOffAntwerp × VLAIO", src: "/images/partners/takeoffantwerp-vlaio.png", href: "https://www.takeoffantwerp.be/" },
    { name: "Moore", src: "/images/partners/moore-wit-1.png", href: "https://www.moore.be" },
  ] as { name: string; src: string; href: string; /** width / height, for a logo from the dashboard */ ratio?: number }[],
};

export const footer = {
  about: "SINC is ontstaan in 2014 om studenten te informeren, inspireren, connecteren en activeren om ondernemender door het leven te gaan.",
  menuTitle: "Menu",
  menu: [
    { label: "Home", href: "/" },
    { label: "Events", href: "/events" },
    { label: "Partners", href: "/partners" },
    { label: "Community", href: "/community" },
    { label: "Over SINC", href: "/over-sinc" },
    { label: "Het Team", href: "/het-team" },
    { label: "Contact", href: "/contact" },
  ],
  orgTitle: "SINC VZW",
  privacy: { label: "Privacy & cookies", href: "/privacy" },
  address: "Ijzerenpoortkaai 3, 2000 Antwerpen",
  vat: "BTW BE0563.354.818",
  email: "info@sincantwerpen.be",
  socialsTitle: "Volg onze socials",
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/company/sincantwerpen" },
    { label: "Instagram", href: "https://www.instagram.com/sincantwerpen/" },
    { label: "TikTok", href: "https://www.tiktok.com/@sinc_antwerpen" },
    { label: "Facebook", href: "https://www.facebook.com/sincantwerpen/" },
    { label: "YouTube", href: "https://www.youtube.com/@sincantwerpen7381" },
  ],
  copyright: "SINC Antwerpen VZW | Alle rechten voorbehouden.",
};

export const eventsPage = {
  eyebrow: "Events",
  title: "Aankomende events",
  lead: "We organiseren verschillende events waar onze vier pijlers (inspireren, informeren, connecteren en activeren) centraal staan. Ontdek hier welke interessante events op onze planning staan.",
  heroPhotos: [1, 2, 6, 5, 4, 3].map((n) => `/images/events/hero/0${n}.webp`),
  /** Small "save the date" cards under the upcoming events. */
  sneakPeek: { title: "Save the date", soon: "Meer info volgt binnenkort" },
  pastTitle: "Afgelopen events",
  pastLabel: "Afgelopen",
  allLabel: "Alle",
  /** Names of the four pillars on tags and filters. */
  pillarLabels: { Inspireren: "Inspireren", Informeren: "Informeren", Connecteren: "Connecteren", Activeren: "Activeren" },
  /** Tag with the language an event is held in. */
  langLabels: { nl: "Nederlandstalig", en: "Engelstalig" },
  langTitle: "Taal van het event",
  moreInfo: "Meer info",
  register: "Registreer",
  countdown: { days: "dagen", hours: "uur", minutes: "min", seconds: "sec" },
  detail: {
    back: "Terug",
    about: "Over dit event",
    labels: { date: "Datum", time: "Uur", doors: "Deuren", location: "Locatie", price: "Prijs" },
    ticket: "Registreer",
    relatedTitle: "Deze events vind je misschien ook interessant",
    relatedEmpty: "We hebben momenteel geen andere events gepland. Kom zeker later terug!",
  },
};

/** Round "next event" button in the bottom-right corner of the homepage. */
export const nextEventBadge = {
  ring: "Volgend event • Schrijf je in • ",
  open: "Toon het volgende event",
  close: "Sluiten",
  eyebrow: "Binnenkort bij SINC",
  title: "Het volgende event",
  subtitle: "kom je ook?",
  moreInfo: "Meer info",
  allEvents: "Alle events",
  today: "vandaag",
  tomorrow: "morgen",
  inDays: (n: number) => `over ${n} dagen`,
};

/** Page shown for an address that doesn't exist. */
export const notFound = {
  eyebrow: "Oeps!",
  title: "Deze pagina bestaat niet (meer)",
  text: "Misschien is de link verouderd of zit er een typfout in. Geen zorgen: van hieruit vind je zo je weg terug.",
  home: { label: "Naar de homepage", href: "/" },
  events: { label: "Bekijk onze events", href: "/events" },
};

/** Page after confirming the newsletter sign-up (Flexmail redirects here). */
export const newsletterConfirmed = {
  eyebrow: "Nieuwsbrief",
  title: "Je bent ingeschreven!",
  text: "Bedankt om je inschrijving te bevestigen. Vanaf nu mis je geen enkel SINC-event of nieuwtje over student-ondernemerschap meer.",
  events: { label: "Bekijk onze events", href: "/events" },
  socials: { label: "Volg onze socials", href: "https://linktr.ee/sincantwerpen" },
};
