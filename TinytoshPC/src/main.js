const { invoke } = window.__TAURI__.core;

// Constants

// UI Update Intervals
const LOCAL_TELEMETRY_INTERVAL_MS = 500;   
const PORT_SCAN_INTERVAL_MS = 2000;        
const HARDWARE_SYNC_INTERVAL_MS = 15000;   
const SYNC_BADGE_TICK_MS = 1000;

// Event Delays
const INITIAL_SYNC_DELAY_MS = 2000;        
const POST_CONNECT_SYNC_DELAY_MS = 800;    
const POST_SAVE_SYNC_DELAY_MS = 1000;      
const BUTTON_RESET_DELAY_MS = 3000;        

// UI Colors
const COLOR_SUCCESS = "var(--text-main)";          
const COLOR_INFO = "var(--text-main)";             
const COLOR_ERROR = "var(--text-main)";            
const COLOR_MUTED = "var(--text-muted)";     

const countryGreetings = {
  "BY": "Жыве Беларусь ⚪🔴⚪",
  "UA": "Слава Україні 🇺🇦",
  "RU": "Россия Будет Свободной ⚪🔵⚪",
  "GB": "Cheers, Britain 🇬🇧",
  "US": "Howdy, America 🇺🇸",
  "PL": "Dzień dobry, Polsko 🇵🇱",
  "CA": "Hello, Canada 🇨🇦",
  "AU": "G'day, Australia 🇦🇺",
  "FR": "Bonjour, France 🇫🇷",
  "DE": "Hallo, Deutschland 🇩🇪",
  "IT": "Viva l'Italia 🇮🇹",
  "ES": "Viva España 🇪🇸",
  "JP": "Konnichiwa, Japan 🇯🇵",
  "BR": "Olá, Brasil 🇧🇷",
  "IN": "Namaste, India 🇮🇳",
  "MX": "Viva México 🇲🇽",
  "ZA": "Sawubona, South Africa 🇿🇦",
  "NZ": "Kia Ora, New Zealand 🇳🇿",
  "IE": "Dia dhuit, Ireland 🇮🇪",
  "CH": "Grüezi, Switzerland 🇨🇭",
  "NL": "Hallo, Nederland 🇳🇱",
  "KR": "Annyeonghaseyo, Korea 🇰🇷",
  "GR": "Yassou, Greece 🇬🇷"
};

const topStocks = [
  ["S&P 500 ETF", "SPY"], ["Invesco QQQ (Tech)", "QQQ"], ["Dow Jones ETF", "DIA"],
  ["Vanguard Total Stock", "VTI"], ["Vanguard S&P 500", "VOO"], ["Semiconductor ETF", "SMH"],
  ["Financial Select", "XLF"], ["Health Care Select", "XLV"], ["Energy Select", "XLE"],
  ["Apple Inc.", "AAPL"], ["Microsoft Corp.", "MSFT"], ["NVIDIA Corp.", "NVDA"],
  ["Alphabet Inc.", "GOOG"], ["Amazon.com Inc.", "AMZN"], ["Meta Platforms", "META"],
  ["Tesla Inc.", "TSLA"], ["Taiwan Semiconductor", "TSM"], ["Broadcom Inc.", "AVGO"],
  ["ASML Holding", "ASML"], ["Intel Corp.", "INTC"], ["Qualcomm Inc.", "QCOM"],
  ["Texas Instruments", "TXN"], ["Micron Technology", "MU"], ["ARM Holdings", "ARM"],
  ["Salesforce Inc.", "CRM"], ["Adobe Inc.", "ADBE"], ["ServiceNow", "NOW"],
  ["Snowflake Inc.", "SNOW"], ["CrowdStrike", "CRWD"], ["Palo Alto Networks", "PANW"],
  ["Fortinet", "FTNT"], ["Palantir Tech", "PLTR"], ["Datadog Inc.", "DDOG"],
  ["JPMorgan Chase", "JPM"], ["Visa Inc.", "V"], ["Mastercard Inc.", "MA"],
  ["Bank of America", "BAC"], ["Berkshire Hathaway", "BRK.B"], ["Wells Fargo", "WFC"],
  ["Goldman Sachs", "GS"], ["Morgan Stanley", "MS"], ["American Express", "AXP"],
  ["PayPal Holdings", "PYPL"], ["Block Inc. (Square)", "SQ"], ["Coinbase Global", "COIN"],
  ["MicroStrategy", "MSTR"], ["Walmart Inc.", "WMT"], ["Costco Wholesale", "COST"],
  ["The Home Depot", "HD"], ["Lowe's Companies", "LOW"], ["Target Corp.", "TGT"],
  ["McDonald's Corp.", "MCD"], ["Starbucks Corp.", "SBUX"], ["Nike Inc.", "NKE"],
  ["Lululemon", "LULU"], ["Procter & Gamble", "PG"], ["The Coca-Cola Co.", "KO"],
  ["PepsiCo Inc.", "PEP"], ["Eli Lilly and Co.", "LLY"], ["UnitedHealth Group", "UNH"],
  ["Johnson & Johnson", "JNJ"], ["AbbVie Inc.", "ABBV"], ["Merck & Co.", "MRK"],
  ["Pfizer Inc.", "PFE"], ["Novo Nordisk (ADR)", "NVO"], ["Thermo Fisher", "TMO"],
  ["Intuitive Surgical", "ISRG"], ["Exxon Mobil", "XOM"], ["Chevron Corp.", "CVX"],
  ["Caterpillar Inc.", "CAT"], ["General Electric", "GE"], ["Honeywell Intl", "HON"],
  ["The Boeing Company", "BA"], ["Union Pacific", "UNP"], ["Lockheed Martin", "LMT"],
  ["RTX Corporation", "RTX"], ["The Walt Disney Co.", "DIS"], ["Netflix Inc.", "NFLX"],
  ["Comcast Corp.", "CMCSA"], ["Spotify Technology", "SPOT"], ["AT&T Inc.", "T"],
  ["Verizon Comm.", "VZ"], ["T-Mobile US", "TMUS"], ["Alibaba Group", "BABA"],
  ["Sony Group Corp.", "SONY"], ["Shopify Inc.", "SHOP"], ["MercadoLibre", "MELI"],
  ["Toyota Motor Corp.", "TM"], ["Ferrari N.V.", "RACE"], ["Uber Technologies", "UBER"],
  ["Airbnb Inc.", "ABNB"]
];

const topCoins = [
  [90, "BTC"], [80, "ETH"], [518, "USDT"], [2710, "BNB"], [48543, "SOL"],
  [58, "XRP"], [33224, "USDC"], [257, "ADA"], [44857, "AVAX"], [2, "DOGE"],
  [45131, "DOT"], [2713, "TRX"], [2738, "LINK"], [33536, "MATIC"], [51334, "TON"],
  [44800, "SHIB"], [1, "LTC"], [2321, "BCH"], [33234, "WBTC"], [44265, "UNI"],
  [28557, "ATOM"], [47305, "NEAR"], [47214, "ICP"], [51469, "APT"], [51811, "PEPE"],
  [172, "XLM"], [29854, "OKB"], [118, "ETC"], [28, "XMR"], [32703, "LEO"],
  [45219, "FIL"], [33503, "HBAR"], [51745, "ARB"], [2741, "VET"], [2816, "MKR"],
  [42564, "CRO"], [33022, "QNT"], [33177, "ALGO"], [46427, "GRT"], [45088, "AAVE"],
  [44926, "STX"], [28014, "SNX"], [2679, "EOS"], [46087, "EGLD"], [45224, "SAND"],
  [28318, "THETA"], [2748, "MANA"], [2742, "XTZ"], [46990, "MINA"], [33309, "FTM"],
  [44365, "KAVA"], [1376, "NEO"], [46481, "FLOW"], [32785, "CHZ"], [44256, "KLAY"],
  [32729, "RPL"], [45435, "CRV"], [46682, "GALA"], [44866, "COMP"], [2770, "IOTA"],
  [33285, "DAI"], [33814, "PAXG"], [32684, "BUSD"], [33282, "TUSD"], [45204, "FRAX"],
  [44082, "USDP"], [33263, "ENJ"], [33190, "BAT"], [2734, "ZEC"], [2740, "DASH"],
  [46580, "LDO"], [51717, "OP"], [51859, "SUI"], [51608, "BLUR"], [51381, "GMX"]
];

