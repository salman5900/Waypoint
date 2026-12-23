/**
 * Travel Photography & Landmark Image Resolver
 * Provides reliable, high-resolution curated photography for global destinations,
 * specific landmarks/activities, and cuisine-matched culinary spots.
 */

// Curated 5-photo destination albums
const DESTINATION_ALBUMS = {
  tokyo: [
    { url: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1600&q=85", title: "Shinjuku & Shibuya Neon Horizons" },
    { url: "https://images.unsplash.com/photo-1526481280693-3bfa7568e0f3?auto=format&fit=crop&w=1600&q=85", title: "Asakusa Senso-ji & Sumida Riverfront" },
    { url: "https://images.unsplash.com/photo-1551641506-ee5bf4cb45f1?auto=format&fit=crop&w=1600&q=85", title: "TeamLab Borderless & Tokyo Bay" },
    { url: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=1600&q=85", title: "Ginza Architectural Boulevard" },
    { url: "https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?auto=format&fit=crop&w=1600&q=85", title: "Meiji Jingu Sacred Forest Sanctuary" }
  ],
  kyoto: [
    { url: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1600&q=85", title: "Fushimi Inari Vermillion Torii Gates" },
    { url: "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=1600&q=85", title: "Arashiyama Emerald Bamboo Groves" },
    { url: "https://images.unsplash.com/photo-1578637387939-43c525550085?auto=format&fit=crop&w=1600&q=85", title: "Kinkaku-ji Golden Pavilion" },
    { url: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1600&q=85", title: "Gion Lantern-lit Historic Alleys" },
    { url: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1600&q=85", title: "Kiyomizu-dera Cliffside Sanctuary" }
  ],
  dubai: [
    { url: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1600&q=85", title: "Burj Khalifa & Downtown Skyline" },
    { url: "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1600&q=85", title: "Dubai Marina & JBR Waterfront Towers" },
    { url: "https://images.unsplash.com/photo-1580674684081-7617fbf3d745?auto=format&fit=crop&w=1600&q=85", title: "Arabian Desert Golden Dunes" },
    { url: "https://images.unsplash.com/photo-1580674285054-bed31e145f59?auto=format&fit=crop&w=1600&q=85", title: "Museum of the Future Architecture" },
    { url: "https://images.unsplash.com/photo-1526495124232-a04e1849168c?auto=format&fit=crop&w=1600&q=85", title: "Palm Jumeirah & Arabian Gulf Sunsets" }
  ],
  paris: [
    { url: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1600&q=85", title: "Eiffel Tower & Champ de Mars" },
    { url: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1600&q=85", title: "Louvre Museum Glass Pyramid" },
    { url: "https://images.unsplash.com/photo-1509299349698-dd22323b5963?auto=format&fit=crop&w=1600&q=85", title: "Seine River Pont Alexandre III" },
    { url: "https://images.unsplash.com/photo-1520939817895-060bdef4ad1b?auto=format&fit=crop&w=1600&q=85", title: "Montmartre & Sacré-Cœur Basilica" },
    { url: "https://images.unsplash.com/photo-1509356843151-3e7d96241e11?auto=format&fit=crop&w=1600&q=85", title: "Arc de Triomphe Boulevard Views" }
  ],
  swiss: [
    { url: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1600&q=85", title: "Lauterbrunnen Valley & Alpine Cascades" },
    { url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=85", title: "Matterhorn Peak & Zermatt Ridge" },
    { url: "https://images.unsplash.com/photo-1527668752968-14dc70a27c95?auto=format&fit=crop&w=1600&q=85", title: "Lake Brienz Turquoise Alpine Waters" },
    { url: "https://images.unsplash.com/photo-1491557345352-5929e343eb89?auto=format&fit=crop&w=1600&q=85", title: "Jungfraujoch Top of Europe Rail" },
    { url: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1600&q=85", title: "Interlaken Panoramic Meadow Strolls" }
  ],
  newyork: [
    { url: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1600&q=85", title: "Manhattan Golden Hour Skyline" },
    { url: "https://images.unsplash.com/photo-1518391846015-55a9cc003b25?auto=format&fit=crop&w=1600&q=85", title: "Central Park Autumn Reservoir" },
    { url: "https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=1600&q=85", title: "Brooklyn Bridge Architectural Span" },
    { url: "https://images.unsplash.com/photo-1534430480872-3498386e7856?auto=format&fit=crop&w=1600&q=85", title: "Times Square Neon Boulevard" },
    { url: "https://images.unsplash.com/photo-1485871981521-5b1fd3805eee?auto=format&fit=crop&w=1600&q=85", title: "SoHo Cast-Iron Facades & Cobblestone" }
  ],
  london: [
    { url: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1600&q=85", title: "Big Ben & Palace of Westminster" },
    { url: "https://images.unsplash.com/photo-1526129318478-62ed807ebdf9?auto=format&fit=crop&w=1600&q=85", title: "Tower Bridge Over River Thames" },
    { url: "https://images.unsplash.com/photo-1520986606214-8b456906c813?auto=format&fit=crop&w=1600&q=85", title: "London Eye Dusk Reflections" },
    { url: "https://images.unsplash.com/photo-1533929736458-ca588d08c8be?auto=format&fit=crop&w=1600&q=85", title: "Covent Garden & West End Theatres" },
    { url: "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1600&q=85", title: "Hyde Park Serpentine Promenade" }
  ],
  kerala: [
    { url: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1600&q=85", title: "Munnar Rolling Emerald Tea Estates" },
    { url: "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1600&q=85", title: "Alleppey Serene Palm Backwaters" },
    { url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85", title: "Traditional Heritage Houseboat" },
    { url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=85", title: "Varkala Cliff Sunset Beach" },
    { url: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1600&q=85", title: "Kochi Fort Chinese Fishing Nets" }
  ],
  singapore: [
    { url: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1600&q=85", title: "Marina Bay Sands SkyPark Panorama" },
    { url: "https://images.unsplash.com/photo-1506351421178-63b52a2d2562?auto=format&fit=crop&w=1600&q=85", title: "Gardens by the Bay Supertree Grove" },
    { url: "https://images.unsplash.com/photo-1565967511849-76a60a516170?auto=format&fit=crop&w=1600&q=85", title: "Jewel Changi Rain Vortex Waterfall" },
    { url: "https://images.unsplash.com/photo-1543872084-c7bd3822856f?auto=format&fit=crop&w=1600&q=85", title: "Chinatown & Historic Shophouse Rows" },
    { url: "https://images.unsplash.com/photo-1508963493744-76fce69379c0?auto=format&fit=crop&w=1600&q=85", title: "Sentosa Bayside Sunset Cove" }
  ],
  rome: [
    { url: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1600&q=85", title: "Colosseum Ancient Amphitheater" },
    { url: "https://images.unsplash.com/photo-1525874684015-58379d421a52?auto=format&fit=crop&w=1600&q=85", title: "Trevi Fountain Baroque Splendor" },
    { url: "https://images.unsplash.com/photo-1531572753322-ad063cecc140?auto=format&fit=crop&w=1600&q=85", title: "St. Peter's Basilica & Vatican Square" },
    { url: "https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?auto=format&fit=crop&w=1600&q=85", title: "Pantheon Dome & Piazza della Rotonda" },
    { url: "https://images.unsplash.com/photo-1529154036634-a204144510b0?auto=format&fit=crop&w=1600&q=85", title: "Trastevere Cobblestone Trattorias" }
  ],
  taiwan: [
    { url: "https://images.unsplash.com/photo-1470004914212-05527e49370b?auto=format&fit=crop&w=1600&q=85", title: "Taipei 101 Skyline at Dusk" },
    { url: "https://images.unsplash.com/photo-1508248467877-aec1b08de376?auto=format&fit=crop&w=1600&q=85", title: "Jiufen Lantern-Lit Mountain Streets" },
    { url: "https://images.unsplash.com/photo-1552993873-0dd1110e025f?auto=format&fit=crop&w=1600&q=85", title: "Taroko Gorge Emerald Cliffs" },
    { url: "https://images.unsplash.com/photo-1583395838144-09c510bb7a1e?auto=format&fit=crop&w=1600&q=85", title: "Taipei Cultural Temples & Architecture" }
  ],
  amsterdam: [
    { url: "https://images.unsplash.com/photo-1534351590666-13e3e96b5017?auto=format&fit=crop&w=1600&q=85", title: "Historic Canals & Gabled Bridges" },
    { url: "https://images.unsplash.com/photo-1512470876302-972faa2aa9a4?auto=format&fit=crop&w=1600&q=85", title: "Golden Hour Canal Cruises" },
    { url: "https://images.unsplash.com/photo-1583037189850-1921ae7c6c22?auto=format&fit=crop&w=1600&q=85", title: "Jordaan Cycle Lanes & Cafes" }
  ],
  osaka: [
    { url: "https://images.unsplash.com/photo-1590559899731-a382839e5546?auto=format&fit=crop&w=1600&q=85", title: "Dotonbori Neon Canalfront" },
    { url: "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=1600&q=85", title: "Osaka Castle & Parklands" },
    { url: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1600&q=85", title: "Umeda Sky Skyline Views" }
  ]
};

// Distinct curated fallback pool for day-schedule cards so no two stops share a copy image
const ACTIVITY_UNIQUE_POOL = [
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80", // boutique resort lobby / pool
  "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80", // wellness spa sanctuary
  "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=800&q=80", // scenic road horizon
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80", // curated shopping avenue
  "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=800&q=80", // modern rail transit
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80", // mountain highway vista
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80", // coastal boardwalk
  "https://images.unsplash.com/photo-1519677100203-a0e668c92439?auto=format&fit=crop&w=800&q=80", // old town street charm
  "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=800&q=80", // architectural landmark
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80", // lakeside lookout
  "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80", // cultural heritage pavilion
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80", // warm dining ambiance
];

// Generic architectural fallback
const GENERIC_GLOBAL_ALBUM = [
  { url: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1600&q=85", title: "Global Expedition Horizons" },
  { url: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1600&q=85", title: "Scenic Architectural Vistas" },
  { url: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1600&q=85", title: "Cultural Landmarks & Promenades" },
  { url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=85", title: "Sunset Coasts & Waterfronts" },
  { url: "https://images.unsplash.com/photo-1503220317375-aaad61436b1b?auto=format&fit=crop&w=1600&q=85", title: "Mountain Horizons & Historic Towns" }
];

function findAlbumByQuery(rawText = '') {
  const query = rawText.toLowerCase();
  if (!query.trim()) return null;

  for (const [key, album] of Object.entries(DESTINATION_ALBUMS)) {
    if (query.includes(key)) {
      return album;
    }
  }
  if (query.includes('taipei') || query.includes('jiufen') || query.includes('taroko') || query.includes('kaohsiung')) {
    return DESTINATION_ALBUMS.taiwan;
  }
  if (query.includes('interlaken') || query.includes('zermatt') || query.includes('switzerland') || query.includes('alps')) {
    return DESTINATION_ALBUMS.swiss;
  }
  if (query.includes('osaka') || query.includes('dotonbori') || query.includes('kansai')) {
    return DESTINATION_ALBUMS.osaka;
  }
  if (query.includes('japan')) {
    return DESTINATION_ALBUMS.tokyo;
  }
  if (query.includes('munnar') || query.includes('kochi') || query.includes('alleppey') || query.includes('india')) {
    return DESTINATION_ALBUMS.kerala;
  }
  if (query.includes('netherlands') || query.includes('holland')) {
    return DESTINATION_ALBUMS.amsterdam;
  }
  if (query.includes('france')) {
    return DESTINATION_ALBUMS.paris;
  }
  if (query.includes('uk') || query.includes('scotland') || query.includes('edinburgh')) {
    return DESTINATION_ALBUMS.london;
  }
  if (query.includes('uae') || query.includes('abu dhabi')) {
    return DESTINATION_ALBUMS.dubai;
  }
  if (query.includes('italy') || query.includes('florence') || query.includes('venice')) {
    return DESTINATION_ALBUMS.rome;
  }
  return null;
}

/**
 * Builds an Origin → Destination hero gallery (1–2 origin photos, then 1–2 destination photos).
 * Prefers backend `itinerary.heroGallery` whenever present.
 */
export function resolveOriginDestinationHeroSlides(itinerary, destinationName = '', originName = '') {
  if (Array.isArray(itinerary?.heroGallery) && itinerary.heroGallery.length > 0) {
    return itinerary.heroGallery
      .filter((item) => item && (item.url || item.imageUrl))
      .map((item, idx) => ({
        url: item.url || item.imageUrl,
        label: item.label || (item.type === 'origin' ? originName : destinationName) || '',
        title: item.title || `Highlight 0${idx + 1}`,
        type: item.type === 'origin' ? 'origin' : 'destination',
      }));
  }

  // Extract origin & destination cleanly without mixing them inside tripTitle
  const titleText = itinerary?.tripTitle || '';
  const fromToMatch = titleText.match(/from\s+(.+?)\s+to\s+(.+?)(?:\s*[:|-]|$)/i);

  const rawOrigin = (
    originName ||
    itinerary?.origin ||
    fromToMatch?.[1] ||
    ''
  ).trim();

  const rawDestination = (
    destinationName ||
    itinerary?.destination ||
    fromToMatch?.[2] ||
    titleText
  ).trim();

  const originLabel = rawOrigin.split(',')[0].trim();
  const destLabel = rawDestination.split(',')[0].trim();

  const originAlbum = rawOrigin ? findAlbumByQuery(rawOrigin) : null;
  const destAlbum = findAlbumByQuery(rawDestination) || findAlbumByQuery(titleText) || GENERIC_GLOBAL_ALBUM;

  const slides = [];

  // 1–2 Origin photos (only if distinct from destination)
  if (originAlbum && originLabel.toLowerCase() !== destLabel.toLowerCase()) {
    originAlbum.slice(0, 2).forEach((photo) => {
      slides.push({
        url: photo.url,
        title: photo.title,
        label: originLabel || 'Origin',
        type: 'origin',
      });
    });
  }

  // 1–2 Destination photos (prefer backend heroImage first if it's distinct)
  const destCandidates = [...destAlbum];
  if (itinerary?.heroImage && !slides.some((s) => s.url === itinerary.heroImage)) {
    // Only prepend heroImage if it doesn't belong to the origin album
    const isOriginPhoto = originAlbum?.some((p) => p.url === itinerary.heroImage);
    if (!isOriginPhoto) {
      destCandidates.unshift({
        url: itinerary.heroImage,
        title: `${destLabel || 'Destination'} Spotlight`,
      });
    }
  }

  const seen = new Set(slides.map((s) => s.url));
  for (const photo of destCandidates) {
    if (seen.has(photo.url)) continue;
    seen.add(photo.url);
    slides.push({
      url: photo.url,
      title: photo.title,
      label: destLabel || 'Destination',
      type: 'destination',
    });
    if (slides.filter((s) => s.type === 'destination').length >= 2) break;
  }

  return slides.length > 0 ? slides : GENERIC_GLOBAL_ALBUM.slice(0, 2).map((p) => ({
    ...p,
    label: destLabel || 'Destination',
    type: 'destination',
  }));
}

/**
 * Resolves destination-matched hero slides.
 * Prefers API heroImages/heroGallery if provided, otherwise matches destination keywords (not origin!).
 */
export function resolveDestinationHeroSlides(itinerary, destinationName = '') {
  if (Array.isArray(itinerary?.heroGallery) && itinerary.heroGallery.length > 0) {
    return itinerary.heroGallery.map((img, i) => ({
      url: img.url || img.imageUrl,
      title: img.title || `Spotlight 0${i + 1}`,
      label: img.label || '',
      type: img.type || 'destination',
    }));
  }

  if (Array.isArray(itinerary?.heroImages) && itinerary.heroImages.length > 0) {
    return itinerary.heroImages.slice(0, 5).map((img, i) => {
      if (typeof img === 'string') return { url: img, title: `Spotlight Landmark 0${i + 1}` };
      return { url: img.url || img.imageUrl, title: img.title || `Spotlight 0${i + 1}` };
    });
  }

  const destOnly = `${destinationName} ${itinerary?.destination || ''}`.trim();
  return findAlbumByQuery(destOnly) || findAlbumByQuery(itinerary?.tripTitle || '') || GENERIC_GLOBAL_ALBUM;
}

/**
 * Landmark photo matcher for individual activity stop cards.
 * Pass `slotIndex` so cards in the same day never fall back to the same duplicate image.
 */
export function resolveActivityPhoto(activity, destination = '', slotIndex = 0) {
  const explicitUrl = activity?.image || activity?.imageUrl || activity?.photoUrl;
  // Ignore obvious irrelevant placeholder/box URLs if backend accidentally sends one
  const isCheckIn = /check[-\s]?in|refresh|arrival/i.test(activity?.title || '');
  if (explicitUrl && !(isCheckIn && /box|parcel|cardboard|warehouse/i.test(explicitUrl))) {
    return explicitUrl;
  }

  const text = `${activity?.title || ''} ${activity?.description || ''} ${destination}`.toLowerCase();

  // Hotel check-in / refresh / spa / wellness
  if (/check[-\s]?in|refresh|hotel lobby|resort/.test(text)) {
    return ACTIVITY_UNIQUE_POOL[slotIndex % 2 === 0 ? 0 : 1];
  }
  if (/spa|wellness|massage|onsen|hot spring|retreat/.test(text)) {
    return "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80";
  }
  if (/transfer|airport|drive|taxi|pickup/.test(text)) {
    return "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=800&q=80";
  }

  // Taiwan landmarks
  if (text.includes('taipei 101') || text.includes('observatory') || text.includes('skyline')) {
    return "https://images.unsplash.com/photo-1470004914212-05527e49370b?auto=format&fit=crop&w=800&q=80";
  }
  if (text.includes('palace museum') || text.includes('jiufen') || text.includes('lantern')) {
    return "https://images.unsplash.com/photo-1508248467877-aec1b08de376?auto=format&fit=crop&w=800&q=80";
  }
  if (text.includes('taroko') || text.includes('gorge') || text.includes('elephant mountain')) {
    return "https://images.unsplash.com/photo-1552993873-0dd1110e025f?auto=format&fit=crop&w=800&q=80";
  }
  if (text.includes('night market') || text.includes('shilin') || text.includes('raohe')) {
    return "https://images.unsplash.com/photo-1583395838144-09c510bb7a1e?auto=format&fit=crop&w=800&q=80";
  }

  // Dubai landmarks
  if (text.includes('burj khalifa') || text.includes('at the top')) {
    return "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80";
  }
  if (text.includes('dubai mall') || text.includes('fountain')) {
    return "https://images.unsplash.com/photo-1580674684081-7617fbf3d745?auto=format&fit=crop&w=800&q=80";
  }
  if (text.includes('desert') || text.includes('safari') || text.includes('dune')) {
    return "https://images.unsplash.com/photo-1580674684081-7617fbf3d745?auto=format&fit=crop&w=800&q=80";
  }
  if (text.includes('marina') || text.includes('jbr') || text.includes('yacht')) {
    return "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=800&q=80";
  }
  if (text.includes('future') || text.includes('museum')) {
    return "https://images.unsplash.com/photo-1580674285054-bed31e145f59?auto=format&fit=crop&w=800&q=80";
  }
  if (text.includes('souk') || text.includes('creek') || text.includes('abra') || text.includes('old dubai')) {
    return "https://images.unsplash.com/photo-1526495124232-a04e1849168c?auto=format&fit=crop&w=800&q=80";
  }

  // Paris landmarks
  if (text.includes('eiffel')) {
    return "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80";
  }
  if (text.includes('louvre')) {
    return "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=800&q=80";
  }
  if (text.includes('seine') || text.includes('cruise')) {
    return "https://images.unsplash.com/photo-1509299349698-dd22323b5963?auto=format&fit=crop&w=800&q=80";
  }
  if (text.includes('montmartre') || text.includes('sacre')) {
    return "https://images.unsplash.com/photo-1520939817895-060bdef4ad1b?auto=format&fit=crop&w=800&q=80";
  }

  // Tokyo landmarks
  if (text.includes('shinjuku') || text.includes('government building') || text.includes('metropolitan')) {
    return "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80";
  }
  if (text.includes('shibuya') || text.includes('crossing') || text.includes('sky')) {
    return "https://images.unsplash.com/photo-1542051841857-5f90071e7989?auto=format&fit=crop&w=800&q=80";
  }
  if (text.includes('senso') || text.includes('asakusa') || text.includes('temple')) {
    return "https://images.unsplash.com/photo-1526481280693-3bfa7568e0f3?auto=format&fit=crop&w=800&q=80";
  }
  if (text.includes('teamlab') || text.includes('borderless') || text.includes('planets')) {
    return "https://images.unsplash.com/photo-1551641506-ee5bf4cb45f1?auto=format&fit=crop&w=800&q=80";
  }
  if (text.includes('meiji') || text.includes('harajuku') || text.includes('shrine')) {
    return "https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?auto=format&fit=crop&w=800&q=80";
  }
  if (text.includes('ginza') || text.includes('tsukiji') || text.includes('market')) {
    return "https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=800&q=80";
  }

  // Bike / cycling / parks / Vondelpark / canal / cruise / museum / departure
  if (/bike|cycle|cycling|vondelpark|park|garden|botanical/.test(text)) {
    return "https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?auto=format&fit=crop&w=800&q=80";
  }
  if (/canal|boat|river|cruise|ferry|water bus/.test(text)) {
    return "https://images.unsplash.com/photo-1512470876302-972faa2aa9a4?auto=format&fit=crop&w=800&q=80";
  }
  if (/rijksmuseum|anne frank|museum|gallery|art/.test(text)) {
    return "https://images.unsplash.com/photo-1583037189850-1921ae7c6c22?auto=format&fit=crop&w=800&q=80";
  }
  if (/departure|return flight|schiphol|check[-\s]?out/.test(text)) {
    return "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=800&q=80";
  }

  // Unique fallback per slot index so cards in the same day never share a copy photo
  return ACTIVITY_UNIQUE_POOL[Math.abs(slotIndex) % ACTIVITY_UNIQUE_POOL.length];
}

const RESTAURANT_UNIQUE_POOL = [
  "https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=800&q=80", // pancakes & brunch
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80", // European gourmet plate
  "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80", // warm bistro interior
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=80", // fine dining dish
  "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80", // farm-to-table fresh bowl
  "https://images.unsplash.com/photo-1482049016688-2d3e1b311543?auto=format&fit=crop&w=800&q=80", // smoked salmon / toast brunch
  "https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?auto=format&fit=crop&w=800&q=80", // rustic table spread
  "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80", // specialty coffee house
];

/**
 * Cuisine & Restaurant Photography Resolver (accepts slotIndex to prevent duplicate images)
 */
export function resolveRestaurantPhoto(restaurant, slotIndex = 0) {
  const explicitUrl = restaurant?.image || restaurant?.imageUrl;
  // Filter out unrelated landmark/stock mismatches (e.g. Eiffel Tower on a pancake restaurant)
  if (explicitUrl && !/photo-1502602898657-3e91760cbb34/i.test(explicitUrl)) {
    return explicitUrl;
  }

  const text = `${restaurant?.name || ''} ${restaurant?.cuisine || ''} ${restaurant?.signatureDish || ''}`.toLowerCase();

  // Pancakes / brunch / roasters / bagel / breakfast (checked BEFORE generic cafe/bakery)
  if (/pancake|waffle|brunch|breakfast|roasters|bakers|bagel|salmon|toast/.test(text)) {
    return RESTAURANT_UNIQUE_POOL[text.includes('salmon') || text.includes('bagel') ? 5 : 0];
  }
  if (/farm[-\s]?to[-\s]?table|greenhouse|de kas|organic|salad|vegetarian/.test(text)) {
    return RESTAURANT_UNIQUE_POOL[4];
  }
  if (text.includes('mallah') || text.includes('lebanese') || text.includes('shawarma') || text.includes('hummus') || text.includes('falafel') || text.includes('arabic') || text.includes('mezze')) {
    return "https://images.unsplash.com/photo-1561651823-34feb02250e4?auto=format&fit=crop&w=800&q=80";
  }
  if (text.includes('ravi') || text.includes('pakistani') || text.includes('karahi') || text.includes('biryani') || text.includes('curry') || text.includes('tikka') || text.includes('naan')) {
    return "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80";
  }
  if (text.includes('zuma') || text.includes('sushi') || text.includes('japanese') || text.includes('omakase') || text.includes('sashimi') || text.includes('wagyu')) {
    return "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=80";
  }
  if (text.includes('ramen') || text.includes('tsukemen') || text.includes('fuunji') || text.includes('afuri') || text.includes('noodle')) {
    return "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80";
  }
  if (text.includes('italian') || text.includes('pasta') || text.includes('pizza') || text.includes('trattoria') || text.includes('risotto')) {
    return "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80";
  }
  if (text.includes('seafood') || text.includes('fish') || text.includes('oyster') || text.includes('prawn') || text.includes('lobster') || text.includes('plaice')) {
    return "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80";
  }
  if (text.includes('cafe') || text.includes('coffee') || text.includes('tea')) {
    return RESTAURANT_UNIQUE_POOL[7];
  }

  // Distinct culinary fallback per slot so no two restaurant cards repeat the same image
  return RESTAURANT_UNIQUE_POOL[Math.abs(slotIndex) % RESTAURANT_UNIQUE_POOL.length];
}

/**
 * Dynamic fallback photo for a given destination (used on onError)
 */
export function resolveDestinationFallbackPhoto(destinationName = '') {
  const slides = resolveDestinationHeroSlides(null, destinationName);
  return slides?.[0]?.url || "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1600&q=85";
}

/**
 * Dynamic fallback photo for an activity based on landmark keywords (used on onError)
 */
export function resolveActivityFallback(activity, destination = '') {
  return resolveActivityPhoto({ title: activity?.title, description: activity?.description, category: activity?.category }, destination);
}

/**
 * Dynamic fallback photo for a restaurant based on cuisine keywords (used on onError)
 */
export function resolveRestaurantFallback(restaurant) {
  return resolveRestaurantPhoto({ name: restaurant?.name, cuisine: restaurant?.cuisine, signatureDish: restaurant?.signatureDish });
}
