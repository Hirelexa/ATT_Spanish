import barcelona from "@/assets/trip-barcelona.jpg";
import tokyo from "@/assets/trip-tokyo.jpg";
import chicago from "@/assets/trip-chicago.jpg";
import brasilia from "@/assets/trip-brasilia.jpg";
import copenhagen from "@/assets/trip-copenhagen.jpg";
import marrakech from "@/assets/trip-marrakech.jpg";
import mexico from "@/assets/trip-mexico.jpg";
import porto from "@/assets/trip-porto.jpg";
import type { Trip } from "@/components/site/TripCard";

// Shared pool used for the trip-detail "hover a day, preview an image" effect.
export const GALLERY_IMAGES = [tokyo, barcelona, chicago, brasilia, copenhagen, marrakech, mexico, porto];

// 1. CHINA ARCHITECTURAL TOUR (14 Days)
const CHINA_PROGRAM = [
  {
    date: "Oct 10",
    title: "Arrival in Beijing & Welcome Dinner",
    body: "Arrival at Beijing Capital International Airport and private transfer to our hotel in the central district.\n\nAfter check-in and time to refresh, join our architectural tour leader for a welcome dinner featuring traditional Beijing cuisine, followed by an overview of the two-week China itinerary.",
  },
  {
    date: "Oct 11",
    title: "Imperial Beijing & 798 Art District",
    body: "Morning visit to Tiananmen Square and the monumental Forbidden City, studying imperial Chinese axial planning and timber-bracket construction.\n\nIn the afternoon, we tour the Temple of Heaven before exploring the 798 Art District, visiting the UCCA Center for Contemporary Art redesigned by OMA.",
  },
  {
    date: "Oct 12",
    title: "Modern Icons, Mutianyu Great Wall & Summer Palace",
    body: "Morning architectural tour of contemporary Beijing icons, including Zaha Hadid's Galaxy SOHO and Rem Koolhaas / OMA's CCTV Headquarters.\n\nWe then travel to the Mutianyu Great Wall for a guided landscape walk and lunch at The Brickyard, concluding the day at the Summer Palace imperial gardens.",
  },
  {
    date: "Oct 13",
    title: "Hutongs Urban Fabric & Train to Xi'an",
    body: "Walking tour of historic Nanluoguxiang and Houhai hutongs with a private visit to a restored courtyard Siheyuan residence.\n\nAfter touring Paul Andreu's National Centre for the Performing Arts (The Giant Egg), we board the afternoon high-speed train to ancient Xi'an.",
  },
  {
    date: "Oct 14",
    title: "Xi'an Heritage & Ancient Fortifications",
    body: "Full-morning guided visit to Emperor Qin Shi Huang's Terracotta Army Museum and archaeological pits.\n\nIn the afternoon, we visit the Giant Wild Goose Pagoda, walk atop the intact Ming dynasty Xi'an City Wall, and explore the Great Mosque, followed by an evening dumpling banquet and Tang Dynasty performance.",
  },
  {
    date: "Oct 15",
    title: "Datang Market, Dougong Carpentry & Train to Chengdu",
    body: "Morning visits to Datang West Market and the Xi'an University of Architecture's Tile Museum.\n\nParticipate in a hands-on Dougong interlocking timber bracket carpentry workshop before taking the evening high-speed rail to Chengdu, Sichuan.",
  },
  {
    date: "Oct 16",
    title: "Chengdu Contemporary Architecture & Eco-City",
    body: "Tour the Chengdu Museum designed by Sutherland Hussey Harris, followed by traditional tea in People's Park.\n\nIn the afternoon, cycle along the Tianfu Greenway to study urban green infrastructure, visit the Luhu Eco-City masterplan, and stroll the historic Kuanzhai Alleys.",
  },
  {
    date: "Oct 17",
    title: "Flight to Shanghai & The Bund Skyline",
    body: "Morning flight to Shanghai. We begin with the Shanghai Urban Planning Exhibition Center at People's Square to examine the metropolis's growth model.\n\nAfternoon tour of the Power Station of Art (China's first state-run contemporary art museum in a converted power plant) and Nanjing Road, concluding with an evening architectural stroll along The Bund.",
  },
  {
    date: "Oct 18",
    title: "Shikumen Heritage & Pudong Supertall Towers",
    body: "Morning exploration of the adaptive-reuse Shikumen districts of Xintiandi and Tianzifang, followed by the classical Yuyuan Garden.\n\nIn the afternoon, cross the Huangpu River to Pudong to analyze the Three Giants: Jin Mao Tower (SOM), Shanghai World Financial Center (KPF), and the 632m Shanghai Tower (Gensler), ascending to the Top of Shanghai observation deck.",
  },
  {
    date: "Oct 19",
    title: "High-Speed Rail to Shenzhen",
    body: "Board the morning high-speed bullet train from Shanghai South to Shenzhen North across southern China.\n\nUpon arrival in Shenzhen, check in to our hotel and take an introductory evening orientation walk through the dynamic Civic Center district.",
  },
  {
    date: "Oct 20",
    title: "Contemporary Shenzhen Architecture",
    body: "Visit the Museum of Contemporary Art and Urban Planning (MOCAPE) by Coop Himmelb(l)au, followed by the Pingshan Art Museum and Pingshan Library.\n\nConclude the day studying mega-density urban design in the Futian Central Business District and viewing the 599m Ping An Finance Centre.",
  },
  {
    date: "Oct 21",
    title: "Shenzhen Studio Visit & Train to Hong Kong",
    body: "Morning private studio visit and dialogue with a leading Shenzhen architectural practice.\n\nBoard the high-speed train to Hong Kong West Kowloon. Afternoon tour of Central Hong Kong's modernist icons: I.M. Pei's Bank of China Tower, Norman Foster's HSBC Building, and Foster + Partners' Lee Garden Eight.",
  },
  {
    date: "Oct 22",
    title: "West Kowloon Cultural District & M+ Museum",
    body: "Full-day exploration of the West Kowloon Cultural District, featuring Herzog & de Meuron's M+ Museum of Visual Culture and the Hong Kong Palace Museum.\n\nEnjoy free time along the Victoria Harbour waterfront promenade and visit the Xiqu Centre, gathering in the evening for our farewell architectural dinner.",
  },
  {
    date: "Oct 23",
    title: "Hong Kong Departure",
    body: "Free morning for independent architectural exploration in Hong Kong or last-minute gallery visits.\n\nHotel check-out and private transfer to Hong Kong International Airport for return international flights.",
  },
];

const CHINA_DETAIL = {
  intro:
    "A 14-day architectural journey from imperial Beijing to the futuristic skylines of Shanghai, Shenzhen and Hong Kong, with stops in Xi'an and Chengdu. Curated by architects, guided by locals, and paced for real dialogue with the buildings, studios and landscapes that shape contemporary China.",
  participants: "20 max",
  highlightsTag: "OMA · Zaha Hadid · Herzog & de Meuron · I.M. Pei · Foster + Partners",
  program: CHINA_PROGRAM,
  highlights: [
    "Private architect-led access to landmark buildings across six major Chinese cities",
    "Hands-on traditional Dougong interlocking timber bracket workshop in Xi'an",
    "Exclusive meetings with local contemporary architecture practices in Shenzhen",
    "Top of Shanghai observation deck at the 632m Shanghai Tower",
    "Welcome banquet in Beijing and farewell dinner overlooking Victoria Harbour in Hong Kong",
  ],
  hotels: [
    "Beijing · 3 nights · The Pudi Hotel Beijing (4★) or similar",
    "Xi'an · 2 nights · Hilton Garden Inn Xi'an Bell Tower (4★) or similar",
    "Chengdu · 2 nights · Mercure Chengdu Chunxi Taikoo Li (4★) or similar",
    "Shanghai · 2 nights · Metropark Jichen Hotel Shanghai (4★) or similar",
    "Shenzhen · 2 nights · Jingju Hotel Shenzhen (4★) or similar",
    "Hong Kong · 2 nights · Eaton HK, Nathan Road (4★) or similar",
  ],
  bookingConditions: [
    "Booking deposit: € 550 plus optional add-ons, non-binding",
    "First payment by 10 June 2026: € 1.400",
    "Second payment by 10 July 2026: € 1.400",
    "Balance payment by 10 August 2026: € 1.400",
    "Payments in other currencies are subject to the exchange rate on the payment date",
  ],
  cancellation: [
    "More than 90 days before departure: no charge",
    "Between 90 and 60 days before departure: 30% of the price",
    "Between 59 and 30 days before departure: 60% of the price",
    "Less than 30 days before departure: 100% of the price",
  ],
  included: [
    "Itinerary and architect-guided visits as per the programme",
    "Tour leader accompanying the group throughout the trip",
    "Entrance fees for all museums, observation decks and monuments in the programme",
    "13 nights in 4-star double room accommodations with daily breakfast",
    "Private coach transfers, high-speed train tickets and domestic flight as per programme",
    "Welcome dinner in Beijing and farewell dinner in Hong Kong",
    "Dumpling dinner with Tang Dynasty music and dance performance in Xi'an",
    "3 group lunches during field excursions",
    "All local taxes, road tolls and group reservation fees",
  ],
  notIncluded: [
    "International flights to Beijing and from Hong Kong",
    "Chinese visa processing and entry fees",
    "Non-listed meals, beverages and optional independent excursions",
    "Gratuities for local guides, bus drivers and restaurant staff",
    "Personal travel, health and baggage insurance",
  ],
  addons: [
    "Single-room supplement · € 990",
    "Comprehensive travel, cancellation and medical insurance · € 150",
    "Unlimited high-speed eSIM data package · € 75",
    "Private airport transfer upgrades · on request",
  ],
};

// 2. JAPAN ARCHITECTURAL JOURNEY (12 Days)
const JAPAN_PROGRAM = [
  {
    date: "Day 1",
    title: "Arrival in Tokyo & Shinjuku Orientation",
    body: "Arrival at Tokyo Haneda or Narita Airport and express transfer to our hotel in central Tokyo.\n\nEvening welcome briefing and dinner in Shinjuku overlooking Kenzo Tange's iconic Tokyo Metropolitan Government Building.",
  },
  {
    date: "Day 2",
    title: "Omotesando Fashion Architecture & Ginza Modernism",
    body: "Architectural walking tour of Omotesando and Aoyama: Tadao Ando's Omotesando Hills, Toyo Ito's TOD's, SANAA's Christian Dior Building, and Herzog & de Meuron's Prada Epicenter.\n\nIn the afternoon, explore Ginza's architectural facades, including Shigeru Ban's Nicolas G. Hayek Center and Renzo Piano's Maison Hermès.",
  },
  {
    date: "Day 3",
    title: "Roppongi Art Triangle & Kenzo Tange Masterpieces",
    body: "Morning visit to the Roppongi Art Triangle: The National Art Center Tokyo by Kisho Kurokawa and 21_21 DESIGN SIGHT by Tadao Ando.\n\nIn the afternoon, tour Kenzo Tange's monumental Yoyogi National Gymnasium (1964) and St. Mary's Cathedral in Sekiguchi.",
  },
  {
    date: "Day 4",
    title: "Ueno Cultural Modernism & Asakusa",
    body: "Tour Ueno Park's architectural gems: Le Corbusier's National Museum of Western Art (UNESCO World Heritage) and Kunio Maekawa's Tokyo Bunka Kaikan.\n\nAfternoon visit to Kengo Kuma's Asakusa Culture Tourist Information Center and the historic Senso-ji temple precinct.",
  },
  {
    date: "Day 5",
    title: "Shinkansen to Kyoto & Traditional Machiya",
    body: "Morning Shinkansen bullet train to Kyoto. Check in to our hotel and take an introductory tour of Kyoto Station designed by Hiroshi Hara.\n\nAfternoon walk through Gion and preservation districts to study traditional Sukiya-zukuri wooden craftsmanship and Machiya townhouses.",
  },
  {
    date: "Day 6",
    title: "Zen Gardens & Masterpiece Temples",
    body: "Morning exploration of Kyoto's sublime garden architecture: Ryoan-ji dry stone Zen garden and Kinkaku-ji (Golden Pavilion).\n\nIn the afternoon, visit Tenryu-ji in Arashiyama, analyzing the spatial integration of landscape, borrowed scenery (shakkei), and traditional timber structures.",
  },
  {
    date: "Day 7",
    title: "Contemporary Kyoto: Yoshio Taniguchi & Tadao Ando",
    body: "Visit the Heian Shrine precinct and the Kyoto National Museum's Heisei Chishinkan wing designed by Yoshio Taniguchi.\n\nAfternoon excursion to Tadao Ando's Garden of Fine Arts and TIME's building along the Takase River.",
  },
  {
    date: "Day 8",
    title: "Ferry to Naoshima Art Island",
    body: "Travel by train and ferry to Naoshima Island in the Seto Inland Sea, an international landmark of art, nature, and architecture.\n\nCheck in to Benesse House and tour Tadao Ando's underground Chichu Art Museum, viewing site-specific works by Claude Monet, James Turrell, and Walter De Maria.",
  },
  {
    date: "Day 9",
    title: "Naoshima Art House Project & Teshima",
    body: "Explore the Honmura Art House Project, featuring adaptive restorations by Tadao Ando, Hiroshi Sugimoto, and Ryue Nishizawa.\n\nAfternoon ferry to neighboring Teshima Island to visit the awe-inspiring Teshima Art Museum by Ryue Nishizawa (SANAA) and artist Rei Naito.",
  },
  {
    date: "Day 10",
    title: "Ferry to Osaka & Tadao Ando Architecture",
    body: "Morning ferry back to the mainland and train to Osaka. Tour Tadao Ando's Church of the Light in Ibaraki (exterior/interior subject to parish access) and the Prefectural Sayamaike Museum.\n\nEvening exploration of the neon urbanism and vibrant streetscape of Dotonbori.",
  },
  {
    date: "Day 11",
    title: "Osaka Waterfront & Umeda Sky Building",
    body: "Morning visit to the Osaka Prefectural Nakanoshima Library and National Museum of Art by César Pelli.\n\nIn the afternoon, study the twin-tower floating observatory of Hiroshi Hara's Umeda Sky Building, followed by our farewell Japanese kaiseki dinner.",
  },
  {
    date: "Day 12",
    title: "Osaka Departure",
    body: "Free morning in Osaka for design shopping or independent museum visits.\n\nTransfer to Kansai International Airport (designed by Renzo Piano Building Workshop) for return international departures.",
  },
];

