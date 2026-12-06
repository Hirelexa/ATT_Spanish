export interface CountryItem {
  code: string;
  name: string;
  nameEs: string;
  nameFr: string;
  dial: string;
}

/**
 * Every ISO 3166-1 country/territory (plus Kosovo, XK), sorted by English name
 * (client feedback 4.1). `name` is the value saved in the database — never rename
 * an existing entry. `nameEs`/`nameFr` are only fallbacks: the visitor sees
 * Intl.DisplayNames names (localizedCountryName). `dial` feeds the phone prefix
 * picker; North American Numbering Plan members carry their area code (+1242…).
 */
export const COUNTRIES: CountryItem[] = [
  { code: "AF", name: "Afghanistan", nameEs: "Afganistán", nameFr: "Afghanistan", dial: "+93" },
  { code: "AX", name: "Åland Islands", nameEs: "Islas Aland", nameFr: "Îles Åland", dial: "+358" },
  { code: "AL", name: "Albania", nameEs: "Albania", nameFr: "Albanie", dial: "+355" },
  { code: "DZ", name: "Algeria", nameEs: "Argelia", nameFr: "Algérie", dial: "+213" },
  {
    code: "AS",
    name: "American Samoa",
    nameEs: "Samoa Americana",
    nameFr: "Samoa américaines",
    dial: "+1684",
  },
  { code: "AD", name: "Andorra", nameEs: "Andorra", nameFr: "Andorre", dial: "+376" },
  { code: "AO", name: "Angola", nameEs: "Angola", nameFr: "Angola", dial: "+244" },
  { code: "AI", name: "Anguilla", nameEs: "Anguila", nameFr: "Anguilla", dial: "+1264" },
  { code: "AQ", name: "Antarctica", nameEs: "Antártida", nameFr: "Antarctique", dial: "+672" },
  {
    code: "AG",
    name: "Antigua and Barbuda",
    nameEs: "Antigua y Barbuda",
    nameFr: "Antigua-et-Barbuda",
    dial: "+1268",
  },
  { code: "AR", name: "Argentina", nameEs: "Argentina", nameFr: "Argentine", dial: "+54" },
  { code: "AM", name: "Armenia", nameEs: "Armenia", nameFr: "Arménie", dial: "+374" },
  { code: "AW", name: "Aruba", nameEs: "Aruba", nameFr: "Aruba", dial: "+297" },
  { code: "AU", name: "Australia", nameEs: "Australia", nameFr: "Australie", dial: "+61" },
  { code: "AT", name: "Austria", nameEs: "Austria", nameFr: "Autriche", dial: "+43" },
  { code: "AZ", name: "Azerbaijan", nameEs: "Azerbaiyán", nameFr: "Azerbaïdjan", dial: "+994" },
  { code: "BS", name: "Bahamas", nameEs: "Bahamas", nameFr: "Bahamas", dial: "+1242" },
  { code: "BH", name: "Bahrain", nameEs: "Baréin", nameFr: "Bahreïn", dial: "+973" },
  { code: "BD", name: "Bangladesh", nameEs: "Bangladés", nameFr: "Bangladesh", dial: "+880" },
  { code: "BB", name: "Barbados", nameEs: "Barbados", nameFr: "Barbade", dial: "+1246" },
  { code: "BY", name: "Belarus", nameEs: "Bielorrusia", nameFr: "Biélorussie", dial: "+375" },
  { code: "BE", name: "Belgium", nameEs: "Bélgica", nameFr: "Belgique", dial: "+32" },
  { code: "BZ", name: "Belize", nameEs: "Belice", nameFr: "Belize", dial: "+501" },
  { code: "BJ", name: "Benin", nameEs: "Benín", nameFr: "Bénin", dial: "+229" },
  { code: "BM", name: "Bermuda", nameEs: "Bermudas", nameFr: "Bermudes", dial: "+1441" },
  { code: "BT", name: "Bhutan", nameEs: "Bután", nameFr: "Bhoutan", dial: "+975" },
  { code: "BO", name: "Bolivia", nameEs: "Bolivia", nameFr: "Bolivie", dial: "+591" },
  {
    code: "BA",
    name: "Bosnia and Herzegovina",
    nameEs: "Bosnia y Herzegovina",
    nameFr: "Bosnie-Herzégovine",
    dial: "+387",
  },
  { code: "BW", name: "Botswana", nameEs: "Botsuana", nameFr: "Botswana", dial: "+267" },
  { code: "BV", name: "Bouvet Island", nameEs: "Isla Bouvet", nameFr: "Île Bouvet", dial: "+47" },
  { code: "BR", name: "Brazil", nameEs: "Brasil", nameFr: "Brésil", dial: "+55" },
  {
    code: "IO",
    name: "British Indian Ocean Territory",
    nameEs: "Territorio Británico del Océano Índico",
    nameFr: "Territoire britannique de l’océan Indien",
    dial: "+246",
  },
  {
    code: "VG",
    name: "British Virgin Islands",
    nameEs: "Islas Vírgenes Británicas",
    nameFr: "Îles Vierges britanniques",
    dial: "+1284",
  },
  { code: "BN", name: "Brunei", nameEs: "Brunéi", nameFr: "Brunei", dial: "+673" },
  { code: "BG", name: "Bulgaria", nameEs: "Bulgaria", nameFr: "Bulgarie", dial: "+359" },
  {
    code: "BF",
    name: "Burkina Faso",
    nameEs: "Burkina Faso",
    nameFr: "Burkina Faso",
    dial: "+226",
  },
  { code: "BI", name: "Burundi", nameEs: "Burundi", nameFr: "Burundi", dial: "+257" },
  { code: "KH", name: "Cambodia", nameEs: "Camboya", nameFr: "Cambodge", dial: "+855" },
  { code: "CM", name: "Cameroon", nameEs: "Camerún", nameFr: "Cameroun", dial: "+237" },
  { code: "CA", name: "Canada", nameEs: "Canadá", nameFr: "Canada", dial: "+1" },
  { code: "CV", name: "Cape Verde", nameEs: "Cabo Verde", nameFr: "Cap-Vert", dial: "+238" },
  {
    code: "BQ",
    name: "Caribbean Netherlands",
    nameEs: "Caribe neerlandés",
    nameFr: "Pays-Bas caribéens",
    dial: "+599",
  },
  {
    code: "KY",
    name: "Cayman Islands",
    nameEs: "Islas Caimán",
    nameFr: "Îles Caïmans",
    dial: "+1345",
  },
  {
    code: "CF",
    name: "Central African Republic",
    nameEs: "República Centroafricana",
    nameFr: "République centrafricaine",
    dial: "+236",
  },
  { code: "TD", name: "Chad", nameEs: "Chad", nameFr: "Tchad", dial: "+235" },
  { code: "CL", name: "Chile", nameEs: "Chile", nameFr: "Chili", dial: "+56" },
  { code: "CN", name: "China", nameEs: "China", nameFr: "Chine", dial: "+86" },
  {
    code: "CX",
    name: "Christmas Island",
    nameEs: "Isla de Navidad",
    nameFr: "Île Christmas",
    dial: "+61",
  },
  {
    code: "CC",
    name: "Cocos (Keeling) Islands",
    nameEs: "Islas Cocos",
    nameFr: "Îles Cocos",
    dial: "+61",
  },
  { code: "CO", name: "Colombia", nameEs: "Colombia", nameFr: "Colombie", dial: "+57" },
  { code: "KM", name: "Comoros", nameEs: "Comoras", nameFr: "Comores", dial: "+269" },
  { code: "CK", name: "Cook Islands", nameEs: "Islas Cook", nameFr: "Îles Cook", dial: "+682" },
  { code: "CR", name: "Costa Rica", nameEs: "Costa Rica", nameFr: "Costa Rica", dial: "+506" },
  {
    code: "CI",
    name: "Côte d'Ivoire",
    nameEs: "Côte d’Ivoire",
    nameFr: "Côte d’Ivoire",
    dial: "+225",
  },
  { code: "HR", name: "Croatia", nameEs: "Croacia", nameFr: "Croatie", dial: "+385" },
  { code: "CU", name: "Cuba", nameEs: "Cuba", nameFr: "Cuba", dial: "+53" },
  { code: "CW", name: "Curaçao", nameEs: "Curazao", nameFr: "Curaçao", dial: "+599" },
  { code: "CY", name: "Cyprus", nameEs: "Chipre", nameFr: "Chypre", dial: "+357" },
  {
    code: "CZ",
    name: "Czech Republic",
    nameEs: "República Checa",
    nameFr: "République tchèque",
    dial: "+420",
  },
  {
    code: "CD",
    name: "Democratic Republic of the Congo",
    nameEs: "República Democrática del Congo",
    nameFr: "Congo-Kinshasa",
    dial: "+243",
  },
  { code: "DK", name: "Denmark", nameEs: "Dinamarca", nameFr: "Danemark", dial: "+45" },
  { code: "DJ", name: "Djibouti", nameEs: "Yibuti", nameFr: "Djibouti", dial: "+253" },
  { code: "DM", name: "Dominica", nameEs: "Dominica", nameFr: "Dominique", dial: "+1767" },
  {
    code: "DO",
    name: "Dominican Republic",
    nameEs: "República Dominicana",
    nameFr: "République dominicaine",
    dial: "+1809",
  },
  { code: "EC", name: "Ecuador", nameEs: "Ecuador", nameFr: "Équateur", dial: "+593" },
  { code: "EG", name: "Egypt", nameEs: "Egipto", nameFr: "Égypte", dial: "+20" },
  { code: "SV", name: "El Salvador", nameEs: "El Salvador", nameFr: "Salvador", dial: "+503" },
  {
    code: "GQ",
    name: "Equatorial Guinea",
    nameEs: "Guinea Ecuatorial",
    nameFr: "Guinée équatoriale",
    dial: "+240",
  },
  { code: "ER", name: "Eritrea", nameEs: "Eritrea", nameFr: "Érythrée", dial: "+291" },
  { code: "EE", name: "Estonia", nameEs: "Estonia", nameFr: "Estonie", dial: "+372" },
  { code: "SZ", name: "Eswatini", nameEs: "Esuatini", nameFr: "Eswatini", dial: "+268" },
  { code: "ET", name: "Ethiopia", nameEs: "Etiopía", nameFr: "Éthiopie", dial: "+251" },
  {
    code: "FK",
    name: "Falkland Islands",
    nameEs: "Islas Malvinas",
    nameFr: "Îles Malouines",
    dial: "+500",
  },
  { code: "FO", name: "Faroe Islands", nameEs: "Islas Feroe", nameFr: "Îles Féroé", dial: "+298" },
  { code: "FJ", name: "Fiji", nameEs: "Fiyi", nameFr: "Fidji", dial: "+679" },
  { code: "FI", name: "Finland", nameEs: "Finlandia", nameFr: "Finlande", dial: "+358" },
  { code: "FR", name: "France", nameEs: "Francia", nameFr: "France", dial: "+33" },
  {
    code: "GF",
    name: "French Guiana",
    nameEs: "Guayana Francesa",
    nameFr: "Guyane française",
    dial: "+594",
  },
  {
    code: "PF",
    name: "French Polynesia",
    nameEs: "Polinesia Francesa",
    nameFr: "Polynésie française",
    dial: "+689",
  },
  {
    code: "TF",
    name: "French Southern Territories",
    nameEs: "Territorios Australes Franceses",
    nameFr: "Terres australes françaises",
    dial: "+262",
  },
  { code: "GA", name: "Gabon", nameEs: "Gabón", nameFr: "Gabon", dial: "+241" },
  { code: "GM", name: "Gambia", nameEs: "Gambia", nameFr: "Gambie", dial: "+220" },
  { code: "GE", name: "Georgia", nameEs: "Georgia", nameFr: "Géorgie", dial: "+995" },
  { code: "DE", name: "Germany", nameEs: "Alemania", nameFr: "Allemagne", dial: "+49" },
  { code: "GH", name: "Ghana", nameEs: "Ghana", nameFr: "Ghana", dial: "+233" },
  { code: "GI", name: "Gibraltar", nameEs: "Gibraltar", nameFr: "Gibraltar", dial: "+350" },
  { code: "GR", name: "Greece", nameEs: "Grecia", nameFr: "Grèce", dial: "+30" },
  { code: "GL", name: "Greenland", nameEs: "Groenlandia", nameFr: "Groenland", dial: "+299" },
  { code: "GD", name: "Grenada", nameEs: "Granada", nameFr: "Grenade", dial: "+1473" },
  { code: "GP", name: "Guadeloupe", nameEs: "Guadalupe", nameFr: "Guadeloupe", dial: "+590" },
  { code: "GU", name: "Guam", nameEs: "Guam", nameFr: "Guam", dial: "+1671" },
  { code: "GT", name: "Guatemala", nameEs: "Guatemala", nameFr: "Guatemala", dial: "+502" },
  { code: "GG", name: "Guernsey", nameEs: "Guernesey", nameFr: "Guernesey", dial: "+44" },
  { code: "GN", name: "Guinea", nameEs: "Guinea", nameFr: "Guinée", dial: "+224" },
  {
    code: "GW",
    name: "Guinea-Bissau",
    nameEs: "Guinea-Bisáu",
    nameFr: "Guinée-Bissau",
    dial: "+245",
  },
  { code: "GY", name: "Guyana", nameEs: "Guyana", nameFr: "Guyana", dial: "+592" },
  { code: "HT", name: "Haiti", nameEs: "Haití", nameFr: "Haïti", dial: "+509" },
  {
    code: "HM",
    name: "Heard Island and McDonald Islands",
    nameEs: "Islas Heard y McDonald",
    nameFr: "Îles Heard-et-MacDonald",
    dial: "+672",
  },
  { code: "HN", name: "Honduras", nameEs: "Honduras", nameFr: "Honduras", dial: "+504" },
  { code: "HK", name: "Hong Kong", nameEs: "Hong Kong", nameFr: "Hong Kong", dial: "+852" },
  { code: "HU", name: "Hungary", nameEs: "Hungría", nameFr: "Hongrie", dial: "+36" },
  { code: "IS", name: "Iceland", nameEs: "Islandia", nameFr: "Islande", dial: "+354" },
  { code: "IN", name: "India", nameEs: "India", nameFr: "Inde", dial: "+91" },
  { code: "ID", name: "Indonesia", nameEs: "Indonesia", nameFr: "Indonésie", dial: "+62" },
  { code: "IR", name: "Iran", nameEs: "Irán", nameFr: "Iran", dial: "+98" },
  { code: "IQ", name: "Iraq", nameEs: "Irak", nameFr: "Irak", dial: "+964" },
  { code: "IE", name: "Ireland", nameEs: "Irlanda", nameFr: "Irlande", dial: "+353" },
  { code: "IM", name: "Isle of Man", nameEs: "Isla de Man", nameFr: "Île de Man", dial: "+44" },
  { code: "IL", name: "Israel", nameEs: "Israel", nameFr: "Israël", dial: "+972" },
  { code: "IT", name: "Italy", nameEs: "Italia", nameFr: "Italie", dial: "+39" },
  { code: "JM", name: "Jamaica", nameEs: "Jamaica", nameFr: "Jamaïque", dial: "+1876" },
  { code: "JP", name: "Japan", nameEs: "Japón", nameFr: "Japon", dial: "+81" },
  { code: "JE", name: "Jersey", nameEs: "Jersey", nameFr: "Jersey", dial: "+44" },
  { code: "JO", name: "Jordan", nameEs: "Jordania", nameFr: "Jordanie", dial: "+962" },
  { code: "KZ", name: "Kazakhstan", nameEs: "Kazajistán", nameFr: "Kazakhstan", dial: "+7" },
  { code: "KE", name: "Kenya", nameEs: "Kenia", nameFr: "Kenya", dial: "+254" },
  { code: "KI", name: "Kiribati", nameEs: "Kiribati", nameFr: "Kiribati", dial: "+686" },
  { code: "XK", name: "Kosovo", nameEs: "Kosovo", nameFr: "Kosovo", dial: "+383" },
  { code: "KW", name: "Kuwait", nameEs: "Kuwait", nameFr: "Koweït", dial: "+965" },
  { code: "KG", name: "Kyrgyzstan", nameEs: "Kirguistán", nameFr: "Kirghizstan", dial: "+996" },
  { code: "LA", name: "Laos", nameEs: "Laos", nameFr: "Laos", dial: "+856" },
  { code: "LV", name: "Latvia", nameEs: "Letonia", nameFr: "Lettonie", dial: "+371" },
  { code: "LB", name: "Lebanon", nameEs: "Líbano", nameFr: "Liban", dial: "+961" },
  { code: "LS", name: "Lesotho", nameEs: "Lesoto", nameFr: "Lesotho", dial: "+266" },
  { code: "LR", name: "Liberia", nameEs: "Liberia", nameFr: "Liberia", dial: "+231" },
  { code: "LY", name: "Libya", nameEs: "Libia", nameFr: "Libye", dial: "+218" },
  {
    code: "LI",
    name: "Liechtenstein",
    nameEs: "Liechtenstein",
    nameFr: "Liechtenstein",
    dial: "+423",
  },
  { code: "LT", name: "Lithuania", nameEs: "Lituania", nameFr: "Lituanie", dial: "+370" },
  { code: "LU", name: "Luxembourg", nameEs: "Luxemburgo", nameFr: "Luxembourg", dial: "+352" },
  {
    code: "MO",
    name: "Macao",
    nameEs: "RAE de Macao (China)",
    nameFr: "R.A.S. chinoise de Macao",
    dial: "+853",
  },
  { code: "MG", name: "Madagascar", nameEs: "Madagascar", nameFr: "Madagascar", dial: "+261" },
  { code: "MW", name: "Malawi", nameEs: "Malaui", nameFr: "Malawi", dial: "+265" },
  { code: "MY", name: "Malaysia", nameEs: "Malasia", nameFr: "Malaisie", dial: "+60" },
  { code: "MV", name: "Maldives", nameEs: "Maldivas", nameFr: "Maldives", dial: "+960" },
  { code: "ML", name: "Mali", nameEs: "Mali", nameFr: "Mali", dial: "+223" },
  { code: "MT", name: "Malta", nameEs: "Malta", nameFr: "Malte", dial: "+356" },
  {
    code: "MH",
    name: "Marshall Islands",
    nameEs: "Islas Marshall",
    nameFr: "Îles Marshall",
    dial: "+692",
  },
  { code: "MQ", name: "Martinique", nameEs: "Martinica", nameFr: "Martinique", dial: "+596" },
  { code: "MR", name: "Mauritania", nameEs: "Mauritania", nameFr: "Mauritanie", dial: "+222" },
  { code: "MU", name: "Mauritius", nameEs: "Mauricio", nameFr: "Maurice", dial: "+230" },
  { code: "YT", name: "Mayotte", nameEs: "Mayotte", nameFr: "Mayotte", dial: "+262" },
  { code: "MX", name: "Mexico", nameEs: "México", nameFr: "Mexique", dial: "+52" },
  { code: "FM", name: "Micronesia", nameEs: "Micronesia", nameFr: "Micronésie", dial: "+691" },
  { code: "MD", name: "Moldova", nameEs: "Moldavia", nameFr: "Moldavie", dial: "+373" },
  { code: "MC", name: "Monaco", nameEs: "Mónaco", nameFr: "Monaco", dial: "+377" },
  { code: "MN", name: "Mongolia", nameEs: "Mongolia", nameFr: "Mongolie", dial: "+976" },
  { code: "ME", name: "Montenegro", nameEs: "Montenegro", nameFr: "Monténégro", dial: "+382" },
  { code: "MS", name: "Montserrat", nameEs: "Montserrat", nameFr: "Montserrat", dial: "+1664" },
  { code: "MA", name: "Morocco", nameEs: "Marruecos", nameFr: "Maroc", dial: "+212" },
  { code: "MZ", name: "Mozambique", nameEs: "Mozambique", nameFr: "Mozambique", dial: "+258" },
  {
    code: "MM",
    name: "Myanmar",
    nameEs: "Myanmar (Birmania)",
    nameFr: "Myanmar (Birmanie)",
    dial: "+95",
  },
  { code: "NA", name: "Namibia", nameEs: "Namibia", nameFr: "Namibie", dial: "+264" },
  { code: "NR", name: "Nauru", nameEs: "Nauru", nameFr: "Nauru", dial: "+674" },
  { code: "NP", name: "Nepal", nameEs: "Nepal", nameFr: "Népal", dial: "+977" },
  { code: "NL", name: "Netherlands", nameEs: "Países Bajos", nameFr: "Pays-Bas", dial: "+31" },
  {
    code: "NC",
    name: "New Caledonia",
    nameEs: "Nueva Caledonia",
    nameFr: "Nouvelle-Calédonie",
    dial: "+687",
  },
  {
    code: "NZ",
    name: "New Zealand",
    nameEs: "Nueva Zelanda",
    nameFr: "Nouvelle-Zélande",
    dial: "+64",
  },
  { code: "NI", name: "Nicaragua", nameEs: "Nicaragua", nameFr: "Nicaragua", dial: "+505" },
  { code: "NE", name: "Niger", nameEs: "Níger", nameFr: "Niger", dial: "+227" },
  { code: "NG", name: "Nigeria", nameEs: "Nigeria", nameFr: "Nigeria", dial: "+234" },
  { code: "NU", name: "Niue", nameEs: "Niue", nameFr: "Niue", dial: "+683" },
  {
    code: "NF",
    name: "Norfolk Island",
    nameEs: "Isla Norfolk",
    nameFr: "Île Norfolk",
    dial: "+672",
  },
  {
    code: "KP",
    name: "North Korea",
    nameEs: "Corea del Norte",
    nameFr: "Corée du Nord",
    dial: "+850",
  },
  {
    code: "MK",
    name: "North Macedonia",
    nameEs: "Macedonia del Norte",
    nameFr: "Macédoine du Nord",
    dial: "+389",
  },
  {
    code: "MP",
    name: "Northern Mariana Islands",
    nameEs: "Islas Marianas del Norte",
    nameFr: "Îles Mariannes du Nord",
    dial: "+1670",
  },
  { code: "NO", name: "Norway", nameEs: "Noruega", nameFr: "Norvège", dial: "+47" },
  { code: "OM", name: "Oman", nameEs: "Omán", nameFr: "Oman", dial: "+968" },
  { code: "PK", name: "Pakistan", nameEs: "Pakistán", nameFr: "Pakistan", dial: "+92" },
  { code: "PW", name: "Palau", nameEs: "Palaos", nameFr: "Palaos", dial: "+680" },
  {
    code: "PS",
    name: "Palestine",
    nameEs: "Territorios Palestinos",
    nameFr: "Territoires palestiniens",
    dial: "+970",
  },
  { code: "PA", name: "Panama", nameEs: "Panamá", nameFr: "Panama", dial: "+507" },
  {
    code: "PG",
    name: "Papua New Guinea",
    nameEs: "Papúa Nueva Guinea",
    nameFr: "Papouasie-Nouvelle-Guinée",
    dial: "+675",
  },
  { code: "PY", name: "Paraguay", nameEs: "Paraguay", nameFr: "Paraguay", dial: "+595" },
  { code: "PE", name: "Peru", nameEs: "Perú", nameFr: "Pérou", dial: "+51" },
  { code: "PH", name: "Philippines", nameEs: "Filipinas", nameFr: "Philippines", dial: "+63" },
  {
    code: "PN",
    name: "Pitcairn Islands",
    nameEs: "Islas Pitcairn",
    nameFr: "Îles Pitcairn",
    dial: "+64",
  },
  { code: "PL", name: "Poland", nameEs: "Polonia", nameFr: "Pologne", dial: "+48" },
  { code: "PT", name: "Portugal", nameEs: "Portugal", nameFr: "Portugal", dial: "+351" },
  { code: "PR", name: "Puerto Rico", nameEs: "Puerto Rico", nameFr: "Porto Rico", dial: "+1787" },
  { code: "QA", name: "Qatar", nameEs: "Catar", nameFr: "Qatar", dial: "+974" },
  {
    code: "CG",
    name: "Republic of the Congo",
    nameEs: "Congo",
    nameFr: "Congo-Brazzaville",
    dial: "+242",
  },
  { code: "RE", name: "Réunion", nameEs: "Reunión", nameFr: "La Réunion", dial: "+262" },
  { code: "RO", name: "Romania", nameEs: "Rumania", nameFr: "Roumanie", dial: "+40" },
  { code: "RU", name: "Russia", nameEs: "Rusia", nameFr: "Russie", dial: "+7" },
  { code: "RW", name: "Rwanda", nameEs: "Ruanda", nameFr: "Rwanda", dial: "+250" },
  {
    code: "BL",
    name: "Saint Barthélemy",
    nameEs: "San Bartolomé",
    nameFr: "Saint-Barthélemy",
    dial: "+590",
  },
  {
    code: "SH",
    name: "Saint Helena, Ascension and Tristan da Cunha",
    nameEs: "Santa Elena",
    nameFr: "Sainte-Hélène",
    dial: "+290",
  },
  {
    code: "KN",
    name: "Saint Kitts and Nevis",
    nameEs: "San Cristóbal y Nieves",
    nameFr: "Saint-Christophe-et-Niévès",
    dial: "+1869",
  },
  { code: "LC", name: "Saint Lucia", nameEs: "Santa Lucía", nameFr: "Sainte-Lucie", dial: "+1758" },
  { code: "MF", name: "Saint Martin", nameEs: "San Martín", nameFr: "Saint-Martin", dial: "+590" },
  {
    code: "PM",
    name: "Saint Pierre and Miquelon",
    nameEs: "San Pedro y Miquelón",
    nameFr: "Saint-Pierre-et-Miquelon",
    dial: "+508",
  },
  {
    code: "VC",
    name: "Saint Vincent and the Grenadines",
    nameEs: "San Vicente y las Granadinas",
    nameFr: "Saint-Vincent-et-les Grenadines",
    dial: "+1784",
  },
  { code: "WS", name: "Samoa", nameEs: "Samoa", nameFr: "Samoa", dial: "+685" },
  { code: "SM", name: "San Marino", nameEs: "San Marino", nameFr: "Saint-Marin", dial: "+378" },
  {
    code: "ST",
    name: "São Tomé and Príncipe",
    nameEs: "Santo Tomé y Príncipe",
    nameFr: "Sao Tomé-et-Principe",
    dial: "+239",
  },
  {
    code: "SA",
    name: "Saudi Arabia",
    nameEs: "Arabia Saudita",
    nameFr: "Arabie saoudite",
    dial: "+966",
  },
  { code: "SN", name: "Senegal", nameEs: "Senegal", nameFr: "Sénégal", dial: "+221" },
  { code: "RS", name: "Serbia", nameEs: "Serbia", nameFr: "Serbie", dial: "+381" },
  { code: "SC", name: "Seychelles", nameEs: "Seychelles", nameFr: "Seychelles", dial: "+248" },
  {
    code: "SL",
    name: "Sierra Leone",
    nameEs: "Sierra Leona",
    nameFr: "Sierra Leone",
    dial: "+232",
  },
  { code: "SG", name: "Singapore", nameEs: "Singapur", nameFr: "Singapour", dial: "+65" },
  {
    code: "SX",
    name: "Sint Maarten",
    nameEs: "Sint Maarten",
    nameFr: "Saint-Martin (partie néerlandaise)",
    dial: "+1721",
  },
  { code: "SK", name: "Slovakia", nameEs: "Eslovaquia", nameFr: "Slovaquie", dial: "+421" },
  { code: "SI", name: "Slovenia", nameEs: "Eslovenia", nameFr: "Slovénie", dial: "+386" },
  {
    code: "SB",
    name: "Solomon Islands",
    nameEs: "Islas Salomón",
    nameFr: "Îles Salomon",
    dial: "+677",
  },
  { code: "SO", name: "Somalia", nameEs: "Somalia", nameFr: "Somalie", dial: "+252" },
  { code: "ZA", name: "South Africa", nameEs: "Sudáfrica", nameFr: "Afrique du Sud", dial: "+27" },
  {
    code: "GS",
    name: "South Georgia and the South Sandwich Islands",
    nameEs: "Islas Georgia del Sur y Sandwich del Sur",
    nameFr: "Géorgie du Sud-et-les Îles Sandwich du Sud",
    dial: "+500",
  },
  { code: "KR", name: "South Korea", nameEs: "Corea del Sur", nameFr: "Corée du Sud", dial: "+82" },
  {
    code: "SS",
    name: "South Sudan",
    nameEs: "Sudán del Sur",
    nameFr: "Soudan du Sud",
    dial: "+211",
  },
  { code: "ES", name: "Spain", nameEs: "España", nameFr: "Espagne", dial: "+34" },
  { code: "LK", name: "Sri Lanka", nameEs: "Sri Lanka", nameFr: "Sri Lanka", dial: "+94" },
  { code: "SD", name: "Sudan", nameEs: "Sudán", nameFr: "Soudan", dial: "+249" },
  { code: "SR", name: "Suriname", nameEs: "Surinam", nameFr: "Suriname", dial: "+597" },
  {
    code: "SJ",
    name: "Svalbard and Jan Mayen",
    nameEs: "Svalbard y Jan Mayen",
    nameFr: "Svalbard et Jan Mayen",
    dial: "+47",
  },
  { code: "SE", name: "Sweden", nameEs: "Suecia", nameFr: "Suède", dial: "+46" },
  { code: "CH", name: "Switzerland", nameEs: "Suiza", nameFr: "Suisse", dial: "+41" },
  { code: "SY", name: "Syria", nameEs: "Siria", nameFr: "Syrie", dial: "+963" },
  { code: "TW", name: "Taiwan", nameEs: "Taiwán", nameFr: "Taïwan", dial: "+886" },
  { code: "TJ", name: "Tajikistan", nameEs: "Tayikistán", nameFr: "Tadjikistan", dial: "+992" },
  { code: "TZ", name: "Tanzania", nameEs: "Tanzania", nameFr: "Tanzanie", dial: "+255" },
  { code: "TH", name: "Thailand", nameEs: "Tailandia", nameFr: "Thaïlande", dial: "+66" },
  {
    code: "TL",
    name: "Timor-Leste",
    nameEs: "Timor-Leste",
    nameFr: "Timor oriental",
    dial: "+670",
  },
  { code: "TG", name: "Togo", nameEs: "Togo", nameFr: "Togo", dial: "+228" },
  { code: "TK", name: "Tokelau", nameEs: "Tokelau", nameFr: "Tokelau", dial: "+690" },
  { code: "TO", name: "Tonga", nameEs: "Tonga", nameFr: "Tonga", dial: "+676" },
  {
    code: "TT",
    name: "Trinidad and Tobago",
    nameEs: "Trinidad y Tobago",
    nameFr: "Trinité-et-Tobago",
    dial: "+1868",
  },
  { code: "TN", name: "Tunisia", nameEs: "Túnez", nameFr: "Tunisie", dial: "+216" },
  { code: "TR", name: "Turkey", nameEs: "Turquía", nameFr: "Turquie", dial: "+90" },
  {
    code: "TM",
    name: "Turkmenistan",
    nameEs: "Turkmenistán",
    nameFr: "Turkménistan",
    dial: "+993",
  },
  {
    code: "TC",
    name: "Turks and Caicos Islands",
    nameEs: "Islas Turcas y Caicos",
    nameFr: "Îles Turques-et-Caïques",
    dial: "+1649",
  },
  { code: "TV", name: "Tuvalu", nameEs: "Tuvalu", nameFr: "Tuvalu", dial: "+688" },
  {
    code: "VI",
    name: "U.S. Virgin Islands",
    nameEs: "Islas Vírgenes de EE. UU.",
    nameFr: "Îles Vierges des États-Unis",
    dial: "+1340",
  },
  { code: "UG", name: "Uganda", nameEs: "Uganda", nameFr: "Ouganda", dial: "+256" },
  { code: "UA", name: "Ukraine", nameEs: "Ucrania", nameFr: "Ukraine", dial: "+380" },
  {
    code: "AE",
    name: "United Arab Emirates",
    nameEs: "Emiratos Árabes Unidos",
    nameFr: "Émirats arabes unis",
    dial: "+971",
  },
  { code: "GB", name: "United Kingdom", nameEs: "Reino Unido", nameFr: "Royaume-Uni", dial: "+44" },
  { code: "US", name: "United States", nameEs: "Estados Unidos", nameFr: "États-Unis", dial: "+1" },
  {
    code: "UM",
    name: "United States Minor Outlying Islands",
    nameEs: "Islas menores alejadas de EE. UU.",
    nameFr: "Îles mineures éloignées des États-Unis",
    dial: "+1",
  },
  { code: "UY", name: "Uruguay", nameEs: "Uruguay", nameFr: "Uruguay", dial: "+598" },
  { code: "UZ", name: "Uzbekistan", nameEs: "Uzbekistán", nameFr: "Ouzbékistan", dial: "+998" },
  { code: "VU", name: "Vanuatu", nameEs: "Vanuatu", nameFr: "Vanuatu", dial: "+678" },
  {
    code: "VA",
    name: "Vatican City",
    nameEs: "Ciudad del Vaticano",
    nameFr: "Vatican",
    dial: "+379",
  },
  { code: "VE", name: "Venezuela", nameEs: "Venezuela", nameFr: "Venezuela", dial: "+58" },
  { code: "VN", name: "Vietnam", nameEs: "Vietnam", nameFr: "Viêt Nam", dial: "+84" },
  {
    code: "WF",
    name: "Wallis and Futuna",
    nameEs: "Wallis y Futuna",
    nameFr: "Wallis-et-Futuna",
    dial: "+681",
  },
  {
    code: "EH",
    name: "Western Sahara",
    nameEs: "Sáhara Occidental",
    nameFr: "Sahara occidental",
    dial: "+212",
  },
  { code: "YE", name: "Yemen", nameEs: "Yemen", nameFr: "Yémen", dial: "+967" },
  { code: "ZM", name: "Zambia", nameEs: "Zambia", nameFr: "Zambie", dial: "+260" },
  { code: "ZW", name: "Zimbabwe", nameEs: "Zimbabue", nameFr: "Zimbabwe", dial: "+263" },
];

