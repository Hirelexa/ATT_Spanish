import type { Trip } from "@/components/site/TripCard";
import { CATALOG_SLUG_TO_REGION } from "@/lib/api";
import { tripKind } from "@/components/site/TripCard";
import { normalizeContinent } from "@/lib/regions";

/**
 * Trip searcher (client request, Nov 2026): a visitor types a city or a
 * country; we show the trips that go there, and when the destination is not
 * in our catalogue we recommend similar trips (same country, then same
 * region). A small gazetteer maps cities/countries to a country and to one of
 * the five catalogue regions, so "Kyoto" finds the Japan trips and "Lisbon"
 * (no trip yet) suggests the other Mediterranean trips.
 */

const EU = "European Architecture";
const MED = "Mediterranean-European Architecture";
const AM = "America";
const AS = "Asia and Oceania";
const AF = "Africa and Middle East";

// country | region | aliases (comma separated)
const COUNTRIES = `
Finland|${EU}|suomi,finlandia,finlande,finnish,finlandes,finlandais
Sweden|${EU}|sverige,suecia,suede,suecia,swedish,sueco,suedois
Denmark|${EU}|danmark,dinamarca,danemark,danish,danes,danois
Norway|${EU}|norge,noruega,norvege,norwegian,noruego,norvegien
Iceland|${EU}|islandia,islande
Netherlands|${EU}|holland,the netherlands,dutch,paises bajos,pays-bas,paisos baixos,neerlandes,neerlandais,holanda,hollande
Belgium|${EU}|belgique,belgica,belgian,belga,belge
Luxembourg|${EU}|
Germany|${EU}|deutschland,alemania,allemagne,alemanya,german,aleman,allemand
Austria|${EU}|osterreich,autriche,austrian,austriaco,autrichien
Switzerland|${EU}|suisse,schweiz,suiza,suissa,swiss,suizo,suisse
France|${EU}|francia,franca,french,frances,francais
United Kingdom|${EU}|uk,england,scotland,wales,great britain,britain,reino unido,regne unit,royaume uni,british,britanico,britannique,inglaterra,angleterre,anglaterra,escocia,ecosse,english,scottish
Ireland|${EU}|irlanda
Poland|${EU}|polska,polonia,pologne,polish,polaco,polonais
Czech Republic|${EU}|czechia,republica checa,republique tcheque,chequia,tchequie,czech
Hungary|${EU}|hungria,hongrie,hungarian,hungaro,hongrois
Estonia|${EU}|
Latvia|${EU}|
Lithuania|${EU}|
Russia|${EU}|rusia,russie,russian,ruso,russe
Spain|${MED}|espana,espagne,catalonia,catalunya,espanya,spanish,espanol,espagnol
Portugal|${MED}|portuguese,portugues,portugais
Italy|${MED}|italia,italie,italian,italiano,italien
Greece|${MED}|grecia,grece,grecia,greek,griego,grec
Malta|${MED}|
Croatia|${MED}|
Slovenia|${MED}|
Cyprus|${MED}|
Turkey|${MED}|turkiye,turquia,turquie,turkish,turco,turc
United States|${AM}|usa,us,united states of america,estados unidos,estats units,etats unis,eeuu,ee uu,american,americano,americain
Canada|${AM}|canadian,canadiense,canadien
Mexico|${AM}|mexic,mexique,mexican,mexicano,mexicain
Cuba|${AM}|
Brazil|${AM}|brasil,bresil,brazilian,brasileno,bresilien
Argentina|${AM}|argentine,argentinian,argentino
Uruguay|${AM}|
Chile|${AM}|chili,chilean,chileno,chilien
Peru|${AM}|perou,peruvian,peruano,peruvien
Colombia|${AM}|colombie,colombian,colombiano
Ecuador|${AM}|
Bolivia|${AM}|
Paraguay|${AM}|
Venezuela|${AM}|
Costa Rica|${AM}|
Panama|${AM}|
Guatemala|${AM}|
Japan|${AS}|japon,nippon,japo,japanese,japones,japonais
China|${AS}|xina,chine,chinese,chino,chinois
Hong Kong|${AS}|
Taiwan|${AS}|
South Korea|${AS}|korea,corea,corea del sud,corea del sur,coree du sud,coree,korean,coreano,coreen
India|${AS}|inde,indian,indio,indien
Sri Lanka|${AS}|
Nepal|${AS}|
Bangladesh|${AS}|
Singapore|${AS}|singapur,singapour
Indonesia|${AS}|indonesie,indonesian
Malaysia|${AS}|
Thailand|${AS}|tailandia,thailande,thai
Vietnam|${AS}|viet nam
Cambodia|${AS}|camboya,cambodge
Philippines|${AS}|
Australia|${AS}|australie,australian,australiano,australien
New Zealand|${AS}|nueva zelanda,nouvelle zelande
Morocco|${AF}|maroc,marruecos,marroc,moroccan,marroqui,marocain
Egypt|${AF}|egipto,egypte,egyptian,egipcio,egyptien
Tunisia|${AF}|
Algeria|${AF}|
South Africa|${AF}|sudafrica,afrique du sud,south african
Kenya|${AF}|
Tanzania|${AF}|
Senegal|${AF}|
Ethiopia|${AF}|
Ghana|${AF}|
Nigeria|${AF}|
United Arab Emirates|${AF}|uae,emirates,emiratos,emirats arabes unis,emiratos arabes unidos
Qatar|${AF}|
Saudi Arabia|${AF}|arabia saudi,arabia saudita,arabie saoudite
Oman|${AF}|
Jordan|${AF}|jordania,jordanie
Israel|${AF}|
Lebanon|${AF}|
Iran|${AF}|persia
Kuwait|${AF}|
Bahrain|${AF}|
`;

