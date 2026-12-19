-- Voya: full destination content for the place details page.
-- Run this file manually in Supabase:
-- Dashboard -> SQL Editor -> New query -> paste -> Run.
-- The script is safe to run more than once.

begin;

-- 1. Add the columns used by the destination page.
alter table public.places
  add column if not exists description text,
  add column if not exists attractions text[] not null default '{}',
  add column if not exists best_time text,
  add column if not exists recommended_duration text,
  add column if not exists cuisine text,
  add column if not exists tips text[] not null default '{}';

-- 2. Bali (Indonesia)
update public.places
set
  description = $desc$Bali is an Indonesian island where emerald rice terraces roll down to volcanic black-sand beaches and coral reefs teem with tropical fish. Temples rise from clifftops and lakesides, while towns like Ubud hum with galleries, cafes and artisan markets. Whether you come for surf lessons in Canggu, a sunrise hike up Mount Batur or a quiet week of yoga and spa days, Bali balances adventure with deep relaxation. Its warm hospitality and spiritual rhythm make it one of the most beloved destinations in Southeast Asia.$desc$,
  attractions = array[
    'Uluwatu Temple',
    'Tegallalang Rice Terraces',
    'Mount Batur Sunrise Trek',
    'Nusa Penida Island',
    'Tirta Empul Temple'
  ],
  best_time = 'April to October, during the dry season. June to September brings sunny days, low humidity and calm seas — ideal for beaches and diving. April, May and October are quieter and cheaper, while the rainy season (November to March) means short afternoon showers and lush green rice fields.',
  recommended_duration = '7 to 10 days. Stay 3–4 days in Ubud for culture and nature, then 3–4 days on the southern coast (Uluwatu, Seminyak or Canggu) for beaches. Add 2 days for Nusa Penida and the Gili Islands.',
  cuisine = 'Balinese food is bold, fragrant and often spicy. Must-tries include babi guling (slow-roasted suckling pig), nasi campur (rice with small side dishes), sate lilit (spiced minced fish on lemongrass skewers) and lawar (vegetables with coconut and spices). Street-side warungs serve authentic meals for a few dollars, while beach clubs and Ubud cafes offer modern fusion takes. Look for fresh tropical fruit, tempeh and sambal on the side.',
  tips = array[
    'Rent a scooter only if you are a confident rider — traffic is busy and an international driving permit is required.',
    'Carry cash in small notes for warungs, temples and parking; ATMs are common in tourist areas, but fees add up.',
    'Dress respectfully at temples: cover shoulders and knees, and wear a sarong, which is often lent at the entrance.',
    'Drink bottled or filtered water and use reef-safe sunscreen to protect Bali''s coral reefs.',
    'Book Mount Batur sunrise treks and Nusa Penida day trips a day ahead — they sell out quickly in high season.'
  ]
where name = 'Bali';

-- 3. Kyoto (Japan)
update public.places
set
  description = $desc$Kyoto is the cultural heart of Japan and the former imperial capital, where more than a thousand temples and shrines sit among bamboo groves, mossy gardens and quiet stone lanes. Geisha culture still echoes through the wooden machiya houses of Gion, and seasonal rituals shape the city's calendar — cherry blossoms in spring, fiery maples in autumn. Slow down here: sip matcha in a centuries-old tea house, wander the paths of Arashiyama and taste kaiseki cuisine that turns local vegetables into art. Kyoto rewards travellers who look beyond the famous postcard spots.$desc$,
  attractions = array[
    'Fushimi Inari Taisha',
    'Kinkaku-ji (Golden Pavilion)',
    'Arashiyama Bamboo Grove',
    'Kiyomizu-dera Temple',
    'Gion District'
  ],
  best_time = 'Late March to early April for cherry blossoms and November for vivid autumn foliage — both are peak seasons, so book accommodation early. May, June and October offer mild weather with fewer crowds. Summer is hot and humid, while winter is cold and quiet, with snow dusting the temples.',
  recommended_duration = '4 to 5 days. Spend two days in central Kyoto (Gion, Higashiyama, Nishiki Market), one day in Arashiyama and one day in northern Kyoto for Kinkaku-ji and Ryoan-ji. Add a day trip to Nara or Osaka.',
  cuisine = 'Kyoto cuisine (kaiseki) is refined and seasonal, built around tofu, yuba (tofu skin), local vegetables and dashi broth. Try yudofu (hot-pot tofu), matcha sweets and Nishiki Market snacks like tamagoyaki and pickles. For something casual, slurp Kyoto-style ramen or sample sake from Fushimi breweries.',
  tips = array[
    'Buy an IC card (ICOCA or Suica) for trains and buses — it works across Kyoto, Osaka and Nara.',
    'Visit Fushimi Inari before 8 a.m. or after 5 p.m. to enjoy the torii gates without the crowds.',
    'Reserve popular restaurants and ryokan stays well in advance, especially during blossom and foliage seasons.',
    'Carry cash for temples, small shops and traditional restaurants; many places still do not accept cards.',
    'Keep voices low in Gion and do not photograph geisha without permission — private alleys are off-limits.'
  ]