const JAPAN_DETAIL = {
  intro:
    "An immersive 12-day journey through Japan's architectural wonders — from Tokyo's cutting-edge contemporary facades to Kyoto's timeless Zen sanctuaries, Naoshima's subterranean art museums, and Osaka's bold urban experiments.",
  participants: "16 max",
  highlightsTag: "Tadao Ando · SANAA · Toyo Ito · Kengo Kuma · Kenzo Tange · Le Corbusier",
  program: JAPAN_PROGRAM,
  highlights: [],
  hotels: [
    "Tokio · 4 noches · Hotel Groove Shinjuku (4★) o similar",
    "Kioto · 3 noches · The Thousand Kyoto (4★) o similar",
    "Naoshima · 2 noches · Benesse House / Uno Port Hotel (4★) o similar",
    "Osaka · 2 noches · Cross Hotel Osaka (4★) o similar",
  ],
  bookingConditions: [
    "Depósito de reserva: € 600 más complementos opcionales, no vinculante",
    "Primer pago 90 días antes de la salida: € 1.990",
    "Pago del saldo 45 días antes de la salida: € 1.990",
  ],
  cancellation: [
    "Más de 90 días antes de la salida: sin cargos",
    "Entre 90 y 60 días antes de la salida: 30% del precio",
    "Entre 59 y 30 días antes de la salida: 60% del precio",
    "Menos de 30 días antes de la salida: 100% del precio",
  ],
  included: [
    "11 noches de alojamiento en hotel de 4 estrellas con desayuno japonés/occidental diario",
    "Guía arquitecto acompañante en todas las visitas diarias y recorridos de estudios",
    "Pase Japan Rail de 7 días para trenes de alta velocidad Shinkansen y expresos regionales",
    "Billetes de ferry y traslados a las islas de Naoshima y Teshima",
    "Todas las entradas a museos, templos y complejos de arte contemporáneo",
    "Cena de bienvenida en Tokio y cena de despedida en Osaka",
  ],
  notIncluded: [
    "Vuelos internacionales a Tokio y desde Osaka",
    "Gastos personales, comidas y bebidas no enumeradas",
    "Seguro de viaje, médico y de cancelación",
  ],
  addons: [
    "Suplemento habitación individual · € 890",
    "Seguro integral de viaje y equipaje · € 140",
    "Alquiler Wi-Fi de bolsillo de alta velocidad · € 65",
  ],
};

// 3. BARCELONA UIA CONGRESS & MODERNISME (6 Days)
const BARCELONA_PROGRAM = [
  {
    date: "Day 1",
    title: "Arrival in Barcelona & Gothic Quarter",
    body: "Arrival at Barcelona El Prat Airport and transfer to our hotel in the Eixample district.\n\nAfternoon walking tour examining Barcelona's historic evolution from Roman Barcino through the medieval Gothic Quarter to Santa Maria del Mar.",
  },
  {
    date: "Day 2",
    title: "Antoni Gaudí & Catalan Modernisme",
    body: "Morning private visit to the masterpiece of Catalan Modernisme: the Sagrada Família, analyzing Gaudí's structural geometry, hyperbolic paraboloids, and stained glass lighting.\n\nIn the afternoon, tour Passeig de Gràcia's Manzana de la Discordia, including Casa Batlló and Casa Milà (La Pedrera).",
  },
  {
    date: "Day 3",
    title: "UIA World Congress & Mies van der Rohe Pavilion",
    body: "Attend selected keynote sessions, architectural exhibitions, and panel discussions at the UIA World Congress of Architects 2026.\n\nIn the afternoon, visit the legendary Barcelona Pavilion by Ludwig Mies van der Rohe and Lilly Reich on Montjuïc, followed by the Fundació Joan Miró by Josep Lluís Sert.",
  },
  {
    date: "Day 4",
    title: "22@ Innovation District & Contemporary Architecture",
    body: "Field study of Poblenou's 22@ Innovation District, examining industrial adaptive reuse, urban smart-city planning, and contemporary workplace hubs.\n\nVisits include Jean Nouvel's Torre Glòries, Herzog & de Meuron's Forum Building, Enric Miralles & Benedetta Tagliabue's Gas Natural Tower, and the Santa Caterina Market roof.",
  },
  {
    date: "Day 5",
    title: "Palau de la Música & Olympic Waterfront",
    body: "Morning private tour of Lluís Domènech i Montaner's Palau de la Música Catalana, a UNESCO World Heritage triumph of floral tilework and stained glass.\n\nAfternoon bike and walking tour along the Olympic Port and seafront promenades transformed during the 1992 Olympic Games urban regeneration.",
  },
  {
    date: "Day 6",
    title: "Park Güell & Departure",
    body: "Morning excursion to Gaudí's Park Güell to study the mosaic viaducts, Hypostyle Room, and sweeping views of the Mediterranean coastline.\n\nReturn to the hotel for check-out and private airport transfers for departing flights.",
  },
];

const BARCELONA_DETAIL = {
  intro:
    "A 6-day architectural immersion in Barcelona timed with the UIA 2026 World Congress of Architecture. Explore Catalan Modernisme icons by Gaudí and Domènech i Montaner alongside the transformative 22@ innovation district and the timeless Mies van der Rohe Pavilion.",
  participants: "22 max",
  highlightsTag: "Gaudí · Mies van der Rohe · Miralles Tagliabue · Jean Nouvel · UIA 2026",
  program: BARCELONA_PROGRAM,
  highlights: [
    "Special delegate access to UIA World Congress of Architects sessions",
    "Private in-depth tours of Sagrada Família, Casa Batlló and La Pedrera",
    "Curated visit to the Mies van der Rohe Pavilion on Montjuïc",
    "22@ Poblenou urban regeneration tour including Torre Glòries and Santa Caterina Market",
    "Guided architectural walk through Domènech i Montaner's Palau de la Música Catalana",
  ],
  hotels: ["Barcelona · 5 nights · H10 Art Gallery Hotel (4★) or similar"],
  bookingConditions: [
    "Booking deposit: € 400 plus optional add-ons",
    "Balance payment 60 days before departure: € 1.500",
  ],
  cancellation: [
    "More than 60 days before departure: no charge",
    "Between 59 and 30 days before departure: 50% of the price",
    "Less than 30 days before departure: 100% of the price",
  ],
  included: [
    "5 nights 4-star hotel in central Barcelona with breakfast",
    "Architect-led tours throughout the 6-day programme",
    "Entrance passes to Sagrada Família, Casa Batlló, Mies Pavilion, and Palau de la Música",
    "Public transport card for the Barcelona metropolitan network",
    "Welcome tapas evening and farewell Catalan dinner",
  ],
  notIncluded: [
    "International flights to Barcelona",
    "UIA Congress official delegate accreditation ticket",
    "Meals not specified in the itinerary",
  ],
  addons: ["Single-room supplement · € 420", "Travel & cancellation insurance · € 90"],
};

// 4. MILAN SALONE DEL MOBILE (4 Days)
const MILAN_PROGRAM = [
  {
    date: "Day 1",
    title: "Arrival in Milan & Brera Design District",
    body: "Arrival at Milan Malpensa or Linate Airport and transfer to our hotel.\n\nAfternoon architectural walk through the historic Brera Design District, exploring Fuorisalone courtyard installations, design galleries, and Palazzo Brera.",
  },
  {
    date: "Day 2",
    title: "Salone del Mobile & Fiera Milano Rho",
    body: "Full day dedicated to the 64th edition of Salone Internazionale del Mobile at Fiera Milano Rho designed by Massimiliano Fuksas.\n\nExplore cutting-edge furniture pavilions, Euroluce / EuroCucina exhibitions, and SaloneSatellite emerging designer studios.",
  },
  {
    date: "Day 3",
    title: "Porta Nuova, Bosco Verticale & CityLife",
    body: "Morning study of Milan's new urban skyline at Porta Nuova: Stefano Boeri's Bosco Verticale (Vertical Forest), Piazza Gae Aulenti, and Herzog & de Meuron's Fondazione Feltrinelli.\n\nIn the afternoon, tour CityLife Milano featuring the Three Towers by Zaha Hadid (Generali Tower), Arata Isozaki (Allianz Tower), and Daniel Libeskind (PwC Tower).",
  },
  {
    date: "Day 4",
    title: "Fondazione Prada & Triennale di Milano",
    body: "Morning visit to Fondazione Prada in Largo Isarco, designed by Rem Koolhaas / OMA, featuring the iconic gold-leafed Haunted House, Podium, and Torre.\n\nAfternoon tour of the Triennale di Milano and its Museo del Design Italiano before airport transfers.",
  },
];

const MILAN_DETAIL = {
  intro:
    "Experience Milan Design Week 2026 with an architect's eye. Discover the world's most influential design fair at Fiera Milano Rho, alongside the transformative urban architecture of Porta Nuova, CityLife, and OMA's Fondazione Prada.",
  participants: "18 max",
  highlightsTag: "Salone del Mobile · OMA · Zaha Hadid · Stefano Boeri · Herzog & de Meuron",
  program: MILAN_PROGRAM,
  highlights: [
    "Full-day pass to Salone del Mobile 2026 at Fiera Milano Rho",
    "Curated Fuorisalone routes across Brera, Tortona, and Isola",
    "Exclusive tour of OMA's Fondazione Prada arts complex",
    "Porta Nuova & Bosco Verticale urban regeneration study",
    "CityLife skyline walk featuring towers by Hadid, Isozaki, and Libeskind",
  ],
  hotels: ["Milan · 3 nights · UNAHOTELS Century Milano (4★) or similar"],
  bookingConditions: ["Full payment upon reservation due to peak Salone season availability."],
  cancellation: ["Non-refundable within 60 days of event."],
  included: [
    "3 nights 4-star hotel accommodation with daily buffet breakfast",
    "Entrance ticket to Salone del Mobile exhibition grounds",
    "Architect guide throughout Fuorisalone and city architectural visits",
    "Milan subway & transit pass",
  ],
  notIncluded: ["Flights to Milan", "Non-listed meals", "Personal shopping expenses"],
  addons: ["Single-room supplement · € 380"],
};