// city: country
const CITIES = `
helsinki,helsinky,helsingfors,espoo,jyvaskyla,seinajoki,turku,tampere,rovaniemi,muuratsalo:Finland
stockholm,estocolmo,gothenburg,goteborg,malmo:Sweden
copenhagen,copenhague,copenhaguen,kobenhavn,aarhus,humlebaek,louisiana:Denmark
oslo,bergen,stavanger:Norway
reykjavik:Iceland
amsterdam,rotterdam,utrecht,the hague,eindhoven,delft,groningen:Netherlands
brussels,bruselas,bruxelles,brussel·les,antwerp,amberes,anvers,ghent,gante,gand,bruges,brujas,liege:Belgium
berlin,munich,munchen,munic,hamburg,hamburgo,hambourg,frankfurt,francfort,cologne,colonia,koln,stuttgart,dessau,weimar,dusseldorf,leipzig,dresden,essen,weil am rhein,vitra:Germany
vienna,viena,vienne,wien,salzburg,salzburgo,innsbruck,graz:Austria
zurich,basel,basilea,bale,geneva,ginebra,geneve,lausanne,lausana,bern,berna,berne,lucerne,lucerna,luzern,vals,chur,lugano,mendrisio:Switzerland
paris,lyon,marseille,nice,bordeaux,lille,nantes,toulouse,montpellier,strasbourg,arles,firminy,ronchamp,poissy,eveux,la tourette,cannes,aix-en-provence,avignon:France
london,londres,manchester,liverpool,birmingham,edinburgh,glasgow,oxford,cambridge,bath:United Kingdom
dublin,cork:Ireland
warsaw,varsovia,varsovie,krakow,cracovia,cracovie,gdansk,wroclaw:Poland
prague,praga,praha,brno:Czech Republic
budapest:Hungary
tallinn:Estonia
riga:Latvia
vilnius:Lithuania
moscow,moscu,moscou,saint petersburg,st petersburg,san petersburgo,saint petersbourg:Russia
barcelona,barcelone,madrid,seville,sevilla,seville,granada,cordoba,malaga,valencia,bilbao,san sebastian,donostia,girona,toledo,santiago de compostela,salamanca,palma,mallorca,ibiza,menorca,cadiz,zaragoza,andalusia,andalucia,andalousie:Spain
lisbon,lisboa,lisbonne,porto,oporto,coimbra,braga,evora,faro,algarve:Portugal
rome,roma,milan,milano,milà,venice,venezia,venecia,venise,florence,firenze,florencia,turin,torino,naples,napoli,napoles,bologna,verona,genoa,genova,como,palermo,siena,matera:Italy
athens,atenas,athenes,thessaloniki,santorini,mykonos,crete:Greece
valletta:Malta
dubrovnik,split,zagreb:Croatia
ljubljana:Slovenia
istanbul,ankara,izmir,cappadocia:Turkey
new york,nueva york,nyc,manhattan,brooklyn,chicago,los angeles,san francisco,seattle,boston,washington,miami,philadelphia,houston,dallas,detroit,phoenix,las vegas,new orleans,pittsburgh,fallingwater,taliesin,palm springs,san diego,portland,minneapolis,columbus:United States
vancouver,toronto,montreal,quebec,ottawa,calgary:Canada
mexico city,ciudad de mexico,mexico df,guadalajara,oaxaca,merida,monterrey,cancun,puebla:Mexico
havana,la habana:Cuba
sao paulo,rio de janeiro,rio,brasilia,belo horizonte,inhotim,salvador,curitiba,porto alegre,recife:Brazil
buenos aires,cordoba argentina,rosario,mendoza,la plata:Argentina
montevideo,punta del este,colonia:Uruguay
santiago,valparaiso,patagonia,atacama:Chile
lima,cusco,cuzco,machu picchu,arequipa:Peru
bogota,medellin,cartagena:Colombia
quito:Ecuador
tokyo,tokio,kyoto,kioto,osaka,naoshima,kanazawa,hiroshima,nara,karuizawa,takamatsu,yokohama,kobe,sapporo,teshima:Japan
beijing,pekin,pequin,shanghai,shanghái,shenzhen,guangzhou,chengdu,xian,hangzhou,suzhou,nanjing:China
hong kong:Hong Kong
taipei:Taiwan
seoul,seul,busan:South Korea
delhi,new delhi,mumbai,bombay,chandigarh,ahmedabad,jaipur,agra,bangalore,kolkata,chennai,varanasi,udaipur:India
colombo:Sri Lanka
kathmandu:Nepal
dhaka:Bangladesh
singapore:Singapore
jakarta,bali,yogyakarta,batavia:Indonesia
kuala lumpur:Malaysia
bangkok,chiang mai:Thailand
hanoi,ho chi minh,saigon:Vietnam
siem reap,angkor,phnom penh:Cambodia
manila:Philippines
sydney,melbourne,brisbane,perth,canberra,adelaide:Australia
auckland,wellington,christchurch:New Zealand
marrakech,marrakesh,marraquech,casablanca,rabat,fez,fes,tangier,tanger,chefchaouen,essaouira:Morocco
cairo,le caire,el cairo,alexandria,alejandria,alexandrie,luxor,aswan:Egypt
tunis:Tunisia
cape town,ciudad del cabo,le cap,johannesburg,durban:South Africa
nairobi:Kenya
dakar:Senegal
dubai,abu dhabi,sharjah:United Arab Emirates
doha:Qatar
riyadh,jeddah,alula:Saudi Arabia
muscat:Oman
amman,petra:Jordan
tel aviv,jerusalem:Israel
beirut:Lebanon
tehran,isfahan,shiraz:Iran
`;