const allCountries = [
  ["AF", "Afghanistan"], ["AL", "Albania"], ["DZ", "Algeria"], ["AS", "American Samoa"],
  ["AD", "Andorra"], ["AO", "Angola"], ["AI", "Anguilla"], ["AQ", "Antarctica"],
  ["AG", "Antigua and Barbuda"], ["AR", "Argentina"], ["AM", "Armenia"], ["AW", "Aruba"],
  ["AU", "Australia"], ["AT", "Austria"], ["AZ", "Azerbaijan"], ["BS", "Bahamas"],
  ["BH", "Bahrain"], ["BD", "Bangladesh"], ["BB", "Barbados"], ["BY", "Belarus"],
  ["BE", "Belgium"], ["BZ", "Belize"], ["BJ", "Benin"], ["BM", "Bermuda"],
  ["BT", "Bhutan"], ["BO", "Bolivia"], ["BA", "Bosnia and Herzegovina"], ["BW", "Botswana"],
  ["BR", "Brazil"], ["IO", "British Indian Ocean Territory"], ["VG", "British Virgin Islands"],
  ["BN", "Brunei"], ["BG", "Bulgaria"], ["BF", "Burkina Faso"], ["BI", "Burundi"],
  ["CV", "Cabo Verde"], ["KH", "Cambodia"], ["CM", "Cameroon"], ["CA", "Canada"],
  ["KY", "Cayman Islands"], ["CF", "Central African Republic"], ["TD", "Chad"],
  ["CL", "Chile"], ["CN", "China"], ["CX", "Christmas Island"], ["CC", "Cocos Islands"],
  ["CO", "Colombia"], ["KM", "Comoros"], ["CD", "Congo (DRC)"], ["CG", "Congo (Republic)"],
  ["CK", "Cook Islands"], ["CR", "Costa Rica"], ["CI", "Cote d'Ivoire"], ["HR", "Croatia"],
  ["CU", "Cuba"], ["CW", "Curacao"], ["CY", "Cyprus"], ["CZ", "Czechia"],
  ["DK", "Denmark"], ["DJ", "Djibouti"], ["DM", "Dominica"], ["DO", "Dominican Republic"],
  ["EC", "Ecuador"], ["EG", "Egypt"], ["SV", "El Salvador"], ["GQ", "Equatorial Guinea"],
  ["ER", "Eritrea"], ["EE", "Estonia"], ["SZ", "Eswatini"], ["ET", "Ethiopia"],
  ["FK", "Falkland Islands"], ["FO", "Faroe Islands"], ["FJ", "Fiji"], ["FI", "Finland"],
  ["FR", "France"], ["GF", "French Guiana"], ["PF", "French Polynesia"], ["GA", "Gabon"],
  ["GM", "Gambia"], ["GE", "Georgia"], ["DE", "Germany"], ["GH", "Ghana"],
  ["GI", "Gibraltar"], ["GR", "Greece"], ["GL", "Greenland"], ["GD", "Grenada"],
  ["GP", "Guadeloupe"], ["GU", "Guam"], ["GT", "Guatemala"], ["GG", "Guernsey"],
  ["GN", "Guinea"], ["GW", "Guinea-Bissau"], ["GY", "Guyana"], ["HT", "Haiti"],
  ["HN", "Honduras"], ["HK", "Hong Kong"], ["HU", "Hungary"], ["IS", "Iceland"],
  ["IN", "India"], ["ID", "Indonesia"], ["IR", "Iran"], ["IQ", "Iraq"],
  ["IE", "Ireland"], ["IM", "Isle of Man"], ["IL", "Israel"], ["IT", "Italy"],
  ["JM", "Jamaica"], ["JP", "Japan"], ["JE", "Jersey"], ["JO", "Jordan"],
  ["KZ", "Kazakhstan"], ["KE", "Kenya"], ["KI", "Kiribati"], ["KW", "Kuwait"],
  ["KG", "Kyrgyzstan"], ["LA", "Laos"], ["LV", "Latvia"], ["LB", "Lebanon"],
  ["LS", "Lesotho"], ["LR", "Liberia"], ["LY", "Libya"], ["LI", "Liechtenstein"],
  ["LT", "Lithuania"], ["LU", "Luxembourg"], ["MO", "Macao"], ["MG", "Madagascar"],
  ["MW", "Malawi"], ["MY", "Malaysia"], ["MV", "Maldives"], ["ML", "Mali"],
  ["MT", "Malta"], ["MH", "Marshall Islands"], ["MQ", "Martinique"], ["MR", "Mauritania"],
  ["MU", "Mauritius"], ["YT", "Mayotte"], ["MX", "Mexico"], ["FM", "Micronesia"],
  ["MD", "Moldova"], ["MC", "Monaco"], ["MN", "Mongolia"], ["ME", "Montenegro"],
  ["MS", "Montserrat"], ["MA", "Morocco"], ["MZ", "Mozambique"], ["MM", "Myanmar"],
  ["NA", "Namibia"], ["NR", "Nauru"], ["NP", "Nepal"], ["NL", "Netherlands"],
  ["NC", "New Caledonia"], ["NZ", "New Zealand"], ["NI", "Nicaragua"], ["NE", "Niger"],
  ["NG", "Nigeria"], ["NU", "Niue"], ["NF", "Norfolk Island"], ["KP", "North Korea"],
  ["MK", "North Macedonia"], ["MP", "Northern Mariana Islands"], ["NO", "Norway"],
  ["OM", "Oman"], ["PK", "Pakistan"], ["PW", "Palau"], ["PS", "Palestine"],
  ["PA", "Panama"], ["PG", "Papua New Guinea"], ["PY", "Paraguay"], ["PE", "Peru"],
  ["PH", "Philippines"], ["PN", "Pitcairn"], ["PL", "Poland"], ["PT", "Portugal"],
  ["PR", "Puerto Rico"], ["QA", "Qatar"], ["RE", "Reunion"], ["RO", "Romania"],
  ["RU", "Russia"], ["RW", "Rwanda"], ["WS", "Samoa"], ["SM", "San Marino"],
  ["ST", "Sao Tome and Principe"], ["SA", "Saudi Arabia"], ["SN", "Senegal"],
  ["RS", "Serbia"], ["SC", "Seychelles"], ["SL", "Sierra Leone"], ["SG", "Singapore"],
  ["SX", "Sint Maarten"], ["SK", "Slovakia"], ["SI", "Slovenia"], ["SB", "Solomon Islands"],
  ["SO", "Somalia"], ["ZA", "South Africa"], ["GS", "South Georgia"], ["KR", "South Korea"],
  ["SS", "South Sudan"], ["ES", "Spain"], ["LK", "Sri Lanka"], ["BL", "St. Barthelemy"],
  ["KN", "St. Kitts and Nevis"], ["LC", "St. Lucia"], ["MF", "St. Martin"],
  ["PM", "St. Pierre and Miquelon"], ["VC", "St. Vincent and Grenadines"], ["SD", "Sudan"],
  ["SR", "Suriname"], ["SJ", "Svalbard and Jan Mayen"], ["SE", "Sweden"],
  ["CH", "Switzerland"], ["SY", "Syria"], ["TW", "Taiwan"], ["TJ", "Tajikistan"],
  ["TZ", "Tanzania"], ["TH", "Thailand"], ["TL", "Timor-Leste"], ["TG", "Togo"],
  ["TK", "Tokelau"], ["TO", "Tonga"], ["TT", "Trinidad and Tobago"], ["TN", "Tunisia"],
  ["TR", "Turkey"], ["TM", "Turkmenistan"], ["TC", "Turks and Caicos Islands"],
  ["TV", "Tuvalu"], ["VI", "U.S. Virgin Islands"], ["UG", "Uganda"], ["UA", "Ukraine"],
  ["AE", "United Arab Emirates"], ["GB", "United Kingdom"], ["US", "United States"],
  ["UY", "Uruguay"], ["UZ", "Uzbekistan"], ["VU", "Vanuatu"], ["VA", "Vatican City"],
  ["VE", "Venezuela"], ["VN", "Vietnam"], ["WF", "Wallis and Futuna"],
  ["EH", "Western Sahara"], ["YE", "Yemen"], ["ZM", "Zambia"], ["ZW", "Zimbabwe"]
];

const allCurrencies = [
  ["aed", "United Arab Emirates Dirham"], ["afn", "Afghan Afghani"], ["all", "Albanian Lek"],
  ["amd", "Armenian Dram"], ["ang", "Netherlands Antillean Guilder"], ["aoa", "Angolan Kwanza"],
  ["ars", "Argentine Peso"], ["aud", "Australian Dollar"], ["awg", "Aruban Florin"],
  ["azn", "Azerbaijani Manat"], ["bam", "Bosnia-Herzegovina Convertible Mark"], ["bbd", "Barbadian Dollar"],
  ["bdt", "Bangladeshi Taka"], ["bgn", "Bulgarian Lev"], ["bhd", "Bahraini Dinar"],
  ["bif", "Burundian Franc"], ["bmd", "Bermudan Dollar"], ["bnd", "Brunei Dollar"],
  ["bob", "Bolivian Boliviano"], ["brl", "Brazilian Real"], ["bsd", "Bahamian Dollar"],
  ["btn", "Bhutanese Ngultrum"], ["bwp", "Botswanan Pula"], ["byn", "New Belarusian Ruble"],
  ["bzd", "Belize Dollar"], ["cad", "Canadian Dollar"], ["cdf", "Congolese Franc"],
  ["chf", "Swiss Franc"], ["clp", "Chilean Peso"], ["cny", "Chinese Yuan"],
  ["cop", "Colombian Peso"], ["crc", "Costa Rican Colón"], ["cup", "Cuban Peso"],
  ["cve", "Cape Verdean Escudo"], ["czk", "Czech Republic Koruna"], ["djf", "Djiboutian Franc"],
  ["dkk", "Danish Krone"], ["dop", "Dominican Peso"], ["dzd", "Algerian Dinar"],
  ["egp", "Egyptian Pound"], ["ern", "Eritrean Nakfa"], ["etb", "Ethiopian Birr"],
  ["eur", "Euro"], ["fjd", "Fijian Dollar"], ["fkp", "Falkland Islands Pound"],
  ["gbp", "British Pound Sterling"], ["gel", "Georgian Lari"], ["ghs", "Ghanaian Cedi"],
  ["gip", "Gibraltar Pound"], ["gmd", "Gambian Dalasi"], ["gnf", "Guinean Franc"],
  ["gtq", "Guatemalan Quetzal"], ["gyd", "Guyanaese Dollar"], ["hkd", "Hong Kong Dollar"],
  ["hnl", "Honduran Lempira"], ["htg", "Haitian Gourde"], ["huf", "Hungarian Forint"],
  ["idr", "Indonesian Rupiah"], ["ils", "Israeli New Sheqel"], ["inr", "Indian Rupee"],
  ["iqd", "Iraqi Dinar"], ["irr", "Iranian Rial"], ["isk", "Icelandic Króna"],
  ["jmd", "Jamaican Dollar"], ["jod", "Jordanian Dinar"], ["jpy", "Japanese Yen"],
  ["kes", "Kenyan Shilling"], ["kgs", "Kyrgystani Som"], ["khr", "Cambodian Riel"],
  ["kmf", "Comorian Franc"], ["kpw", "North Korean Won"], ["krw", "South Korean Won"],
  ["kwd", "Kuwaiti Dinar"], ["kyd", "Cayman Islands Dollar"], ["kzt", "Kazakhstani Tenge"],
  ["lak", "Laotian Kip"], ["lbp", "Lebanese Pound"], ["lkr", "Sri Lankan Rupee"],
  ["lrd", "Liberian Dollar"], ["lsl", "Lesotho Loti"], ["lyd", "Libyan Dinar"],
  ["mad", "Moroccan Dirham"], ["mdl", "Moldovan Leu"], ["mga", "Malagasy Ariary"],
  ["mkd", "Macedonian Denar"], ["mmk", "Myanma Kyat"], ["mnt", "Mongolian Tugrik"],
  ["mop", "Macanese Pataca"], ["mru", "Mauritanian Ouguiya"], ["mur", "Mauritian Rupee"],
  ["mvr", "Maldivian Rufiyaa"], ["mwk", "Malawian Kwacha"], ["mxn", "Mexican Peso"],
  ["myr", "Malaysian Ringgit"], ["mzn", "Mozambican Metical"], ["nad", "Namibian Dollar"],
  ["ngn", "Nigerian Naira"], ["nio", "Nicaraguan Córdoba"], ["nok", "Norwegian Krone"],
  ["npr", "Nepalese Rupee"], ["nzd", "New Zealand Dollar"], ["omr", "Omani Rial"],
  ["pab", "Panamanian Balboa"], ["pen", "Peruvian Nuevo Sol"], ["pgk", "Papua New Guinean Kina"],
  ["php", "Philippine Peso"], ["pkr", "Pakistani Rupee"], ["pln", "Polish Zloty"],
  ["pyg", "Paraguayan Guarani"], ["qar", "Qatari Rial"], ["ron", "Romanian Leu"],
  ["rsd", "Serbian Dinar"], ["rub", "Russian Ruble"], ["rwf", "Rwandan Franc"],
  ["sar", "Saudi Riyal"], ["sbd", "Solomon Islands Dollar"], ["scr", "Seychellois Rupee"],
  ["sdg", "Sudanese Pound"], ["sek", "Swedish Krona"], ["sgd", "Singapore Dollar"],
  ["shp", "Saint Helena Pound"], ["sll", "Sierra Leonean Leone"], ["sos", "Somali Shilling"],
  ["srd", "Surinamese Dollar"], ["stn", "São Tomé and Príncipe Dobra"], ["svc", "Salvadoran Colón"],
  ["syp", "Syrian Pound"], ["szl", "Swazi Lilangeni"], ["thb", "Thai Baht"],
  ["tjs", "Tajikistani Somoni"], ["tmt", "Turkmenistani Manat"], ["tnd", "Tunisian Dinar"],
  ["top", "Tongan Pa'anga"], ["try", "Turkish Lira"], ["ttd", "Trinidad and Tobago Dollar"],
  ["twd", "New Taiwan Dollar"], ["tzs", "T Tanzanian Shilling"], ["uah", "Ukrainian Hryvnia"],
  ["ugx", "Ugandan Shilling"], ["usd", "US Dollar"], ["uyu", "Uruguayan Peso"],
  ["uzs", "Uzbekistan Som"], ["ves", "Venezuelan Bolívar"], ["vnd", "Vietnamese Dong"],
  ["vuv", "Vanuatu Vatu"], ["wst", "Samoan Tala"], ["xaf", "CFA Franc BEAC"],
  ["xcd", "East Caribbean Dollar"], ["xof", "CFA Franc BCEAO"], ["xpf", "CFP Franc"],
  ["yer", "Yemeni Rial"], ["zar", "South African Rand"], ["zmw", "Zambian Kwacha"],
  ["zwl", "Zimbabwean Dollar"]
];