// 5. SOUTH OF FRANCE & CÔTE D'AZUR (5 Days)
const SOUTH_FRANCE_PROGRAM = [
  {
    date: "Day 1",
    title: "Arrival in Marseille & Le Corbusier's Cité Radieuse",
    body: "Arrival at Marseille Provence Airport and transfer to our hotel.\n\nAfternoon in-depth visit to Le Corbusier's Unité d'Habitation (Cité Radieuse, 1952), a UNESCO World Heritage milestone of Brutalist residential architecture, exploring the interior shopping street, kindergarten, and sculptural rooftop terrace.",
  },
  {
    date: "Day 2",
    title: "Marseille Waterfront: MuCEM & Zaha Hadid",
    body: "Morning visit to Rudy Ricciotti's MuCEM (Museum of European and Mediterranean Civilizations) with its delicate ultra-high performance concrete lattice.\n\nIn the afternoon, tour the Old Port regeneration, Norman Foster's Ombrière canopy, and Zaha Hadid's CMA CGM headquarters tower.",
  },
  {
    date: "Day 3",
    title: "Hyères: Villa Noailles & Modernist Vanguard",
    body: "Travel east to Hyères to visit the iconic Villa Noailles designed by Robert Mallet-Stevens (1923), an early masterwork of the French Modern Movement.\n\nExplore the Cubist garden by Gabriel Guevrekian and enjoy panoramic views over the Mediterranean coastline.",
  },
  {
    date: "Day 4",
    title: "Fondation Maeght & Cap Moderne",
    body: "Visit Josep Lluís Sert's Fondation Maeght in Saint-Paul de Vence, celebrating the harmony of organic Catalan modernism with sculptures by Miró and Giacometti.\n\nAfternoon tour of Cap Moderne in Roquebrune-Cap-Martin, exploring Eileen Gray's revolutionary Villa E-1027 and Le Corbusier's seaside Cabanon.",
  },
  {
    date: "Day 5",
    title: "Nice Cultural Architecture & Departure",
    body: "Morning walk through Nice studying Belle Époque and Art Deco architecture alongside the MAMAC contemporary art museum.\n\nTransfer to Nice Côte d'Azur Airport for return flights.",
  },
];

const SOUTH_FRANCE_DETAIL = {
  intro:
    "A 5-day voyage along the French Riviera exploring the origins of 20th-century modernism and contemporary Mediterranean masterworks — from Le Corbusier's Cité Radieuse to Rudy Ricciotti's MuCEM and Eileen Gray's Villa E-1027.",
  participants: "15 max",
  highlightsTag: "Le Corbusier · Eileen Gray · Rudy Ricciotti · Mallet-Stevens · Josep Lluís Sert",
  program: SOUTH_FRANCE_PROGRAM,
  highlights: [
    "Private interior and rooftop access at Le Corbusier's Cité Radieuse in Marseille",
    "Guided tour of Rudy Ricciotti's concrete filigree MuCEM",
    "Cap Moderne visit: Eileen Gray's Villa E-1027 and Le Corbusier's Cabanon",
    "Robert Mallet-Stevens' Villa Noailles in Hyères",
    "Josep Lluís Sert's Fondation Maeght in Saint-Paul de Vence",
  ],
  hotels: [
    "Marseille · 2 nights · Golden Tulip Villa Massalia (4★) or similar",
    "Nice · 2 nights · Hôtel West End Promenade (4★) or similar",
  ],
  bookingConditions: ["Booking deposit: € 350", "Balance 45 days prior to departure"],
  cancellation: ["Standard European cancellation schedule applies."],
  included: [
    "4 nights 4-star hotel with breakfast",
    "Private touring coach throughout Marseille, Hyères, Saint-Paul and Nice",
    "All entrance admissions to villas, museums and architectural sites",
    "Architect guide throughout",
  ],
  notIncluded: ["Flights to Marseille / from Nice", "Lunches and non-included dinners"],
  addons: ["Single supplement · € 340"],
};

// 6. FINLAND & ALVAR AALTO ARCHITECTURE (8 Days)
const FINLAND_PROGRAM = [
  {
    date: "Day 1",
    title: "Arrival in Helsinki & Töölö Bay Architecture",
    body: "Arrival at Helsinki Airport and transfer to our hotel in the city center.\n\nAfternoon walking tour around Töölö Bay: Alvar Aalto's Finlandia Hall, Steven Holl's Kiasma Contemporary Art Museum, and the rock-hewn Temppeliaukio Church by Timo and Tuomo Suomalainen.",
  },
  {
    date: "Day 2",
    title: "Alvar Aalto in Helsinki & Central Library Oodi",
    body: "Morning visit to the Aalto House (1936) and Studio Aalto (1955) in Munkkiniemi, experiencing the master's intimate residential and workplace environments.\n\nIn the afternoon, tour ALA Architects' Helsinki Central Library Oodi and JKMM's subterranean Amos Rex Art Museum.",
  },
  {
    date: "Day 3",
    title: "Paimio Sanatorium: The Modernist Healthcare Icon",
    body: "Private coach excursion to the Paimio Sanatorium (1933), Aalto's world-renowned total work of art (Gesamtkunstwerk) that launched the functionalist healthcare revolution.\n\nStudy Aalto's custom Paimio chairs, color palettes, sun-balconies, and acoustic details before travelling to Turku.",
  },
  {
    date: "Day 4",
    title: "Turku to Jyväskylä: Heart of Finnish Modernism",
    body: "Morning tour of Erik Bryggman's Resurrection Chapel in Turku, a masterwork of Nordic Classicism and early modernism.\n\nScenic train journey through the Finnish lakeland to Jyväskylä, the capital city of Alvar Aalto's architectural legacy.",
  },
  {
    date: "Day 5",
    title: "Jyväskylä University & Aalto Museum",
    body: "Full-day exploration of Jyväskylä's Aalto masterworks: the red-brick Jyväskylä University Campus, the Alvar Aalto Museum, and the Museum of Central Finland.\n\nDialogue with local curators on Finnish brickwork, wood-bending craftsmanship, and sustainable timber design.",
  },
  {
    date: "Day 6",
    title: "Säynätsalo Town Hall & Muuratsalo Experimental House",
    body: "Visit the Säynätsalo Town Hall (1952), celebrated globally for its raised courtyard, sculptural timber roof trusses, and monumental brick massing.\n\nIn the afternoon, visit the Muuratsalo Experimental House, studying Aalto's lakeside brick collage and experimental construction techniques.",
  },
  {
    date: "Day 7",
    title: "Return to Helsinki: Nordic Wooden Cities & Sauna Culture",
    body: "Morning train back to Helsinki. Tour modern wooden housing developments in Jätkäsaari and the sculptural Löyly public sauna by Avanto Architects.\n\nEnjoy an authentic Finnish architectural sauna session followed by a farewell Nordic dinner.",
  },
  {
    date: "Day 8",
    title: "Helsinki Departure",
    body: "Morning visit to Eliel Saarinen's Art Nouveau Helsinki Central Railway Station and Kamppi Chapel of Silence by K2S Architects.\n\nTransfer to Helsinki Airport for departure flights.",
  },
];

const FINLAND_DETAIL = {
  intro:
    "An 8-day architectural pilgrimage through the home of Alvar Aalto and contemporary Nordic design. From Helsinki's award-winning Oodi Library to the sacred brickwork of Säynätsalo Town Hall and the pioneering functionalism of Paimio Sanatorium.",
  participants: "16 max",
  highlightsTag: "Alvar Aalto · ALA Architects · Steven Holl · JKMM · Eliel Saarinen",
  program: FINLAND_PROGRAM,
  highlights: [],
  hotels: [],
  bookingConditions: [],
  cancellation: [],
  included: [
    "7 nights 4-star hotel accommodations with daily Scandinavian breakfast",
    "Finnish architect tour guide throughout all visits",
    "First-class train tickets between Helsinki, Turku, and Jyväskylä",
    "All entrance admissions to Aalto museums, sanatorium, and town halls",
    "Welcome dinner in Helsinki and farewell Finnish dinner",
  ],
  notIncluded: [],
  addons: [],
};

// 7. BRAZIL NYE EDITION: NIEMEYER & BO BARDI (9 Days)
const BRAZIL_PROGRAM = [
  {
    date: "Day 1",
    title: "Arrival in Rio de Janeiro & Copacabana",
    body: "Arrival at Rio de Janeiro Galeão Airport and transfer to our oceanfront hotel.\n\nAfternoon orientation walk along Roberto Burle Marx's iconic Copacabana wave-pattern promenade, followed by a welcome caipirinha reception.",
  },
  {
    date: "Day 2",
    title: "Rio Modernism: Ministry of Education & Flamengo Park",
    body: "Morning visit to the Gustavo Capanema Palace (former Ministry of Education and Health, 1936), designed by Lucio Costa, Oscar Niemeyer, and Le Corbusier as consulting architect.\n\nAfternoon exploration of Flamengo Park, Burle Marx's landscape masterwork, and the Museum of Modern Art (MAM Rio) by Affonso Eduardo Reidy.",
  },
  {
    date: "Day 3",
    title: "Niterói Contemporary Art Museum (MAC)",
    body: "Cross Guanabara Bay to Niterói to tour Oscar Niemeyer's flying-saucer-shaped Contemporary Art Museum (MAC Niterói, 1996) suspended above the sea.\n\nAfternoon visit to Sítio Roberto Burle Marx, the master landscape architect's personal botanical sanctuary and studio.",
  },
  {
    date: "Day 4",
    title: "Flight to Brasília: The Planned Capital",
    body: "Morning flight to Brasília, the UNESCO World Heritage capital conceived by urbanist Lucio Costa's Plano Piloto and architect Oscar Niemeyer.\n\nCheck in to our hotel and take an introductory tour along the Monumental Axis to the TV Tower observation deck.",
  },
  {
    date: "Day 5",
    title: "Brasília's Monumental Civic Masterpieces",
    body: "Full-day tour of Niemeyer's sculptural concrete landmarks: the National Congress of Brazil, the Cathedral of Brasília with its hyperbolic stained-glass columns, and the Itamaraty Palace with Burle Marx's floating water gardens.\n\nIn the afternoon, visit the Supreme Federal Court and the Presidential Palácio da Alvorada.",
  },
  {
    date: "Day 6",
    title: "Superquadras Housing & Flight to São Paulo",
    body: "Morning study of Brasília's residential Superquadras (SQS 308), analyzing Costa's revolutionary vision of pilotis, green parklands, and community services.\n\nAfternoon flight to São Paulo, South America's economic powerhouse and architectural laboratory.",
  },
  {
    date: "Day 7",
    title: "Lina Bo Bardi: MASP & SESC Pompeia",
    body: "Morning tour of Lina Bo Bardi's São Paulo Museum of Art (MASP), suspended on monumental 74-meter red concrete portal frames above Avenida Paulista.\n\nAfternoon visit to SESC Pompeia (1977), Bo Bardi's visionary adaptive conversion of an old drum factory into a vibrant cultural and community complex.",
  },
  {
    date: "Day 8",
    title: "Paulista Brutalism: Paulo Mendes da Rocha",
    body: "Tour Paulo Mendes da Rocha's Brazilian Sculpture Museum (MuBE) and the Pinacoteca do Estado de São Paulo.\n\nVisit Lina Bo Bardi's Glass House (Casa de Vidro) nestled in the Morumbi rainforest, concluding with our New Year's Eve celebration dinner.",
  },
  {
    date: "Day 9",
    title: "São Paulo Departure",
    body: "Morning tour of Ibirapuera Park, featuring Oscar Niemeyer's Oca pavilion and the Bienal building.\n\nTransfer to São Paulo Guarulhos International Airport for departures.",
  },
];