where name = 'Kyoto';

-- 4. Dolomites (Italy)
update public.places
set
  description = $desc$The Dolomites rise from northern Italy like pale limestone cathedrals, offering some of the most dramatic mountain scenery in Europe. In summer, trails weave past alpine meadows, turquoise lakes and rifugi serving hearty polenta; in winter, the same peaks host world-class skiing across the Sella Ronda circuit. Scenic passes, cable cars and via ferrata routes make the mountains accessible to families and serious hikers alike. Base yourself in charming towns like Cortina d'Ampezzo or Ortisei, then head out each morning into the UNESCO-listed landscape.$desc$,
  attractions = array[
    'Tre Cime di Lavaredo',
    'Lago di Braies',
    'Seceda Ridgeline',
    'Val Gardena & Sella Ronda',
    'Alpe di Siusi'
  ],
  best_time = 'Late June to mid-September for hiking, wildflowers and open mountain huts. July and August are busiest — book rifugi and parking early. Winter (December to March) is ideal for skiing and snowy landscapes. May and October are quiet shoulder months, when many lifts and huts are closed.',
  recommended_duration = '5 to 7 days. Spend 2–3 days in Val Gardena or Alpe di Siusi, one day at Tre Cime and Lago di Braies, and one day driving the Great Dolomites Road. Hikers can easily fill two weeks.',
  cuisine = 'Mountain food is hearty and warming: canederli (bread dumplings), polenta with melted cheese or mushrooms, speck, barley soup and freshwater trout. Finish meals with apple strudel and a glass of local Gewürztraminer. Mountain huts serve simple lunches with stunning views, while valley towns offer refined Trentino-Alto Adige wines.',
  tips = array[
    'Rent a car for the most flexible itinerary, but check pass opening dates and parking rules at Tre Cime and Lago di Braies.',
    'Book mountain huts (rifugi) and popular hotels months ahead for July, August and the ski season.',
    'Pack layers and a rain jacket — mountain weather changes quickly even in midsummer.',
    'Start popular hikes early in the morning to find parking and avoid afternoon thunderstorms.',
    'Check lift schedules and buy multi-day passes if you plan several cable car rides.'
  ]
where name = 'Dolomites';

-- 5. Istanbul (Turkey)
update public.places
set
  description = $desc$Istanbul straddles two continents, with the Bosphorus dividing Europe and Asia and centuries of Byzantine, Ottoman and modern history layered on every hill. Grand mosques with cascading domes stand beside bustling bazaars, rooftop terraces and ferries that crisscross the strait. Spend mornings exploring Hagia Sophia and Topkapi Palace, afternoons tasting baklava in Karaköy and sunsets watching the city glow from a Bosphorus boat. It is a city that rewards wandering — every side street promises tea, history and a new view.$desc$,
  attractions = array[
    'Hagia Sophia',
    'Topkapi Palace',
    'Blue Mosque',
    'Grand Bazaar',
    'Galata Tower & Karaköy'
  ],
  best_time = 'April to May and September to October bring mild weather, clear skies and fewer crowds. Spring blooms in the city''s parks offers warm days perfect for ferry rides. July and August are hot and crowded; winter is cooler and wetter but quieter, with occasional snow.',
recommended_duration = '3 to 4 days. Day one covers Sultanahmet (Hagia Sophia, Blue Mosque, Topkapi Palace); day two the bazaars and Spice Market; day three the Bosphorus and the Asian side. Add a fourth day for museums, Kadıköy or a day trip to the Princes'' Islands.',
  cuisine = 'Istanbul is a paradise for food lovers. Start with simit and Turkish tea for breakfast, then try döner, balık ekmek (grilled mackerel sandwich) by the water and meze spreads with fresh bread. Save room for baklava, künefe and Turkish delight, and sample street food like midye dolma (stuffed mussels) in the evening. Coffee culture is strong — seek out a traditional Türk kahvesi after meals.',
  tips = array[
    'Get an Istanbulkart for trams, ferries, buses and funiculars — it is cheaper and faster than buying single tickets.',
    'Buy museum tickets online and arrive at Hagia Sophia and Topkapi Palace at opening time to beat the queues.',
    'Carry small cash for street food, tea houses and markets, though cards are widely accepted in shops and restaurants.',
    'Dress modestly when visiting mosques: women should cover their heads, and everyone should cover shoulders and knees.',
    'Agree on taxi fares or use ride-hailing apps, and take the ferry for the most scenic and affordable Bosphorus views.'
  ]
where name = 'Istanbul';

commit;