const CONFIG_FIELD_MAP = {
  sda_pin: ['hardware','sda_pin'], scl_pin: ['hardware','scl_pin'], button_pin: ['hardware','button_pin'], button_type: ['hardware','button_type'],
  refresh_min: ['general','refresh_min'], time_format: ['general','time_format'], auto_detect: ['general','auto_detect'],
  latitude: ['general','latitude'], longitude: ['general','longitude'], country: ['general','country'], country_code: ['general','country_code'],
  city: ['general','city'], timezone: ['general','timezone'], date_display: ['general','date_display'],
  theme_bg: ['theme','bg'], theme_card: ['theme','card'], theme_accent: ['theme','accent'], theme_text: ['theme','text'],
  night_mode: ['night','mode'], night_start: ['night','start'], night_end: ['night','end'], night_action: ['night','action'], night_dim_start: ['night','dim_start'],
  auto_cycle: ['screens','auto_cycle'], screen_int: ['screens','interval_sec'], anim_mask: ['screens','anim_mask'], screen_order: ['screens','order'],
  show_time: ['screens','show_time'], show_calendar: ['screens','show_calendar'], show_weather: ['screens','show_weather'], show_aqi: ['screens','show_aqi'],
  show_daylight: ['screens','show_daylight'], show_moon: ['screens','show_moon'], show_iss: ['screens','show_iss'], show_flight: ['screens','show_flight'], show_population: ['screens','show_population'], show_pc: ['screens','show_pc'],
  show_media: ['screens','show_media'], show_stock: ['screens','show_stock'], show_crypto: ['screens','show_crypto'], show_currency: ['screens','show_currency'],
  show_bambu: ['screens','show_bambu'],
  hide_empty_pc: ['screens','hide_empty_pc'], hide_empty_media: ['screens','hide_empty_media'], hide_empty_bambu: ['screens','hide_empty_bambu'], hide_empty_flight: ['screens','hide_empty_flight'],
  cal_start: ['calendar','start_day'], cal_hol: ['calendar','show_holidays'], cal_min: ['calendar','minimal'],
  temp_unit: ['weather','temp_unit'], round_temps: ['weather','round_temps'], weather_show_header: ['weather','show_header'], custom_weather_int_min: ['weather','custom_sync_min'], weather_values: ['weather','values'],
  aqi_type: ['aqi','type'], aqi_show_header: ['aqi','show_header'], custom_aqi_int_min: ['aqi','custom_sync_min'], aqi_values: ['aqi','values'],
  daylight_min: ['daylight','minimal'],
  moon_min: ['moon','minimal'],
  iss_mode: ['iss','mode'], iss_units: ['iss','units'], custom_iss_int_min: ['iss','custom_sync_min'],
  flight_mode: ['flight','mode'], flight_radius_nm: ['flight','radius_nm'], flight_units: ['flight','units'], flight_primary_info: ['flight','primary_info'], flight_secondary_info: ['flight','secondary_info'], custom_flight_int_min: ['flight','custom_sync_min'],
  pop_show_world: ['population','show_world'], pop_show_country: ['population','show_country'],
  stock_fn: ['stocks','fn'], custom_stock_int_min: ['stocks','custom_sync_min'], stock_symbols: ['stocks','symbols'],
  crypto_fn: ['crypto','fn'], custom_crypto_int_min: ['crypto','custom_sync_min'], crypto_ids: ['crypto','ids'],
  currency_fn: ['currency','fn'], custom_currency_int_min: ['currency','custom_sync_min'], currency_bases: ['currency','bases'], currency_targets: ['currency','targets'], currency_multipliers: ['currency','multipliers'],
  bambu_ip: ['printer','ip'], bambu_sn: ['printer','sn'], bambu_code: ['printer','code'],
};

// State variables
let isConnected = false;
let connectedTo = "";
let isConfigLoaded = false;
let formDirty = false;
let currentDeviceId = "";
let currentDeviceIp = "";
let statusLockUntil = 0;
let isLoggingPaused = true;

// Functions
function applyLiveTheme() {
    const root = document.documentElement;
    root.style.setProperty('--base-bg', document.getElementById('theme_bg').value);
    root.style.setProperty('--base-surface', document.getElementById('theme_card').value);
    root.style.setProperty('--base-primary', document.getElementById('theme_accent').value);
    root.style.setProperty('--base-text', document.getElementById('theme_text').value);
}

function populateDropdowns() {
    const hwPins = document.querySelectorAll('.hw-pin');
    if (hwPins) {
        hwPins.forEach(select => {
            for (let i = 0; i <= 21; i++) {
                let opt = document.createElement("option");
                opt.value = i;
                opt.text = "GPIO " + i;
                select.add(opt);
            }
            select.addEventListener('change', updatePinSelects);
        });
    }

    const countrySelect = document.querySelector('select[name="country_code"]');
    if (countrySelect) {
        allCountries.forEach(c => {
            let opt = document.createElement("option");
            opt.value = c[0];
            opt.text = c[1];
            countrySelect.add(opt);
        });
    }

    const stockSelect = document.querySelector('select[name="stock_symbol"]');
    if (stockSelect) {
        topStocks.forEach(s => {
            let opt = document.createElement("option");
            opt.value = s[1];
            opt.text = s[0] + " - " + s[1];
            stockSelect.add(opt);
        });
    }
    
    const cryptoSelect = document.querySelector('select[name="crypto_id"]');
    if (cryptoSelect) {
        topCoins.forEach(c => {
            let opt = document.createElement("option");
            opt.value = c[0];
            opt.text = c[1];
            cryptoSelect.add(opt);
        });
    }
    
    const baseSelect = document.querySelector('select[name="currency_base"]');
    const targetSelect = document.querySelector('select[name="currency_target"]');
    if (baseSelect && targetSelect) {
        allCurrencies.forEach(c => {
            let opt1 = document.createElement("option");
            opt1.value = c[0];
            opt1.text = c[0].toUpperCase() + " - " + c[1];
            baseSelect.add(opt1);
            
            let opt2 = document.createElement("option");
            opt2.value = c[0];
            opt2.text = c[0].toUpperCase() + " - " + c[1];
            targetSelect.add(opt2);
        });
    }

    const tzSelect = document.querySelector('select[name="timezone"]');
    if (tzSelect) {
        tzSelect.innerHTML = "";
        
        if (typeof Intl !== 'undefined' && Intl.supportedValuesOf) {
            Intl.supportedValuesOf('timeZone').forEach(tz => {
                let opt = document.createElement("option");
                opt.value = tz;
                opt.text = tz;
                tzSelect.add(opt);
            });
        } else {
            let opt = document.createElement("option");
            opt.value = "UTC";
            opt.text = "UTC";
            tzSelect.add(opt);
        }
    }
}

function updatePinSelects() {
    const selects = document.querySelectorAll('.hw-pin');
    const selectedVals = Array.from(selects).map(s => s.value);
    selects.forEach(select => {
        Array.from(select.options).forEach(opt => {
            opt.disabled = selectedVals.includes(opt.value) && opt.value !== select.value;
        });
    });
}

function setUiStatus(text, color, lockDurationMs = 0) {
    if (Date.now() < statusLockUntil && lockDurationMs === 0) return;

    const status = document.getElementById("status-text");
    if(status) {
        status.innerText = text;
        status.style.color = color;
    }
    
    if (lockDurationMs > 0) {
        statusLockUntil = Date.now() + lockDurationMs;
    }
}