const BRAZIL_DETAIL = {
  intro:
    "A 9-day architectural voyage through Brazil's monumental modernism. Trace Oscar Niemeyer's sculpted concrete in Brasília and Rio de Janeiro, Roberto Burle Marx's tropical landscape masterworks, and Lina Bo Bardi's radical public spaces in São Paulo.",
  participants: "18 max",
  highlightsTag: "Oscar Niemeyer · Lina Bo Bardi · Burle Marx · Paulo Mendes da Rocha · Lucio Costa",
  program: BRAZIL_PROGRAM,
  highlights: [
    "Acceso completo al Congreso Nacional, Catedral y Palacio de Itamaraty en Brasilia",
    "Visita privada al MASP y SESC Pompeia de Lina Bo Bardi en São Paulo",
    "MAC Niterói de Oscar Niemeyer y Palacio Gustavo Capanema de Le Corbusier-Costa",
    "Paseo guiado privado por el Sítio Roberto Burle Marx en Río",
    "Casa de Vidro de Lina Bo Bardi en Morumbi",
  ],
  hotels: [
    "Río de Janeiro · 3 noches · Windsor Leme Hotel (4★) o similar",
    "Brasilia · 2 noches · B Hotel Brasília (5★) o similar",
    "São Paulo · 3 noches · Hotel Fasano / Tivoli Mofarrej (5★) o similar",
  ],
  bookingConditions: ["Depósito de reserva: € 700", "Saldo 60 días antes de la salida"],
  cancellation: ["Se aplican condiciones especiales de cancelación para el paquete de Fin de Año."],
  included: [
    "8 noches de alojamiento en hotel de lujo con desayuno",
    "Vuelos nacionales Río–Brasilia y Brasilia–São Paulo",
    "Guía arquitecto y guías locales expertos durante todo el recorrido",
    "Todas las entradas a museos y permisos de acceso privado a edificios",
    "Cena especial de celebración de Nochevieja",
  ],
  notIncluded: ["Vuelos internacionales a Río / desde São Paulo", "Tasas de visado para Brasil si corresponde"],
  addons: ["Suplemento individual · € 950", "Seguro médico integral · € 180"],
};

// 8. CHICAGO ARCHITECTURE (8 Days)
const CHICAGO_PROGRAM = [
  {
    date: "Day 1",
    title: "Arrival in Chicago & Loop Orientation",
    body: "Arrival at Chicago O'Hare International Airport and private transfer to our hotel in downtown Chicago.\n\nEvening welcome walk along the Chicago Riverwalk, taking in the illuminated skyline and Marina City towers by Bertrand Goldberg.",
  },
  {
    date: "Day 2",
    title: "The Birth of the Skyscraper: Chicago Loop",
    body: "Morning walking tour of the Chicago School: Louis Sullivan's Carson Pirie Scott Building, Burnham & Root's Rookery Building with its Frank Lloyd Wright-redesigned light court, and Holabird & Roche's Monadnock Building.\n\nIn the afternoon, study Ludwig Mies van der Rohe's Chicago Federal Center (Dirksen, Kluczynski buildings and the Post Office) and Alexander Calder's Flamingo sculpture.",
  },
  {
    date: "Day 3",
    title: "Chicago River Architecture Cruise & Millennium Park",
    body: "Morning official 90-minute Chicago Architecture Foundation River Cruise, analyzing over 50 landmark buildings from the river.\n\nIn the afternoon, explore Millennium Park: Frank Gehry's Jay Pritzker Pavilion and BP Bridge, Anish Kapoor's Cloud Gate (The Bean), and Renzo Piano's Modern Wing at the Art Institute of Chicago.",
  },
  {
    date: "Day 4",
    title: "Mies van der Rohe: IIT Crown Hall & 860-880 Lake Shore",
    body: "Morning pilgrimage to the Illinois Institute of Technology (IIT) campus, visiting Mies van der Rohe's masterpiece, S.R. Crown Hall (1956), and Rem Koolhaas / OMA's McCormick Tribune Campus Center.\n\nAfternoon tour of Mies's pioneering glass-and-steel residential high-rises at 860-880 Lake Shore Drive.",
  },
  {
    date: "Day 5",
    title: "Frank Lloyd Wright: Oak Park Studio & Robie House",
    body: "Morning excursion to Oak Park to tour Frank Lloyd Wright's Home and Studio (1889) and the Unity Temple.\n\nIn the afternoon, visit Wright's quintessential Prairie School masterpiece, the Frederick C. Robie House (1910) on the University of Chicago campus in Hyde Park.",
  },
  {
    date: "Day 6",
    title: "Contemporary Chicago: Studio Gang & Supertalls",
    body: "Morning tour of Jeanne Gang / Studio Gang's sculptural high-rise innovations: the undulating Aqua Tower and the 101-story St. Regis Chicago (Vista Tower).\n\nIn the afternoon, ascend the 360 CHICAGO observation deck at the 875 North Michigan Avenue tower (John Hancock Center) by Skidmore, Owings & Merrill (SOM).",
  },
  {
    date: "Day 7",
    title: "Museum Campus & Architectural Studio Visit",
    body: "Morning visit to the Adler Planetarium and Field Museum grounds for skyline vistas over Lake Michigan.\n\nAfternoon private studio visit and Q&A session with a prominent Chicago architectural design firm, followed by a farewell dinner.",
  },
  {
    date: "Day 8",
    title: "Chicago Departure",
    body: "Free morning for independent exploration along Michigan Avenue or the Art Institute of Chicago.\n\nHotel check-out and private transfer to O'Hare Airport for departure flights.",
  },
];

const CHICAGO_DETAIL = {
  intro:
    "An 8-day deep dive into the birthplace of the modern skyscraper. Explore Louis Sullivan's Chicago School, Mies van der Rohe's steel-and-glass purity at IIT, Frank Lloyd Wright's Prairie School masterworks, and Studio Gang's cutting-edge high-rises.",
  participants: "20 max",
  highlightsTag: "Mies van der Rohe · Frank Lloyd Wright · Louis Sullivan · SOM · Studio Gang",
  program: CHICAGO_PROGRAM,
  highlights: [],
  hotels: [],
  bookingConditions: ["Booking deposit: € 500", "Balance 45 days prior to departure"],
  cancellation: ["Standard cancellation policy applies."],
  included: [
    "7 nights 4-star hotel in central Chicago with daily breakfast",
    "All architect-led excursions, museum tickets and private building permits",
    "Chicago Architecture Foundation River Cruise ticket",
    "CTA 7-Day transit pass for the 'L' train network",
    "Welcome reception and farewell group dinner",
  ],
  notIncluded: ["International or domestic flights to Chicago", "Non-listed meals and drinks"],
  addons: [
    "Suplemento habitación individual · € 650",
    "Seguro de viaje y equipaje · € 120",
    "Cena en Andy's Jazz Club (OPCIONAL)",
    "Traslado al aeropuerto de Pittsburgh",
  ],
  addonsDetailed: [
    { id: "addon-single-room", name: "Suplemento habitación individual", price: 650, currency: "EUR", description: "Suplemento opcional para habitación individual" },
    { id: "addon-insurance", name: "Seguro de viaje y equipaje", price: 120, currency: "EUR", description: "Cobertura de viaje y equipaje opcional" },
    { id: "addon-jazz-dinner", name: "Cena en Andy's Jazz Club", price: 0, currency: "EUR", description: "Cena opcional en grupo" },
    { id: "addon-transfer", name: "Traslado al aeropuerto de Pittsburgh", price: 0, currency: "EUR", description: "Traslado opcional al aeropuerto" },
  ],
};

// 9. MOROCCO: CASABLANCA & RABAT (5 Days)
const MOROCCO_PROGRAM = [
  {
    date: "Day 1",
    title: "Arrival in Casablanca & Art Deco Downtown",
    body: "Arrival at Casablanca Mohammed V Airport and transfer to our hotel.\n\nAfternoon walking tour studying Casablanca's exceptional 1930s Art Deco and Neo-Moorish architectural heritage around Place Mohammed V and Boulevard Mohammed V.",
  },
  {
    date: "Day 2",
    title: "Casablanca Modernism & Hassan II Mosque",
    body: "Morning exploration of Casablanca's mid-century modernist legacy: Michel Écochard's urban masterplan and Jean-François Zevaco's Brutalist structures.\n\nIn the afternoon, tour the monumental Hassan II Mosque, one of the world's largest mosques, set dramatically over the Atlantic Ocean with traditional zellij tilework.",
  },
  {
    date: "Day 3",
    title: "High-Speed Train to Rabat & Modern Capital",
    body: "Board the Al Boraq high-speed train to Morocco's capital, Rabat.\n\nTour the Kasbah of the Udayas and the Hassan Tower, followed by an examination of Rabat's UNESCO-listed 'Modern Capital and Historic City' urban ensemble.",
  },
  {
    date: "Day 4",
    title: "Zaha Hadid's Grand Théâtre & Mohammed VI Tower",
    body: "Visit Zaha Hadid Architects' Grand Théâtre de Rabat on the Bouregreg River, studying its sculptural fluid forms inspired by the riverbanks.\n\nIn the afternoon, view the Rafael de La-Hoz Mohammed VI Tower and explore contemporary cultural hubs in Rabat, followed by a farewell Moroccan dinner.",
  },
  {
    date: "Day 5",
    title: "Rabat Departure",
    body: "Morning visit to the Villa des Arts in Rabat for contemporary Moroccan design and art exhibitions.\n\nTransfer to Casablanca or Rabat Airport for return flights.",
  },
];

const MOROCCO_DETAIL = {
  intro:
    "A 5-day architectural exploration of Morocco's modern and contemporary identity — from Casablanca's unique fusion of Art Deco and Brutalist experiments to Zaha Hadid's fluid Grand Théâtre de Rabat.",
  participants: "16 max",
  highlightsTag: "Zaha Hadid · Michel Écochard · Jean-François Zevaco · Hassan II · Art Deco",
  program: MOROCCO_PROGRAM,
  highlights: [],
  hotels: [],
  bookingConditions: ["Booking deposit: € 350", "Balance 45 days prior to departure"],
  cancellation: ["Standard European package cancellation rules."],
  included: [
    "4 nights 5-star hotel accommodation with breakfast",
    "Architect tour leader and official local heritage guides",
    "Al Boraq high-speed train tickets and private transfers",
    "All entrance admissions and monuments listed in the programme",
  ],
  notIncluded: ["International flights to Casablanca", "Personal expenses"],
  addons: [
    "Suplemento habitación individual · € 495",
    "Seguro · € 150",
    "eSim · € 65",
  ],
  addonsDetailed: [
    { id: "addon-single-room", name: "Suplemento habitación individual", price: 495, currency: "EUR", description: "Disponible hasta el 5 de nov. de 2026" },
    { id: "addon-insurance", name: "Seguro", price: 150, currency: "EUR", description: "Seguro de cancelación, médico y de equipaje" },
    { id: "addon-esim", name: "eSim", price: 65, currency: "EUR", description: "Datos de internet e-SIM" },
  ],
};