export function normalizeText(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

type Place = { country: string; region: string; matchedName: string; isCity: boolean };

const COUNTRY_REGION = new Map<string, string>();
const PLACE_INDEX = new Map<string, Place>();

for (const line of COUNTRIES.trim().split("\n")) {
  const [country, region, aliases] = line.split("|");
  COUNTRY_REGION.set(country, region);
  for (const name of [country, ...(aliases ? aliases.split(",") : [])]) {
    PLACE_INDEX.set(normalizeText(name), { country, region, matchedName: country, isCity: false });
  }
}
for (const line of CITIES.trim().split("\n")) {
  const [cities, country] = line.split(":");
  const region = COUNTRY_REGION.get(country) ?? "";
  for (const city of cities.split(",")) {
    const key = normalizeText(city);
    if (!PLACE_INDEX.has(key)) {
      PLACE_INDEX.set(key, { country, region, matchedName: city.trim(), isCity: true });
    }
  }
}

/** Resolves free text ("kyoto", "Lisboa", "trip to Japan") to a known place. */
export function resolvePlace(query: string): Place | null {
  const q = normalizeText(query);
  if (!q) return null;
  const exact = PLACE_INDEX.get(q);
  if (exact) return exact;
  // Longest known place name contained in the query ("architecture in kyoto").
  let best: [string, Place] | null = null;
  for (const entry of PLACE_INDEX) {
    const [key] = entry;
    if (key.length < 3) continue;
    if (new RegExp(`(^| )${key}( |$)`).test(q) && (!best || key.length > best[0].length)) {
      best = entry;
    }
  }
  return best ? best[1] : null;
}

/** Catalogue region of a trip ("European Architecture", "America", …). */
export function tripRegion(trip: Trip): string {
  return CATALOG_SLUG_TO_REGION.get(trip.slug) ?? normalizeContinent(trip.continent);
}

function tripText(trip: Trip): string {
  return normalizeText(
    [
      trip.destination,
      trip.country,
      trip.slug.replace(/-/g, " "),
      trip.intro ?? "",
      trip.searchText ?? "",
      ...(trip.program ?? []).map((d) => `${d.title} ${d.body}`),
      ...(trip.highlights ?? []),
    ].join(" "),
  );
}

const countriesCache = new WeakMap<Trip, string[]>();

function tripCountries(trip: Trip): string[] {
  const cached = countriesCache.get(trip);
  if (cached) return cached;
  const text = normalizeText(`${trip.destination} ${trip.country} ${trip.slug.replace(/-/g, " ")}`);
  const found = new Set<string>();
  for (const [key, place] of PLACE_INDEX) {
    if (key.length < 3) continue;
    if (new RegExp(`(^| )${key}( |$)`).test(text)) found.add(place.country);
  }
  const list = [...found];
  countriesCache.set(trip, list);
  return list;
}

function isPast(trip: Trip): boolean {
  return tripKind(trip) === "past";
}

/** Open (dated) trips first, then catalogue trips; past trips last. */
function rank(trip: Trip): number {
  const kind = tripKind(trip);
  return kind === "open" ? 0 : kind === "catalogue" ? 1 : 2;
}

/**
 * How well a trip matches the searched place (lower = better): the trip's own
 * country / title is the place (0), the place is in its title or slug (1),
 * or it only appears in the programme text (2). Exact matches rank first.
 */
function matchStrength(trip: Trip, q: string, place: Place | null): number {
  const country = normalizeText(trip.country || "");
  const title = normalizeText(`${trip.destination} ${trip.slug.replace(/-/g, " ")}`);
  if (place) {
    const name = normalizeText(place.matchedName);
    if (
      !place.isCity &&
      (country === normalizeText(place.country) || tripCountries(trip).includes(place.country))
    )
      return 0;
    if (place.isCity && (country === name || new RegExp(`(^| )${name}( |$)`).test(title))) return 0;
    if (new RegExp(`(^| )${name}( |$)`).test(title)) return 1;
  }
  if (q && new RegExp(`(^| )${q}`).test(title)) return 1;
  return 2;
}

export type TripSearchResult = {
  query: string;
  place: Place | null;
  /** Trips that go to the searched destination. */
  matches: Trip[];
  /** Similar trips when nothing goes there (same country, then same region). */
  suggestions: Trip[];
  /** Why the suggestions were picked. */
  suggestionBasis: "country" | "region" | "featured" | null;
};

export function searchTrips(trips: Trip[], query: string, maxSuggestions = 4): TripSearchResult {
  const q = normalizeText(query);
  const place = resolvePlace(query);
  const empty: TripSearchResult = {
    query,
    place,
    matches: [],
    suggestions: [],
    suggestionBasis: null,
  };
  if (!q) return empty;

  const words = q.split(" ").filter((w) => w.length > 1);
  const byRank = (a: Trip, b: Trip) => rank(a) - rank(b);

  // A country search matches every trip in that country. A city search matches
  // the trips whose itinerary mentions it; trips that only share the country are
  // offered as "similar trips" instead — except for list payloads without
  // itinerary places (older backend), where the country is the best signal.
  const matches = trips
    .filter((t) => {
      const text = tripText(t);
      if (words.length > 0 && words.every((w) => text.includes(w))) return true;
      if (!place || !tripCountries(t).includes(place.country)) return false;
      return !place.isCity || !t.searchText;
    })
    .map((t) => ({ t, strength: matchStrength(t, q, place) }))
    .sort((a, b) => a.strength - b.strength || byRank(a.t, b.t))
    .map((x) => x.t);
  if (matches.length > 0) return { ...empty, matches };

  const live = trips.filter((t) => !isPast(t));
  if (place) {
    const sameCountry = live.filter((t) => tripCountries(t).includes(place.country)).sort(byRank);
    if (sameCountry.length > 0) {
      return {
        ...empty,
        suggestions: sameCountry.slice(0, maxSuggestions),
        suggestionBasis: "country",
      };
    }
    const sameRegion = live.filter((t) => tripRegion(t) === place.region).sort(byRank);
    if (sameRegion.length > 0) {
      return {
        ...empty,
        suggestions: sameRegion.slice(0, maxSuggestions),
        suggestionBasis: "region",
      };
    }
  }
  return {
    ...empty,
    suggestions: [...live].sort(byRank).slice(0, maxSuggestions),
    suggestionBasis: "featured",
  };
}

export type SearchSuggestion =
  | { type: "place"; label: string; country: string; isCity: boolean; count: number }
  | { type: "trip"; trip: Trip };

/**
 * Autocomplete while typing (client 02/11 #5): destinations whose name starts
 * with what was typed (in any of the site languages, e.g. "Japó" → Japan) and
 * the best matching trips. Places with trips come first.
 */
export function suggest(trips: Trip[], query: string, max = 8): SearchSuggestion[] {
  const q = normalizeText(query);
  if (q.length < 2) return [];
  const seen = new Set<string>();
  const places: { label: string; place: Place; count: number }[] = [];
  for (const [key, place] of PLACE_INDEX) {
    if (!key.startsWith(q)) continue;
    const id = `${place.isCity ? "c" : "k"}:${place.matchedName}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const count = trips.filter(
      (t) => !isPast(t) && tripCountries(t).includes(place.country),
    ).length;
    const label = place.isCity
      ? `${place.matchedName.replace(/(^|\s)(\S)/g, (_, sp: string, c: string) => sp + c.toUpperCase())}, ${place.country}`
      : place.country;
    places.push({ label, place, count });
  }
  places.sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  const tripHits = searchTrips(trips, query)
    .matches.filter((t) => !isPast(t))
    .slice(0, 5);
  const out: SearchSuggestion[] = [
    ...places.slice(0, 4).map((p) => ({
      type: "place" as const,
      label: p.label,
      country: p.place.country,
      isCity: p.place.isCity,
      count: p.count,
    })),
    ...tripHits.map((trip) => ({ type: "trip" as const, trip })),
  ];
  return out.slice(0, max);
}