async function updateStats() {
    try {
        const jsonStr = await invoke("get_stats");
        if (!jsonStr || jsonStr === "{}") return;
        
        const data = JSON.parse(jsonStr);
        
        if (data.pc_id !== undefined) {
            const idText = document.getElementById("device-id-text");
            if (idText) {
                idText.innerText = data.pc_id.split(':')[0]; 
            }
        }

        if (data.cpu_percent !== undefined) {
            document.getElementById("cpu").innerText = Math.round(data.cpu_percent) + "%";
        }
        if (data.net_down_kb !== undefined) {
            let val = data.net_down_kb >= 1024 ? (data.net_down_kb / 1024).toFixed(1) : data.net_down_kb;
            let unit = data.net_down_kb >= 1024 ? "MB/s" : "KB/s";
            document.getElementById("dl-val").innerText = val;
            document.getElementById("dl-unit").innerText = unit;
        }
        if (data.mem_percent !== undefined) {
            document.getElementById("ram").innerText = Math.round(data.mem_percent) + "%";
        }
        if (data.disk_percent !== undefined) {
            document.getElementById("disk").innerText = Math.round(data.disk_percent) + "%";
        }
        if (data.media_status !== undefined) {
            const mStatus = document.getElementById("media-status");
            const mName = document.getElementById("media-name");
            const mAuthor = document.getElementById("media-author");
            const mAlbum = document.getElementById("media-album");
            
            let hasValidMedia = data.media_name && data.media_name !== "" && data.media_name.toLowerCase() !== "unknown";

            if (mStatus) {
                const statusText = hasValidMedia ? (data.media_status || "stopped") : "stopped"; 
                mStatus.innerText = statusText.toUpperCase();
                
                if (statusText === "playing") mStatus.style.color = COLOR_SUCCESS; 
                else if (statusText === "paused") mStatus.style.color = COLOR_INFO; 
                else mStatus.style.color = COLOR_MUTED; 
            }
            
            if (mName) {
                mName.innerText = hasValidMedia ? data.media_name : "No Media";
            }
            
            if (mAuthor) {
                if (hasValidMedia && data.media_author) {
                    mAuthor.innerText = data.media_author;
                    mAuthor.classList.remove("hidden");
                } else {
                    mAuthor.classList.add("hidden");
                }
            }
            
            if (mAlbum) {
                if (hasValidMedia && data.media_album) {
                    mAlbum.innerText = data.media_album;
                    mAlbum.classList.remove("hidden");
                } else {
                    mAlbum.classList.add("hidden");
                }
            }
        }
        if (!document.getElementById("logs-panel")?.classList.contains("hidden") && !isLoggingPaused) {
            try {
                const logs = await invoke("get_logs");
                if (logs && logs.length > 0) {
                    const logContainer = document.getElementById("log-container");
                    if (logContainer) {
                        logs.forEach(log => {
                            const line = document.createElement("div");
                            line.innerText = `> ${log}`;
                            logContainer.appendChild(line);
                        });
                        while (logContainer.children.length > 150) {
                            logContainer.removeChild(logContainer.firstChild);
                        }
                        logContainer.scrollTop = logContainer.scrollHeight;
                    }
                }
            } catch(e) {}
        }
    } catch (e) { }
}

function handleDisconnectUI() {
    isConfigLoaded = false;
    const wrap = document.getElementById("config-wrapper");
    const ph = document.getElementById("config-placeholder");
    if(wrap) wrap.classList.add("hidden");
    if(ph) { 
        ph.classList.remove("hidden"); 
        ph.innerText = "Device configuration will be displayed after connection is established."; 
    }
    
    const logsPanel = document.getElementById("logs-panel");
    if (logsPanel) logsPanel.classList.add("hidden");
    const logContainer = document.getElementById("log-container");
    if (logContainer) logContainer.innerHTML = "";
}

async function loadPorts() {
    try {
        const statusObj = await invoke("get_ports"); 
        const select = document.getElementById("port-select");
        const btn = document.getElementById("conn-btn");
        const currentVal = select.value;
        const isConnecting = btn && btn.innerText === "Connecting...";

        select.innerHTML = ""; 
        
        if (statusObj.ports.length === 0) {
            let opt = document.createElement("option");
            opt.text = "No Ports Found";
            select.add(opt);
        } else {
            statusObj.ports.forEach((p) => {
                let opt = document.createElement("option");
                opt.value = p;
                opt.text = p;
                select.add(opt);
            });
        }

        if (statusObj.status_text && statusObj.status_text.includes("Scanning") && isConnecting) {
            btn.innerText = "Connect";
            btn.disabled = false;
            if (select) select.disabled = false;
        }

        if (statusObj.connected) {
            select.value = statusObj.connected;
            if (!isConnected) {
                isConnected = true;
                if(btn) { btn.innerText = "Disconnect"; btn.className = "btn-secondary"; btn.disabled = false; }
                if(select) select.disabled = true;

                const ph = document.getElementById("config-placeholder");
                if(ph && !isConfigLoaded) { ph.innerText = "Connection established - waiting for configuration data..."; }

                setTimeout(fetchDeviceData, POST_CONNECT_SYNC_DELAY_MS);
            } else if (statusObj.connected !== connectedTo) {
                // Connection moved (e.g. Wi-Fi -> USB once the device answered on USB), reload from the new link
                setTimeout(fetchDeviceData, POST_CONNECT_SYNC_DELAY_MS);
            }
            connectedTo = statusObj.connected;
        } else {
            connectedTo = "";
            if (isConnected) {
                isConnected = false;
                if(btn) { btn.innerText = "Connect"; btn.className = "btn-secondary"; btn.disabled = false; }
                if(select) select.disabled = false;
                
                handleDisconnectUI();
            }
            if (currentVal && statusObj.ports.includes(currentVal) && !isConnected && !isConnecting) {
                select.value = currentVal;
            }
        }

        if (statusObj.status_text) {
            const lowerText = statusObj.status_text.toLowerCase();
            if (lowerText.includes("failed") || lowerText.includes("error") || lowerText.includes("❌")) {
                setUiStatus(statusObj.status_text, COLOR_ERROR); 
            } else if (lowerText.includes("connecting to")) {
                setUiStatus(statusObj.status_text, COLOR_MUTED);
            } else if (lowerText.includes("wifi")) {
                setUiStatus(statusObj.status_text, COLOR_INFO); 
            } else if (lowerText.includes("usb")) {
                setUiStatus(statusObj.status_text, COLOR_SUCCESS); 
            } else {
                setUiStatus(statusObj.status_text, COLOR_MUTED);    
            }
        }

        const ipText = document.getElementById("device-ip-text");
        const linkStatus = document.getElementById("tinytosh-link-status");

        if (ipText && linkStatus) {
            let activeConn = statusObj.connected || "";
            
            if (activeConn.startsWith("Serial:")) {
                if (currentDeviceIp) {
                    ipText.innerText = `TINYTOSH IP: ${currentDeviceIp}`;
                } else {
                    ipText.innerText = "TINYTOSH IP: --";
                }
            } else {
                if (statusObj.target_ip) {
                    currentDeviceIp = statusObj.target_ip;
                    ipText.innerText = `TINYTOSH IP: ${statusObj.target_ip}`;
                } else if (isConnected && currentDeviceIp) {
                    ipText.innerText = `TINYTOSH IP: ${currentDeviceIp}`;
                } else {
                    ipText.innerText = "TINYTOSH IP: --";
                }
            }

            if (isConnected && statusObj.connected) {
                let target = statusObj.connected;

                const logsPanel = document.getElementById("logs-panel");
                if (logsPanel) logsPanel.classList.remove("hidden");
                
                if (target.startsWith("WiFi:")) {
                    let name = target.split(" ")[1]; 
                    linkStatus.innerText = "🔒 PAIRED TO " + (name ? name.toUpperCase() : "TINYTOSH");
                    linkStatus.style.color = COLOR_SUCCESS;
                } 
                else if (target.startsWith("Serial:")) {
                    let port = target.replace("Serial: ", "");
                    let devName = currentDeviceId ? currentDeviceId.toUpperCase() : "USB DEVICE";
                    linkStatus.innerText = "🔒 PAIRED TO " + devName;
                    linkStatus.style.color = COLOR_SUCCESS;
                }
            } else {
                linkStatus.innerText = "NOT CONNECTED";
                linkStatus.style.color = COLOR_MUTED;
                currentDeviceId = "";
                currentDeviceIp = "";
            }
        }

    } catch (e) { }
}

async function toggleConnection() {
    const select = document.getElementById("port-select");
    const btn = document.getElementById("conn-btn");
    
    if (!isConnected) {
        const port = select.value;
        if (!port || port === "No Ports Found") return;
        try {
            const ph = document.getElementById("config-placeholder");
            if(ph && !isConfigLoaded) { ph.innerText = "Attempting connection..."; }

            btn.innerText = "Connecting...";
            btn.disabled = true;
            select.disabled = true;

            await invoke("toggle_connection", { portName: port });
        } catch (error) {
            setUiStatus(error, COLOR_ERROR);
            btn.innerText = "Connect";
            btn.disabled = false;
            select.disabled = false;
        }
    } else {
        try {
            await invoke("toggle_connection", { portName: "" });
            isConnected = false;
            btn.innerText = "Connect"; 
            btn.className = "btn-secondary";
            select.disabled = false;
            handleDisconnectUI();
        } catch(e) {}
    }
}

async function initAutostart() {
    const cb = document.getElementById("autostart-cb");
    if (!cb) return;
    try {
        const isEnabled = await invoke("check_autostart");
        cb.checked = isEnabled;
        cb.addEventListener("change", async (e) => {
            try { await invoke("set_autostart", { enable: e.target.checked }); } 
            catch (err) { e.target.checked = !e.target.checked; }
        });
    } catch (e) { }
}

function updateVisibility() {
  var pairs = [
      ['autoDetect','manualFields',true], ['nightMode','nightFields',false],
      ['showTime', 'timeContent',false], ['showCalendar', 'calendarContent',false],
      ['showWeather','weatherContent',false], ['showAQI','aqiContent',false],
      ['showDaylight', 'daylightContent', false], ['showMoon', 'moonContent', false],
      ['showIss', 'issContent', false], ['showFlight', 'flightContent', false],
      ['showPopulation', 'popContent', false],
      ['showStock','stockContent',false], ['showCrypto','cryptoContent',false],
      ['showCurrency','currencyContent',false], ['showPc','pcContent',false],
      ['showMedia', 'mediaContent', false], ['showBambu', 'bambuContent', false],
      ['customWeatherSyncChk','customWeatherSyncFields',false], ['customAqiSyncChk','customAqiSyncFields',false],
      ['customStockSyncChk','customStockSyncFields',false], ['customCryptoSyncChk','customCryptoSyncFields',false],
      ['customCurrencySyncChk','customCurrencySyncFields',false], ['customIssSyncChk','customIssSyncFields',false],
      ['customFlightSyncChk','customFlightSyncFields',false]
  ];
  pairs.forEach(p => {
    var ch = document.getElementById(p[0]); if(!ch) return;
    var target = document.getElementById(p[1]);
    var shouldHide = p[2] ? ch.checked : !ch.checked;
    target.className = shouldHide ? 'collapsible hidden' : 'collapsible';
    target.querySelectorAll('input, select').forEach(el => el.disabled = shouldHide);
  });

  var ac = document.getElementById('autoCycle');
  var si = document.getElementById('screenIntInput');
  if(ac && si) si.disabled = !ac.checked;

  updateFlightSecondaryVisibility();
  updateValueLimits('weather', 6);
  updateValueLimits('aqi', 6);
}

function updateFlightSecondaryVisibility() {
  var radarChk = document.getElementById('flightModeRadar');
  if (!radarChk) return;
  var shouldHide = !radarChk.checked;
  ['flightPrimaryGroup', 'flightSecondaryGroup'].forEach(id => {
    var group = document.getElementById(id);
    if (!group) return;
    group.className = shouldHide ? 'collapsible hidden' : 'collapsible';
    group.querySelectorAll('input').forEach(el => el.disabled = shouldHide);
  });
}