// 10. SEATTLE & VANCOUVER (9 Days)
const SEATTLE_VANCOUVER_PROGRAM = [
  {
    date: "Day 1",
    title: "Arrival in Seattle & Waterfront Walk",
    body: "Arrival at Seattle-Tacoma International Airport and transfer to our downtown hotel.\n\nEvening introductory walk along the Seattle waterfront and Pike Place Market.",
  },
  {
    date: "Day 2",
    title: "Seattle Central Library & Olympic Sculpture Park",
    body: "Morning in-depth study of Rem Koolhaas / OMA's revolutionary Seattle Central Library (2004), analyzing its functional programmatic boxes and dynamic glass spiral.\n\nIn the afternoon, tour Weiss/Manfredi's Olympic Sculpture Park, an innovative landform bridging highway and rail corridors to reconnect the city with Puget Sound.",
  },
  {
    date: "Day 3",
    title: "Amazon Spheres & Museum of Pop Culture",
    body: "Morning visit to NBBJ's Amazon Spheres, examining biophilic workplace architecture and structural glass geometry.\n\nIn the afternoon, explore Frank Gehry's Museum of Pop Culture (MoPOP) and view the Space Needle urban precinct.",
  },
  {
    date: "Day 4",
    title: "Amtrak Cascades Train to Vancouver",
    body: "Scenic coastal train journey on the Amtrak Cascades along the Pacific Northwest coast into Vancouver, British Columbia.\n\nCheck in to our hotel and take an introductory tour of Vancouver's Coal Harbour waterfront and Canada Place.",
  },
  {
    date: "Day 5",
    title: "Vancouverism & Arthur Erickson Masterpieces",
    body: "Morning study of 'Vancouverism' — high-density slim residential towers over low-rise commercial podiums with public greenways.\n\nIn the afternoon, tour Arthur Erickson's landmark Robson Square and Provincial Law Courts, examining his tiered concrete terraces and integrated landscape urbanism.",
  },
  {
    date: "Day 6",
    title: "Bing Thom Innovations & Mass Timber Architecture",
    body: "Explore the legacy of Bing Thom: the Sunset Community Centre and the Simon Fraser University Surrey Central City campus.\n\nIn the afternoon, tour cutting-edge mass timber architectural projects in Vancouver, including the 18-story Brock Commons Tallwood House.",
  },
  {
    date: "Day 7",
    title: "UBC Museum of Anthropology & Pacific Spirit",
    body: "Visit the University of British Columbia (UBC) to tour Arthur Erickson's Museum of Anthropology (MOA), inspired by Northwest Coast First Nations post-and-beam architecture.\n\nAfternoon exploration of contemporary cultural buildings on the UBC campus, including the CIRS (Centre for Interactive Research on Sustainability).",
  },
  {
    date: "Day 8",
    title: "Granville Island Regeneration & Farewell Dinner",
    body: "Morning walking tour of the Granville Island adaptive reuse industrial district and public market.\n\nAfternoon visit to a leading Vancouver architectural studio, followed by our farewell Pacific Northwest dinner overlooking English Bay.",
  },
  {
    date: "Day 9",
    title: "Vancouver Departure",
    body: "Free morning in Vancouver for independent walks along Stanley Park seawall.\n\nTransfer to Vancouver International Airport (YVR) for return flights.",
  },
];

const SEATTLE_VANCOUVER_DETAIL = {
  intro:
    "A 9-day cross-border architectural journey through the Pacific Northwest. Explore OMA's Seattle Central Library, Arthur Erickson's visionary civic spaces in Vancouver, Bing Thom's civic masterworks, and cutting-edge mass timber architecture.",
  participants: "18 max",
  highlightsTag: "OMA / Rem Koolhaas · Arthur Erickson · Bing Thom · NBBJ · Mass Timber",
  program: SEATTLE_VANCOUVER_PROGRAM,
  highlights: [
    "Private architectural tour of Rem Koolhaas / OMA's Seattle Central Library",
    "Weiss/Manfredi's Olympic Sculpture Park landform study",
    "Scenic Amtrak Cascades rail journey between Seattle and Vancouver",
    "In-depth tours of Arthur Erickson's Robson Square and Museum of Anthropology",
    "Field study of pioneering mass timber high-rise construction in British Columbia",
  ],
  hotels: [
    "Seattle · 3 nights · Motif Seattle by Hyatt (4★) or similar",
    "Vancouver · 5 nights · The Sutton Place Hotel Vancouver (4★) or similar",
  ],
  bookingConditions: ["Booking deposit: € 550", "Balance 60 days before departure"],
  cancellation: ["Standard North American package cancellation conditions."],
  included: [
    "8 nights 4-star hotel accommodations with breakfast",
    "Amtrak Cascades train ticket from Seattle to Vancouver",
    "Architect guide throughout all excursions and building tours",
    "All entrance admissions to museums and cultural centres",
    "Welcome reception in Seattle and farewell dinner in Vancouver",
  ],
  notIncluded: ["International flights to Seattle / from Vancouver", "US & Canada visa / ETA fees"],
  addons: ["Single supplement · € 720", "Travel & medical insurance · € 130"],
};

// 11. ANDALUSIA: SEVILLE, CORDOBA & GRANADA (6 Days)
const ANDALUSIA_PROGRAM = [
  {
    date: "Day 1",
    title: "Arrival in Seville & Metropol Parasol",
    body: "Arrival at Seville San Pablo Airport and transfer to our hotel in the Santa Cruz district.\n\nAfternoon visit to J. Mayer H.'s Metropol Parasol (Las Setas de Sevilla), one of the world's largest timber structures, walking along the undulating rooftop panoramic walkway.",
  },
  {
    date: "Day 2",
    title: "Seville Expo '92 Legacy & Historic Monuments",
    body: "Morning exploration of the Seville Cathedral, La Giralda, and the Royal Alcázar, analyzing Mudéjar plasterwork and Moorish garden courtyards.\n\nIn the afternoon, tour the Expo '92 legacy at Isla de la Cartuja: Santiago Calatrava's Alamillo Bridge and Cruz y Ortiz's Santa Justa railway station.",
  },
  {
    date: "Day 3",
    title: "Train to Córdoba: Great Mosque & Medina Azahara",
    body: "Morning high-speed train to Córdoba. Tour the UNESCO-listed Mosque-Cathedral (Mezquita), experiencing its hypostyle hall of 856 red-and-white jasper columns and double arches.\n\nIn the afternoon, visit the Museum of Medina Azahara designed by Nieto Sobejano Arquitectos (Aga Khan Award for Architecture).",
  },
  {
    date: "Day 4",
    title: "Train to Granada & Campo Baeza Modernism",
    body: "Scenic train ride to Granada at the foot of the Sierra Nevada mountains.\n\nAfternoon tour of Alberto Campo Baeza's CajaGranada Cultural Center and the Museum of Memory of Andalusia, analyzing its monumental concrete impluvium and light courts.",
  },
  {
    date: "Day 5",
    title: "The Alhambra & Generalife Palaces",
    body: "Full-day in-depth study of the Alhambra complex: the Nasrid Palaces (Court of the Myrtles and Hall of the Abencerrajes), the Generalife summer palace, and Charles V's Renaissance Palace by Pedro Machuca.\n\nEvening farewell dinner with views of the illuminated Alhambra from the historic Albaicín quarter.",
  },
  {
    date: "Day 6",
    title: "Granada Departure",
    body: "Morning walk through the Albaicín and Sacromonte quarters to study traditional Carmen residential typologies.\n\nTransfer to Granada Airport or high-speed train connection to Madrid for departures.",
  },
];

const ANDALUSIA_DETAIL = {
  intro:
    "A 6-day architectural journey through southern Spain spanning Moorish masterworks and contemporary Spanish architecture — from Seville's Metropol Parasol to Córdoba's Mezquita, the Alhambra in Granada, and Alberto Campo Baeza's CajaGranada.",
  participants: "18 max",
  highlightsTag: "Moorish Architecture · J. Mayer H. · Alberto Campo Baeza · Nieto Sobejano · Calatrava",
  program: ANDALUSIA_PROGRAM,
  highlights: [
    "Full-day guided visit to the Alhambra and Generalife palaces in Granada",
    "Private access tour of the Great Mosque-Cathedral of Córdoba",
    "J. Mayer H.'s Metropol Parasol timber structure in Seville",
    "Nieto Sobejano's Medina Azahara Museum and Campo Baeza's CajaGranada",
    "High-speed rail transfers connecting Seville, Córdoba, and Granada",
  ],
  hotels: [
    "Seville · 2 nights · Hotel Las Casas de la Judería (4★) or similar",
    "Córdoba · 1 night · Eurostars Conquistador (4★) or similar",
    "Granada · 2 nights · Hotel Alhambra Palace (5★) or similar",
  ],
  bookingConditions: ["Booking deposit: € 400", "Balance 45 days before departure"],
  cancellation: ["Standard European cancellation policy."],
  included: [
    "5 nights 4/5-star hotel accommodations with breakfast",
    "Architect tour guide throughout the journey",
    "Renfe high-speed train tickets Seville–Córdoba and Córdoba–Granada",
    "Guaranteed Alhambra Nasrid Palaces and Mezquita tickets",
    "Farewell dinner in Granada's Albaicín",
  ],
  notIncluded: ["Flights to Seville / from Granada", "Personal expenses"],
  addons: ["Single supplement · € 390"],
};

// 12. VENICE BIENNALE ARCHITETTURA 2025 (4 Days)
const VENICE_BIENNALE_PROGRAM = [
  {
    date: "Day 1",
    title: "Arrival in Venice & Carlo Scarpa San Marco Walk",
    body: "Arrival at Venice Marco Polo Airport and private water taxi transfer along the Grand Canal to our hotel.\n\nAfternoon tour of Carlo Scarpa's masterworks in central Venice: the Olivetti Showroom in Piazza San Marco and the Fondazione Querini Stampalia with its water-level garden.",
  },
  {
    date: "Day 2",
    title: "Biennale Architettura 2025: Giardini Pavilions",
    body: "Full-day curated tour of the 19th International Architecture Exhibition at the Giardini della Biennale.\n\nAnalyze the central pavilion curated exhibition alongside national pavilions by Alvar Aalto (Nordic), Gerrit Rietveld (Dutch), Josef Hoffmann (Austrian), and Sverre Fehn.",
  },
  {
    date: "Day 3",
    title: "Biennale Architettura 2025: Corderie dell'Arsenale",
    body: "Full-day exploration of the Arsenale di Venezia, walking through the monumental 300-meter-long Corderie ropeworks.\n\nStudy international installations, contemporary emerging practices, and the Italian Pavilion, concluding with an evening architectural spritz overlooking the Venetian lagoon.",
  },
  {
    date: "Day 4",
    title: "Punta della Dogana & Venice Departure",
    body: "Morning visit to Tadao Ando's restoration of Punta della Dogana contemporary art center, examining the dialogue between historic brick walls and minimalist concrete.\n\nPrivate water taxi transfer to Venice Marco Polo Airport for return flights.",
  },
];

const VENICE_BIENNALE_DETAIL = {
  intro:
    "Immerse yourself in the world's premier architectural gathering — the 19th International Architecture Exhibition (La Biennale di Venezia 2025) at the Giardini and Arsenale, combined with private visits to Carlo Scarpa and Tadao Ando masterworks.",
  participants: "16 max",
  highlightsTag: "Biennale Architettura · Carlo Scarpa · Tadao Ando · Giardini · Arsenale",
  program: VENICE_BIENNALE_PROGRAM,
  highlights: [
    "Multi-day accreditation pass to the 19th International Architecture Exhibition",
    "Curated tours of the national pavilions at the Giardini and the Arsenale Corderie",
    "Private visit to Carlo Scarpa's Olivetti Showroom and Querini Stampalia",
    "Tadao Ando's Punta della Dogana contemporary art restoration",
    "Private water taxi transfers across the Grand Canal and lagoon",
  ],
  hotels: ["Venice · 3 nights · Hotel Indigo Venice - Sant'Elena (4★) or similar"],
  bookingConditions: ["Booking deposit: € 450", "Balance 45 days prior to departure"],
  cancellation: ["Biennale pass non-refundable once registered."],
  included: [
    "3 nights 4-star hotel in Venice with breakfast",
    "Official 2-day pass to Venice Architecture Biennale",
    "Architect guide throughout Giardini, Arsenale and Scarpa visits",
    "Vaporetto public transit pass for 72 hours",
  ],
  notIncluded: ["Flights to Venice", "Non-listed meals"],
  addons: ["Single supplement · € 360"],
};

