const LOGO_URL = 'image_c05de8.png';

const packages = [
  {
    id: 'jaisalmer-desert',
    title: 'Jaisalmer Desert Delight',
    duration: '3N / 4D',
    basePrice: 9999,
    departureDate: '20 Dec. 2026',
    persons: 11,
    pickupDrop: 'Jaisalmer / Ahmedabad',
    transport: 'Tempo Travel',
    mealPlan: 'Breakfast & Dinner',
    rooms: '4 Rooms',
    hotels: 'Jaisalmer: Hotel Purus\nSam: Siya Resort',
    route: 'Ahmedabad · Jaisalmer · Tanot Mata · Longewala · Sam Sand Dunes · Kuldhara · Ramdevra',
    image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1100&q=82',
    highlights: 'Jaisalmer Fort · Patwon Haveli · Salim Singh Haveli · Gadisar Lake · Tanot Mata Temple · Longewala War Memorial · Sam Sand Dunes · Camel Safari & Jeep Ride · Rajasthani Folk Dance & Music · Kuldhara Haunted Village · Ramdevra',
    days: [
      {
        day: 'Day 00',
        title: 'Ahmedabad to Jaisalmer',
        description: 'In night from Ahmedabad to Jaisalmer drive start whole night journey and next day morning in Jaisalmer.'
      },
      {
        day: 'Day 01',
        title: 'Jaisalmer Local',
        description: 'Morning check into hotel, fresh up and after breakfast ready for city tour of Golden City. First we visit Vyas Chhatri & Gadisar Lake.\n\nLater visit Jaisalmer Fort (Golden Fort) — known for its narrow lanes, 300-600 years old architecture, royal palaces, Patwon Haveli, Salim Singh Haveli, and Jain temples. Overnight stay at the hotel.'
      },
      {
        day: 'Day 02',
        title: 'Jaisalmer – Desert Sam',
        description: 'After breakfast, drive towards Tanot Mata Temple, situated near the Indo-Pak border and famous for the miracle during the 1971 war.\n\nProceed to Longewala War Memorial (site of the famous 1971 battle). Later drive to Sam Sand Dunes for an unforgettable desert experience.\n\nEnjoy camel safari or jeep ride over the sand dunes, watch the mesmerizing desert sunset, and in the evening enjoy traditional Rajasthani folk dance and music performance, followed by dinner. Overnight stay in desert camp at Sam.'
      },
      {
        day: 'Day 03',
        title: 'Kuldhara Haunted Village - Ramdevra – Ahmedabad Drop',
        description: 'After morning breakfast at camp, check out from tent, drive to Kuldhara Haunted Village & Ramdevra, and drop at Ahmedabad for back home journey.'
      }
    ],
    inclusions: [
      '03 night\'s accommodation at mentioned hotels/camp (Hotel Purus, Jaisalmer & Siya Resort, Sam — 4 Rooms).',
      'Pickup / Drop: Ahmedabad / Jaisalmer by Tempo Travel.',
      'Meal Plan: Breakfast & Dinner.',
      'In desert: Jeep Safari & Camel Safari with Rajasthani folk dance & music.',
      'Inclusive of all Taxes (parking, Toll Tax, Green Tax, Fuel, Driver Exp. etc.).'
    ],
    exclusions: [
      'Any monument entry fees / camera fees.',
      'Any Extra Activity.',
      'Any meal not mentioned above.',
      'Any guide charges.'
    ],
    remarks: [
      'Rates are subject to change without prior notice.',
      'Accommodation in the mentioned or similar hotels subject to availability.',
      'Cost incidental to any change in the itinerary / stay on account of flight cancellation due to bad weather, ill health, strike, roadblocks and/or factors beyond control.',
      'As we are not holding any booking, kindly book the same as soon as possible to avoid unavailability or hike in rates.'
    ],
    rules: [
      'No refund will be made for any unused accommodation, missed meals, transportation segments or sightseeing tours due to any reason whatsoever.',
      'Room allotment will be as per availability at the time of check-in; floor or view preferences are not guaranteed.',
      '25% advance payment is required to confirm the booking; 100% payment must be cleared 20 days prior to departure.',
      'Any misconduct or abusive behavior by any guest will result in exclusion from the tour without refund.',
      'Any damage caused to hotel property by the guest must be compensated directly by the guest.',
      'The organizer will not be responsible for train/flight/Volvo delays or cancellations; extra arrangements must be paid by the guest.',
      'If any sightseeing or meal is missed due to late arrival or personal reasons, no refund or alternative will be provided.',
      'In case of vehicle breakdown, guests are requested to cooperate patiently while replacement arrangements are made.',
      'Hotel fixed menu is binding on all guests; extra orders will be chargeable directly.'
    ],
    cancellation: [
      'Minimum cancellation charge: 40%.',
      'Between 45 & 30 days before departure: 50% cancellation charge.',
      'Between 29 & 15 days before departure: 75% cancellation charge.',
      'Last 15 days before departure: No Refund.'
    ]
  },
  {
    id: 'jaisalmer-golden',
    title: 'Jaisalmer Golden City',
    duration: '2N / 3D',
    basePrice: 6999,
    departureDate: '13 JANUARY (Fix Departure)',
    persons: 1,
    pickupDrop: 'Ahmedabad to Ahmedabad',
    transport: 'Bus / Tour Vehicle',
    mealPlan: 'Welcome Drink, Snacks, Traditional Rajasthani Dinner & Camp Meals',
    rooms: 'Sharing Basis (3–4 Sharing / 2 Sharing Couple)',
    hotels: 'Jaisalmer City Hotel\nSwiss Tent / Desert Camp in Sam',
    route: 'Ahmedabad · Jaisalmer · Sam Sand Dunes · Kuldhara · Ramdevra · Ahmedabad',
    image: 'jaisalmer_golden_poster.jpg',
    sharingOptions: '3–4 Sharing (Three to Four Member, Extra Mattress/With Seat): ₹6,999/- per person\n2 Sharing (Two Member Couple, With Seat): ₹7,999/- per person\n5–9 Year Child: ₹3,999/-',
    highlights: 'Camel Safari · Sunset Point · Jeep Safari · Rajasthani Folk Music · Dance Group · Bonfire with Snacks · Welcome Drink and Snacks',
    days: [
      {
        day: 'Day 00',
        title: 'Ahmedabad - Jaisalmer (Over Night Journey)',
        description: 'Depart from Ahmedabad for Jaisalmer on an overnight journey in bus.'
      },
      {
        day: 'Day 01',
        title: 'Jaisalmer Fort · Havelis · Gadisar Lake',
        description: 'Arrive in Jaisalmer and check in. Visit Jaisalmer Fort (Sonar Quila - Golden Fort), Patwon ki Haveli, Salim Singh ki Haveli, and Gadisar Lake (sunset point). Overnight stay.'
      },
      {
        day: 'Day 02',
        title: 'Tanot Mata · Longewala · Sam Sand Dunes',
        description: 'Visit Tanot Mata Temple and Longewala War Memorial. At Sam Sand Dunes, enjoy Jeep Safari on the dunes, Sunset Camel Safari, Evening Folk Dance & Cultural Program, Bonfire with Snacks, and Traditional Rajasthani Dinner at Camp. Night Stay: Swiss Tent / Desert Camp in Sam.'
      },
      {
        day: 'Day 03',
        title: 'Kuldhara Haunted Village · Ramdevra Temple · Return',
        description: 'Visit Kuldhara Haunted Village (Abandoned 13th-century village) and Ramdevra Temple. After the visit, begin your overnight journey to Ahmedabad in bus.'
      }
    ],
    inclusions: [
      'Ahmedabad to Ahmedabad tour transfers as per fix departure schedule.',
      'Accommodation on selected sharing basis (3–4 Sharing ₹6,999/- | 2 Sharing Couple ₹7,999/- | 5–9 Year Child ₹3,999/-).',
      'Camel Safari & Jeep Safari at Sam Sand Dunes.',
      'Sunset Point visit.',
      'Rajasthani Folk Music & Dance Group cultural program.',
      'Welcome Drink, Bonfire with Snacks & Traditional Rajasthani Dinner at Camp.'
    ],
    exclusions: [
      'Monument entry fees & camera charges.',
      'Meals not specified in package inclusions.',
      'Personal expenses, shopping, tips, and travel insurance.'
    ],
    remarks: [
      'Fix Departure Date: 13 JANUARY.',
      'Per Person Price (Ahmedabad to Ahmedabad): 3–4 Sharing ₹6,999/- | 2 Sharing Couple ₹7,999/- | 5–9 Year Child ₹3,999/-.'
    ],
    rules: [
      'Valid government photo ID is mandatory for all passengers.',
      'Report at the Ahmedabad departure point on time.',
      'Itinerary sequence may be adjusted based on local traffic and desert camp operations.'
    ],
    cancellation: [
      'Standard fix departure cancellation terms apply; confirm dates and slabs at booking time.'
    ]
  },
  {
    id: 'nepal-ayodhya',
    title: 'Amazing Nepal & Ayodhya',
    duration: '9N / 10D',
    basePrice: 22999,
    departureDate: 'Fix Departure (August, September, October)',
    persons: 1,
    pickupDrop: 'Varanasi / Gorakhpur',
    transport: '2x2 Sitting AC Bus',
    mealPlan: '10 Breakfast, 9 Lunch, 9 Dinner (Gujarati, Kathiyawadi & Punjabi food by Maharaj)',
    rooms: 'As per group allocation',
    hotels: 'Super Deluxe Hotel (Varanasi, Ayodhya, Lumbini, Pokhara, Kathmandu, Chitwan, Gorakhpur)',
    route: 'Varanasi · Ayodhya · Lumbini · Pokhara · Muktinath · Manokamna · Kathmandu · Chitwan · Gorakhpur',
    image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1100&q=82',
    highlights: 'Kashi Vishwanath & Ganga Aarti · Ram Janmabhoomi Ayodhya · Lumbini Maya Devi Temple · Pokhara Phewa Lake · Muktinath Darshan · Manokamna · Kathmandu Pashupatinath · Chitwan Jungle Safari · Experienced Tour Manager',
    days: [
      {
        day: 'Day 01',
        title: 'વારાણસી (B/L/D)',
        description: 'વારાણસી પિક-અપ પછી હોટેલ ચેક-ઇન બાદ કાશી વિશ્વનાથ મંદિર, અસ્સી ઘાટ, મણિકર્ણિકા ઘાટ, સાંજે દશાશ્વમેધ ગંગા આરતી. રાત્રિ રોકાણ વારાણસી માં.'
      },
      {
        day: 'Day 02',
        title: 'વારાણસી – અયોધ્યા (B/L/D)',
        description: 'વહેલી સવારે બ્રેકફાસ્ટ પછી અયોધ્યા પ્રસ્થાન. શ્રી રામ જન્મભૂમિ મંદિર, હનુમાન ગઢી, મંદિર, સરયુ નદી ઘાટ મુલાકાત ત્યાર બાદ હોટેલ પરત. રાત્રિ રોકાણ અયોધ્યા માં.'
      },
      {
        day: 'Day 03',
        title: 'અયોધ્યા – લુંબિની (B/D)',
        description: 'વહેલી સવારે બ્રેકફાસ્ટ પછી લુંબિની (નેપાળ) જવા માટે પ્રસ્થાન. લુંબિની માં સિદ્ધાર્થ ગૌતમના જન્મસ્થળ, માયા દેવી મંદિર, અશોક સ્તંભ, પુષ્કરિણી તળાવ, ચાઇનિઝ મઠ, મ્યાનમાર (બર્મા) મઠ, શાક્યમુનિ મઠ. રાત્રિ રોકાણ લુંબિની માં.'
      },
      {
        day: 'Day 04',
        title: 'પોખરા લોકલ (B/L/D)',
        description: 'વહેલી સવારે બ્રેકફાસ્ટ કર્યા પછી પોખરા લોકલ જોવાલાયક સ્થળો: બિંધ્યબાસિની મંદિર, ડેવિસ ફોલ્સ, ગુપ્તેશ્વર મહાદેવ, ફેવા તળાવ પર બોટિંગ, તાલ બારાહી મંદિર, વિશ્વ શાંતિ પેગોડાની મુલાકાત બાદ હોટેલ પરત. રાત્રિ રોકાણ પોખરા માં.'
      },
      {
        day: 'Day 05',
        title: 'પોખરા – મુક્તિનાથ (સ્વખર્ચ) (B/D)',
        description: 'વહેલી સવારે બ્રેકફાસ્ટ કર્યા પછી પોખરાથી પુલાશ્રમ ની મુલાકાત. મુક્તિનાથ મંદિર ના દર્શન બાદ પરત. રાત્રિ રોકાણ પોખરા માં.'
      },
      {
        day: 'Day 06',
        title: 'પોખરા – મનોકામના – કાઠમંડુ (B/L/D)',
        description: 'વહેલી સવારે બ્રેકફાસ્ટ કર્યા પછી પોખરાથી કાઠમંડુ તરફ પ્રસ્થાન. રસ્તામાં મનોકામના મંદિર (સ્વખર્ચ દ્વારા) દર્શન, જે દેવી મનોકામનાનું સ્થાન છે, ત્યાર બાદ કાઠમંડુ હોટેલ ચેક ઇન. રાત્રિ રોકાણ કાઠમંડુ માં.'
      },
      {
        day: 'Day 07',
        title: 'કાઠમંડુ (B/L/D)',
        description: 'વહેલી સવારે બ્રેકફાસ્ટ પછી, સ્વયંભૂનાથ, કાઠમંડુ દરબાર સ્ક્વેર, પશુપતિનાથ મંદિર, અને અન્ય સ્થાનિક સ્થળોની મુલાકાત. સાંજે કાઠમંડુ માં ખરીદી. રાત્રિ રોકાણ કાઠમંડુ માં.'
      },
      {
        day: 'Day 08',
        title: 'કાઠમંડુ – ચિતવન (B/L/D)',
        description: 'વહેલી સવારે બ્રેકફાસ્ટ પછી ચિતવન જવા માટે પ્રસ્થાન. ચિતવનના સ્થાનિક સ્થળોની મુલાકાત જેમ કે થારુ ઘર ગામ અને જંગલ સફારી. રાત્રિ રોકાણ ચિતવન માં.'
      },
      {
        day: 'Day 09',
        title: 'કાઠમંડુ / ચિતવન – ગોરખપુર (B/L/D)',
        description: 'સવારે વહેલા બ્રેકફાસ્ટ પછી ચિતવન નેશનલ પાર્ક જંગલ સફારી (જીપ / એલિફન્ટ - સ્વખર્ચ) ત્યાર પછી ગોરખપુર જવા માટે પ્રસ્થાન. રાત્રિ રોકાણ ગોરખપુર માં.'
      },
      {
        day: 'Day 10',
        title: 'ગોરખપુર – અમદાવાદ (B)',
        description: 'સવારે બ્રેકફાસ્ટ પછી ગોરખપુરથી અમદાવાદ માટે પ્રસ્થાન. શુભ યાત્રા...'
      }
    ],
    inclusions: [
      '9 રાત, 10 દિવસ Super Deluxe Hotel રહેવાની વ્યવસ્થા.',
      'પિકઅપ / ડ્રોપ (વારાણસી / ગોરખપુર) અને 2x2 Sitting AC Bus દ્વારા મુસાફરી.',
      '10 નાસ્તા, 9 લંચ, 9 રાત્રિભોજન (મહારાજ દ્વારા ગુજરાતી, કાઠિયાવાડી અને પંજાબી ભોજન).',
      'વારાણસી, અયોધ્યા, લુંબિની, પોખરા, મુક્તિનાથ, કાઠમંડુ, ચિતવન સાઇટસીંગ (કોઈ વધારાનું દર્શન નથી).',
      'તમામ કર સમાવેશિલ (પાર્કિંગ, ટોલ ટેક્સ, લક્ઝરી ટેક્સ, ગ્રીન ટેક્સ, ઈંધણ ખર્ચ, ડ્રાઈવર ખર્ચ વગેરે).',
      'અનુભવી ટુર મેનેજરની સેવા.'
    ],
    exclusions: [
      'તમામ વ્યક્તિગત ખર્ચ, વૈકલ્પિક પ્રવાસો અને વધારાના ભોજન.',
      'સમાવેશમાં ઉલ્લેખ ન હોય તેવી કોઈપણ જગ્યાની પ્રવેશ ફી.',
      'ટિપ્સ, લોન્ડ્રી અને બહારનું ખોરાક.',
      'પોર્ટર, પાણી, ઘોડા, રોપ-વે, કેબલ કાર, ટ્રેન ટિકિટ, વિમાન ટિકિટ ખર્ચ.'
    ],
    remarks: [
      'દરોમાં પૂર્વ સૂચના વિના ફેરફાર થઈ શકે છે.',
      'દર્શાવેલ અથવા સમકક્ષ હોટેલમાં રહેવાની વ્યવસ્થા ઉપલબ્ધતા પર આધારિત રહેશે.',
      'ખરાબ હવામાન, બીમારી, હડતાળ, માર્ગ અવરોધો કે ફ્લાઇટ રદ થવા અંગેનો વધારાનો ખર્ચ મુસાફરનો રહેશે.',
      'કોઈ બુકિંગ હોલ્ડ ન હોવાથી વહેલી તકે બુક કરાવવું.',
      'હવામાન, બીમારી, હડતાળ, માર્ગ અવરોધો અથવા નિયંત્રણ બહારના કારણોસર પ્રવાસ રદ થાય તો કંપની જવાબદાર રહેશે નહીં.'
    ],
    rules: [
      'નેપાળ બોર્ડર ક્રોસિંગ માટે માન્ય ઓરિજિનલ ફોટો ID અને જરૂરી દસ્તાવેજો સાથે રાખવા ફરજિયાત છે.',
      'પર્વતીય રસ્તાઓ અને બોર્ડર મુસાફરી દરમિયાન ટુર મેનેજર તથા સ્થાનિક નિયમોનું પાલન કરવું.'
    ],
    cancellation: [
      'કેન્સલેશન ચાર્જ અને નિયમો ફાઇનલ બુકિંગ વાઉચર મુજબ લાગુ પડશે.'
    ]
  },
  {
    id: 'puri-gangasagar',
    title: 'Jagannath - Puri - Kolkata - Gangasagar Tour',
    duration: '5N / 6D',
    basePrice: 16999,
    departureDate: '2026 Departure',
    persons: 1,
    pickupDrop: 'Puri Arrival / Kolkata Drop',
    transport: 'AC Vehicle',
    mealPlan: 'Breakfast & Dinner',
    rooms: 'Double / Triple Sharing',
    hotels: 'Deluxe Hotel Stay (Puri & Kolkata)',
    route: 'Puri → Chilika Lake → Konark → Kolkata → Gangasagar → Kolkata',
    image: 'https://images.unsplash.com/photo-1602643163983-ed0babc39797?auto=format&fit=crop&w=1100&q=82',
    highlights: 'Shree Jagannath Temple · Puri Beach · Chilika Lake (Satapada) · Konark Sun Temple · Kalighat & Dakshineswar Kali Temple · Victoria Memorial · Howrah Bridge · Gangasagar & Kapil Muni Ashram · Tour Manager Assistance',
    specialNote: 'ખાસ નોંધ: ગ્રુપ ટુર માં મિનિમમ 20 મેમ્બર હશે તો ગુજરાતી મહારાજ અને ટુર મેનેજર રહેશે, નહીં તો (બ્રેકફાસ્ટ / ડિનર) હોટેલનું રહેશે.',
    days: [
      {
        day: 'દિવસ 01',
        title: 'પુરી આગમન (B/D)',
        description: 'પુરી રેલવે સ્ટેશન/એરપોર્ટ પર આગમન બાદ હોટેલમાં ચેક-ઇન. બપોરે શ્રી જગન્નાથ મંદિરના દર્શન, મંદિર પરિસરની મુલાકાત અને સાંજે પુરી બીચ પર સૂર્યાસ્તનો આનંદ. રાત્રિ રોકાણ પુરી.'
      },
      {
        day: 'દિવસ 02',
        title: 'ચિલકા લેક – સાતપાડા (B/D)',
        description: 'સવારે નાસ્તા બાદ ચિલકા લેક (સાતપાડા) માટે પ્રસ્થાન. બોટ રાઇડ (સ્વખર્ચ) દ્વારા ઇરાવડી ડોલ્ફિન દર્શન, સી માઉથ અને કુદરતી સૌંદર્યનો આનંદ. સાંજે પુરી પરત. રાત્રિ રોકાણ પુરી.'
      },
      {
        day: 'દિવસ 03',
        title: 'કોનાર્ક – કોલકાતા (B/D)',
        description: 'સવારે હોટેલ ચેકઆઉટ બાદ કોનાર્ક સૂર્ય મંદિર અને ચંદ્રભાગા બીચની મુલાકાત. ત્યારબાદ કોલકાતા માટે ટ્રેન/વાહન દ્વારા પ્રસ્થાન. કોલકાતા આગમન બાદ હોટેલમાં ચેક-ઇન. રાત્રિ રોકાણ કોલકાતા.'
      },
      {
        day: 'દિવસ 04',
        title: 'કોલકાતા લોકલ સાઇટસીંગ (B/D)',
        description: 'સવારે નાસ્તા બાદ કાલીઘાટ કાલી મંદિર, દક્ષિણેશ્વર કાલી મંદિર, વિક્ટોરિયા મેમોરિયલ, હાવડા બ્રિજ અને ગંગા ઘાટની મુલાકાત. સાંજે સ્થાનિક માર્કેટમાં શોપિંગ. રાત્રિ રોકાણ કોલકાતા.'
      },
      {
        day: 'દિવસ 05',
        title: 'ગંગાસાગર યાત્રા (B/D)',
        description: 'વહેલી સવારે ગંગાસાગર માટે પ્રસ્થાન. ફેરી દ્વારા (સ્વખર્ચ) સાગર દ્વીપ પહોંચીને પવિત્ર ગંગાસાગર સ્નાન અને કપિલ મુનિ આશ્રમના દર્શન. સાંજે કોલકાતા પરત. રાત્રિ રોકાણ કોલકાતા.'
      },
      {
        day: 'દિવસ 06',
        title: 'કોલકાતા ડ્રોપ (B)',
        description: 'સવારે નાસ્તા બાદ હોટેલ ચેકઆઉટ. સમય મુજબ શોપિંગ અથવા સ્થાનિક મુલાકાત. ત્યારબાદ કોલકાતા એરપોર્ટ/રેલવે સ્ટેશન ડ્રોપ સાથે યાત્રાનો સમાપન.'
      }
    ],
    inclusions: [
      'Deluxe Hotel Accommodation (02 Nights in Puri & 03 Nights in Kolkata).',
      'Daily Breakfast & Dinner (05 Breakfasts & 05 Dinners).',
      'AC Vehicle for all sightseeing and airport/station transfers.',
      'Experienced Tour Manager assistance (as per the special note).',
      'All toll taxes, parking charges, fuel, and driver allowances.'
    ],
    exclusions: [
      'Chilika Lake boat ride and Gangasagar ferry tickets (at own expense).',
      'Monument entry fees, camera fees, ropeway, or special darshan tickets.',
      'Lunch and any meals/snacks during transit.',
      'Train or flight tickets to/from Puri and Kolkata.',
      'Personal expenses (laundry, mineral water, tips, telephone, etc.).'
    ],
    remarks: [
      'ગંગાસાગર ફેરી અને સાઇટસીંગ હવામાન અને સ્થાનિક પ્રશાસનની મંજૂરી પર આધારિત રહેશે.'
    ],
    rules: [
      'પ્રવાસ દરમિયાન દરેક મુસાફરે માન્ય ફોટો ઓળખપત્ર (Valid Photo ID) સાથે રાખવું ફરજિયાત રહેશે.',
      'હોટેલ ચેક-ઇન અને ચેક-આઉટ સમય હોટેલના નિયમો અનુસાર રહેશે.',
      'દર્શન, બોટિંગ, ફેરી, રોપ-વે, કેમેરા ફી, એન્ટ્રી ટિકિટ અને વ્યક્તિગત ખર્ચ મુસાફરે સ્વખર્ચે ભોગવવાનો રહેશે (જ્યાં સુધી પેકેજમાં ઉલ્લેખ ન હોય).',
      'ટ્રેન / ફ્લાઇટ / ફેરી મોડી પડવા કે રદ થવા માટે કંપની જવાબદાર રહેશે નહીં.',
      'હવામાન, કુદરતી આપત્તિ, હડતાળ, રોડ બ્લોક કે સરકારી નિયંત્રણોને કારણે પ્રવાસના ક્રમમાં ફેરફાર થઈ શકે છે.',
      'ગંગાસાગર ફેરી સેવા હવામાન અને સ્થાનિક પ્રશાસનના નિયમો પર આધારિત રહેશે.',
      'મુસાફરોના સામાન, રોકડ અને કિંમતી વસ્તુઓની જવાબદારી મુસાફરની પોતાની રહેશે.',
      'રૂમ શેરિંગ (Double/Triple Sharing) ઉપલબ્ધતા મુજબ આપવામાં આવશે.',
      'કોઈ પણ મેડિકલ ઇમરજન્સી કે અકસ્માત માટે મુસાફરની પોતાની જવાબદારી રહેશે.',
      'ટુર બુકિંગ કન્ફર્મ થયા બાદ કેન્સલેશન પોલિસી લાગુ પડશે.',
      'મંદિર ટ્રસ્ટ તથા સ્થાનિક પ્રશાસનના નિયમોનું પાલન કરવું ફરજિયાત રહેશે.',
      'ફ્યુઅલ ચાર્જ, ટેક્સ અથવા સરકારી નિયમોમાં ફેરફાર થશે તો ટુરના ભાવમાં ફેરફાર થઈ શકે છે.',
      'તમામ વિવાદો માટે માત્ર અમદાવાદ ન્યાયક્ષેત્ર (Ahmedabad Jurisdiction Only) માન્ય રહેશે.'
    ],
    cancellation: [
      '30+ દિવસ પહેલાં: 25% ચાર્જ.',
      '15–30 દિવસ પહેલાં: 50% ચાર્જ.',
      '7–14 દિવસ પહેલાં: 75% ચાર્જ.',
      '7 દિવસથી ઓછા સમયમાં અથવા No Show: 100% ચાર્જ (કોઈ રિફંડ નહીં).'
    ]
  }
];