function updateValueLimits(prefix, maxNoHeader) {
  const headerRadio = document.querySelector('[name="'+prefix+'_show_header"]:checked');
  const max = (headerRadio && headerRadio.value === '1') ? 3 : maxNoHeader;
  const boxes = document.querySelectorAll('.'+prefix+'-val-chk');
  const checked = Array.from(boxes).filter(cb => cb.checked);
  if (checked.length > max) checked.slice(max).forEach(cb => cb.checked = false);
  const checkedCount = Array.from(boxes).filter(cb => cb.checked).length;
  boxes.forEach(cb => { cb.disabled = !cb.checked && checkedCount >= max; });

  const label = document.getElementById(prefix + 'ValuesLabel');
  if (label) label.innerText = 'Extra Values (' + ((headerRadio && headerRadio.value === '1') ? 'up to 3' : 'up to 6') + '):';
}
window.updateValueLimits = updateValueLimits;

function updateExtraValueTiles(prefix, values) {
  const selected = values || [];
  document.querySelectorAll('.' + prefix + '-extra-tile').forEach(t => {
    t.classList.toggle('hidden', !selected.includes(t.dataset.valueKey));
  });
}

function checkPopSafetyNet() {
    const wld = document.getElementById('popWldChk');
    const ctr = document.getElementById('popCtrChk');
    if (wld && ctr && !wld.checked && !ctr.checked) wld.checked = true;
    if (wld) document.querySelectorAll('.pop-wld-tile').forEach(el => el.classList.toggle('hidden', !wld.checked));
    if (ctr) document.querySelectorAll('.pop-ctr-tile').forEach(el => el.classList.toggle('hidden', !ctr.checked));
}

function updateNightAction() {
    const action = document.getElementById('nightActionSelect').value;
    const dimCont = document.getElementById('dimStartContainer');
    if (action === '3') {
        dimCont.style.display = 'block';
    } else {
        dimCont.style.display = 'none';
    }
}

function reorderPhysicalPanels(orderCsv) {
    const container = document.getElementById('dynamic-panels-container');
    if (!container || !orderCsv) return;
    const orderArr = orderCsv.split(',');
    orderArr.forEach(id => {
        const panel = document.getElementById(`panel-${id}`);
        if (panel) container.appendChild(panel);
    });
}

function syncScreenOrder(isUserInput = false) {
  const list = document.getElementById('sortable-list');
  const orderInput = document.getElementById('screenOrderInput');
  const items = [...list.querySelectorAll('.sortable-item')];
  let enabled = [], disabled = [];

  items.forEach(item => {
    const targetId = item.getAttribute('data-target');
    const cb = document.getElementById(targetId);
    if (cb && cb.checked) {
      item.classList.remove('disabled'); item.setAttribute('draggable', 'true'); enabled.push(item);
    } else {
      item.classList.add('disabled'); item.removeAttribute('draggable'); disabled.push(item);
    }
  });

  list.innerHTML = '';
  enabled.forEach(el => list.appendChild(el));
  disabled.forEach(el => list.appendChild(el));

  const currentOrder = [...list.querySelectorAll('.sortable-item')].map(item => item.getAttribute('data-id')).join(',');
  orderInput.value = currentOrder;
  
  reorderPhysicalPanels(currentOrder);
  if (isUserInput) formDirty = true;
}

function toggleNone() {
  const noneBox = document.getElementById('animNone');
  const others = document.querySelectorAll('.anim-chk');
  others.forEach(cb => {
    cb.disabled = noneBox.checked;
    if(noneBox.checked) cb.checked = false;
    cb.parentElement.style.opacity = noneBox.checked ? '0.5' : '1';
  });
}

function checkSafetyNet() {
  if(!document.getElementById('animNone').checked) {
    let count = 0;
    document.querySelectorAll('.anim-chk').forEach(cb => { if(cb.checked) count++; });
    if(count === 0) {
      document.getElementById('animNone').checked = true;
      toggleNone();
    }
  }
}

function updateLiveHeader() {
    const cityInput = document.querySelector('input[name="city"]');
    const countrySel = document.querySelector('select[name="country_code"]');
    const tzSel = document.querySelector('select[name="timezone"]');

    const city = (cityInput && cityInput.value) ? cityInput.value : "--";
    const countryName = (countrySel && countrySel.selectedIndex >= 0) ? countrySel.options[countrySel.selectedIndex].text : "--";
    const countryCode = countrySel ? countrySel.value : null;
    const tz = (tzSel && tzSel.value) ? tzSel.value : "--";

    const locInfo = document.getElementById("location-info");
    if (locInfo && city !== "--") locInfo.innerText = `📍 ${city}, ${countryName} (${tz})`;

    const greetingElement = document.getElementById("greetings-text");
    if (greetingElement) {
        if (countryCode && countryGreetings[countryCode]) {
            greetingElement.innerText = countryGreetings[countryCode];
            greetingElement.style.display = "block";
        } else {
            greetingElement.style.display = "none";
        }
    }
}

const SYNC_TOGGLES = { location: 'autoDetect', 1: 'showCalendar', 2: 'showWeather', 3: 'showAQI', 4: 'showDaylight', 5: 'showMoon', 6: 'showIss', 7: 'showFlight', 8: 'showPopulation', 9: 'showStock', 10: 'showCrypto', 11: 'showCurrency' };
const SYNC_TILES = { 2: 'weather', 3: 'aqi', 4: 'daylight', 5: 'moon', 6: 'iss', 7: 'flight', 8: 'pop', 9: 'stock', 10: 'crypto', 11: 'currency' };
let syncStatus = {}, syncReceivedAt = 0;

function fmtAgo(s) { if (s < 60) return s + ' s'; if (s < 3600) return Math.floor(s / 60) + ' min'; return Math.floor(s / 3600) + ' h'; }
function fmtCountdown(s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }

function renderSync() {
    const elapsed = Math.floor((Date.now() - syncReceivedAt) / 1000);
    Object.keys(SYNC_TOGGLES).forEach(key => {
        const badge = document.getElementById('sync-badge-' + key);
        const toggle = document.getElementById(SYNC_TOGGLES[key]);
        const s = syncStatus[key];
        const visible = !!(s && toggle && toggle.checked);
        let text = '';
        if (visible && s.state === 'ok') text = 'OK · ' + fmtAgo(s.ago + elapsed) + ' ago';
        else if (visible && (s.state === 'error' || s.state === 'retrying')) {
            text = s.error + (s.limit ? ' · ' + s.failures + '/' + s.limit + ' fails' : (s.failures > 1 ? ' · ' + s.failures + ' fails' : ''));
            if (s.retry_in !== undefined) { const left = s.retry_in - elapsed; text += left > 0 ? ' · retry in ' + fmtCountdown(left) : ' · retrying…'; }
        } else if (visible) text = 'Waiting for sync';
        if (badge) {
            badge.className = 'sync-badge ' + (visible ? s.state : 'hidden');
            badge.innerHTML = "<span class='sync-dot'></span>";
            badge.appendChild(document.createTextNode(text));
        }
        const tile = SYNC_TILES[key] ? document.getElementById(SYNC_TILES[key] + '-no-data') : null;
        if (tile) {
            if (tile.dataset.orig === undefined) tile.dataset.orig = tile.textContent;
            tile.textContent = (visible && s.state === 'error') ? '⚠️ ' + text : tile.dataset.orig;
        }
    });
}