// 13. VENICE BIENNALE ARTE (4 Days)
const VENICE_ARTE_PROGRAM = [
  {
    date: "Day 1",
    title: "Arrival in Venice & Grand Canal Palazzi",
    body: "Arrival at Venice Marco Polo Airport and private water taxi to our boutique hotel.\n\nAfternoon orientation walk visiting the Peggy Guggenheim Collection at Palazzo Venier dei Leoni to study modern sculpture and canal architecture.",
  },
  {
    date: "Day 2",
    title: "Biennale Arte: Giardini National Pavilions",
    body: "Full day dedicated to the International Art Exhibition at the Giardini della Biennale.\n\nExplore major national pavilion presentations, site-specific architectural interventions, and the international curated exhibition in the Central Pavilion.",
  },
  {
    date: "Day 3",
    title: "Biennale Arte: Arsenale & Fondazione Prada",
    body: "Morning exploration of the expansive Arsenale exhibitions in the historic naval shipyards.\n\nIn the afternoon, visit Fondazione Prada at the 18th-century Ca' Corner della Regina palace on the Grand Canal, studying the dialogue between contemporary art installations and Baroque frescoes.",
  },
  {
    date: "Day 4",
    title: "San Giorgio Maggiore & Departure",
    body: "Morning private boat to San Giorgio Maggiore island to visit Andrea Palladio's Basilica di San Giorgio Maggiore and the Vatican Chapels in the woods.\n\nWater taxi transfer to Marco Polo Airport for return flights.",
  },
];

const VENICE_ARTE_DETAIL = {
  intro:
    "An inspiring 4-day journey to the Venice Art Biennale. Experience contemporary art installations in historic shipyards, Carlo Scarpa's spatial craft, and Palladian monuments across the Venetian lagoon.",
  participants: "16 max",
  highlightsTag: "Biennale Arte · Fondazione Prada · Peggy Guggenheim · Palladio · Carlo Scarpa",
  program: VENICE_ARTE_PROGRAM,
  highlights: [
    "Full-day pass to Biennale Arte exhibitions at Giardini and Arsenale",
    "Private visit to Fondazione Prada at Ca' Corner della Regina",
    "Peggy Guggenheim Collection on the Grand Canal",
    "Palladio's Basilica di San Giorgio Maggiore and the Vatican Chapels",
    "Private water taxi arrivals and departures",
  ],
  hotels: ["Venice · 3 nights · Splendid Venice - Starhotels Collezione (4★) or similar"],
  bookingConditions: ["Booking deposit: € 450", "Balance 45 days before departure"],
  cancellation: ["Standard European tour cancellation terms."],
  included: [
    "3 nights 4-star hotel in Venice with breakfast",
    "Biennale Arte official admissions and museum passes",
    "Architect and art historian guide throughout",
  ],
  notIncluded: ["Flights to Venice", "Personal expenses"],
  addons: ["Single supplement · € 380"],
};

// 14. MILAN ARCHITECTURE & DESIGN (4 Days)
const MILAN_DESIGN_PROGRAM = [
  {
    date: "Day 1",
    title: "Arrival in Milan & Historic Center",
    body: "Arrival at Milan Malpensa / Linate and transfer to our hotel.\n\nAfternoon architectural walk exploring the Duomo di Milano, Galleria Vittorio Emanuele II, and Mario Bellini's Portello interventions.",
  },
  {
    date: "Day 2",
    title: "Porta Nuova & Fondazione Feltrinelli",
    body: "Morning guided exploration of Porta Nuova: Stefano Boeri's Bosco Verticale, Cesar Pelli's UniCredit Tower, and Gae Aulenti plaza.\n\nIn the afternoon, tour Herzog & de Meuron's Fondazione Giangiacomo Feltrinelli along the Spanish Walls and the ADI Design Museum.",
  },
  {
    date: "Day 3",
    title: "CityLife & OMA's Fondazione Prada",
    body: "Morning visit to CityLife Milano, analyzing the towers by Zaha Hadid, Arata Isozaki, and Daniel Libeskind alongside Hadid's residential complexes.\n\nIn the afternoon, tour Rem Koolhaas / OMA's Fondazione Prada arts campus in south Milan.",
  },
  {
    date: "Day 4",
    title: "Triennale di Milano & Departure",
    body: "Morning visit to the Palazzo dell'Arte (Triennale di Milano) by Giovanni Muzio and its design museum.\n\nTransfer to the airport for return departures.",
  },
];

const MILAN_DESIGN_DETAIL = {
  intro:
    "A 4-day architectural exploration of Milan's contemporary renaissance — from the revolutionary Bosco Verticale at Porta Nuova to CityLife's starchitect towers and OMA's Fondazione Prada.",
  participants: "16 max",
  highlightsTag: "OMA · Zaha Hadid · Stefano Boeri · Herzog & de Meuron · ADI Design Museum",
  program: MILAN_DESIGN_PROGRAM,
  highlights: [
    "In-depth tour of OMA's Fondazione Prada campus",
    "Porta Nuova and Bosco Verticale sustainable urbanism walk",
    "CityLife towers by Hadid, Isozaki, and Libeskind",
    "ADI Design Museum and Triennale di Milano",
  ],
  hotels: ["Milan · 3 nights · NYX Hotel Milan (4★) or similar"],
  bookingConditions: ["Booking deposit: € 300", "Balance 30 days prior"],
  cancellation: ["Free cancellation up to 60 days before."],
  included: ["3 nights 4-star hotel with breakfast", "Architect guide and museum admissions"],
  notIncluded: ["Flights to Milan", "Non-listed meals"],
  addons: ["Single supplement · € 260"],
};

// 15. OSLO: NORWEGIAN ARCHITECTURE (5 Days)
const OSLO_PROGRAM = [
  {
    date: "Day 1",
    title: "Arrival in Oslo & Harbor Promenade",
    body: "Arrival at Oslo Gardermoen Airport and express train transfer to our central hotel.\n\nEvening walk along the Harbour Promenade to Snøhetta's iconic Oslo Opera House, walking up its white Carrara marble slopes.",
  },
  {
    date: "Day 2",
    title: "Bjørvika Waterfront: Munch Museum & Deichman Library",
    body: "Morning tour of the new Munch Museum designed by Estudio Herreros, analyzing its perforated aluminum facade and dynamic cantilever.\n\nIn the afternoon, visit Lundhagem and Atelier Oslo's award-winning Deichman Bjørvika Central Library, followed by the Barcode Project high-rise masterplan.",
  },
  {
    date: "Day 3",
    title: "National Museum & Tjuvholmen Modern Art",
    body: "Morning tour of the new National Museum of Norway designed by Kleihues + Schuwerk, Europe's largest art museum, featuring the luminous Alabaster Hall.\n\nIn the afternoon, explore Tjuvholmen's waterfront regeneration and Renzo Piano's Astrup Fearnley Museum of Modern Art.",
  },
  {
    date: "Day 4",
    title: "Nordic Wood & Holmenkollen",
    body: "Morning study of contemporary timber architecture in Oslo, including the TreStykker student pavilions and Vulkan district sustainable energy plant.\n\nAfternoon excursion to JDS Architects' Holmenkollen Ski Jump, followed by our farewell Nordic dinner.",
  },
  {
    date: "Day 5",
    title: "Oslo Departure",
    body: "Morning visit to Sverre Fehn's Villa Schreiner and the Museum of Architecture.\n\nTransfer to Oslo Airport for return flights.",
  },
];

const OSLO_DETAIL = {
  intro:
    "Discover Oslo's architectural transformation on the fjord. Explore Snøhetta's Opera House, Estudio Herreros' Munch Museum, the massive National Museum, and Renzo Piano's Astrup Fearnley Museum.",
  participants: "16 max",
  highlightsTag: "Snøhetta · Estudio Herreros · Renzo Piano · Kleihues + Schuwerk · Sverre Fehn",
  program: OSLO_PROGRAM,
  highlights: [
    "Walking up Snøhetta's white marble Oslo Opera House roof",
    "Private architectural tour of Estudio Herreros' Munch Museum",
    "Deichman Bjørvika Central Library and Barcode Project",
    "Renzo Piano's Astrup Fearnley Museum at Tjuvholmen",
  ],
  hotels: ["Oslo · 4 nights · Clarion Hotel The Hub (4★) or similar"],
  bookingConditions: ["Booking deposit: € 400", "Balance 45 days prior to departure"],
  cancellation: ["Standard European cancellation schedule."],
  included: ["4 nights 4-star hotel with breakfast", "Architect guide and all museum passes"],
  notIncluded: ["Flights to Oslo", "Non-listed meals"],
  addons: ["Single supplement · € 390"],
};

// 16. QATAR & EMIRATES (7 Days)
const QATAR_EMIRATES_PROGRAM = [
  {
    date: "Day 1",
    title: "Arrival in Doha & Msheireb Downtown",
    body: "Arrival at Hamad International Airport in Doha and transfer to our hotel.\n\nAfternoon walking tour of Msheireb Downtown Doha, the world's first fully sustainable downtown regeneration project, studying modern Qatari vernacular architecture.",
  },
  {
    date: "Day 2",
    title: "Doha Icons: Jean Nouvel, I.M. Pei & OMA",
    body: "Morning tour of Jean Nouvel's National Museum of Qatar, inspired by the intricate crystal formations of the desert rose.\n\nIn the afternoon, visit I.M. Pei's Museum of Islamic Art (MIA) on its private peninsula and Rem Koolhaas / OMA's Qatar National Library in Education City.",
  },
  {
    date: "Day 3",
    title: "Flight to Abu Dhabi: Louvre Abu Dhabi",
    body: "Morning short flight to Abu Dhabi, UAE. Check in to our hotel and travel to Saadiyat Cultural District.\n\nAfternoon in-depth visit to Jean Nouvel's Louvre Abu Dhabi, experiencing the monumental 180-meter geometric dome and its enchanting 'rain of light'.",
  },
  {
    date: "Day 4",
    title: "Saadiyat Cultural District & Abrahamic Family House",
    body: "Visit David Adjaye / Adjaye Associates' Abrahamic Family House, comprising a mosque, church, and synagogue sharing a communal garden pavilion.\n\nTour the construction viewpoints of Foster + Partners' Zayed National Museum and Frank Gehry's Guggenheim Abu Dhabi.",
  },
  {
    date: "Day 5",
    title: "Drive to Dubai & Museum of the Future",
    body: "Private coach drive along the coast to Dubai. Check in to our hotel.\n\nAfternoon visit to Killa Design's Museum of the Future, analyzing its torus shape, Parametric engineering, and Arabic calligraphy facade panels.",
  },
  {
    date: "Day 6",
    title: "Burj Khalifa, Downtown Dubai & Dubai Frame",
    body: "Morning tour of Skidmore, Owings & Merrill (SOM)'s Burj Khalifa (828m), ascending to the observation deck.\n\nAfternoon visit to the Dubai Frame by Fernando Donis and the Santiago Calatrava-designed Expo pavilion, followed by a farewell dinner overlooking Dubai Creek Harbour.",
  },
  {
    date: "Day 7",
    title: "Dubai Departure",
    body: "Free morning in Dubai for design shopping at the Dubai Design District (d3).\n\nTransfer to Dubai International Airport (DXB) for departure flights.",
  },
];

const QATAR_EMIRATES_DETAIL = {
  intro:
    "A 7-day journey across the architectural powerhouses of the Gulf. From Jean Nouvel's Desert Rose National Museum in Doha to the floating dome of Louvre Abu Dhabi and Dubai's visionary Museum of the Future.",
  participants: "18 max",
  highlightsTag: "Jean Nouvel · I.M. Pei · OMA · David Adjaye · SOM · Santiago Calatrava",
  program: QATAR_EMIRATES_PROGRAM,
  highlights: [
    "Jean Nouvel's National Museum of Qatar & Louvre Abu Dhabi",
    "I.M. Pei's Museum of Islamic Art & OMA's Qatar National Library",
    "David Adjaye's Abrahamic Family House on Saadiyat Island",
    "Killa Design's Museum of the Future in Dubai",
    "Observation access at SOM's 828m Burj Khalifa",
  ],
  hotels: [
    "Doha · 2 nights · Mandarin Oriental / Alwadi Hotel (5★) or similar",
    "Abu Dhabi · 2 nights · Rosewood Abu Dhabi (5★) or similar",
    "Dubai · 2 nights · 25hours Hotel One Central (5★) or similar",
  ],
  bookingConditions: ["Booking deposit: € 600", "Balance 60 days before departure"],
  cancellation: ["Middle East package terms apply."],
  included: [
    "6 nights 5-star hotel accommodations with breakfast",
    "Flight Doha–Abu Dhabi and private inter-emirate transfers",
    "Architect guide throughout and all monument tickets",
    "Farewell dinner in Dubai",
  ],
  notIncluded: ["International flights to Doha / from Dubai", "Visa fees if applicable"],
  addons: ["Single supplement · € 790"],
};

