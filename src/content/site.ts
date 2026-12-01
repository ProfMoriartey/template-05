/**
 * Every word, number and media slot on the page lives here.
 * Swap this file per client; components read from it and nothing else.
 */

/** Built-in printed illustrations (see src/lib/scenes.ts). No asset needed. */
export type SceneName =
  | "port"
  | "ship"
  | "stacks"
  | "plane"
  | "truck"
  | "warehouse"
  | "skyline"
  | "crane"
  | "rail"
  | "office";

export type Media =
  | { type: "scene"; scene: SceneName; alt: string }
  | { type: "image"; src: string; alt: string };

export type LatLon = [lat: number, lon: number];

export type JourneyPanel =
  | { kind: "route"; title: string; transit: string }
  | { kind: "checklist"; title: string; items: string[] }
  | { kind: "partners"; title: string; items: { name: string; note: string }[] }
  | { kind: "matrix"; title: string; roles: string[]; rows: { label: string; owner: number }[]; gap: string }
  | { kind: "chain"; title: string; steps: { name: string; owner: string }[] }
  | { kind: "services"; title: string; items: string[] }
  | { kind: "process"; title: string; steps: { title: string; body: string }[] }
  | { kind: "answered"; title: string; items: { ask: string; where: string; out?: boolean }[] }
  | { kind: "figures"; title: string; rows: { label: string; value: string }[] };

export type Station = {
  key: string;
  /** Short label on the progress rail */
  rail: string;
  /** Index into journey.route where this station sits */
  at: number;
  /** The giant words, one after another while this station is on screen */
  words: string[];
  /** Narration lines at the bottom left */
  say: string[];
  /** Story length in scroll units (1 unit = 40% of a screen; 26% on phones) */
  span: number;
  /** Map zoom while this station is on screen */
  zoom: number;
  /** 1 pulls the camera back to show the whole route */
  whole?: number;
  panel?: JourneyPanel;
  /** Photos that drift up past the map: x is % from the left, speed 1 = normal */
  photos?: { media: Media; x: number; w: number; speed?: number; at?: number }[];
};

