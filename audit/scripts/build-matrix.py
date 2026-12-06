"""
Builds audit/MIGRATION-MATRIX.csv — the old artchitectourstravel.com URL inventory
(Yoast sitemaps, 6 Nov 2026) mapped to the new trips website.

Inputs (fetched on 6 Nov 2026, not committed):
  titles.json  {old_url: {status, title, ...}} from the live old site
  trips.json   GET /we-travel/api/v1/public/tours?limit=2000&site=trip

Usage: python -I audit/scripts/build-matrix.py titles.json trips.json audit/MIGRATION-MATRIX.csv
Then:  node audit/scripts/gen-redirects.mjs   (writes src/lib/redirects.generated.ts)

Match types:
  exact            same content, same or equivalent URL
  inferred         same subject, mapping deduced from titles/slugs — confirm with the owner
  fallback-review  no equivalent; closest relevant hub — business decision needed
  gone-proposed    e-commerce/theme leftovers without equivalent -> 410
  retained         URL unchanged (200)
"""
import collections
import csv
import json
import sys

titles = json.load(open(sys.argv[1], encoding="utf-8"))
api = {i["slug"] for i in json.load(open(sys.argv[2], encoding="utf-8"))["data"]}
OUT = sys.argv[3]


def T(slug):
    return f"/trips/{slug}"


JAPAN = "architecture-trip-to-japan-tradition-contemporary-copy"
MILAN = "milan-salone-del-mobile-2026-copy"
D = {}


def add(path, target, match, note=""):
    D[path] = (target, match, note)


add("/", "/", "retained", "Home stays at the root (200)")
add("/architecture-trips-tourism-discover-best-cities-getaways/", "/", "exact",
    "Old home page slug (parent of attachment pages)")

for slug in [
    "french-architecture-firminy-le-corbusier-jean-nouvel", "dutch-architecture",
    "contemporary-architecture-london-olympics", "switzerland-architecture-peter-zumthor",
    "german-architecture-mies-van-der-rohe-bauhaus", "architecture-of-france", "italian-architecture",
    "mexican-architecture-luis-barragan", "spanish-architecture-catalan-modernism",
    "portuguese-architecture-of-light-alvaro-siza", "new-york-architecture", "greek-architecture",
    "peru-architecture", "ancient-indian-architecture-chandigarh-le-corbusier",
    "modern-japanese-architecture-metabolism-tadao-ando-toyoo-ito", "dubai-abu-dhabi-architecture-buildings",
    "brazilian-architecture-niemeyer", "chinese-architecture", "basel-architecture-ronchamp-le-corbusier",
    "chile-architecture-landscape", "swedish-danish-architecture", "cultural-activities",
]:
    add(f"/{slug}/", T(slug), "exact", "Same trip, same slug")

for slug in [
    "architecture-trip-to-dubai-and-abu-dhabi", "architecture-trip-to-oslo-norway",
    "architecture-trip-to-andalusia-an-architecture-of-the-senses", "venice-art-biennale-architecture-2024",
    "architecture-trip-andalusia", "architectural-trip-to-seattle-and-vancouver", "venice-biennale-architecture-2025",
    "study-trip-to-copenhagen-2023", "workshop-for-architectours-in-venice-2023",
    "professional-architectural-trip-to-barcelona-uia-congress-special-architectural-tours",
    "milan-salone-del-mobile", "architecture-trip-to-argentinauruguay", "architectural-trip-to-brazil",
    "architecture-trip-to-helsinki-alvar-aalto", "trip-architecture-south-of-france",
    "a-journey-through-moroccan-architecture-rabat-casablanca-marrakech", "architecture-trip-to-chicago",
]:
    add(f"/tour/{slug}/", T(slug), "exact", "Same trip, same slug (old /tour/ prefix)")

add("/tour/architecture-trip-to-japan-2/", T(JAPAN), "inferred",
    "Japan 'traditional modernity' = current Japan 'Tradition + Contemporary' trip")
add("/tour/architecture-trip-to-china-heritage-modernity/", T("chinese-architecture"), "inferred",
    "Only China trip in the catalogue")
add("/tour/trip-of-architecture-and-design-milan/", T("italian-architecture"), "inferred",
    "Milan Architecture & Design 2024 (past edition) -> Italian architecture trip (Milan included)")
add("/alvar-aalto-architecture/", T("architecture-trip-to-helsinki-alvar-aalto"), "inferred", "Finland / Alvar Aalto")
add("/chicago-architecture-frank-lloyd-wright-mies-van-der-rohe/", T("architecture-trip-to-chicago"), "inferred",
    "Chicago / F. L. Wright / Mies")
add("/modernism-mackintosh/", T("glasgow"), "inferred", "Mackintosh modernism = Glasgow & Edinburgh trip")
add("/mediterranean-and-european-architecture/glasgow/", T("glasgow"), "exact", "Glasgow & Edinburgh trip")
add("/architecture-trip-japan/", T(JAPAN), "inferred", "Japan March 2020 edition -> current Japan trip")
add("/barcelona-modernism/", T("spanish-architecture-catalan-modernism"), "inferred", "Barcelona modernism / Gaudi")
add("/catalan-architecture-gaudi-colonia-guell/", T("spanish-architecture-catalan-modernism"), "inferred",
    "Catalan architecture / Gaudi")