async function fetchDeviceData() {
    try {
        const jsonStr = await invoke("fetch_device_data");
        const d = JSON.parse(jsonStr);
        syncStatus = d.sync || {};
        syncReceivedAt = Date.now();
        renderSync();

        const set = (id, val, html=false) => { const el = document.getElementById(id); if(el && val !== undefined) { if(html) el.innerHTML = val; else el.innerText = val; return true; } return false; };
        const setVal = (name, val) => { const el = document.querySelector('[name="'+name+'"]'); if(el && document.activeElement !== el && val !== undefined) el.value = val; };
        const setCb = (id, val, byName=false) => {
            const el = byName ? document.querySelector('[name="'+id+'"]') : document.getElementById(id);
            if(el) el.checked = (val == 1 || val === true || val === "1" || val === "true");
        };
        const setRadio = (name, val) => { const el = document.querySelector('[name="'+name+'"][value="'+val+'"]'); if(el) el.checked = true; };

        const netCfg = d.config && d.config.network;
        if (netCfg && netCfg.device_id !== undefined) {
          currentDeviceId = netCfg.device_id;
        }
        if (netCfg && netCfg.ip_address !== undefined) {
          currentDeviceIp = netCfg.ip_address;
        }
        if (netCfg && (netCfg.device_id !== undefined || netCfg.ip_address !== undefined)) {
          loadPorts();
        }

        if (d.config !== undefined && !formDirty) {
            const c = d.config;
            isConfigLoaded = true;
            const wrap = document.getElementById("config-wrapper");
            const ph = document.getElementById("config-placeholder");
            if(wrap) wrap.classList.remove("hidden");
            if(ph) ph.classList.add("hidden");

            setVal('theme_bg', c.theme.bg || "#000000");
            setVal('theme_card', c.theme.card || "#111111");
            setVal('theme_accent', c.theme.accent || "#ffffff");
            setVal('theme_text', c.theme.text || "#ffffff");
            applyLiveTheme();

            setVal('sda_pin', c.hardware.sda_pin);
            setVal('scl_pin', c.hardware.scl_pin);
            setVal('button_pin', c.hardware.button_pin);
            setRadio('button_type', c.hardware.button_type);
            updatePinSelects();

            setVal('refresh_min', c.general.refresh_min);
            setCb('autoCycle', c.screens.auto_cycle);
            setVal('screen_int', c.screens.interval_sec);
            setRadio('time_format', c.general.time_format);

            setCb('autoDetect', c.general.auto_detect);
            setVal('latitude', c.general.latitude);
            setVal('longitude', c.general.longitude);
            setVal('country_code', c.general.country_code);
            setVal('city', c.general.city);
            setVal('timezone', c.general.timezone);

            setCb('nightMode', c.night.mode);
            setVal('night_start', c.night.start);
            setVal('night_dim_start', c.night.dim_start);
            setVal('night_end', c.night.end);
            setVal('night_action', c.night.action);
            updateNightAction();

            setCb('showTime', c.screens.show_time);
            setCb('date_display', c.general.date_display, true);

            setCb('showCalendar', c.screens.show_calendar);
            setRadio('cal_start', c.calendar.start_day);
            setCb('cal_hol', c.calendar.show_holidays, true);
            setCb('cal_min', c.calendar.minimal, true);

            setCb('showWeather', c.screens.show_weather);
            setRadio('temp_unit', c.weather.temp_unit);
            setCb('round_temps', c.weather.round_temps, true);
            setRadio('weather_show_header', c.weather.show_header ? 1 : 0);
            document.querySelectorAll('.weather-val-chk').forEach(cb => { cb.checked = (c.weather.values || []).includes(cb.dataset.key); });
            updateValueLimits('weather', 6);
            updateExtraValueTiles('weather', c.weather.values);
            setCb('customWeatherSyncChk', c.weather.custom_sync_min > 0 ? 1 : 0);
            setVal('custom_weather_int_min', c.weather.custom_sync_min > 0 ? c.weather.custom_sync_min : c.general.refresh_min);

            setCb('showAQI', c.screens.show_aqi);
            setRadio('aqi_type', c.aqi.type);
            setRadio('aqi_show_header', c.aqi.show_header ? 1 : 0);
            document.querySelectorAll('.aqi-val-chk').forEach(cb => { cb.checked = (c.aqi.values || []).includes(cb.dataset.key); });
            updateValueLimits('aqi', 6);
            updateExtraValueTiles('aqi', c.aqi.values);
            setCb('customAqiSyncChk', c.aqi.custom_sync_min > 0 ? 1 : 0);
            setVal('custom_aqi_int_min', c.aqi.custom_sync_min > 0 ? c.aqi.custom_sync_min : c.general.refresh_min);

            setCb('showDaylight', c.screens.show_daylight);
            setCb('daylight_min', c.daylight.minimal, true);

            setCb('showMoon', c.screens.show_moon);
            setCb('moon_min', c.moon.minimal, true);

            setCb('showIss', c.screens.show_iss);
            if (c.iss) {
                setRadio('iss_mode', c.iss.mode);
                setRadio('iss_units', c.iss.units);
                setCb('customIssSyncChk', c.iss.custom_sync_min > 0 ? 1 : 0);
                setVal('custom_iss_int_min', c.iss.custom_sync_min > 0 ? c.iss.custom_sync_min : c.general.refresh_min);
            }

            setCb('showFlight', c.screens.show_flight);
            setRadio('flight_mode', c.flight.mode);
            setVal('flight_radius_nm', c.flight.radius_nm);
            setRadio('flight_units', c.flight.units);
            setRadio('flight_primary_info', c.flight.primary_info);
            setRadio('flight_secondary_info', c.flight.secondary_info);
            setCb('customFlightSyncChk', c.flight.custom_sync_min > 0 ? 1 : 0);
            setVal('custom_flight_int_min', c.flight.custom_sync_min > 0 ? c.flight.custom_sync_min : c.general.refresh_min);
            setCb('hide_empty_flight', c.screens.hide_empty_flight, true);

            setCb('showPopulation', c.screens.show_population);
            setCb('popWldChk', c.population.show_world);
            setCb('popCtrChk', c.population.show_country);

            setCb('showPc', c.screens.show_pc);

            setCb('showStock', c.screens.show_stock);
            setCb('stock_fn', c.stocks.fn, true);
            setCb('customStockSyncChk', c.stocks.custom_sync_min > 0 ? 1 : 0);
            setVal('custom_stock_int_min', c.stocks.custom_sync_min > 0 ? c.stocks.custom_sync_min : c.general.refresh_min);
            const stCont = document.getElementById("stock-list-container");
            if (stCont) { stCont.innerHTML = ""; (c.stocks.symbols && c.stocks.symbols.length > 0 ? c.stocks.symbols : ["AAPL"]).forEach(s => window.addStockRow(s)); }

            setCb('showCrypto', c.screens.show_crypto);
            setCb('crypto_fn', c.crypto.fn, true);
            setCb('customCryptoSyncChk', c.crypto.custom_sync_min > 0 ? 1 : 0);
            setVal('custom_crypto_int_min', c.crypto.custom_sync_min > 0 ? c.crypto.custom_sync_min : c.general.refresh_min);
            const crCont = document.getElementById("crypto-list-container");
            if (crCont) { crCont.innerHTML = ""; (c.crypto.ids && c.crypto.ids.length > 0 ? c.crypto.ids : [90]).forEach(cId => window.addCryptoRow(cId)); }

            setCb('showCurrency', c.screens.show_currency);
            setCb('currency_fn', c.currency.fn, true);
            setCb('customCurrencySyncChk', c.currency.custom_sync_min > 0 ? 1 : 0);
            setVal('custom_currency_int_min', c.currency.custom_sync_min > 0 ? c.currency.custom_sync_min : c.general.refresh_min);
            const cuCont = document.getElementById("currency-list-container");
            if (cuCont) {
                cuCont.innerHTML = "";
                if (c.currency.bases && c.currency.bases.length > 0) {
                    for(let i=0; i<c.currency.bases.length; i++) window.addCurrencyRow(c.currency.bases[i], c.currency.targets[i], c.currency.multipliers[i]);
                } else { window.addCurrencyRow("usd", "eur", 1); }
            }

            setCb('showMedia', c.screens.show_media);
            setCb('showBambu', c.screens.show_bambu);
            setVal('bambu_ip', c.printer.ip);
            setVal('bambu_sn', c.printer.sn);
            setVal('bambu_code', c.printer.code);

            setCb('hide_empty_pc', c.screens.hide_empty_pc, true);
            setCb('hide_empty_media', c.screens.hide_empty_media, true);
            setCb('hide_empty_bambu', c.screens.hide_empty_bambu, true);

            if (c.screens.anim_mask !== undefined) {
                const mask = c.screens.anim_mask;
                document.querySelectorAll('.anim-chk').forEach(cb => { cb.checked = (mask & parseInt(cb.value)) !== 0; });
                const noneBox = document.getElementById('animNone');
                if (noneBox) { noneBox.checked = (mask === 0); toggleNone(); }
            }

            if (c.screens.order && !document.querySelector('.dragging')) {
                const orderArr = c.screens.order.split(',');
                const list = document.getElementById('sortable-list');
                if (list) {
                    const items = [...list.querySelectorAll('.sortable-item')];
                    orderArr.forEach(id => { const item = items.find(el => el.getAttribute('data-id') === String(id)); if(item) list.appendChild(item); });
                    document.getElementById('screenOrderInput').value = c.screens.order;
                    reorderPhysicalPanels(c.screens.order);
                }
            }

            updateVisibility();
            syncScreenOrder(false);
            formDirty = false;
        }

        const st = d.status || {};
        let timeStr = st.general && st.general.time;
        let dateStr = st.general && st.general.date;

        if (!timeStr) {
            const now = new Date();
            const formatRadio = document.querySelector('input[name="time_format"][value="12"]');
            const use12Hour = formatRadio ? formatRadio.checked : false;
            timeStr = now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', hour12: use12Hour});
            dateStr = now.toLocaleDateString([], {weekday: 'long', month: 'short', day: 'numeric'});
        }

        set('time-display', timeStr);
        set('preview-time', timeStr);
        set('preview-date', dateStr);

        const cfgTz = d.config && d.config.general && d.config.general.timezone;
        set('preview-tz', cfgTz || document.querySelector('select[name="timezone"]')?.value || "--");
        if (st.calendar && st.calendar.count !== undefined) {
            set('preview-hol', st.calendar.count > 0 ? st.calendar.count : 'No holiday data');
        }

        updateLiveHeader();

        const tempUnit = (d.config && d.config.weather) ? d.config.weather.temp_unit : 'C';
        const weatherFieldMap = { feels: 'apparent_temperature', humidity: 'humidity', wind: 'wind_speed', precipitation: 'precipitation_probability', pressure: 'pressure', visibility: 'visibility' };
        const weatherTileMap = { feels: 'value-feels', humidity: 'value-hum', wind: 'value-wind', precipitation: 'value-precipitation', pressure: 'value-pressure', visibility: 'value-visibility' };
        const weatherUnitMap = { feels: ' °'+tempUnit, humidity: '%', wind: ' km/h', precipitation: '%', pressure: ' hPa', visibility: ' km' };
        if (st.weather && st.weather.temp !== undefined && st.weather.temp !== 'nan') {
            let nd = document.getElementById('weather-no-data'); if(nd) nd.style.display = 'none';
            let gr = document.getElementById('weather-grid'); if(gr) gr.classList.remove('hidden');

            set('value-temp', st.weather.temp + ' °' + tempUnit);
            Object.keys(weatherFieldMap).forEach(k => { const raw = st.weather[weatherFieldMap[k]]; if (raw !== undefined && raw !== 'nan') set(weatherTileMap[k], raw + weatherUnitMap[k]); });
            set('weather-upd', 'Last Update: ' + st.weather.update_time);
        } else {
            let nd = document.getElementById('weather-no-data'); if(nd) nd.style.display = 'block';
            let gr = document.getElementById('weather-grid'); if(gr) gr.classList.add('hidden');
        }

        const aqiUnitMap = { pm25: ' <small>µg</small>', pm10: ' <small>µg</small>', no2: ' <small>µg</small>', co: ' <small>µg</small>', co2: ' <small>ppm</small>', so2: ' <small>µg</small>', o3: ' <small>µg</small>', dust: ' <small>µg</small>', uv: '', ch4: ' <small>ppb</small>' };
        if (st.aqi && st.aqi.index !== undefined && st.aqi.index !== 'nan') {
            let nd = document.getElementById('aqi-no-data'); if(nd) nd.style.display = 'none';
            let gr = document.getElementById('aqi-grid'); if(gr) gr.classList.remove('hidden');

            set('value-aqi', st.aqi.index);
            const aqiLabel = document.querySelector('#value-aqi + .tile-label'); if(aqiLabel) aqiLabel.innerText = st.aqi.status + ' Index';
            Object.keys(aqiUnitMap).forEach(k => { const raw = st.aqi[k]; if (raw !== undefined && raw !== 'nan') set('value-'+k, raw + aqiUnitMap[k], true); });
            set('aqi-upd', 'Last Update: ' + (st.weather ? st.weather.update_time : ''));
        } else {
            let nd = document.getElementById('aqi-no-data'); if(nd) nd.style.display = 'block';
            let gr = document.getElementById('aqi-grid'); if(gr) gr.classList.add('hidden');
        }

        if (st.daylight && st.daylight.sunrise !== undefined && st.daylight.sunrise !== "") {
            let nd = document.getElementById('daylight-no-data'); if(nd) nd.style.display = 'none';
            let gr = document.getElementById('daylight-grid'); if(gr) gr.classList.remove('hidden');

            set('val-sunrise', st.daylight.sunrise);
            set('val-sunset', st.daylight.sunset);
            set('val-noon', st.daylight.solar_noon);
            set('val-length', st.daylight.day_length);
        } else {
            let nd = document.getElementById('daylight-no-data'); if(nd) nd.style.display = 'block';
            let gr = document.getElementById('daylight-grid'); if(gr) gr.classList.add('hidden');
        }

        if (st.moon && st.moon.phase !== undefined) {
            let nd = document.getElementById('moon-no-data'); if(nd) nd.style.display = 'none';
            let gr = document.getElementById('moon-grid'); if(gr) gr.classList.remove('hidden');

            set('val-moon-phase', st.moon.phase);
            set('val-moon-illum', st.moon.illum + '%');
            set('val-moon-rise', st.moon.rise);
            set('val-moon-set', st.moon.set);
        } else {
            let nd = document.getElementById('moon-no-data'); if(nd) nd.style.display = 'block';
            let gr = document.getElementById('moon-grid'); if(gr) gr.classList.add('hidden');
        }

        if (st.iss && st.iss.over !== undefined) {
            let nd = document.getElementById('iss-no-data'); if(nd) nd.style.display = 'none';
            let gr = document.getElementById('iss-grid'); if(gr) gr.classList.remove('hidden');

            set('val-iss-over', st.iss.over || '--');
            set('val-iss-alt', st.iss.altitude);
            set('val-iss-speed', st.iss.velocity);
            set('val-iss-dist', st.iss.distance);
        } else {
            let nd = document.getElementById('iss-no-data'); if(nd) nd.style.display = 'block';
            let gr = document.getElementById('iss-grid'); if(gr) gr.classList.add('hidden');
        }

        if (st.population && (st.population.world_live !== undefined || st.population.country_live !== undefined)) {
            let nd = document.getElementById('pop-no-data'); if(nd) nd.style.display = 'none';
            let gr = document.getElementById('pop-grid'); if(gr) gr.classList.remove('hidden');

            const formatNum = (str) => { return str.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

            if (st.population.world_live !== undefined) {
                set('val-pop-wld', formatNum(st.population.world_live));
                set('val-pop-wld-gr', (parseFloat(st.population.world_growth) > 0 ? '+' : '') + st.population.world_growth + '%');
                set('lbl-pop-wld', 'World Population');
            }
            if (st.population.country_live !== undefined) {
                set('val-pop-ctr', formatNum(st.population.country_live));
                set('val-pop-ctr-gr', (parseFloat(st.population.country_growth) > 0 ? '+' : '') + st.population.country_growth + '%');

                const cCode = (d.config && d.config.general.country_code) ? d.config.general.country_code.toUpperCase() : 'CTR';
                set('lbl-pop-ctr', cCode + ' Population');
                set('lbl-pop-ctr-gr', cCode + ' Growth');
            }
        } else {
            let nd = document.getElementById('pop-no-data'); if(nd) nd.style.display = 'block';
            let gr = document.getElementById('pop-grid'); if(gr) gr.classList.add('hidden');
        }
        checkPopSafetyNet();

        if (st.stocks && st.stocks.data && st.stocks.data.length > 0) {
            let nd = document.getElementById('stock-no-data'); if(nd) nd.style.display = 'none';
            let gr = document.getElementById('stock-grid'); if(gr) gr.classList.remove('hidden');
            let pStr = "", cStr = "";
            st.stocks.data.forEach(s => {
                pStr += s.symbol + ": $" + s.price + "<br>";
                cStr += (parseFloat(s.change) >= 0 ? "+" : "") + s.change + "%<br>";
            });
            set('stock-price', pStr, true); set('stock-change', cStr, true); set('stock-upd', 'Last Update: ' + (st.weather ? st.weather.update_time : ''));
        } else {
            let nd = document.getElementById('stock-no-data'); if(nd) nd.style.display = 'block';
            let gr = document.getElementById('stock-grid'); if(gr) gr.classList.add('hidden');
        }

        if (st.crypto && st.crypto.data && st.crypto.data.length > 0) {
            let nd = document.getElementById('crypto-no-data'); if(nd) nd.style.display = 'none';
            let gr = document.getElementById('crypto-grid'); if(gr) gr.classList.remove('hidden');
            let pStr = "", cStr = "";
            st.crypto.data.forEach(s => {
                pStr += s.symbol + ": $" + s.price + "<br>";
                cStr += (parseFloat(s.change) >= 0 ? "+" : "") + s.change + "%<br>";
            });
            set('crypto-price', pStr, true); set('crypto-change', cStr, true); set('crypto-upd', 'Last Update: ' + (st.weather ? st.weather.update_time : ''));
        } else {
            let nd = document.getElementById('crypto-no-data'); if(nd) nd.style.display = 'block';
            let gr = document.getElementById('crypto-grid'); if(gr) gr.classList.add('hidden');
        }

        if (st.currency && st.currency.data && st.currency.data.length > 0) {
            let nd = document.getElementById('currency-no-data'); if(nd) nd.style.display = 'none';
            let gr = document.getElementById('currency-grid'); if(gr) gr.classList.remove('hidden');
            let bStr = "", tStr = "";
            st.currency.data.forEach(s => {
                bStr += s.base_text + "<br>";
                tStr += s.target_text + "<br>";
            });
            set('currency-base-val', bStr, true); set('currency-target-val', tStr, true); set('currency-upd', 'Last Update: ' + (st.weather ? st.weather.update_time : ''));
        } else {
            let nd = document.getElementById('currency-no-data'); if(nd) nd.style.display = 'block';
            let gr = document.getElementById('currency-grid'); if(gr) gr.classList.add('hidden');
        }

        if (st.pc && st.pc.cpu !== undefined && st.pc.cpu !== "0.00" && st.pc.cpu !== "0") {
            let nd = document.getElementById('pc-no-data'); if(nd) nd.style.display = 'none';
            let gr = document.getElementById('pc-grid'); if(gr) gr.classList.remove('hidden');

            set('remote-pc-cpu', Math.round(parseFloat(st.pc.cpu)) + '%');
            let netDown = parseFloat(st.pc.net);
            let netVal = netDown >= 1024 ? (netDown / 1024).toFixed(1) : Math.round(netDown);
            let netUnit = netDown >= 1024 ? "MB/s" : "KB/s";
            set('remote-pc-net', netVal + " " + netUnit);
            set('remote-pc-ram', Math.round(parseFloat(st.pc.ram)) + '%');
            set('remote-pc-disk', Math.round(parseFloat(st.pc.disk)) + '%');
        } else {
            let nd = document.getElementById('pc-no-data'); if(nd) nd.style.display = 'block';
            let gr = document.getElementById('pc-grid'); if(gr) gr.classList.add('hidden');
        }

        if (st.media && st.media.name && st.media.name !== '' && st.media.author && st.media.author !== '') {
            let nd = document.getElementById('media-no-data'); if(nd) nd.style.display = 'none';
            let gr = document.getElementById('media-grid'); if(gr) gr.classList.remove('hidden');

            let status = st.media.status || "stopped";
            let capitalizedStatus = status.charAt(0).toUpperCase() + status.slice(1);
            set('settings-media-status', capitalizedStatus);
            set('settings-media-name', st.media.name);
            set('settings-media-author', st.media.author);
            set('settings-media-album', st.media.album || 'Unknown');
        } else {
            let nd = document.getElementById('media-no-data'); if(nd) nd.style.display = 'block';
            let gr = document.getElementById('media-grid'); if(gr) gr.classList.add('hidden');
        }

        if (st.printer !== undefined) {
            let nd = document.getElementById('bambu-no-data'); if(nd) nd.style.display = 'none';
            let gr = document.getElementById('bambu-grid'); if(gr) gr.classList.remove('hidden');

            set('bambu-status', st.printer.status);
            set('bambu-prog', st.printer.progress + '% | ' + st.printer.time + 'm<br><span style="font-size:0.9rem">Layer: ' + st.printer.layer + '/' + st.printer.total_layers + '</span>', true);
            set('bambu-temps', 'Nozzle: ' + parseFloat(st.printer.nozzle).toFixed(1) + '/' + parseFloat(st.printer.nozzle_target).toFixed(1) + '<br>Bed: ' + parseFloat(st.printer.bed).toFixed(1) + '/' + parseFloat(st.printer.bed_target).toFixed(1), true);
            set('bambu-fans', 'Part: ' + st.printer.fan_part + ' | Aux: ' + st.printer.fan_aux);
        } else {
            let nd = document.getElementById('bambu-no-data'); if(nd) nd.style.display = 'block';
            let gr = document.getElementById('bambu-grid'); if(gr) gr.classList.add('hidden');
        }

        if (st.flight !== undefined) {
            let nd = document.getElementById('flight-no-data'); if(nd) nd.style.display = 'none';
            let gr = document.getElementById('flight-grid'); if(gr) gr.classList.remove('hidden');

            set('flight-count', st.flight.count);
            var flClosest = st.flight.callsign ? st.flight.callsign : '--';
            if (st.flight.route !== undefined) { flClosest += "<br><span style='font-size:0.8rem'>" + st.flight.route + '</span>'; }
            set('flight-closest', flClosest, true);
        } else {
            let nd = document.getElementById('flight-no-data'); if(nd) nd.style.display = 'block';
            let gr = document.getElementById('flight-grid'); if(gr) gr.classList.add('hidden');
        }

    } catch (e) {
        syncStatus = {};
        renderSync();
        let errStr = e.message || e;
        console.error("Config Sync Error:", errStr);

        if (errStr.includes("timeout")) {
            console.warn("Sync timeout. Keeping connection open and waiting for next cycle...");
            setUiStatus("⚠️ Waiting for device data...", COLOR_MUTED, 5000);
        }
    }
}

window.updateRowControls = function(containerId, maxLimit) {
    const container = document.getElementById(containerId);
    if(!container) return;
    const rows = container.children;
    const addBtn = container.nextElementSibling;
    if(addBtn && addBtn.tagName === 'BUTTON') {
        addBtn.style.display = rows.length >= maxLimit ? 'none' : 'block';
    }
    const removeBtns = container.querySelectorAll('.btn-remove');
    removeBtns.forEach(btn => { btn.style.display = rows.length <= 1 ? 'none' : 'flex'; });
};

window.removeRow = function(btn, containerId) {
    btn.parentElement.remove();
    formDirty = true;
    updateRowControls(containerId, 5);
};

window.addStockRow = function(val = null) {
    const container = document.getElementById("stock-list-container");
    if (!container || container.children.length >= 5) return;
    const div = document.createElement("div"); div.className = "multi-row";
    let opts = topStocks.map(s => `<option value="${s[1]}">${s[0]} - ${s[1]}</option>`).join('');
    div.innerHTML = `<div class="input-wrapper"><label class="mt-0">Track Stock/ETF:</label><select name="stock_symbols[]">${opts}</select></div><button type="button" class="btn-remove" onclick="removeRow(this, 'stock-list-container')">-</button>`;
    container.appendChild(div);
    if (val) div.querySelector("select").value = val;
    formDirty = true;
    updateRowControls('stock-list-container', 5);
};

window.addCryptoRow = function(val = null) {
    const container = document.getElementById("crypto-list-container");
    if (!container || container.children.length >= 5) return;
    const div = document.createElement("div"); div.className = "multi-row";
    let opts = topCoins.map(c => `<option value="${c[0]}">${c[1]}</option>`).join('');
    div.innerHTML = `<div class="input-wrapper"><label class="mt-0">Track Crypto:</label><select name="crypto_ids[]">${opts}</select></div><button type="button" class="btn-remove" onclick="removeRow(this, 'crypto-list-container')">-</button>`;
    container.appendChild(div);
    if (val) div.querySelector("select").value = val;
    formDirty = true;
    updateRowControls('crypto-list-container', 5);
};

window.addCurrencyRow = function(bVal = null, tVal = null, mVal = null) {
    const container = document.getElementById("currency-list-container");
    if (!container || container.children.length >= 5) return;
    const div = document.createElement("div"); div.className = "multi-row";
    let cOpts = allCurrencies.map(c => `<option value="${c[0]}">${c[0].toUpperCase()}</option>`).join('');
    div.innerHTML = `
      <div class="input-wrapper"><label class="mt-0">Base:</label><select name="currency_bases[]">${cOpts}</select></div>
      <div class="input-wrapper"><label class="mt-0">Target:</label><select name="currency_targets[]">${cOpts}</select></div>
      <div class="input-wrapper"><label class="mt-0">Mult:</label><select name="currency_multipliers[]"><option value="1">1</option><option value="10">10</option><option value="100">100</option><option value="1000">1000</option></select></div>
      <button type="button" class="btn-remove" onclick="removeRow(this, 'currency-list-container')">-</button>`;
    container.appendChild(div);
    if (bVal) div.querySelector("select[name='currency_bases[]']").value = bVal;
    if (tVal) div.querySelector("select[name='currency_targets[]']").value = tVal;
    if (mVal) div.querySelector("select[name='currency_multipliers[]']").value = mVal;
    formDirty = true;
    updateRowControls('currency-list-container', 5);
};

window.addEventListener("DOMContentLoaded", () => {
    populateDropdowns();

    const toggleBtn = document.getElementById("toggle-logs-btn");
    if (toggleBtn) {
        toggleBtn.addEventListener("click", async () => {
            isLoggingPaused = !isLoggingPaused;
            await invoke("toggle_logging", { enable: !isLoggingPaused });
            toggleBtn.innerText = isLoggingPaused ? "START" : "PAUSE";
            const logContainer = document.getElementById("log-container");
            if (logContainer) {
                if (isLoggingPaused) logContainer.classList.add("hidden");
                else logContainer.classList.remove("hidden");
            }
        });
    }

    const clearBtn = document.getElementById("clear-logs-btn");
    if (clearBtn) {
        clearBtn.addEventListener("click", () => {
            const lc = document.getElementById("log-container");
            if (lc) lc.innerHTML = "";
        });
    }
    
    const btn = document.getElementById("conn-btn");
    if(btn) btn.addEventListener("click", toggleConnection);
    initAutostart();
    loadPorts();
    
    setInterval(loadPorts, PORT_SCAN_INTERVAL_MS); 
    setInterval(updateStats, LOCAL_TELEMETRY_INTERVAL_MS); 
    setInterval(fetchDeviceData, HARDWARE_SYNC_INTERVAL_MS); 
    setInterval(renderSync, SYNC_BADGE_TICK_MS);
    setTimeout(fetchDeviceData, INITIAL_SYNC_DELAY_MS); 

    ['autoDetect', 'nightMode', 'showTime', 'showCalendar', 'showWeather', 'showDaylight', 'showMoon', 'showIss', 'showFlight', 'showPopulation', 'showPc', 'showCrypto', 'showCurrency', 'showStock', 'showAQI', 'showMedia', 'showBambu', 'autoCycle', 'customWeatherSyncChk', 'customAqiSyncChk', 'customStockSyncChk', 'customCryptoSyncChk', 'customCurrencySyncChk', 'customIssSyncChk', 'customFlightSyncChk'].forEach(id => {
        var el = document.getElementById(id);
        if(el) el.addEventListener('change', () => { updateVisibility(); syncScreenOrder(true); });
    });

    ['flightModeClosest', 'flightModeRadar'].forEach(id => {
        var el = document.getElementById(id);
        if (el) el.addEventListener('change', updateFlightSecondaryVisibility);
    });

    document.querySelector('input[name="city"]')?.addEventListener('input', updateLiveHeader);
    document.querySelector('select[name="country_code"]')?.addEventListener('change', updateLiveHeader);
    document.querySelector('select[name="timezone"]')?.addEventListener('change', updateLiveHeader);

    ['theme_bg', 'theme_card', 'theme_accent', 'theme_text'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('input', applyLiveTheme);
    });

    updateVisibility();

    const nb = document.getElementById('animNone');
    if(nb) nb.addEventListener('change', toggleNone);
    document.querySelectorAll('.anim-chk').forEach(cb => cb.addEventListener('change', checkSafetyNet));
    toggleNone();

    const wldCb = document.getElementById('popWldChk');
    const ctrCb = document.getElementById('popCtrChk');
    if(wldCb) wldCb.addEventListener('change', checkPopSafetyNet);
    if(ctrCb) ctrCb.addEventListener('change', checkPopSafetyNet);
    checkPopSafetyNet();

    const nightActionSelect = document.getElementById('nightActionSelect');
    if (nightActionSelect) nightActionSelect.addEventListener('change', updateNightAction);
    
    const list = document.getElementById('sortable-list');
    list.addEventListener('click', (e) => {
        if (!e.target.classList.contains('move-btn')) return;

        const item = e.target.closest('.sortable-item');
        if (!item || item.classList.contains('disabled')) return;

        if (e.target.classList.contains('move-up')) {
            const prev = item.previousElementSibling;
            if (prev && !prev.classList.contains('disabled')) {
                list.insertBefore(item, prev);
                syncScreenOrder(true);
            }
        } else if (e.target.classList.contains('move-down')) {
            const next = item.nextElementSibling;
            if (next && !next.classList.contains('disabled')) {
                list.insertBefore(next, item);
                syncScreenOrder(true);
            }
        }
    });

    document.getElementById('settings-form').addEventListener('input', () => formDirty = true);
    document.getElementById('settings-form').addEventListener('change', () => formDirty = true);
    
    document.getElementById('save-settings-btn').addEventListener('click', async (e) => {
        e.preventDefault(); 
        
        const saveBtn = document.getElementById('save-settings-btn');
        saveBtn.innerText = "⏳ Saving...";
        saveBtn.style.opacity = "0.7";
        saveBtn.disabled = true;
        
        try {
            let mask = 0;
            document.querySelectorAll('.anim-chk').forEach(cb => { if(cb.checked) mask += parseInt(cb.value); });
            document.getElementById('finalMask').value = mask;

            const form = document.getElementById('settings-form');
            const formData = new FormData(form);
            
            const jsonObj = {};
            
            formData.forEach((value, key) => {
                if (value === "on") jsonObj[key] = 1;
                else if (!isNaN(value) && value.trim() !== "") jsonObj[key] = Number(value);
                else jsonObj[key] = value;
            });
            
            form.querySelectorAll('input[type="checkbox"]').forEach(cb => { jsonObj[cb.name] = cb.checked ? 1 : 0; });
            jsonObj['anim_mask'] = parseInt(document.getElementById('finalMask').value);
            jsonObj['screen_order'] = document.getElementById('screenOrderInput').value;

            jsonObj['stock_symbols'] = Array.from(form.querySelectorAll('select[name="stock_symbols[]"]')).map(s => s.value);
            jsonObj['crypto_ids'] = Array.from(form.querySelectorAll('select[name="crypto_ids[]"]')).map(s => Number(s.value));
            jsonObj['currency_bases'] = Array.from(form.querySelectorAll('select[name="currency_bases[]"]')).map(s => s.value);
            jsonObj['currency_targets'] = Array.from(form.querySelectorAll('select[name="currency_targets[]"]')).map(s => s.value);
            jsonObj['currency_multipliers'] = Array.from(form.querySelectorAll('select[name="currency_multipliers[]"]')).map(s => Number(s.value));
            jsonObj['weather_values'] = Array.from(form.querySelectorAll('.weather-val-chk:checked')).map(cb => cb.dataset.key);
            jsonObj['aqi_values'] = Array.from(form.querySelectorAll('.aqi-val-chk:checked')).map(cb => cb.dataset.key);

            const customSyncPairs = [
                ['customWeatherSyncChk', 'customWeatherSyncInt', 'custom_weather_int_min'],
                ['customAqiSyncChk', 'customAqiSyncInt', 'custom_aqi_int_min'],
                ['customStockSyncChk', 'customStockSyncInt', 'custom_stock_int_min'],
                ['customCryptoSyncChk', 'customCryptoSyncInt', 'custom_crypto_int_min'],
                ['customCurrencySyncChk', 'customCurrencySyncInt', 'custom_currency_int_min'],
                ['customIssSyncChk', 'customIssSyncInt', 'custom_iss_int_min'],
                ['customFlightSyncChk', 'customFlightSyncInt', 'custom_flight_int_min'],
            ];
            customSyncPairs.forEach(([chkId, intId, key]) => {
                const chk = document.getElementById(chkId);
                const intEl = document.getElementById(intId);
                jsonObj[key] = (chk && chk.checked && intEl) ? Number(intEl.value) : -1;
            });

            const grouped = {};
            Object.keys(jsonObj).forEach(k => {
                const m = CONFIG_FIELD_MAP[k];
                if (m) { if (!grouped[m[0]]) grouped[m[0]] = {}; grouped[m[0]][m[1]] = jsonObj[k]; }
            });

            const jsonPayload = JSON.stringify(grouped);

            await invoke("save_device_settings", { jsonPayload: jsonPayload });
            
            saveBtn.innerText = "✅ Saved Successfully!";
            saveBtn.style.backgroundColor = COLOR_SUCCESS;
            formDirty = false;
            setTimeout(fetchDeviceData, POST_SAVE_SYNC_DELAY_MS);
            
        } catch (err) {
            console.error("Save Error:", err);
            alert("Backend Error: " + err); 
            saveBtn.innerText = "❌ Failed to Save";
            saveBtn.style.backgroundColor = COLOR_ERROR;
        }

        setTimeout(() => {
            saveBtn.innerText = "💾 Save & Apply All Settings";
            saveBtn.style.backgroundColor = "var(--primary-main)";
            saveBtn.style.opacity = "1";
            saveBtn.disabled = false;
        }, BUTTON_RESET_DELAY_MS);
    });
});