export function getLocalizedCountryName(country: CountryItem, lang: string = "ENG"): string {
  const normalized = lang.toUpperCase();
  if (normalized === "ESP") return country.nameEs;
  if (normalized === "FRA") return country.nameFr;
  if (normalized === "CAT") return country.nameEs; // Catalan aligns closely with ES
  return country.name;
}

export function getDefaultCountry(lang: string = "ENG"): CountryItem {
  const normalized = lang.toUpperCase();
  if (normalized === "ESP" || normalized === "CAT") {
    return COUNTRIES.find((c) => c.code === "ES") || COUNTRIES[0];
  }
  if (normalized === "FRA") {
    return COUNTRIES.find((c) => c.code === "FR") || COUNTRIES[0];
  }
  if (normalized === "PORT") {
    return COUNTRIES.find((c) => c.code === "PT") || COUNTRIES[0];
  }
  return COUNTRIES.find((c) => c.code === "US") || COUNTRIES[0];
}

export function getCountryFlagUrl(countryCode: string): string {
  if (!countryCode || countryCode.length !== 2) return "";
  return `https://flagcdn.com/w40/${countryCode.toLowerCase()}.png`;
}

const DISPLAY_LOCALE: Record<string, string> = {
  ENG: "en",
  ESP: "es",
  FRA: "fr",
  PORT: "pt",
  CAT: "ca",
};
const displayNamesCache = new Map<string, Intl.DisplayNames | null>();

/**
 * Country name in the visitor's language for all five site languages
 * (Intl.DisplayNames; falls back to the stored ES/FR/EN names). The value
 * saved in the database is always `country.name` (English).
 */
export function localizedCountryName(country: CountryItem, lang: string = "ENG"): string {
  const locale = DISPLAY_LOCALE[lang.toUpperCase()] ?? "en";
  if (locale === "en") return country.name;
  if (!displayNamesCache.has(locale)) {
    try {
      displayNamesCache.set(locale, new Intl.DisplayNames([locale], { type: "region" }));
    } catch {
      displayNamesCache.set(locale, null);
    }
  }
  const dn = displayNamesCache.get(locale);
  try {
    const name = dn?.of(country.code);
    if (name && name !== country.code) return name;
  } catch {
    /* fall through */
  }
  return getLocalizedCountryName(country, lang);
}

/** Flag image (SVG) for a country code — real flags instead of emoji letters. */
export function getCountryFlagSvgUrl(countryCode: string): string {
  if (!countryCode || countryCode.length !== 2) return "";
  return `https://flagcdn.com/${countryCode.toLowerCase()}.svg`;
}