export const site = {
  name: "VidaKai Freight",
  shortName: "VidaKai",
  tagline: "Ocean, air, road and customs, door to door",
  hq: { city: "Rotterdam", tz: "Europe/Amsterdam", lat: 51.9244, lon: 4.4777 },
  address: "Wilhelminakade 91, 3072 AP Rotterdam, Netherlands",
  email: "hello@vidakaifreight.com",
  phone: "+31 10 000 0000",

  nav: [
    { label: "Who we move for", href: "#audiences" },
    { label: "The route", href: "#journey" },
    { label: "Why us", href: "#advantage" },
    { label: "Insights", href: "#insights" },
    { label: "Contact", href: "#contact" },
  ],
  primaryCta: { label: "Get a quote", href: "#contact" },

  preloader: { word: "Loading cargo" },

  /** Clocks in the masthead: [label, IANA time zone] */
  clocks: [
    ["Shanghai", "Asia/Shanghai"],
    ["Rotterdam", "Europe/Amsterdam"],
  ] as [string, string][],
  ticker: ["Ocean freight FCL & LCL", "Air cargo", "Road & rail", "Customs brokerage", "Warehousing", "Cargo insurance"],

  hero: {
    /** Words in <b> are set heavy */
    headline: ["Every <b>route</b>,", "one <b>owner</b>."],
    status: "Control tower live",
    label: "VidaKai Freight",
    body: "From a factory floor in Asia to your warehouse in Europe: ocean, air, road and customs, run by one team that answers for the whole route.",
    cta: { label: "Get a quote", href: "#contact" },
    links: [
      { label: "Ship with us", href: "#contact" },
      { label: "Track a shipment", href: "#contact" },
      { label: "Become a carrier partner", href: "#contact" },
    ],
    stats: [
      { value: "2004", label: "Moving cargo since" },
      { value: "160+", label: "Ports and hubs" },
      { value: "38k", label: "Containers a year" },
    ],
    /** Drawn as dots behind the headline. A scene name, or an image with a dark background. */
    art: { type: "scene", scene: "crane", alt: "" } as Media,
  },

  trusted: "Trusted by importers, manufacturers and brands on four continents.",

  audiences: {
    title: ["From first box", "to full supply chain"],
    cta: { label: "Talk to a coordinator", href: "#contact" },
    items: [
      {
        name: "Importers & retailers",
        body: "Seasonal stock that has to land before the shelves are empty. We book space early and keep a buffer in the plan.",
        media: { type: "scene", scene: "stacks", alt: "A wall of stacked shipping containers" },
      },
      {
        name: "Manufacturers",
        body: "Parts in, finished goods out. Inbound and outbound on one schedule, so the line never waits on a container.",
        media: { type: "scene", scene: "port", alt: "Gantry cranes over a container terminal" },
      },
      {
        name: "E-commerce brands",
        body: "From factory to fulfilment centre, with customs pre-cleared so stock goes live the week it lands.",
        media: { type: "scene", scene: "warehouse", alt: "A long aisle of warehouse racking" },
      },
      {
        name: "Project & heavy cargo",
        body: "Turbines, presses and machines that don't fit in a box. Route surveys, permits and escorts handled for you.",
        media: { type: "scene", scene: "ship", alt: "A loaded container ship at sea" },
      },
    ] as { name: string; body: string; media: Media }[],
  },

  journey: {
    title: "The 20,000 km route",
    origin: { name: "Shanghai", tz: "Asia/Shanghai" },
    destination: { name: "Duisburg", tz: "Europe/Berlin" },
    /** The route as [lat, lon] points. Stations point at indexes in this list. */
    route: [
      [31.23, 121.47], // 0 Shanghai
      [28.5, 123.2],
      [24.2, 119.8],
      [16, 113.5],
      [8, 107.5],
      [1.26, 103.85], // 5 Singapore
      [4.2, 99.3],
      [6.2, 94.5],
      [5.6, 80.6], // 8 off Sri Lanka
      [11.5, 62],
      [12.4, 45.5],
      [12.6, 43.3], // 11 Bab-el-Mandeb
      [20, 38.6],
      [27.3, 34.1],
      [29.95, 32.56], // 14 Suez
      [31.3, 32.3],
      [33.6, 25],
      [37.1, 12],
      [37.4, 0.5],
      [36, -5.6], // 19 Gibraltar
      [37.1, -9.6],
      [43.6, -9.9],
      [48.4, -5.6],
      [50.1, -1.2],
      [51.1, 1.6],
      [51.95, 4.05], // 25 Rotterdam
      [51.85, 5.3],
      [51.43, 6.76], // 27 Duisburg
    ] as LatLon[],
    stations: [
      {
        key: "origin",
        rail: "Pickup",
        at: 0,
        words: ["20,000 km"],
        say: ["Every shipment starts as a promise.", "A date, a price and a place it has to be."],
        span: 3.4,
        zoom: 2.6,
        panel: { kind: "route", title: "Shanghai to Duisburg", transit: "34 days" },
        photos: [
          { media: { type: "scene", scene: "port", alt: "Container terminal at dawn" }, x: 55, w: 15, speed: 1 },
          { media: { type: "scene", scene: "stacks", alt: "Containers stacked high" }, x: 38, w: 11, speed: 1.3, at: 1.2 },
        ],
      },
      {
        key: "paper",
        rail: "Paperwork",
        at: 3,
        words: ["Paper", "first"],
        say: ["Before a box moves, a stack of documents has to be right.", "One wrong code and it waits at the border."],
        span: 4.6,
        zoom: 2.1,
        panel: {
          kind: "checklist",
          title: "Ready before it sails",
          items: [
            "Commercial invoice and packing list",
            "HS codes checked against the destination tariff",
            "Export declaration filed at origin",
            "Bill of lading, original or telex release",
            "Cargo insurance certificate",
            "Dangerous goods declaration, when needed",
          ],
        },
        photos: [
          { media: { type: "scene", scene: "office", alt: "A desk with shipping documents" }, x: 60, w: 13, speed: 1.1 },
          { media: { type: "scene", scene: "truck", alt: "A truck pulling a container" }, x: 40, w: 12, speed: 0.9, at: 1.6 },
        ],
      },
      {
        key: "partners",
        rail: "Partners",
        at: 5,
        words: ["Carrier", "Port", "Broker", "Haulier"],
        say: ["A good route uses strong partners.", "Each one is excellent at their own leg."],
        span: 5,
        zoom: 2.4,
        panel: {
          kind: "partners",
          title: "Each partner sees one leg",
          items: [
            { name: "Carrier", note: "Vessel, space, sailing schedule" },
            { name: "Port", note: "Gate in, loading, transshipment" },
            { name: "Broker", note: "Declarations, duties, inspections" },
            { name: "Haulier", note: "Trucks, rail, the last mile" },
          ],
        },
        photos: [
          { media: { type: "scene", scene: "crane", alt: "Ship-to-shore crane" }, x: 58, w: 12, speed: 1 },
          { media: { type: "scene", scene: "ship", alt: "Container ship leaving port" }, x: 70, w: 14, speed: 1.2, at: 1.8 },
        ],
      },
      {
        key: "whole",
        rail: "The whole route",
        at: 8,
        words: ["But who sees", "the whole route?"],
        say: [],
        span: 4,
        zoom: 1,
        whole: 1,
        panel: {
          kind: "matrix",
          title: "Every party has a natural boundary",
          roles: ["Carrier", "Port", "Broker", "Haulier"],
          rows: [
            { label: "Booking and space", owner: 0 },
            { label: "Terminal handling", owner: 1 },
            { label: "Customs and duties", owner: 2 },
            { label: "Delivery to door", owner: 3 },
            { label: "Delays and changes", owner: -1 },
            { label: "Your total cost", owner: -1 },
          ],
          gap: "No one holds the whole",
        },
      },
      {
        key: "handoffs",
        rail: "One decision",
        at: 11,
        words: ["Gate in", "Sail", "Clear", "Deliver"],
        say: ["Most partners are responsible for one step.", "Your container still needs all four to line up."],
        span: 5,
        zoom: 2.2,
        panel: {
          kind: "chain",
          title: "One container, four hand-offs",
          steps: [
            { name: "Gate in", owner: "Port" },
            { name: "Sail", owner: "Carrier" },
            { name: "Clear", owner: "Broker" },
            { name: "Deliver", owner: "Haulier" },
          ],
        },
        photos: [{ media: { type: "scene", scene: "ship", alt: "Ship in the Red Sea" }, x: 62, w: 14, speed: 1 }],
      },
      {
        key: "services",
        rail: "Services",
        at: 14,
        words: ["One team"],
        say: ["VidaKai runs the whole route.", "One coordinator, one plan, one invoice."],
        span: 4.2,
        zoom: 2.4,
        panel: {
          kind: "services",
          title: "Across the whole route",
          items: [
            "Ocean freight, FCL and LCL",
            "Air cargo and charters",
            "Road and rail across Europe",
            "Customs brokerage",
            "Warehousing and fulfilment",
            "Cargo insurance",
            "Project and heavy lift",
            "Supply chain consulting",
          ],
        },
        photos: [
          { media: { type: "scene", scene: "plane", alt: "Cargo plane on the apron" }, x: 57, w: 14, speed: 1.1 },
          { media: { type: "scene", scene: "rail", alt: "Container train" }, x: 40, w: 11, speed: 0.9, at: 1.5 },
        ],
      },
      {
        key: "process",
        rail: "Our process",
        at: 17,
        words: ["Plan", "Move", "Clear"],
        say: ["Three phases, the same people from quote to delivery."],
        span: 4.6,
        zoom: 2.1,
        panel: {
          kind: "process",
          title: "Our process",
          steps: [
            { title: "Route planning", body: "Modes, transit times and costs side by side, with a buffer for the season you ship in." },
            { title: "Booking and moving", body: "Space secured, cargo collected, every milestone tracked and reported to you as it happens." },
            { title: "Clearance and delivery", body: "Duties paid, papers filed, delivered to the dock door at the slot your warehouse booked." },
          ],
        },
        photos: [{ media: { type: "scene", scene: "port", alt: "Port at night" }, x: 64, w: 13, speed: 1 }],
      },
      {
        key: "local",
        rail: "Answered",
        at: 22,
        words: ["Answered", "here"],
        say: ["The goal is simple:", "questions get answered where the cargo is, without waiting on you."],
        span: 4.8,
        zoom: 2.3,
        panel: {
          kind: "answered",
          title: "Handled en route",
          items: [
            { ask: "Customs asks for a product sample", where: "Handled in port" },
            { ask: "Vessel rolled to next week", where: "Handled in port" },
            { ask: "Pallets need relabelling", where: "Handled in port" },
            { ask: "Change of delivery address", where: "Sent to you", out: true },
          ],
        },
      },
      {
        key: "growth",
        rail: "Growth",
        at: 25,
        words: ["Speed", "Cost", "Control"],
        say: ["You keep the customers and the product.", "We carry the weight in between."],
        span: 4.6,
        zoom: 2.2,
        panel: {
          kind: "figures",
          title: "Where trade is moving",
          rows: [
            { label: "Asia–Europe ocean", value: "+6.2%" },
            { label: "E-commerce parcels", value: "4.1B" },
            { label: "Rail via Central Asia", value: "+18%" },
            { label: "Average transit", value: "34 days" },
            { label: "Air share by value", value: "33%" },
            { label: "Near-shoring to EU", value: "+2" },
          ],
        },
        photos: [{ media: { type: "scene", scene: "warehouse", alt: "Warehouse interior" }, x: 60, w: 13, speed: 1 }],
      },
      {
        key: "arrival",
        rail: "Duisburg",
        at: 27,
        words: ["You build the product.", "We move it."],
        say: [],
        span: 3.4,
        zoom: 3,
      },
    ] as Station[],
    arrival: {
      media: { type: "scene", scene: "warehouse", alt: "The VidaKai warehouse in Duisburg" } as Media,
      title: "VidaKai Freight, Duisburg hub",
      address: "Hafenstraße 12, 47119 Duisburg, Germany",
      cta: { label: "Plan your shipment", href: "#contact" },
    },
  },

  advantage: {
    blocks: [
      {
        word: "Reliability",
        figure: "98.6%",
        caption: "of containers delivered on the date we quoted in 2025",
        label: "On time",
        body: "We plan with a buffer for the season, book space before the rush and re-route early when a port backs up.",
        tiles: ["port", "stacks", "truck", "ship", "crane"] as SceneName[],
      },
      {
        word: "Reach",
        figure: "160+",
        caption: "ports, airports and inland hubs in our network",
        label: "Global network",
        body: "Own offices in Rotterdam, Duisburg, Shanghai and Ho Chi Minh City, and long-standing agents everywhere else.",
        tiles: ["plane", "rail", "skyline", "warehouse", "port"] as SceneName[],
      },
      {
        word: "Visibility",
        figure: "24/7",
        caption: "live tracking, with a named coordinator on every shipment",
        label: "Control tower",
        body: "Every milestone, document and invoice in one place, and a person who picks up the phone.",
        tiles: ["office", "ship", "crane", "stacks", "truck"] as SceneName[],
      },
    ],
  },

  insights: {
    title: "News & insights",
    hint: "Hover the print to see it in colour",
    cta: { label: "Read the article", href: "#" },
    items: [
      {
        date: "Nov 18, 2026",
        tag: "Ocean",
        title: "Peak season 2027: when to book Asia–Europe space",
        body: "Rates rose early this year. Here is the booking calendar we give our own customers, month by month.",
        media: { type: "scene", scene: "ship", alt: "Container ship" },
      },
      {
        date: "Oct 30, 2026",
        tag: "Customs",
        title: "The EU's new customs data hub, explained for importers",
        body: "What changes in your filings, what stays the same, and the three fields most likely to hold up a release.",
        media: { type: "scene", scene: "office", alt: "Documents on a desk" },
      },
      {
        date: "Oct 12, 2026",
        tag: "Rail",
        title: "Rail through Central Asia: faster than sea, cheaper than air?",
        body: "We ran the same shipment three ways. The numbers, the transit times and where rail wins.",
        media: { type: "scene", scene: "rail", alt: "Container train" },
      },
      {
        date: "Sep 24, 2026",
        tag: "Warehousing",
        title: "Why more brands are moving stock to inland hubs",
        body: "Cheaper space, faster trucks to the whole of Germany, and a port that is one barge away.",
        media: { type: "scene", scene: "warehouse", alt: "Warehouse" },
      },
      {
        date: "Sep 3, 2026",
        tag: "Events",
        title: "Meet the team at transport logistic Shanghai",
        body: "Book a slot with our China desk to plan next year's routes in person.",
        media: { type: "scene", scene: "skyline", alt: "Port city skyline" },
      },
    ] as { date: string; tag: string; title: string; body: string; media: Media }[],
  },

  doors: {
    title: "Three ways in",
    items: [
      { name: "Ship with us", body: "Ocean, air, road and customs, quoted in one day and run by one coordinator.", href: "#contact" },
      { name: "Track a shipment", body: "Live position, documents and every milestone for each container you have with us.", href: "#contact" },
      { name: "Become a partner", body: "Carriers, hauliers and agents who want to work with the VidaKai network.", href: "#contact" },
    ],
  },

  contact: {
    title: ["Where are you", "shipping from?"],
    note: "Estimates only. Your coordinator confirms the real transit time with the quote.",
    ctaPrefix: "Plan a shipment from",
    /** Featured chips; the rest are in the searchable list */
    featured: ["China", "Vietnam", "India", "Turkey", "United States", "Brazil", "South Korea"],
    origins: [
      ["China", "Shanghai", 31.23, 121.47, "Asia/Shanghai"],
      ["Vietnam", "Ho Chi Minh City", 10.82, 106.63, "Asia/Ho_Chi_Minh"],
      ["India", "Mumbai", 19.08, 72.88, "Asia/Kolkata"],
      ["Turkey", "Istanbul", 41.01, 28.98, "Europe/Istanbul"],
      ["United States", "New York", 40.71, -74.0, "America/New_York"],
      ["Brazil", "Santos", -23.96, -46.33, "America/Sao_Paulo"],
      ["South Korea", "Busan", 35.18, 129.08, "Asia/Seoul"],
      ["Japan", "Tokyo", 35.68, 139.69, "Asia/Tokyo"],
      ["Taiwan", "Kaohsiung", 22.62, 120.31, "Asia/Taipei"],
      ["Thailand", "Laem Chabang", 13.08, 100.88, "Asia/Bangkok"],
      ["Malaysia", "Port Klang", 3.0, 101.39, "Asia/Kuala_Lumpur"],
      ["Singapore", "Singapore", 1.29, 103.85, "Asia/Singapore"],
      ["Indonesia", "Jakarta", -6.21, 106.85, "Asia/Jakarta"],
      ["Bangladesh", "Chittagong", 22.36, 91.78, "Asia/Dhaka"],
      ["Pakistan", "Karachi", 24.86, 67.0, "Asia/Karachi"],
      ["United Arab Emirates", "Jebel Ali", 25.01, 55.06, "Asia/Dubai"],
      ["Saudi Arabia", "Jeddah", 21.49, 39.19, "Asia/Riyadh"],
      ["Egypt", "Alexandria", 31.2, 29.92, "Africa/Cairo"],
      ["Morocco", "Tangier", 35.76, -5.83, "Africa/Casablanca"],
      ["South Africa", "Durban", -29.86, 31.02, "Africa/Johannesburg"],
      ["Kenya", "Mombasa", -4.04, 39.67, "Africa/Nairobi"],
      ["Nigeria", "Lagos", 6.52, 3.38, "Africa/Lagos"],
      ["Canada", "Montreal", 45.5, -73.57, "America/Toronto"],
      ["Mexico", "Veracruz", 19.17, -96.13, "America/Mexico_City"],
      ["Chile", "Valparaíso", -33.05, -71.62, "America/Santiago"],
      ["Australia", "Melbourne", -37.81, 144.96, "Australia/Melbourne"],
      ["New Zealand", "Auckland", -36.85, 174.76, "Pacific/Auckland"],
      ["United Kingdom", "Felixstowe", 51.96, 1.35, "Europe/London"],
      ["Poland", "Gdańsk", 54.35, 18.65, "Europe/Warsaw"],
      ["Spain", "Valencia", 39.47, -0.38, "Europe/Madrid"],
      ["Italy", "Genoa", 44.41, 8.93, "Europe/Rome"],
    ] as [country: string, city: string, lat: number, lon: number, tz: string][],
  },

  footer: {
    newsletter: {
      title: "Freight notes",
      body: "One email a month: rates, rules and routes worth knowing.",
      placeholder: "Your work email",
      button: "Subscribe",
      fine: "By subscribing you agree to our privacy policy. Unsubscribe any time.",
    },
    servicesTitle: "Services",
    navTitle: "Company",
    company: ["About", "Our network", "Careers", "Sustainability", "Insights", "Become a partner"],
    social: [
      { label: "LinkedIn", href: "#" },
      { label: "Instagram", href: "#" },
      { label: "YouTube", href: "#" },
    ],
    legal: ["Privacy policy", "Terms of service", "Imprint", "Cookie settings"],
    /** Drawn in dots at the bottom of the page */
    wordmark: "VidaKai Freight",
  },
};

export type Site = typeof site;