// 17. VENICE URBAN WORKSHOP (5 Days)
const VENICE_WORKSHOP_PROGRAM = [
  {
    date: "Day 1",
    title: "Arrival in Venice & Workshop Orientation",
    body: "Arrival in Venice via water taxi. Studio check-in and welcome reception.\n\nIntroductory lecture on the Venetian lagoon urban morphology, sea-level challenges, and historic fabric adaptation.",
  },
  {
    date: "Day 2",
    title: "Lagoon Ecology & MOSE Barrier Analysis",
    body: "Full-day field investigation by private boat to the inlet barriers of the MOSE mobile flood gate system.\n\nDialogue with coastal engineers and urban resilience researchers on lagoon protection and ecosystem restoration.",
  },
  {
    date: "Day 3",
    title: "Historic Fabric & Carlo Scarpa Conservation",
    body: "On-site analysis of historic palazzo conservation techniques, visiting Carlo Scarpa's Querini Stampalia and Olivetti Showroom.\n\nAfternoon studio drawing and architectural drafting session with local conservation architects.",
  },
  {
    date: "Day 4",
    title: "Venetian Arsenale & Adaptive Reuse Proposals",
    body: "Field study of the Arsenale's historic dockyards and maritime industrial buildings.\n\nAfternoon workshop charette developing adaptive reuse proposals for underutilized Venetian spaces, followed by peer review and critique.",
  },
  {
    date: "Day 5",
    title: "Final Presentations & Departure",
    body: "Morning studio exhibition and presentation of workshop proposals to invited Venetian architects and urbanists.\n\nWater taxi transfers to Venice Marco Polo Airport.",
  },
];

const VENICE_WORKSHOP_DETAIL = {
  intro:
    "An intensive 5-day on-site architectural workshop investigating the urban resilience, historic fabric conservation, and adaptive reuse strategies of the Venetian lagoon.",
  participants: "14 max",
  highlightsTag: "Urban Workshop · Lagoon Conservation · MOSE System · Carlo Scarpa · Adaptive Reuse",
  program: VENICE_WORKSHOP_PROGRAM,
  highlights: [
    "Exclusive field investigation of the MOSE mobile barrier system",
    "Studio drawing sessions led by practicing Venetian conservation architects",
    "Private access to historic palazzo restorations and the Arsenale dockyards",
    "Final exhibition of design proposals with invited guest critics",
  ],
  hotels: ["Venice · 4 nights · Hotel Ca' Pisani (4★) or similar"],
  bookingConditions: ["Booking deposit: € 400", "Balance 45 days prior to workshop"],
  cancellation: ["Workshop tuition non-refundable within 30 days."],
  included: ["4 nights 4-star hotel with breakfast", "Workshop studio space and drawing materials", "Water taxi and boat excursions"],
  notIncluded: ["Flights to Venice", "Personal meals"],
  addons: ["Single supplement · € 320"],
};

// 18. COPENHAGEN STUDY TRIP: SUSTAINABLE NORDIC URBANISM (5 Days)
const COPENHAGEN_STUDY_PROGRAM = [
  {
    date: "Day 1",
    title: "Arrival in Copenhagen & Harbor Architecture",
    body: "Arrival at Copenhagen Kastrup Airport and metro transfer to our hotel in the city center.\n\nAfternoon bike and walking tour along the Inner Harbor: OMA's BLOX (home of the Danish Architecture Center), Henning Larsen's Copenhagen Opera House, and Olafur Eliasson's Cirkelbroen bridge.",
  },
  {
    date: "Day 2",
    title: "Bjarke Ingels BIG: CopenHill & Superkilen",
    body: "Morning visit to Bjarke Ingels Group (BIG)'s CopenHill (Amager Bakke), a waste-to-energy power plant topped by an urban ski slope, hiking path, and rooftop park.\n\nIn the afternoon, tour Superkilen park by BIG, Topotek 1, and Superflex in Nørrebro, celebrating multicultural public space design.",
  },
  {
    date: "Day 3",
    title: "Nordhavn: The 5-Minute Sustainable City",
    body: "Full-day field study of the Nordhavn harbor revitalization project, Europe's flagship sustainable urban development.\n\nVisits include COBE's The Silo (adaptive reuse grain elevator), C.F. Møller's Copenhagen International School with solar facade tiles, and Konditaget Lüders rooftop playground on a multi-story car park.",
  },
  {
    date: "Day 4",
    title: "Ørestad Masterplan & 3XN Architecture",
    body: "Morning exploration of Ørestad new town: BIG's VM Houses, Mountain Dwellings, and 8 House (8 Tallet), walking along the continuous perimeter ramp.\n\nIn the afternoon, tour 3XN's Royal Arena and The Blue Planet National Aquarium, concluding with a farewell Scandinavian smørrebrød dinner.",
  },
  {
    date: "Day 5",
    title: "Danish Architecture Center & Departure",
    body: "Morning private curator tour at the Danish Architecture Center (DAC) inside BLOX.\n\nTransfer to Copenhagen Airport for return flights.",
  },
];

const COPENHAGEN_STUDY_DETAIL = {
  intro:
    "A 5-day immersion into Copenhagen's world-leading sustainable urbanism. Study Bjarke Ingels Group (BIG)'s pioneering housing, COBE's Nordhavn eco-district, and iconic bicycle infrastructure in the UNESCO World Capital of Architecture.",
  participants: "18 max",
  highlightsTag: "BIG / Bjarke Ingels · COBE · Henning Larsen · 3XN · Nordhavn · OMA BLOX",
  program: COPENHAGEN_STUDY_PROGRAM,
  highlights: [
    "Rooftop hike on Bjarke Ingels Group's CopenHill waste-to-energy plant",
    "In-depth architectural study of the Nordhavn 5-minute eco-district and The Silo",
    "Tour of BIG's 8 House, VM Houses and Mountain Dwellings in Ørestad",
    "Private curator tour of the Danish Architecture Center at BLOX",
    "Guided architectural cycling tour across bicycle bridges including Cirkelbroen",
  ],
  hotels: ["Copenhagen · 4 nights · Villa Copenhagen / citizenM Rådhuspladsen (4★) or similar"],
  bookingConditions: ["Booking deposit: € 350", "Balance 45 days prior to departure"],
  cancellation: ["Standard European tour cancellation terms."],
  included: [
    "4 nights 4-star design hotel with Scandinavian buffet breakfast",
    "Architect tour guide and architectural bicycle rental for 3 days",
    "Danish Architecture Center exhibition tickets and all building passes",
    "Welcome reception and farewell group dinner",
  ],
  notIncluded: ["Flights to Copenhagen", "Non-listed meals"],
  addons: ["Single supplement · € 370", "Travel & medical insurance · € 95"],
};

// 19. ARGENTINA & URUGUAY (12 Días)
const ARGENTINA_PROGRAM = [
  {
    date: "Día 1",
    title: "Llegada a Buenos Aires y paseo por Recoleta",
    body: "Llegada al Aeropuerto Internacional de Ezeiza en Buenos Aires y traslado privado a nuestro hotel.\n\nPaseo de orientación por Recoleta por la tarde, explorando la arquitectura de influencia francesa, el Cementerio de Recoleta y el Museo Nacional de Bellas Artes.",
  },
  {
    date: "Día 2",
    title: "Buenos Aires Modernista: Clorindo Testa y Banco de Londres",
    body: "Recorrido en profundidad por las obras maestras brutalistas de Clorindo Testa: el Banco de Londres y América del Sur (1966) con su monumental exoesqueleto de hormigón, y la Biblioteca Nacional.\n\nPor la tarde, visita al Teatro Colón y al Edificio Kavanagh (1936), el primer rascacielos de hormigón armado de América Latina.",
  },
  {
    date: "Día 3",
    title: "Le Corbusier: Excursión a la Casa Curutchet",
    body: "Excursión en autobús privado a La Plata para recorrer la Casa Curutchet de Le Corbusier (1953), Patrimonio de la Humanidad por la UNESCO y el único proyecto residencial construido por Le Corbusier en América del Sur.\n\nEstudio del brise-soleil, la rampa de acceso, el árbol interior integrado y la geometría de planta libre.",
  },
  {
    date: "Día 4",
    title: "Regeneración de Puerto Madero y Colección Amalia Lacroze de Fortabat",
    body: "Mañana de estudio sobre la regeneración urbana de los muelles de Puerto Madero, visitando el Puente de la Mujer de Santiago Calatrava.\n\nRecorrido por la Colección de Arte Amalia Lacroze de Fortabat de Rafael Viñoly, con sus lamas orientables de cristal curvo.",
  },
  {
    date: "Día 5",
    title: "Hidrocarburo a través del Río de la Plata hacia Colonia del Sacramento",
    body: "Embarque en el ferry Buquebus cruzando el Río de la Plata hacia Colonia del Sacramento, Uruguay.\n\nPaseo arquitectónico guiado por el casco histórico Patrimonio de la Humanidad por la UNESCO, examinando las fortificaciones de piedra coloniales portuguesas y españolas.",
  },
  {
    date: "Día 6",
    title: "Ruta costera panorámica a Montevideo",
    body: "Viaje en autobús privado por la costa uruguaya hacia Montevideo.\n\nCheck-in en nuestro hotel y recorrido introductorio por el paseo marítimo de la Rambla hasta la Plaza Independencia y el Palacio Salvo.",
  },
  {
    date: "Día 7",
    title: "Obras maestras de Eladio Dieste: Bóvedas Gaussianas y Ladrillo Armado",
    body: "Día completo dedicado a estudiar la revolucionaria ingeniería de ladrillo estructural de Eladio Dieste: la Iglesia de Cristo Obrero en Atlántida (Patrimonio de la Humanidad UNESCO) con sus muros ondulados de ladrillo y bóvedas gaussianas.\n\nPor la tarde, visita a los silos y terminal de autobuses de Dieste en Durazno.",
  },
  {
    date: "Día 8",
    title: "Modernismo en Montevideo: Julio Vilamajó y Facultad de Arquitectura",
    body: "Visita por la mañana a la Casa-Museo Julio Vilamajó, experimentando la residencia personal del maestro del modernismo uruguayo.\n\nRecorrido por la Facultad de Arquitectura de la Universidad de la República y conjuntos residenciales modernos de Román Fresnedo Siri.",
  },
  {
    date: "Día 9",
    title: "Punta del Este y Casapueblo",
    body: "Excursión a la península costera de Punta del Este. Visita a Casapueblo, la extravagante ciudadela escultórica de Carlos Páez Vilaró con vistas al Océano Atlántico.\n\nPor la tarde, recorrido por residencias playeras contemporáneas de arquitectos uruguayos como Diego Montero y Martín Gómez.",
  },
  {
    date: "Día 10",
    title: "MACA: Museo de Arte Contemporáneo Atchugarry",
    body: "Visita detallada al MACA (Museo de Arte Contemporáneo Atchugarry) diseñado por Carlos Ott en Manantiales, destacando su cubierta de madera curvada y su parque de esculturas internacional.\n\nRecorrido por la tarde por bodegas de arquitectura contemporánea en la región de Maldonado.",
  },
  {
    date: "Día 11",
    title: "Regreso a Buenos Aires y Cena de Despedida",
    body: "Regreso en ferry o vuelo a Buenos Aires por la mañana. Tarde libre para exploración independiente por San Telmo o Palermo Soho.\n\nPor la noche, cena de despedida con asado argentino y espectáculo de tango en vivo.",
  },
  {
    date: "Día 12",
    title: "Salida de Buenos Aires",
    body: "Mañana de visita al MALBA (Museo de Arte Latinoamericano de Buenos Aires) diseñado por AFT Arquitectos.\n\nTraslado al Aeropuerto Internacional de Ezeiza para vuelos de regreso.",
  },
];