for p in [
    "bilbao-architecture", "madrid-architecture", "pamplona-architecture", "santiago-de-compostela-architecture",
    "urban-architecture", "urban-architecture/22-district-barcelona", "urban-architecture/barcelona-architecture",
    "urban-architecture/madrid-architecture-2", "urban-architecture/madrid-architecture-and-urbanism",
    "urban-architecture/madrid-interior-and-design", "urban-architecture/pamplona-architecture-and-san-fermines",
    "urban-architecture/seville-architectural-heritage", "urban-architecture/seville-contemporary-architecture",
]:
    add(f"/cultural-activities/{p}/", T("cultural-activities"), "inferred",
        "Spanish city getaway -> Cultural activities (Spain)")

for p in ["", "wine-trip-la-garrotxa/", "wine-trip-la-rioja/", "wine-trip-tarragona/"]:
    add(f"/winery-architecture/{p}", T("cultural-activities"), "fallback-review",
        "No winery trip in the new catalogue; closest Spanish activities page - confirm or create a page")
add("/viaje-arquitectura-sur-de-europa/", "/destinations/mediterranean-european-architecture", "fallback-review",
    "'Sur de Europa' (Spanish) -> Mediterranean region hub")

add("/european-architecture/", "/destinations/european-architecture", "exact", "Region hub")
add("/mediterranean-and-european-architecture/", "/destinations/mediterranean-european-architecture", "exact",
    "Region hub")
add("/american-architecture/", "/destinations/america", "exact", "Region hub")
add("/asian-architecture/", "/destinations/asia-and-oceania", "exact", "Region hub")
add("/african-middle-eastern-architecture/", "/destinations/africa-and-middle-east", "exact", "Region hub")
add("/architecture-trips/", "/trips", "exact", "Trip catalogue")
add("/architecture-trip/", "/trips", "inferred", "Generic 'architecture trip for professionals' page -> catalogue")
add("/tourcat/world/", "/destinations", "exact", "All destinations")
add("/tourcat/next-departures/", "/trips/next-departures", "exact", "Next departures")
add("/architecture-travel-services/next-departures/", "/trips/next-departures", "exact", "Next departures")
add("/tourtag/architecture-trip/", "/trips", "exact", "Tag archive -> catalogue")
add("/tourtag/dubai/", T("architecture-trip-to-dubai-and-abu-dhabi"), "inferred", "Tag archive with a single trip")
add("/tourtag/milan/", T(MILAN), "inferred", "Tag archive -> current Milan trip")
add("/tourtag/discover-the-best-italian-architecture-and-design-of-the-xx-and-xxi-centuries-from-october-31st-to-november-3rd-2024/",
    T("italian-architecture"), "inferred", "2024 Milan tag")
for p in ["norway", "norweigian-architecture", "oslo"]:
    add(f"/tourtag/{p}/", T("architecture-trip-to-oslo-norway"), "inferred", "Tag archive with a single trip")

add("/architecture-travel-services/", "/services", "exact", "Travel services")
add("/architecture-travel-services/educational-trip/", "/services?service=group-trips", "exact",
    "Student / educational trips")
add("/architecture-travel-services/student-trips/", "/services?service=group-trips", "exact", "Student trips")
add("/architecture-travel-services/group-travel/", "/services", "inferred", "Group travel of all kinds -> services")
add("/architecture-travel-services/tailor-made-travel-trips/", "/services?service=custom-itineraries", "exact",
    "Tailor-made trips")
add("/exclusive-trips-agency/", "/services?service=custom-itineraries", "inferred", "Exclusive tailor-made trips")
add("/architecture-seminar-conference/", "/services?service=corporate", "inferred",
    "Professional seminars are part of the corporate service")
add("/about-us/", "/about", "exact", "About")
add("/clients/", "/about", "inferred", "Client list lives in About")
add("/contact-us/", "/contact", "exact", "Contact")
add("/contact-us/company/", "/contact", "inferred", "Company contact form")
add("/newsletter/", "/contact#newsletter", "exact", "Newsletter section")
# Client 02/12 §1.3: the Passport comes with Club membership (no separate form).
add("/passport-artchitectours/", "/club#join", "exact", "Passport = Club benefit: Club membership form")
for p in ["corporate-social-responsability", "co2-footprint", "unicef-pymes-amigas"]:
    add(f"/{p}/", "/about#csr", "exact", "CSR section")
add("/faqs/", "/#faq", "exact", "FAQ section on the home page")
add("/legal-note/", "tours:/legal-note", "fallback-review",
    "No legal page on the trips site; the company legal note lives on the tours site - confirm or publish one here")
