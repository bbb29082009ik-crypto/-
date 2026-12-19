-- Voya: seed 20 new destinations (catalog grows from 4 to 24).
-- Run in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- Safe to run again: existing destinations with the same name and country are skipped.

begin;

-- Make sure all detail columns exist (in case places_details.sql was not run yet).
alter table public.places
  add column if not exists description text,
  add column if not exists attractions text[] not null default '{}',
  add column if not exists best_time text,
  add column if not exists recommended_duration text,
  add column if not exists cuisine text,
  add column if not exists tips text[] not null default '{}';

insert into public.places
  (name, country, category, image, description, attractions, best_time, recommended_duration, cuisine, tips)
select
  v.name, v.country, v.category, v.image, v.description,
  v.attractions, v.best_time, v.recommended_duration, v.cuisine, v.tips
from (
  values
  -- 1. Paris
  (
    $q$Paris$q$, $q$France$q$, $q$City$q$, $q$https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&q=80$q$,
    $q$Paris is the capital of France and one of the world's most romantic cities, where wide boulevards, historic facades and riverside quays invite long walks at any hour. The Eiffel Tower, Notre-Dame and the Louvre anchor a skyline filled with art, while neighborhoods like Montmartre and Le Marais offer cafes, bakeries and independent boutiques. Cruise the Seine at dusk, picnic in the Luxembourg Gardens or spend a morning browsing masterpieces in the Orsay. Every arrondissement has its own rhythm, so slow down and let the city unfold.$q$,
    array[$q$Eiffel Tower$q$, $q$Louvre Museum$q$, $q$Notre-Dame Cathedral$q$, $q$Montmartre & Sacre-Coeur$q$, $q$Seine River Cruise$q$],
    $q$April to June and September to October offer mild weather, blooming parks and long daylight hours. July and August are warm and busy, though many locals leave the city. Winter is cool and quiet — a good time for museums, fewer queues and cozy cafe afternoons.$q$,
    $q$4 to 5 days. Spend one day on the classic sights (Eiffel Tower, Louvre, Seine cruise), one in Montmartre and the northern districts, one in Le Marais and the islands, and add day trips to Versailles or Giverny.$q$,
    $q$Parisian dining ranges from neighborhood boulangeries to Michelin-starred tables. Try freshly baked croissants and baguettes, steak frites, onion soup, escargots and crepes from a street stand. Save time for cheese, macarons and a glass of wine on a terrace, and book popular restaurants in advance.$q$,
    array[$q$Buy a Navigo Easy card or carnets of Metro tickets to move around cheaply; the Metro is the fastest way between sights.$q$, $q$Book Eiffel Tower summit tickets and Louvre time slots online well ahead, especially in summer.$q$, $q$Watch for pickpockets in crowded Metro stations and around major landmarks.$q$, $q$Many shops close on Sundays; plan museum visits for Monday when some boutiques are shut.$q$, $q$Say bonjour before asking a question — a small greeting goes a long way in shops and cafes.$q$]
  ),
  -- 2. London
  (
    $q$London$q$, $q$United Kingdom$q$, $q$City$q$, $q$https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&q=80$q$,
    $q$London is a sprawling capital where royal history meets cutting-edge culture. Westminster's palaces and bells sit a short Tube ride from street markets in Shoreditch, world-class museums in South Kensington and the restaurants of Soho. Walk along the South Bank for views of Tower Bridge and the London Eye, then escape to a leafy park for a slow afternoon. From West End theatre to curry houses on Brick Lane, the city has a flavor for every mood.$q$,
    array[$q$Tower of London$q$, $q$British Museum$q$, $q$Big Ben & Westminster$q$, $q$London Eye$q$, $q$Borough Market$q$],
    $q$May to September brings the best chance of warm, sunny days and long evenings, though it is also the busiest period. Spring and early autumn are quieter and still pleasant. Winter is cold and dark early, but Christmas lights, markets and theatre make it magical.$q$,
    $q$4 to 6 days. Cover royal Westminster and the Tower in two days, then add the British Museum and National Gallery, a West End show, and a half-day in Camden, Notting Hill or Greenwich.$q$,
    $q$London is a global food city. Start with a full English breakfast or fish and chips, then explore Borough Market for fresh produce and street snacks. Try afternoon tea, Sunday roast, chicken tikka masala and modern British tasting menus. Pubs are perfect for a pint and a pie after a long day of walking.$q$,
    array[$q$Get an Oyster card or use a contactless bank card for the Tube, buses and Overground — daily fares are capped.$q$, $q$Most major museums and galleries are free, but book timed entry slots online for popular ones.$q$, $q$Stand on the right on escalators and look right first when crossing a street — traffic drives on the left.$q$, $q$Carry an umbrella and a light rain jacket; London weather changes quickly in any season.$q$, $q$Book West End theatre tickets early for the best seats, or try same-day discount booths in Leicester Square.$q$]
  ),
  -- 3. Rome
  (
    $q$Rome$q$, $q$Italy$q$, $q$Culture$q$, $q$https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800&q=80$q$,
    $q$Rome is an open-air museum where ancient ruins, baroque fountains and lively piazzas share every corner. Toss a coin into the Trevi Fountain, walk in the shadow of the Colosseum and climb to the Vatican for Michelangelo's frescoes. Between sights, dive into a trattoria for carbonara or cacio e pepe and watch the city come alive at aperitivo hour. With its warm light and layered history, Rome invites you to wander without a strict plan.$q$,
    array[$q$Colosseum & Roman Forum$q$, $q$Vatican Museums & Sistine Chapel$q$, $q$Trevi Fountain$q$, $q$Pantheon$q$, $q$St. Peter's Basilica$q$],
    $q$April to May and late September to October are ideal, with mild temperatures and fewer crowds. Summer is hot and busy, so sightsee early in the morning. Winter is cool and quiet, with short queues and cozy trattorias.$q$,
    $q$4 to 5 days. Give ancient Rome a full day, the Vatican another, and spend the rest on the Pantheon, piazzas, Trastevere evenings and a day trip to Ostia Antica or Tivoli.$q$,
    $q$Roman cooking is simple and deeply satisfying. Order the four classic pastas — carbonara, cacio e pepe, amatriciana and gricia — plus suppli (fried rice balls), artichokes alla giudia and saltimbocca. Finish with gelato from a traditional gelateria and espresso at the bar, standing like a local.$q$,
    array[$q$Book Colosseum and Vatican tickets online with timed entry; walk-up queues can take hours.$q$, $q$Carry a refillable bottle — Rome has hundreds of free drinking fountains across the city.$q$, $q$Wear comfortable shoes; cobblestones and long walking days are the norm.$q$, $q$Dress modestly for churches and the Vatican: cover shoulders and knees.$q$, $q$Eat where locals eat: pick trattorias away from major monuments and check menus before sitting down.$q$]
  ),
  -- 4. Dubai
  (
    $q$Dubai$q$, $q$United Arab Emirates$q$, $q$City$q$, $q$https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80$q$,
    $q$Dubai is a futuristic desert city built on ambition, with record-breaking skyscrapers rising above golden sand and traditional souks. Ride to the top of the Burj Khalifa, shop in vast malls and dine at rooftop restaurants with skyline views. Yet the old city still beats in Al Fahidi's wind-tower alleys and along the Creek, where abra boats and spice markets carry the scent of cardamom and oud. It is a destination of contrasts, best enjoyed slowly between beach mornings and neon nights.$q$,
    array[$q$Burj Khalifa & Dubai Mall$q$, $q$Dubai Creek & Gold Souk$q$, $q$Palm Jumeirah$q$, $q$Dubai Desert Safari$q$, $q$Museum of the Future$q$],
    $q$November to March brings warm, comfortable days perfect for beaches, deserts and sightseeing. Summer (June to August) is extremely hot, so many activities move indoors. Ramadan is a special month to visit, with evening markets and quieter daytime streets.$q$,
    $q$4 to 5 days. Spend a day on the Burj Khalifa and Downtown, a day in old Dubai and the souks, a day at the beach or Palm Jumeirah, and an evening for a desert safari.$q$,
    $q$Dubai's food scene spans Emirati, Lebanese, Indian and East African flavors. Try shawarma, falafel, machboos (spiced rice with meat), grilled seafood and luqaimat dumplings with date syrup. In the old city, small eateries serve biryanis and karak tea for very little, while waterfront restaurants offer fine dining.$q$,
    array[$q$Use the Dubai Metro and RTA taxis — they are clean, cheap and faster than driving at peak hours.$q$, $q$Book Burj Khalifa observation decks and popular brunches in advance, especially at sunset.$q$, $q$Dress modestly in public areas and when visiting mosques; bring a light cover-up for air-conditioned malls.$q$, $q$Carry a refillable bottle and protect yourself from the sun, even in winter.$q$, $q$Respect local customs during Ramadan and avoid public displays of affection, which are frowned upon.$q$]
  ),
  -- 5. Maldives
  (
    $q$Maldives$q$, $q$Maldives$q$, $q$Beach$q$, $q$https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&q=80$q$,
    $q$The Maldives is a scattering of coral atolls in the Indian Ocean, famous for overwater villas, powdery white sand and water in impossible shades of turquoise. Days revolve around the reef: snorkel with manta rays and sea turtles, kayak across a lagoon or simply float in warm, shallow water. Resorts offer world-class spas and dining, while local islands like Maafushi give a more affordable glimpse of Maldivian life. It is the kind of place where doing nothing feels like the best plan.$q$,
    array[$q$Banana Reef$q$, $q$Male City & Fish Market$q$, $q$Hulhumale Beach$q$, $q$Sun Island$q$, $q$Ari Atoll Dive Sites$q$],
    $q$November to April is the dry season, with sunny skies, calm seas and excellent visibility for diving. May to October is wetter and windier, but rates drop and mantas and whale sharks gather in places like Hanifaru Bay. Rain usually passes quickly even in the low season.$q$,
    $q$5 to 7 days. Allow time for transfers between the airport and your island, then plan a mix of reef excursions, a sandbank picnic and lazy resort days. Two islands can be combined for variety.$q$,
    $q$Maldivian food blends South Asian, Sri Lankan and Arabic influences. Try mas huni (tuna with coconut and onion) for breakfast, garudhiya fish broth with rice and spicy tuna curries. Resorts serve international menus, while local cafes offer hedhikaa short eats and fresh tropical juices.$q$,
    array[$q$Check transfer options before booking: speedboats and seaplanes cost extra and seaplanes only fly in daylight.$q$, $q$Bring reef-safe sunscreen and avoid touching coral or marine life while snorkeling.$q$, $q$Pack light, breathable clothes plus a modest outfit for visits to local islands and Male.$q$, $q$Bring cash in US dollars for tips and small purchases; many resorts are cashless.$q$, $q$Check the monsoon calendar if you want calm seas, and book overwater villas early for the best rates.$q$]
  ),
  -- 6. Barcelona
  (
    $q$Barcelona$q$, $q$Spain$q$, $q$City$q$, $q$https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800&q=80$q$,
    $q$Barcelona pairs Gothic lanes and sandy beaches with Gaudi's surreal architecture and a buzzing food scene. Wander Las Ramblas, explore the Sagrada Familia, and lose yourself in the mosaic-filled Park Guell. By night, tapas bars and vermouth spots fill the El Born and Gracia neighborhoods with laughter. With the sea at its doorstep and the hills of Montjuic behind it, the city is made for unhurried, sun-soaked days.$q$,
    array[$q$Sagrada Familia$q$, $q$Park Guell$q$, $q$La Rambla & Boqueria Market$q$, $q$Gothic Quarter$q$, $q$Casa Batllo$q$],
    $q$May to June and September are ideal, with warm weather and fewer crowds than midsummer. July and August are hot and busy, so plan sightseeing for mornings. Spring brings festivals and autumn offers mild days for the beach and architecture walks.$q$,
    $q$3 to 5 days. Spend a day on Gaudi's highlights, a day in the Gothic Quarter and El Born, a day at the beach and Barceloneta, and add Montjuic or a day trip to Montserrat.$q$,
    $q$Catalan cooking shines in tapas bars and markets. Order pan con tomate, jamon iberico, patatas bravas, escalivada and fresh seafood, then finish with crema catalana. Try a vermut before lunch, and browse La Boqueria for fruit, jamon and snacks.$q$,
    array[$q$Watch your bags in crowded areas like La Rambla and the Metro — pickpockets are common.$q$, $q$Book Sagrada Familia and Park Guell tickets online with time slots to avoid long lines.$q$, $q$Eat dinner late like locals, or order a menu del dia at lunch for good value.$q$, $q$Use the T-casual travel card for Metro and bus rides if you plan several trips.$q$, $q$Many restaurants close on Sunday evenings; plan ahead or look for tapas bars that stay open.$q$]
  ),
  -- 7. New York
  (
    $q$New York$q$, $q$United States$q$, $q$City$q$, $q$https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&q=80$q$,
    $q$New York City is a relentless, thrilling mosaic of neighborhoods, each with its own skyline views, food and soundtrack. Walk across Brooklyn Bridge, see a show on Broadway and wander Central Park before diving into the museums of the Upper East Side. Street carts, pizza slices and world-class restaurants keep every hour fueled, while jazz bars and rooftop lounges light up the night. Whether it is your first visit or your tenth, the city always has a new corner to show you.$q$,
    array[$q$Statue of Liberty & Ellis Island$q$, $q$Central Park$q$, $q$Times Square$q$, $q$Brooklyn Bridge$q$, $q$The Metropolitan Museum of Art$q$],
    $q$May to June and September to October bring mild weather and colorful parks. Summer is hot and humid, while December is magical with holiday lights and ice rinks. Winter is cold but quieter, with lower hotel prices outside the holidays.$q$,
    $q$5 to 7 days. Give Manhattan three days (Midtown, Lower Manhattan, Central Park and museums), then add Brooklyn, a Broadway show and a day trip or ferry ride.$q$,
    $q$New York is a food capital with something for every budget. Grab a dollar slice or bagel with lox, try a pastrami sandwich, dim sum in Chinatown and pizza in Brooklyn. Reserve a table for a modern American tasting menu or explore food halls like Chelsea Market.$q$,
    array[$q$Use the subway, which runs all night, and tap a contactless card or buy an OMNY card; taxis are slower and costlier in traffic.$q$, $q$Buy Broadway tickets through official sellers or the TKTS booth for same-day discounts.$q$, $q$Book popular museums and observation decks online for timed entry.$q$, $q$Tip service staff — around 18-20% at restaurants and a few dollars for bartenders and drivers.$q$, $q$Skip Times Square restaurants; walk a few blocks for better food at fairer prices.$q$]
  ),
  -- 8. Seoul
  (
    $q$Seoul$q$, $q$South Korea$q$, $q$City$q$, $q$https://images.unsplash.com/photo-1517154421773-0529f29ea451?w=800&q=80$q$,
    $q$Seoul moves fast, blending centuries-old palaces with neon streets and late-night food stalls. Explore hanok alleys in Bukchon, shop in Myeongdong and hike the trails of Bukhansan for city panoramas. Cafes, markets and karaoke rooms stay busy long after dark, while the Han River parks host picnics and bike rides. Seoul is a city of details: taste, design and technology are woven into everyday life.$q$,
    array[$q$Gyeongbokgung Palace$q$, $q$Bukchon Hanok Village$q$, $q$N Seoul Tower$q$, $q$Myeongdong Market$q$, $q$Bukhansan National Park$q$],
    $q$April to May for cherry blossoms and October for clear skies and autumn colors. Summer is hot and humid with monsoon rains, while winter is cold and dry — beautiful with snow on the palaces if you dress warmly.$q$,
    $q$4 to 5 days. Spend a day on the palaces and Bukchon, a day in Myeongdong and Insadong, a day on the Han River and Gangnam, and add a day hike or a trip to Suwon.$q$,
    $q$Korean food is bold, fermented and communal. Try barbecue at a tabletop grill, bibimbap, kimchi stew, japchae noodles and spicy tteokbokki from street stalls. Sample crispy fried chicken with beer and finish meals with patbingsu shaved ice or hotteok pancakes.$q$,
    array[$q$Get a T-money card for buses, subways and convenience stores — it saves time and small change.$q$, $q$Learn a few Korean phrases; shopkeepers and locals appreciate the effort.$q$, $q$Book popular restaurants and K-pop related experiences in advance.$q$, $q$Carry a small umbrella in summer for monsoon showers and a mask on dusty spring days.$q$, $q$Many cafes and shops use card payments, but keep some cash for markets and street food.$q$]
  ),
  -- 9. Singapore
  (
    $q$Singapore$q$, $q$Singapore$q$, $q$City$q$, $q$https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=800&q=80$q$,
    $q$Singapore is a tropical city-state where futuristic gardens, colonial shophouses and hawker centers sit side by side. Marina Bay's light shows and the Supertree Grove contrast with the temples and markets of Chinatown and Little India. The city is famously safe, clean and easy to navigate, with efficient trains and lush green spaces everywhere. Whether you are here for food, architecture or a stopover, Singapore packs a lot into a small island.$q$,
    array[$q$Gardens by the Bay$q$, $q$Marina Bay Sands SkyPark$q$, $q$Merlion Park$q$, $q$Chinatown & Little India$q$, $q$Sentosa Island$q$],
    $q$February to April is the driest stretch, with sunny days and lower rainfall. The rest of the year is warm year-round with short tropical downpours. Major events like Chinese New Year and the F1 race bring extra energy and higher prices.$q$,
    $q$3 to 4 days. Cover Marina Bay and Gardens by the Bay in a day, Chinatown, Little India and Kampong Glam in another, and spend a day on Sentosa or the Botanic Gardens.$q$,
    $q$Hawker centers are the heart of Singaporean food. Try Hainanese chicken rice, laksa, char kway teow, chili crab and satay, all for a few dollars. Finish with kaya toast and kopi for breakfast or durian desserts in season.$q$,
    array[$q$Tap a contactless bank card or buy an EZ-Link card for MRT trains and buses; the network is fast and cheap.$q$, $q$Carry an umbrella and light rain jacket — tropical showers can start and stop within minutes.$q$, $q$In hawker centers, reserve seats with a tissue packet, return trays, and pack tissues for wiping tables.$q$, $q$Book popular attractions like Gardens by the Bay conservatories and the SkyPark online to skip queues.$q$, $q$Keep chewing gum out of your luggage and note strict fines for littering, smoking and eating on public transport.$q$]
  ),
  -- 10. Bangkok
  (
    $q$Bangkok$q$, $q$Thailand$q$, $q$City$q$, $q$https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=800&q=80$q$,
    $q$Bangkok is a sensory rush of golden temples, canal boats and street food smoke curling around every corner. Explore the Grand Palace and Wat Pho in the morning, then retreat to air-conditioned cafes or a rooftop bar as the city heats up. Markets like Chatuchak and Chinatown's Yaowarat come alive at night, offering everything from vintage clothes to grilled seafood. It is chaotic, friendly and endlessly delicious.$q$,
    array[$q$Grand Palace & Wat Phra Kaew$q$, $q$Wat Pho$q$, $q$Wat Arun$q$, $q$Chatuchak Weekend Market$q$, $q$Chao Phraya River & Chinatown$q$],
    $q$November to February is the cool, dry season and the best time to explore on foot. March to May is very hot, while June to October brings monsoon rains. Bangkok stays active year-round, so rain rarely ruins a trip.$q$,
    $q$3 to 4 days. Spend a day on the royal temples, a day on the river and Chinatown, and a day shopping and eating around Siam and Chatuchak on the weekend. Add a day trip to Ayutthaya.$q$,
    $q$Thai street food is world-famous and Bangkok is its capital. Slurp boat noodles, pad thai, som tam papaya salad, grilled pork skewers and mango sticky rice. Try a bowl of boat noodles in Chinatown and a crab omelet at a local shophouse; ordering mai phet means not spicy.$q$,
    array[$q$Use the BTS Skytrain and MRT metro to skip traffic, and ride the Chao Phraya Express boat for river trips.$q$, $q$Carry small notes for street food and markets; many stalls do not accept cards.$q$, $q$Agree on the meter or use ride-hailing apps for taxis, and avoid tuk-tuks for long journeys.$q$, $q$Dress modestly at temples: cover shoulders and knees, and remove shoes before entering halls.$q$, $q$Drink bottled water and be cautious with very spicy dishes if you are not used to them.$q$]
  ),
  -- 11. Switzerland
  (
    $q$Switzerland$q$, $q$Switzerland$q$, $q$Nature$q$, $q$https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?w=800&q=80$q$,
    $q$Switzerland is a land of snow-capped peaks, emerald lakes and postcard villages connected by some of the world's most scenic trains. Ride cable cars to glacier viewpoints, hike alpine trails or cruise Lake Lucerne beneath steep cliffs. Towns like Interlaken and Lauterbrunnen make easy bases for waterfalls, paragliding and mountain railways. Everything runs on time here, so you can spend less energy on logistics and more on the view.$q$,
    array[$q$Jungfraujoch$q$, $q$Matterhorn & Zermatt$q$, $q$Lake Lucerne$q$, $q$Interlaken & Lauterbrunnen$q$, $q$Glacier Express$q$],
    $q$June to September is best for hiking, lakes and high-altitude viewpoints, with long days and open mountain lifts. Winter (December to March) is ideal for skiing and snowy scenery. May and October are quieter shoulder months, though some high trails and lifts close.$q$,
    $q$7 to 10 days. Combine three or four bases: Lucerne or Zurich for lakes, Interlaken or Grindelwald for the Jungfrau region, Zermatt for the Matterhorn, and a scenic rail journey between them.$q$,
    $q$Swiss cuisine is hearty and dairy-rich. Try fondue, raclette, rosti (crispy grated potatoes), alpine macaroni with applesauce and fresh lake fish. Save room for Swiss chocolate, meringues with cream and local wines from Lavaux or Valais.$q$,
    array[$q$Buy a Swiss Travel Pass for trains, buses, boats and many museums if you plan multiple journeys.$q$, $q$Book mountain railways and popular gondolas early, especially in summer, and check the weather before heading up.$q$, $q$Pack layers, sturdy shoes and sunscreen — UV is strong at altitude even on cool days.$q$, $q$Tap water is excellent everywhere, so refill your bottle at public fountains.$q$, $q$Groceries and bakeries are good value for picnic lunches; mountain restaurants are pricier.$q$]
  ),
  -- 12. Iceland
  (
    $q$Iceland$q$, $q$Iceland$q$, $q$Nature$q$, $q$https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=800&q=80$q$,
    $q$Iceland is a raw volcanic island of waterfalls, geysers, black-sand beaches and glacier lagoons. Drive the Ring Road past steaming valleys and moss-covered lava fields, soak in geothermal pools and chase the northern lights in winter. In summer, the midnight sun stretches days into endless golden hours. It is a place of dramatic scale and small comforts — hot soup, warm wool and a sky full of weather.$q$,
    array[$q$Golden Circle (Thingvellir, Geysir, Gullfoss)$q$, $q$Jokulsarlon Glacier Lagoon$q$, $q$Blue Lagoon & Sky Lagoon$q$, $q$Reynisfjara Black Sand Beach$q$, $q$Seljalandsfoss & Skogafoss Waterfalls$q$],
    $q$June to August offers midnight sun, open highland roads and long hiking days, though prices and crowds peak. September and October bring northern lights and autumn colors. Winter is dark and snowy, but perfect for aurora hunting and ice caves.$q$,
    $q$7 to 10 days for the full Ring Road. With 4 to 5 days, focus on the south coast and Golden Circle, or split the trip between Reykjavik, the south and the Snaefellsnes peninsula.$q$,
    $q$Icelandic food focuses on seafood and lamb: try langoustine soup, arctic char, slow-roasted lamb and a warming lamb soup. Brave eaters can sample fermented shark and dried fish. Finish with skyr (thick yogurt) topped with berries and a cinnamon bun at a bakery.$q$,
    array[$q$Rent a car and check road and weather conditions daily on the official sites before setting out.$q$, $q$Book northern lights tours and ice cave trips ahead; they depend on conditions and often fill up.$q$, $q$Bring waterproof outer layers and sturdy shoes — wind and rain can arrive fast in every season.$q$, $q$Shower thoroughly before entering geothermal pools, and follow local pool etiquette.$q$, $q$Alcohol is expensive; buy duty-free on arrival, and refill water from the tap, which is pure and free.$q$]
  ),
  -- 13. Cappadocia
  (
    $q$Cappadocia$q$, $q$Turkey$q$, $q$Culture$q$, $q$https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=800&q=80$q$,
    $q$Cappadocia is a surreal landscape of fairy chimneys, cave dwellings and hidden churches carved from soft volcanic rock. At dawn, hundreds of hot air balloons drift over the valleys, while by day travelers hike through Rose Valley and explore underground cities. Stay in a cave hotel in Goreme, watch the sunset from a viewpoint and share a meal of clay-pot stew. It feels like another planet, yet the hospitality is warmly Turkish.$q$,
    array[$q$Hot Air Balloon Ride at Sunrise$q$, $q$Goreme Open Air Museum$q$, $q$Derinkuyu Underground City$q$, $q$Rose Valley & Red Valley$q$, $q$Uchisar Castle$q$],
    $q$April to June and September to October bring mild temperatures and clear skies ideal for balloon flights and hiking. July and August are hot and busy. Winter is cold and snowy, with fewer tourists and magical landscapes, though some flights are canceled.$q$,
    $q$3 to 4 days. One morning for a balloon flight, a day for the Goreme museum and nearby valleys, a day for the underground city and Ihlara Valley, and an evening for a Turkish night or hammam.$q$,
    $q$Cappadocia's cooking is Anatolian comfort food. Try testi kebab (meat and vegetables baked in a sealed clay pot), manti dumplings with yogurt, pide flatbreads and lentil soup. Local vineyards produce crisp white wines, and breakfast spreads at cave hotels are generous.$q$,
    array[$q$Book hot air balloon flights for the start of your trip, so a canceled morning due to wind can be rescheduled.$q$, $q$Wear shoes with grip for valley hikes — the rock can be slippery and dusty.$q$, $q$Choose a cave hotel in Goreme or Uchisar for views, and confirm airport transfers in advance.$q$, $q$Carry cash for small shops, village cafes and tips; cards are accepted in larger hotels.$q$, $q$Respect local customs in villages and ask before photographing residents.$q$]
  ),
  -- 14. Santorini
  (
    $q$Santorini$q$, $q$Greece$q$, $q$Beach$q$, $q$https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=80$q$,
    $q$Santorini is a volcanic island of whitewashed villages, blue-domed churches and cliffs plunging into the Aegean Sea. Watch the famous sunset from Oia, swim at black-sand beaches and wander the narrow lanes of Fira and Imerovigli. Beyond the postcard views, there are vineyards growing Assyrtiko grapes and quiet villages like Pyrgos to explore. It is a place to slow down, eat well and let the caldera do the talking.$q$,
    array[$q$Oia Village$q$, $q$Fira & Firostefani$q$, $q$Red Beach & Perissa Beach$q$, $q$Akrotiri Archaeological Site$q$, $q$Santo Wines Winery$q$],
    $q$May to June and September to early October offer warm seas, bright days and fewer crowds than midsummer. July and August are very busy and hot, with higher prices. April and late October are quieter, though some businesses may be closed.$q$,
    $q$3 to 4 days. Spend a day in Oia, a day in Fira and the caldera path, a day at the beaches, and an afternoon for Akrotiri and the wineries. Add a boat trip to the volcano and hot springs.$q$,
    $q$Greek island food is fresh and simple. Try tomatokeftedes (tomato fritters), fava puree, fresh grilled fish, feta with honey and gyros from a village grill. Pair meals with local Assyrtiko wine and finish with baklava or yogurt with honey.$q$,
    array[$q$Book caldera-view hotels and sunset dinner tables months in advance, especially for summer.$q$, $q$Rent an ATV or use local buses and taxis — parking in Oia and Fira is very limited.$q$, $q$Wear comfortable shoes; the caldera path and village lanes are stepped and uneven.$q$, $q$Arrive at Oia early for a good sunset spot or watch from Imerovigli for a quieter view.$q$, $q$Bring a light jacket for evenings; the meltemi wind can be strong and cool.$q$]
  ),
  -- 15. Phuket
  (
    $q$Phuket$q$, $q$Thailand$q$, $q$Beach$q$, $q$https://images.unsplash.com/photo-1601225612316-b4733315a717?w=800&q=80$q$,
    $q$Phuket is Thailand's largest island, ringed by palm-fringed beaches, turquoise bays and thriving coral reefs. Base yourself in Patong for nightlife, Kata or Karon for family-friendly waves, or quieter Nai Harn for sunsets. Take a longtail boat to Phi Phi or Phang Nga Bay for limestone cliffs and hidden lagoons, then return for fresh seafood and a Thai massage. It is easy, sunny and full of options for every kind of traveler.$q$,
    array[$q$Phi Phi Islands$q$, $q$Phang Nga Bay & James Bond Island$q$, $q$Big Buddha$q$, $q$Old Phuket Town$q$, $q$Kata & Karon Beaches$q$],
    $q$November to April is the dry season, with calm seas and sunny days ideal for island hopping. May to October is the monsoon season with occasional heavy rain and some rough seas, though prices are lower and showers often pass quickly.$q$,
    $q$4 to 6 days. Allow two days for island trips (Phi Phi and Phang Nga Bay), a day for the beaches, and a day exploring Old Town and the Big Buddha, plus time to relax.$q$,
    $q$Southern Thai food is spicy and aromatic. Try massaman curry, khanom jeen noodles, crab curry, grilled fish and mango sticky rice. Old Phuket Town blends Thai and Chinese flavors in dishes like Hokkien noodles, while night markets offer everything from satay to roti.$q$,
    array[$q$Use Grab or metered taxis on the island, and agree on fares for tuk-tuks and longtail boats before boarding.$q$, $q$Book island tours with reputable operators and check weather warnings before heading to sea.$q$, $q$Bring reef-safe sunscreen and a rash guard; the sun is strong even on cloudy days.$q$, $q$Carry cash for markets, small restaurants and boats; card payments are common in larger places.$q$, $q$Respect local customs at temples: cover shoulders and knees, and remove shoes where asked.$q$]
  ),
  -- 16. Amsterdam
  (
    $q$Amsterdam$q$, $q$Netherlands$q$, $q$City$q$, $q$https://images.unsplash.com/photo-1534351590666-13e3e96b5017?w=800&q=80$q$,
    $q$Amsterdam is a compact, bike-friendly city of canals, gabled houses and world-class museums. Cruise the waterways or walk along the Herengracht, visit the Rijksmuseum and Van Gogh Museum, then relax in a brown cafe in De Pijp. In spring, tulips bloom in nearby Keukenhof, while neighborhoods like Jordaan brim with independent shops and galleries. It is a city best explored on two wheels or by slow wander.$q$,
    array[$q$Rijksmuseum$q$, $q$Van Gogh Museum$q$, $q$Anne Frank House$q$, $q$Canal Ring Cruise$q$, $q$Jordaan District$q$],
    $q$April to May brings tulips and mild spring days, while September to October offers crisp air and fewer crowds. Summer is pleasant but busy. Winter is cold and quiet, with cozy cafes and festive lights in December.$q$,
    $q$3 to 4 days. Spend a day on the museum quarter, a day on the canals, Jordaan and Anne Frank House, and a day for cycling, markets and a half-day trip to Zaanse Schans or Keukenhof in season.$q$,
    $q$Dutch food is comforting and simple. Try stroopwafels, bitterballen with mustard, raw herring, Dutch pancakes and hearty stamppot. Indonesian-Dutch rijsttafel is a local favorite, and cheese lovers should visit a specialist shop near the canals.$q$,
    array[$q$Rent a bike or use trams and the Metro; walking is pleasant, and bikes always have priority on cycle lanes.$q$, $q$Book Anne Frank House and major museums online with timed tickets well ahead.$q$, $q$Stay off the red cycle paths on foot and never park a bike where it blocks a lane.$q$, $q$Many shops and cafes are card-only; carry a little cash for markets and small stands.$q$, $q$Stay quiet in residential areas at night out of respect for locals.$q$]
  ),
  -- 17. Prague
  (
    $q$Prague$q$, $q$Czech Republic$q$, $q$Culture$q$, $q$https://images.unsplash.com/photo-1541849546-216549ae216d?w=800&q=80$q$,
    $q$Prague is a fairy-tale capital of cobbled lanes, spires and a medieval castle perched above the Vltava River. Cross the Charles Bridge at dawn, explore the Astronomical Clock and Jewish Quarter, and climb to viewpoints for red-roof panoramas. Pubs pour some of the world's best lager, and concert halls echo with classical music. Compact and walkable, Prague rewards early risers and curious wanderers.$q$,
    array[$q$Charles Bridge$q$, $q$Prague Castle & St. Vitus Cathedral$q$, $q$Old Town Square & Astronomical Clock$q$, $q$Jewish Quarter$q$, $q$Petrin Hill$q$],
    $q$April to June and September to October bring mild weather and fewer crowds. May and June are green and lively with outdoor cafes. December is cold but magical with Christmas markets, while summer is warm and busy.$q$,
    $q$3 to 4 days. Spend a day at Prague Castle and Mala Strana, a day in Old Town and the Jewish Quarter, and a day on the riverbanks and Petrin Hill. Add an evening concert and a day trip to Cesky Krumlov or Kutna Hora.$q$,
    $q$Czech food is hearty and comforting. Try svickova (beef in cream sauce) with bread dumplings, goulash, fried cheese and trdelnik chimney cakes. Wash it down with Pilsner-style lager or Becherovka, and seek out cozy beer halls away from the main square.$q$,
    array[$q$Use trams and the Metro, and buy short-term tickets; remember to validate them in the yellow machine.$q$, $q$Visit Charles Bridge and Old Town Square early in the morning for fewer crowds.$q$, $q$Carry some Czech koruna in cash for small shops and markets; avoid airport exchange offices with poor rates.$q$, $q$Book popular restaurants and concerts ahead, especially on weekends.$q$, $q$Watch for pickpockets around the Astronomical Clock and on crowded trams.$q$]
  ),
  -- 18. Ala-Archa
  (
    $q$Ala-Archa$q$, $q$Kyrgyzstan$q$, $q$Nature$q$, $q$https://images.unsplash.com/photo-1532602334289-349a240feadc?w=800&q=80$q$,
    $q$Ala-Archa is a dramatic mountain national park just outside Bishkek, where steep pine forests give way to glaciers and jagged Tien Shan peaks. Hikers can reach waterfalls and viewpoints on short day trails or push higher to the Ak-Sai glacier and Racek hut. The air is crisp, the valleys are quiet and the scenery feels vast. It is a perfect introduction to Kyrgyzstan's alpine wilderness without a long journey from the capital.$q$,
    array[$q$Ala-Archa Gorge$q$, $q$Ak-Sai Waterfall$q$, $q$Ak-Sai Glacier$q$, $q$Racek Mountain Hut$q$, $q$Ratsek Mound$q$],
    $q$June to September is the hiking season, with wildflowers, open trails and mild days. July and August are the warmest and busiest. Spring has unstable snow and mud, while winter is for experienced mountaineers and ski tourers only.$q$,
    $q$1 to 3 days. A day trip from Bishkek covers the main gorge and waterfall, while two or three days allow an overnight stay at a guesthouse or Racek hut and a glacier hike.$q$,
    $q$Kyrgyz food is simple mountain fare. Try beshbarmak (boiled meat with noodles), lagman noodles, plov rice pilaf and fresh bread with jam and kaymak. At mountain guesthouses, meals are included and often come with black tea and dried apricots.$q$,
    array[$q$Arrange transport from Bishkek in advance or join a tour; taxis are easiest from the city to the park entrance.$q$, $q$Wear sturdy hiking boots and bring layers — mountain weather changes fast, even in summer.$q$, $q$Carry enough cash for park fees and guesthouses; card payments are not accepted.$q$, $q$Stay on marked trails and check conditions for glacier routes with local guides.$q$, $q$Pack your trash out and respect the pristine alpine environment.$q$]
  ),
  -- 19. Issyk-Kul
  (
    $q$Issyk-Kul$q$, $q$Kyrgyzstan$q$, $q$Nature$q$, $q$https://images.unsplash.com/photo-1675157935570-e04938711f1e?w=800&q=80$q$,
    $q$Issyk-Kul is one of the world's largest alpine lakes, a deep blue expanse framed by snow-capped mountains and sandy beaches. Despite its altitude, the lake never freezes, earning it the name warm lake. Resort towns like Cholpon-Ata offer beaches, water sports and health sanatoriums, while the eastern shore is quieter and wilder. It is a beloved summer escape for locals and a gentle introduction to Kyrgyzstan's hospitality.$q$,
    array[$q$Cholpon-Ata Petroglyphs$q$, $q$Lake Beaches & Boat Trips$q$, $q$Grigorievka Gorge$q$, $q$Skazka Fairy Tale Canyon$q$, $q$Karakol$q$],
    $q$June to September is the time to visit, with warm water for swimming, sunny days and open mountain trails. July and August are peak season, while June and September are quieter. Winter is cold and scenic but most tourist services close.$q$,
    $q$3 to 5 days. Use Cholpon-Ata or Bosteri as a base for beaches and gorges, and drive to Karakol for a day or two of hiking and culture. The full loop around the lake takes a few days.$q$,
    $q$Around Issyk-Kul you can try Kyrgyz classics like beshbarmak, lagman and plov, plus grilled lake fish and fresh fruit from roadside stalls. Shorpo (lamb soup) and tea are served at every meal.$q$,
    array[$q$Agree on shuttle or taxi prices before leaving, or rent a car to explore the lake at your own pace.$q$, $q$Bring swimwear and a warm layer — evenings by the lake can be cool even in summer.$q$, $q$Withdraw cash in Bishkek or Karakol; ATMs become sparse around smaller lakeside villages.$q$, $q$Visit the Grigorievka and Skazka canyons early to avoid afternoon heat and crowds.$q$, $q$Respect local customs at yurt camps and homes; ask before taking photos of people.$q$]
  ),
  -- 20. Song-Kul
  (
    $q$Song-Kul$q$, $q$Kyrgyzstan$q$, $q$Nature$q$, $q$https://images.unsplash.com/photo-1604677937407-4b6f7b5b4c4b?w=800&q=80$q$,
    $q$Song-Kul is a high-altitude alpine lake where yurts dot green summer pastures and shepherds graze horses and sheep. At over 3,000 meters, the air is thin and the sky enormous, with stars that feel close enough to touch. Travelers can ride horses, share kumys (fermented mare's milk) with herder families and watch sunrises over the water. It is a remote, timeless place that offers a glimpse of nomadic life.$q$,
    array[$q$Yurt Camps by the Lake$q$, $q$Horseback Riding$q$, $q$Shepherd Life & Kumys Tasting$q$, $q$Song-Kul Sunsets$q$, $q$Lakeside Hikes$q$],
    $q$Late June to early September, when the mountain passes are open and herder families return to the pastures. July and August are the warmest, though nights are cold. The lake is inaccessible in winter.$q$,
    $q$2 to 3 days. The journey from Kochkor or Naryn takes several hours, so stay at least one night in a yurt camp. Two nights allow a full day of horseback riding and lake walks.$q$,
    $q$Meals at yurt camps are home-cooked and simple: fresh bread, butter, cheese, honey, noodle soups and meat dishes. Kumys (fermented mare's milk) and ayran are offered to guests as a sign of hospitality.$q$,
    array[$q$Bring warm clothes for cold nights and a headlamp — yurt camps have limited electricity.$q$, $q$Carry cash for yurt stays, horseback rides and fees, as there are no ATMs or card machines.$q$, $q$Arrange a driver or tour from Kochkor or Naryn well in advance; the mountain roads are rough.$q$, $q$Take your time with altitude — drink water, avoid alcohol on the first day and rest if you feel dizzy.$q$, $q$Ask before photographing families or yurts, and bring small gifts like tea or sweets if you wish to thank your hosts.$q$]
  )
) as v(name, country, category, image, description, attractions, best_time, recommended_duration, cuisine, tips)
where not exists (
  select 1 from public.places p
  where p.name = v.name and p.country = v.country
);

commit;