const ARGENTINA_DETAIL = {
  intro:
    "Un viaje arquitectónico de 12 días a ambos lados del Río de la Plata. Descubra los iconos brutalistas de Buenos Aires de Clorindo Testa, la Casa Curutchet de Le Corbusier (UNESCO), las bóvedas de ladrillo armado de Eladio Dieste en Uruguay y el museo MACA de Carlos Ott.",
  participants: "16 máx",
  highlightsTag: "Le Corbusier · Clorindo Testa · Eladio Dieste · Rafael Viñoly · Carlos Ott",
  program: ARGENTINA_PROGRAM,
  highlights: [
    "Facultad de Arquitectura, Diseño y Urbanismo, Montevideo",
    "Iglesia de Cristo Obrero – Eladio Dieste",
    "Casa Curutchet – Le Corbusier",
    "Casa-Taller para Artistas – Antonio Bonet",
    "Casa sobre el Arroyo – Amancio Williams y Delfina Gálvez Bunge",
  ],
  hotels: [],
  bookingConditions: ["Depósito de reserva: € 550", "Saldo 60 días antes de la salida"],
  cancellation: ["Se aplican condiciones de cancelación estándar para paquetes en Sudamérica."],
  included: [
    "11 noches de alojamiento en hoteles 4/5 estrellas con desayuno diario",
    "Billetes de hidrofoil Buquebus Buenos Aires–Colonia–Montevideo",
    "Guía arquitecto durante todas las excursiones y entradas a museos",
    "Permisos para Casa Curutchet y monumentos de Dieste",
    "Cena de despedida con asado argentino y noche de tango",
  ],
  notIncluded: ["Vuelos internacionales a Buenos Aires", "Gastos personales"],
  addons: [
    "Suplemento habitación individual · € 495",
    "Seguro · € 150",
    "eSim · € 65",
  ],
  addonsDetailed: [
    { id: "addon-single-room", name: "Suplemento habitación individual", price: 495, currency: "EUR", description: "Disponible hasta el 5 de nov. de 2026" },
    { id: "addon-insurance", name: "Seguro", price: 150, currency: "EUR", description: "Seguro de cancelación, médico y de equipaje" },
    { id: "addon-esim", name: "eSim", price: 65, currency: "EUR", description: "Datos de internet e-SIM" },
  ],
};

// Real scheduled open travel packages — source: artchitectourstravel.com
export const TRIPS: Trip[] = [
  {
    slug: "architecture-trip-to-argentinauruguay",
    destination: "Argentina + Uruguay",
    country: "Argentina · Uruguay",
    image: brasilia,
    month: "Noviembre",
    dates: "18 — 29 de noviembre de 2026",
    price: "€ 3.850",
    status: "Open",
    duration: "12 días",
    departures: [
      { tourId: "arg-01", date: "2026-11-18T00:00:00Z", returnDate: "2026-11-29T00:00:00Z", availableSlots: 16 },
    ],
    ...ARGENTINA_DETAIL,
  },
  {
    slug: "a-journey-through-moroccan-architecture-rabat-casablanca-marrakech",
    destination: "Casablanca y Rabat",
    country: "Marruecos",
    image: marrakech,
    month: "Diciembre",
    dates: "5 — 10 de diciembre de 2026",
    price: "€ 1.900",
    status: "Open",
    duration: "6 días",
    departures: [
      { tourId: "mor-01", date: "2026-12-05T00:00:00Z", returnDate: "2026-12-10T00:00:00Z", availableSlots: 16 },
    ],
    ...MOROCCO_DETAIL,
  },
  {
    slug: "architectural-trip-to-brazil",
    destination: "Viaje Arquitectónico a Brasil - Edición Especial Inhotim",
    country: "Brasil",
    image: brasilia,
    month: "Octubre",
    dates: "15 — 23 Octubre 2026",
    price: "€ 3.450",
    status: "Open",
    duration: "9 días",
    departures: [
      { tourId: "bra-01", date: "2026-10-15T00:00:00Z", returnDate: "2026-10-23T00:00:00Z", availableSlots: 16 }
    ],
    ...BRAZIL_DETAIL,
  },
  {
    slug: "brazilian-architecture-niemeyer",
    destination: "Arquitectura brasileña: Brasilia, São Paulo y Río de Janeiro",
    country: "Brasil",
    image: brasilia,
    month: "Fechas a petición",
    dates: "Fechas a petición",
    price: "A petición",
    status: "Open",
    duration: "9 días",
    departures: [],
    ...BRAZIL_DETAIL,
  },
  {
    slug: "japan",
    destination: "Japón",
    country: "Japón",
    image: tokyo,
    month: "Fechas a petición",
    dates: "Fechas a petición",
    price: "A petición",
    status: "Fechas a petición",
    duration: "12 días",
    departures: [],
    ...JAPAN_DETAIL,
  },
  {
    slug: "trip-architecture-south-of-france",
    destination: "Sur de Francia",
    country: "Francia",
    image: mexico,
    month: "Abril",
    dates: "20 — 24 de abril de 2027",
    price: "€ 1.400",
    status: "Open",
    duration: "5 días",
    departures: [
      { tourId: "fra-01", date: "2027-04-20T00:00:00Z", returnDate: "2027-04-24T00:00:00Z", availableSlots: 15 },
    ],
    ...SOUTH_FRANCE_DETAIL,
  },
  {
    slug: "architecture-trip-to-chicago",
    destination: "Chicago",
    country: "EE.UU.",
    image: chicago,
    month: "Mayo",
    dates: "8 — 15 de mayo de 2027",
    price: "€ 2.850",
    status: "Open",
    duration: "8 días",
    departures: [
      { tourId: "chi-01", date: "2027-05-08T00:00:00Z", returnDate: "2027-05-15T00:00:00Z", availableSlots: 20 },
    ],
    ...CHICAGO_DETAIL,
  },
  {
    slug: "architecture-trip-to-helsinki-alvar-aalto",
    destination: "Finlandia · Aalto",
    country: "Finlandia",
    image: copenhagen,
    month: "Junio",
    dates: "5 — 13 de junio de 2027",
    price: "€ 2.650",
    // Viaje con precio y fechas — Abierto. La ficha « Finland: Alvar Aalto » bajo petición es la del catálogo.
    status: "Open",
    duration: "9 días",
    departures: [
      { tourId: "bf0ea578-8b65-45df-8d54-06fd0c667659", date: "2026-08-22T00:00:00Z", returnDate: "2026-08-30T00:00:00Z", availableSlots: 11 },
      { tourId: "ecd7488b-0775-4f07-9646-8b9c68b4ee08", date: "2027-06-05T00:00:00Z", returnDate: "2027-06-13T00:00:00Z", availableSlots: 16 },
    ],
    ...FINLAND_DETAIL,
  },
  {
    slug: "architecture-trip-to-japan-2",
    destination: "Viaje de arquitectura a Japón: Tradición + Contemporáneo",
    country: "Japón",
    image: tokyo,
    month: "Marzo",
    dates: "17 — 28 Marzo 2027",
    price: "€ 3.850",
    status: "Open",
    duration: "12 días",
    departures: [
      { tourId: "a9a91735-a2e3-4fe7-9199-b73964559054", date: "2027-03-17T00:00:00Z", returnDate: "2027-03-28T00:00:00Z", availableSlots: 25 }
    ],
    ...JAPAN_DETAIL
  },
  {
    slug: "architecture-trip-to-japan-tradition-contemporary-copy",
    destination: "Japón · Tradición y Contemporáneo",
    country: "Japón",
    image: tokyo,
    month: "Marzo",
    dates: "17 — 28 de marzo de 2027",
    price: "€ 3.850",
    status: "Open",
    duration: "12 días",
    departures: [
      { tourId: "a9a91735-a2e3-4fe7-9199-b73964559054", date: "2027-03-17T00:00:00Z", returnDate: "2027-03-28T00:00:00Z", availableSlots: 25 },
    ],
    ...JAPAN_DETAIL,
  },

  // Non-scheduled legacy catalog trips
  { slug: "chicago", destination: "Chicago", country: "EE.UU.", image: chicago, month: "—", dates: "Fechas a petición", price: "A petición", status: "Completed", duration: "8 días", departures: [], ...CHICAGO_DETAIL },
  { slug: "china", destination: "China", country: "China", image: tokyo, month: "—", dates: "Fechas a petición", price: "€ 4.750", status: "Completed", duration: "14 días", departures: [], ...CHINA_DETAIL },
  { slug: "barcelona-uia", destination: "Barcelona · UIA", country: "España", image: barcelona, month: "—", dates: "Fechas a petición", price: "€ 1.900", status: "Completed", duration: "6 días", departures: [], ...BARCELONA_DETAIL },
  { slug: "milan-salone", destination: "Milán · Salone", country: "Italia", image: porto, month: "—", dates: "Fechas a petición", price: "€ 850", status: "Completed", duration: "4 días", departures: [], ...MILAN_DETAIL },
  { slug: "seattle-vancouver", destination: "Seattle y Vancouver", country: "EE.UU. · Canadá", image: chicago, month: "—", dates: "Fechas a petición", price: "A petición", status: "Completed", duration: "9 días", departures: [], ...SEATTLE_VANCOUVER_DETAIL },
  { slug: "andalusia", destination: "Andalucía", country: "España", image: barcelona, month: "—", dates: "Fechas a petición", price: "A petición", status: "Completed", duration: "6 días", departures: [], ...ANDALUSIA_DETAIL },
  { slug: "venice-2025", destination: "Venecia Bienal", country: "Italia", image: porto, month: "—", dates: "Fechas a petición", price: "A petición", status: "Completed", duration: "4 días", departures: [], ...VENICE_BIENNALE_DETAIL },
  { slug: "venice-2024", destination: "Venecia · Arte", country: "Italia", image: porto, month: "—", dates: "Fechas a petición", price: "A petición", status: "Completed", duration: "4 días", departures: [], ...VENICE_ARTE_DETAIL },
  { slug: "milan-2024", destination: "Milán · Diseño", country: "Italia", image: tokyo, month: "—", dates: "Fechas a petición", price: "A petición", status: "Completed", duration: "4 días", departures: [], ...MILAN_DESIGN_DETAIL },
  { slug: "oslo", destination: "Oslo", country: "Noruega", image: copenhagen, month: "—", dates: "Fechas a petición", price: "A petición", status: "Completed", duration: "5 días", departures: [], ...OSLO_DETAIL },
  { slug: "qatar-emirates", destination: "Catar y Emiratos", country: "Oriente Medio", image: marrakech, month: "—", dates: "Fechas a petición", price: "A petición", status: "Completed", duration: "7 días", departures: [], ...QATAR_EMIRATES_DETAIL },
  { slug: "venice-workshop", destination: "Venecia · Taller", country: "Italia", image: mexico, month: "—", dates: "Fechas a petición", price: "A petición", status: "Completed", duration: "5 días", departures: [], ...VENICE_WORKSHOP_DETAIL },
  { slug: "copenhagen-study", destination: "Copenhague · Estudio", country: "Dinamarca", image: chicago, month: "—", dates: "Fechas a petición", price: "A petición", status: "Completed", duration: "5 días", departures: [], ...COPENHAGEN_STUDY_DETAIL },
];

export function getTrip(slug: string) {
  if (!slug) return undefined;
  const s = slug.toLowerCase().trim();
  const clean = s.replace(/^\/?(trips\/)?/, "");

  // 1. Exact match on slug
  const exact = TRIPS.find((t) => t.slug.toLowerCase() === s || t.slug.toLowerCase() === clean);
  if (exact) return exact;

  // 2. Disambiguated matches
  if (clean.includes("inhotim") || clean.includes("architectural-trip-to-brazil")) {
    const brazilInhotim = TRIPS.find((t) => t.slug === "architectural-trip-to-brazil");
    if (brazilInhotim) return brazilInhotim;
  }
  if (clean.includes("niemeyer") || clean.includes("brazilian-architecture")) {
    const niemeyer = TRIPS.find((t) => t.slug === "brazilian-architecture-niemeyer");
    if (niemeyer) return niemeyer;
  }

  // 3. Prefix match
  return TRIPS.find(
    (t) =>
      clean.startsWith(t.slug) ||
      t.slug.startsWith(clean)
  );
}