add("/booking-conditions/", "tours:/legal-note", "fallback-review",
    "General booking conditions are not published on the new site (trip-specific conditions are on each trip)")
add("/my-account/", "/login", "exact", "Customer account")
for p in ["shop/", "cart/", "checkout/", "product/payment-gateway/", "thank-you/", "galleries/gallery/",
          "galleries/single-tour-gallery/"]:
    add(f"/{p}", "410", "gone-proposed", "WooCommerce / theme leftover without content equivalent")

REG = {
    "registration-form-brazil-2023": "architectural-trip-to-brazil",
    "registration-form-japan-architecture-trip-2023": JAPAN,
    "registration-form-trip-japan-2024": JAPAN,
    "registration-form-trip-japan-september-2023": JAPAN,
    "registration-form-trip-japan": JAPAN,
    "registration-form-milan-salone-del-mobile": MILAN,
    "registration-form-trip-to-milan-salone-del-mobile-2024": MILAN,
    "registration-form-trip-to-milan-2023": MILAN,
    "registration-form-trip-milan-architecture-design": "italian-architecture",
    "registration-form-study-trip-copenhagen-2023": "study-trip-to-copenhagen-2023",
    "registration-form-trip-chicago-2025": "architecture-trip-to-chicago",
    "registration-form-trip-to-chicago": "architecture-trip-to-chicago",
    "registration-form-trip-morocco-2024": "a-journey-through-moroccan-architecture-rabat-casablanca-marrakech",
    "registration-form-trip-to-andalusia-seville-cadiz": "architecture-trip-andalusia",
    "registration-form-trip-to-finland": "architecture-trip-to-helsinki-alvar-aalto",
    "registration-form-trip-to-helsinki": "architecture-trip-to-helsinki-alvar-aalto",
    "trip-to-finland-waiting-list": "architecture-trip-to-helsinki-alvar-aalto",
    "registration-form-trip-to-oslo-july-2024": "architecture-trip-to-oslo-norway",
    "registration-form-trip-to-qatar-and-emirates-2023": "architecture-trip-to-dubai-and-abu-dhabi",
    "registration-form-workshop-biennale-venice-2023": "workshop-for-architectours-in-venice-2023",
    "registration-form-workshop-professionals-venice-september-2023": "workshop-for-architectours-in-venice-2023",
}
for k, v in REG.items():
    add(f"/{k}/", T(v), "inferred", "Registration form -> the trip it belonged to")
add("/registration-from-trip-to-south-africa-2024/", "/destinations/africa-and-middle-east", "fallback-review",
    "No South Africa trip in the catalogue -> region hub")

GAL = {
    "architecture-trip-to-dubai-expo-and-abu-dhabi-2022": T("architecture-trip-to-dubai-and-abu-dhabi"),
    "dubai": T("architecture-trip-to-dubai-and-abu-dhabi"),
    "architecture-trip-to-finland-following-the-footsteps-of-alvar-aalto-father-of-organic-architecture":
        T("architecture-trip-to-helsinki-alvar-aalto"),
    "japan-2020": T(JAPAN),
    "barcelona-saint-aderia": T("cultural-activities"),
    "bodegas1": T("cultural-activities"),
    "bodegas3": T("cultural-activities"),
    "guggenheims-museum-celebration-trip": T("cultural-activities"),
    "trip-to-tbilisi-and-baku": "/trips",
}
for k, v in GAL.items():
    add(f"/galleries/{k}/", v, "fallback-review" if v in ("/trips", T("cultural-activities")) else "inferred",
        "Photo gallery of a trip")
for p in ["trip-to-japan-march-2020", "trip-to-japan-march-2020-2", "trip-to-japan-march-2020-3",
          "trip-to-japan-march-2020-4"]:
    add(f"/testimonials/{p}/", "/about#reviews", "inferred", "Testimonial -> reviews section")

old = ["/" + u.split("artchitectourstravel.com/", 1)[1] for u in titles]
missing = [o for o in old if o not in D]
print("old URLs:", len(old), "mapped:", len([o for o in old if o in D]), "missing:", missing)
bad = [(k, v[0]) for k, v in D.items() if v[0].startswith("/trips/") and v[0] != "/trips/next-departures" and v[0].split("/")[2].split("#")[0] not in api]
print("trip targets not in the public API:", bad)
if missing or bad:
    sys.exit(1)

rows = []
for k in sorted(D):
    t, m, n = D[k]
    info = titles.get("https://artchitectourstravel.com" + k, {})
    rows.append({
        "old_url": "https://artchitectourstravel.com" + k,
        "old_path": k,
        "old_title": info.get("title", ""),
        "old_status_2026_11_06": info.get("status", ""),
        "new_target": t,
        "http": "410" if t == "410" else ("200" if m == "retained" else "301"),
        "match": m,
        "note": n,
    })
with open(OUT, "w", encoding="utf-8", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
    w.writeheader()
    w.writerows(rows)
print(len(rows), "rows", dict(collections.Counter(r["match"] for r in rows)))
