import * as THREE from 'three';

// ── Placeholder museum collection, written in the style of a premium
// museum guide (Louvre-benchmark quality, not copied from any source).
// Positions are spread around the loaded model's footprint — see
// Museum.js `placeExhibits()`, which repositions these onto a grid
// sized to whatever Museum.glb actually is. Replace title/period/
// origin/material/sections with your real collection whenever ready.
//
// Each exhibit has:
//   tag        — short collection label, e.g. "Greek Antiquities"
//   period     — date range
//   origin     — where it's from
//   material   — what it's made of
//   overview   — 2 short paragraphs, the first thing the visitor reads
//   sections   — array of { heading, body } for the deeper content
//   facts      — array of quick bullet facts
//   related    — array of other exhibit titles (informational only)
export const EXHIBITS = [
  {
    id: 'winged-figure',
    title: 'The Winged Figure of Kallithea',
    tag: 'Greek Antiquities',
    period: 'Around 190 BCE',
    origin: 'Aegean coastline',
    material: 'Parian marble',
    overview:
      'Poised as if caught mid-descent, this Hellenistic figure captures motion in stone with a confidence rarely matched in ancient sculpture. Missing its head and arms, it nonetheless remains one of the collection\u2019s most photographed works.',
    sections: [
      { heading: 'Historical Background', body: 'Carved during the Hellenistic period, an era prized for expressive, dramatic sculpture, the figure is believed to have commemorated a naval victory. It once stood in a coastal sanctuary, greeting travelers arriving by sea.' },
      { heading: 'Artistic Details', body: 'Study the deep folds of drapery, carved to suggest wind pressing against fabric. The weight shifts convincingly through the hips and shoulders even though both arms are lost, a testament to the sculptor\u2019s command of anatomy.' },
    ],
    facts: ['Estimated age: over 2,200 years', 'Carved from multiple marble blocks joined seamlessly', 'Originally displayed outdoors, facing the sea', 'Head has never been recovered'],
    related: ['Marble Torso Fragment', 'Bronze Age Votive Figures'],
  },
  {
    id: 'sarcophagus',
    title: 'Painted Sarcophagus of a Royal Scribe',
    tag: 'Egyptian Antiquities',
    period: 'New Kingdom, c. 1300 BCE',
    origin: 'Thebes, Egypt',
    material: 'Painted wood, gold leaf, limestone pigment',
    overview:
      'This ceremonial coffin belonged to a high-ranking court scribe. Every painted symbol served a purpose, guiding its occupant safely through the afterlife according to the beliefs of the New Kingdom.',
    sections: [
      { heading: 'Historical Context', body: 'Ancient Egyptians regarded death as the beginning of a journey rather than an end. Wealthy families invested years preparing burial equipment meant to preserve the body and protect the soul on its passage.' },
      { heading: 'Things to Observe', body: 'Look for the carved hieroglyphic bands running the length of the lid, the symmetrical wing motifs of protective deities, and the layered pigments — many still retaining their original color after three millennia.' },
      { heading: 'Conservation', body: 'The sarcophagus underwent a two-year conservation programme using modern imaging to stabilize flaking pigment while preserving its original appearance.' },
    ],
    facts: ['Over 3,300 years old', 'Pigments derived from crushed malachite and ochre', 'Lid alone weighs over 90kg', 'Rediscovered during excavations in 1921'],
    related: ['Canopic Jar Set', 'Book of the Dead Fragment'],
  },
  {
    id: 'roman-bust',
    title: 'Marble Bust of a Roman Statesman',
    tag: 'Roman Antiquities',
    period: '1st century CE',
    origin: 'Central Italy',
    material: 'Carrara marble',
    overview:
      'A striking portrait bust prized for its unflinching realism — deep creases, a furrowed brow, the honest signs of age all rendered with a precision typical of Republican-era Roman portraiture.',
    sections: [
      { heading: 'Overview', body: 'Unlike idealized Greek sculpture, Roman portraiture of this period favored verism — an unvarnished, almost documentary likeness meant to convey the gravity and experience of public office.' },
      { heading: 'Artistic Details', body: 'Note the asymmetry of the face, a deliberate choice that lends the sitter individuality rather than idealized perfection.' },
    ],
    facts: ['Subject remains unidentified', 'Carved from a single marble block', 'Nose was restored in the 19th century'],
    related: ['Roman Coin Hoard', 'Marble Torso Fragment'],
  },
  {
    id: 'knight-armor',
    title: 'Suit of Gothic Plate Armor',
    tag: 'Arms & Armor',
    period: 'Late 15th century',
    origin: 'Southern Germany',
    material: 'Hardened steel, leather straps, brass rivets',
    overview:
      'A complete suit of fluted plate armor representing the height of late-medieval armorer\u2019s craft, combining protection with an almost sculptural sense of movement.',
    sections: [
      { heading: 'Historical Background', body: 'Gothic armor emerged in the courts of southern Germany, prized for its fluted surfaces that both deflected blows and reduced overall weight.' },
      { heading: 'Craftsmanship', body: 'Each plate was hand-hammered and articulated to allow a wearer full mobility — a suit like this could be donned in under ten minutes with practice.' },
    ],
    facts: ['Total weight: approximately 22kg', 'Fluting increases structural rigidity by nearly a third', 'Would have been worn over a padded arming doublet'],
    related: ['Samurai Katana and Fittings', 'Viking Round Shield'],
  },
  {
    id: 'katana',
    title: 'Katana with Lacquered Saya',
    tag: 'East Asian Collection',
    period: 'Edo period, early 1700s',
    origin: 'Japan',
    material: 'Folded steel, lacquered wood, silk cord',
    overview:
      'Forged using traditional folding techniques that produce the katana\u2019s distinctive wavy hamon line, this blade is paired with an elaborately lacquered scabbard.',
    sections: [
      { heading: 'Craftsmanship', body: 'The blade was folded repeatedly during forging to remove impurities and create the layered grain pattern visible along its length.' },
      { heading: 'Things to Observe', body: 'Examine the hamon — the wavy tempering line along the cutting edge — and the fine mother-of-pearl inlay on the scabbard.' },
    ],
    facts: ['Blade length: 71cm', 'Attributed to a workshop in Bizen province', 'Scabbard lacquer applied in over twenty layers'],
    related: ['Gothic Plate Armor', 'Bronze Age Sword'],
  },
  {
    id: 'viking-shield',
    title: 'Viking Round Shield',
    tag: 'Early Medieval Europe',
    period: 'c. 900 CE',
    origin: 'Scandinavia',
    material: 'Linden wood, iron boss, rawhide rim',
    overview:
      'A reconstructed round shield based on surviving fragments recovered from a ship burial, offering a rare glimpse of Viking-age craftsmanship and battlefield practicality.',
    sections: [
      { heading: 'Historical Context', body: 'Shields like this were built from lightweight linden planks, favored for absorbing blows without splintering, and were often painted in bold single colors or simple geometric patterns.' },
    ],
    facts: ['Diameter: 90cm', 'Central iron boss protected the wielder\u2019s hand', 'Based on fragments from a 9th-century ship burial'],
    related: ['Gothic Plate Armor', 'Bronze Age Sword'],
  },
  {
    id: 'dino-fossil',
    title: 'Juvenile Theropod Fossil',
    tag: 'Natural History',
    period: 'Late Cretaceous, c. 70 million years ago',
    origin: 'Western North America',
    material: 'Fossilized bone, sedimentary matrix',
    overview:
      'A remarkably complete juvenile theropod skeleton, offering insight into the growth patterns of small predatory dinosaurs shortly before the end of the Cretaceous.',
    sections: [
      { heading: 'Discovery', body: 'Excavated from an exposed sedimentary bluff, the specimen was found largely articulated, suggesting rapid burial shortly after death.' },
      { heading: 'Scientific Significance', body: 'Growth-ring analysis of the bone tissue has helped researchers estimate the animal\u2019s age at death to within a single year.' },
    ],
    facts: ['Roughly 70% of the skeleton recovered', 'Estimated age at death: 3-4 years', 'Excavation took two field seasons'],
    related: ['Mammoth Skeleton', 'Marine Fossil Slab'],
  },
  {
    id: 'mammoth',
    title: 'Woolly Mammoth Skeleton',
    tag: 'Natural History',
    period: 'Late Pleistocene, c. 20,000 years ago',
    origin: 'Siberian permafrost',
    material: 'Fossilized bone',
    overview:
      'Towering over three meters at the shoulder, this mounted skeleton belonged to an adult woolly mammoth preserved for millennia in permafrost before its recovery.',
    sections: [
      { heading: 'Overview', body: 'Woolly mammoths were superbly adapted to Ice Age tundra, with thick fat layers and a dense woolly undercoat beneath long guard hairs.' },
      { heading: 'Did You Know?', body: 'Isotopic analysis of the tusks can reveal seasonal migration patterns, recorded in growth layers much like tree rings.' },
    ],
    facts: ['Shoulder height: approximately 3.2 meters', 'Tusks weigh over 45kg each', 'Radiocarbon dated to roughly 20,000 years ago'],
    related: ['Juvenile Theropod Fossil', 'Marine Fossil Slab'],
  },
  {
    id: 'space-suit',
    title: 'Early Extravehicular Space Suit',
    tag: 'Modern History & Technology',
    period: '1960s',
    origin: 'United States',
    material: 'Multi-layer synthetic fabric, aluminum fittings',
    overview:
      'A pressurized suit representative of the early space race, engineered to protect its wearer in the near-vacuum of low Earth orbit.',
    sections: [
      { heading: 'Engineering', body: 'Built from more than a dozen layered materials, the suit combined a pressure bladder, insulation layers, and a micrometeoroid-resistant outer shell.' },
      { heading: 'Historical Significance', body: 'Suits of this design supported some of the earliest spacewalks, a period when engineers were still learning how the human body behaved in vacuum.' },
    ],
    facts: ['Weighs over 30kg unpressurized', 'Rated for several hours of independent life support', 'Helmet visor gold-coated to filter solar radiation'],
    related: ['Early Navigation Instruments', 'Steam Engine Model'],
  },
  {
    id: 'renaissance-painting',
    title: 'Portrait of a Young Noblewoman',
    tag: 'European Paintings',
    period: 'c. 1500',
    origin: 'Northern Italy',
    material: 'Oil and tempera on panel',
    overview:
      'A quietly luminous portrait rendered in the sfumato technique associated with the Italian Renaissance, notable for the subtle transitions of light across the sitter\u2019s face.',
    sections: [
      { heading: 'Overview', body: 'The unknown sitter is shown in three-quarter profile against a dark ground, a compositional choice that draws the eye immediately to her expression.' },
      { heading: 'Artistic Details', body: 'Layered glazes of oil paint were used to build up the soft transitions of light and shadow, a hallmark of Renaissance portraiture at its finest.' },
    ],
    facts: ['Panel is a single piece of poplar wood', 'X-ray imaging reveals an earlier, abandoned composition beneath', 'Underwent varnish removal and cleaning in the 1980s'],
    related: ['Leonardo-Style Sketchbook', 'Bronze Portrait Medallion'],
  },
  {
    id: 'amphora',
    title: 'Black-Figure Amphora',
    tag: 'Greek Antiquities',
    period: 'c. 540 BCE',
    origin: 'Athens',
    material: 'Fired terracotta, slip decoration',
    overview:
      'A two-handled storage vessel decorated in the black-figure technique, depicting a procession of athletes competing at a public games.',
    sections: [
      { heading: 'Craftsmanship', body: 'Figures were painted in a fine clay slip that turned black during firing, with details incised through the slip to reveal the orange clay body beneath.' },
    ],
    facts: ['Height: 58cm', 'Attributed to a workshop active in the Athenian Kerameikos district', 'Would have held olive oil or wine'],
    related: ['Ancient Coin Collection', 'Ancient Pottery Fragment Set'],
  },
  {
    id: 'bronze-sword',
    title: 'Bronze Age Leaf-Bladed Sword',
    tag: 'Prehistoric Europe',
    period: 'c. 1200 BCE',
    origin: 'Central Europe',
    material: 'Cast bronze',
    overview:
      'A finely balanced leaf-shaped sword cast in a single piece, representative of the sophisticated bronze-working traditions of late prehistoric Europe.',
    sections: [
      { heading: 'Overview', body: 'The leaf-shaped blade profile improved both cutting efficiency and structural strength compared to earlier rapier-style swords.' },
    ],
    facts: ['Length: 62cm', 'Cast using the lost-wax method', 'Found in a river deposit, likely a ritual offering'],
    related: ['Viking Round Shield', 'Samurai Katana and Fittings'],
  },
  {
    id: 'coin-collection',
    title: 'Ancient Coin Collection',
    tag: 'Numismatics',
    period: '4th century BCE – 4th century CE',
    origin: 'Mediterranean world',
    material: 'Silver, gold, bronze',
    overview:
      'A curated selection of coinage spanning eight centuries, tracing the rise and fall of empires through the portraits and symbols struck onto everyday currency.',
    sections: [
      { heading: 'Historical Significance', body: 'Coins were among the most widely distributed forms of state propaganda in the ancient world, carrying a ruler\u2019s image into every marketplace and household.' },
    ],
    facts: ['Collection spans 46 individual coins', 'Includes examples from five different empires', 'Several coins bear traces of their original mint marks'],
    related: ['Black-Figure Amphora', 'Roman Marble Bust'],
  },
  {
    id: 'ww2-radio',
    title: 'Field Radio Transceiver',
    tag: 'Modern History & Technology',
    period: '1940s',
    origin: 'United Kingdom',
    material: 'Bakelite casing, vacuum tubes, copper wiring',
    overview:
      'A portable military transceiver used for battlefield communication, representative of the rapid wartime advances in portable radio technology.',
    sections: [
      { heading: 'Overview', body: 'Compact enough to be carried by a single operator, sets like this became essential for coordinating movement across dispersed units.' },
    ],
    facts: ['Effective range: approximately 5 miles', 'Powered by a hand-cranked generator', 'Casing molded from early thermosetting plastic'],
    related: ['Early Navigation Instruments', 'Early Printing Press Type Case'],
  },
  {
    id: 'steam-engine',
    title: 'Scale Steam Engine Model',
    tag: 'Industrial History',
    period: 'c. 1880',
    origin: 'England',
    material: 'Brass, cast iron, wood base',
    overview:
      'A precisely engineered demonstration model built by an apprentice engineer, showcasing the mechanical principles of a working beam engine at reduced scale.',
    sections: [
      { heading: 'Craftsmanship', body: 'Demonstration models like this were often built as part of an engineering apprenticeship, doubling as both a training exercise and a portfolio piece.' },
    ],
    facts: ['Fully functional at reduced scale', 'Every fitting hand-turned on a lathe', 'Donated by a private collector in 1974'],
    related: ['Early Printing Press Type Case', 'Field Radio Transceiver'],
  },
  {
    id: 'cultural-artifacts',
    title: 'Woven Ceremonial Textile',
    tag: 'Indigenous Cultures',
    period: '19th century',
    origin: 'Pacific Northwest',
    material: 'Cedar bark fiber, natural dyes',
    overview:
      'A finely woven ceremonial textile combining geometric patterning with natural dye work, produced using techniques passed down through generations of weavers.',
    sections: [
      { heading: 'Cultural Significance', body: 'Textiles of this kind were reserved for ceremonial use and carried social and spiritual significance far beyond their practical function.' },
    ],
    facts: ['Woven from processed cedar bark fiber', 'Natural dyes derived from local minerals and plants', 'Displayed with permission and guidance from community representatives'],
    related: ['Aztec Calendar Stone Replica', 'Terracotta Warrior Replica'],
  },
  {
    id: 'marine-fossils',
    title: 'Marine Fossil Slab',
    tag: 'Natural History',
    period: 'Devonian period, c. 380 million years ago',
    origin: 'Central Europe',
    material: 'Limestone matrix with fossilized marine fauna',
    overview:
      'A limestone slab capturing an entire seafloor community frozen in time — trilobites, brachiopods, and early fish fossils preserved together in remarkable detail.',
    sections: [
      { heading: 'Scientific Significance', body: 'The density and preservation of this slab make it an important reference specimen for reconstructing Devonian marine ecosystems.' },
    ],
    facts: ['Contains at least 14 identifiable species', 'Slab weighs approximately 80kg', 'Quarried from a limestone formation known for fossil density'],
    related: ['Juvenile Theropod Fossil', 'Meteorite Fragment'],
  },
  {
    id: 'meteorite',
    title: 'Iron Meteorite Fragment',
    tag: 'Natural History',
    period: 'Fall estimated within the last 1,000 years',
    origin: 'Recovered in North Africa',
    material: 'Iron-nickel alloy',
    overview:
      'A polished cross-section of an iron meteorite revealing the distinctive Widmanst\u00e4tten pattern, a crystalline structure that can only form over millions of years in the vacuum of space.',
    sections: [
      { heading: 'Scientific Significance', body: 'The interlocking crystal pattern visible on the polished face forms only through extremely slow cooling, evidence that the parent asteroid body cooled over tens of millions of years.' },
    ],
    facts: ['Composed primarily of iron and nickel', 'Cross-section polished and acid-etched to reveal internal structure', 'Believed to originate from the core of a shattered ancient asteroid'],
    related: ['Crystal Collection', 'Marine Fossil Slab'],
  },
  {
    id: 'crystal-collection',
    title: 'Mineral & Crystal Collection',
    tag: 'Earth Sciences',
    period: 'Geological (varies by specimen)',
    origin: 'Various',
    material: 'Quartz, amethyst, pyrite, and others',
    overview:
      'A curated display of naturally formed mineral specimens chosen for their color, crystal structure, and geological rarity.',
    sections: [
      { heading: 'Overview', body: 'Each specimen formed under specific conditions of pressure, temperature, and chemistry, making mineral collections a window into the deep geological history of a region.' },
    ],
    facts: ['Collection includes 18 individual specimens', 'Largest piece weighs over 12kg', 'Several specimens fluoresce under ultraviolet light'],
    related: ['Meteorite Fragment', 'Marine Fossil Slab'],
  },
  {
    id: 'pharaoh-statue',
    title: 'Statue of a Seated Pharaoh',
    tag: 'Egyptian Antiquities',
    period: 'Middle Kingdom, c. 1900 BCE',
    origin: 'Upper Egypt',
    material: 'Granite',
    overview:
      'A monumental seated statue depicting a pharaoh in the formal pose reserved for royal and divine imagery, carved from a single block of granite.',
    sections: [
      { heading: 'Historical Background', body: 'Statues in this rigid, forward-facing pose were intended to project eternal stability, a visual language used consistently across Egyptian royal sculpture for centuries.' },
    ],
    facts: ['Carved from a single granite block', 'Original paint traces still visible in recessed carving', 'Weighs an estimated 2.4 tonnes'],
    related: ['Painted Sarcophagus of a Royal Scribe', 'Ancient Scroll Fragment'],
  },
  {
    id: 'ancient-scrolls',
    title: 'Papyrus Scroll Fragment',
    tag: 'Egyptian Antiquities',
    period: 'Ptolemaic period, c. 200 BCE',
    origin: 'Egypt',
    material: 'Papyrus, ink',
    overview:
      'A fragment of a longer funerary papyrus, inscribed with hieroglyphic and hieratic text believed to be excerpts from a guide to the afterlife.',
    sections: [
      { heading: 'Conservation', body: 'Papyrus is extraordinarily fragile; this fragment is stored under controlled humidity and displayed behind UV-filtering glass to prevent further degradation.' },
    ],
    facts: ['Ink derived from carbon and iron-gall compounds', 'Fragment represents roughly a quarter of the original scroll', 'Text partially deciphered by museum researchers'],
    related: ['Painted Sarcophagus of a Royal Scribe', 'Statue of a Seated Pharaoh'],
  },
  {
    id: 'aztec-calendar',
    title: 'Aztec Calendar Stone Replica',
    tag: 'Mesoamerican Collection',
    period: 'Replica of a c. 1500 CE original',
    origin: 'Central Mexico',
    material: 'Cast stone composite',
    overview:
      'A faithful replica of one of the most iconic monuments of Mesoamerican art, combining astronomical, religious, and calendrical symbolism into a single carved disc.',
    sections: [
      { heading: 'Overview', body: 'The central face is thought to represent a solar or earth deity, surrounded by concentric rings recording calendrical cycles central to Aztec cosmology.' },
    ],
    facts: ['Original stone weighs over 24 tonnes', 'Replica cast from a detailed 3D scan of the original', 'Contains symbols representing 20 calendar day-names'],
    related: ['Woven Ceremonial Textile', 'Terracotta Warrior Replica'],
  },
  {
    id: 'terracotta-warrior',
    title: 'Terracotta Warrior Replica',
    tag: 'East Asian Collection',
    period: 'Replica of a 3rd century BCE original',
    origin: 'Xi\u2019an, China',
    material: 'Fired terracotta, mineral pigment',
    overview:
      'A life-size replica of a standing infantryman from history\u2019s most famous buried army, each face individually sculpted in the tradition of the original craftsmen.',
    sections: [
      { heading: 'Historical Background', body: 'The original army was created to accompany its emperor into the afterlife, with each figure believed to have been modeled on an individual soldier.' },
    ],
    facts: ['Standing height: 1.85m', 'Traces of original pigment inspired this replica\u2019s coloring', 'Original figures numbered in the thousands'],
    related: ['Aztec Calendar Stone Replica', 'Samurai Katana and Fittings'],
  },
  {
    id: 'printing-press',
    title: 'Early Printing Press Type Case',
    tag: 'Modern History & Technology',
    period: 'c. 1820',
    origin: 'England',
    material: 'Wood, cast lead type',
    overview:
      'A working compositor\u2019s type case filled with cast lead letterforms, representing the hand-set printing technology that dominated publishing for nearly four centuries.',
    sections: [
      { heading: 'Craftsmanship', body: 'Each letter was cast individually and arranged by hand into a composing stick, a painstaking process later revolutionized by mechanical typesetting.' },
    ],
    facts: ['Case holds over 150 individual letterforms', 'Lead type alloy includes tin and antimony for durability', 'Used commercially until the early 20th century'],
    related: ['Leonardo-Style Sketchbook', 'Field Radio Transceiver'],
  },
  {
    id: 'leonardo-sketches',
    title: 'Leonardo-Style Sketchbook Pages',
    tag: 'European Drawings',
    period: 'c. 1500 (attributed workshop copies)',
    origin: 'Northern Italy',
    material: 'Ink and chalk on paper',
    overview:
      'A set of anatomical and mechanical studies produced in the analytical style associated with the great Renaissance polymaths, blending scientific observation with artistic precision.',
    sections: [
      { heading: 'Artistic Details', body: 'Notice the mirrored annotation style and the meticulous cross-hatching used to suggest volume — techniques characteristic of Renaissance workshop practice.' },
    ],
    facts: ['Drawn on handmade laid paper', 'Studies include both anatomical and mechanical subjects', 'Ink composition analyzed to help date the pages'],
    related: ['Portrait of a Young Noblewoman', 'Early Navigation Instruments'],
  },
  {
    id: 'navigation-instruments',
    title: 'Brass Navigational Instrument Set',
    tag: 'Modern History & Technology',
    period: 'c. 1780',
    origin: 'England',
    material: 'Brass, glass, ebony',
    overview:
      'A ship captain\u2019s set of navigational instruments including a sextant and a marine compass, tools that made long-distance ocean navigation reliably possible.',
    sections: [
      { heading: 'Overview', body: 'Instruments like these allowed sailors to determine latitude with growing precision, a critical advance for the long transoceanic voyages of the era.' },
    ],
    facts: ['Sextant accurate to roughly one arc-minute', 'Compass housed in a gimbal-mounted brass case', 'Believed to have seen active service on merchant vessels'],
    related: ['Field Radio Transceiver', 'Early Extravehicular Space Suit'],
  },
  {
    id: 'pottery-set',
    title: 'Ancient Pottery Fragment Set',
    tag: 'Greek Antiquities',
    period: 'c. 700–500 BCE',
    origin: 'Aegean region',
    material: 'Fired terracotta',
    overview:
      'A curated set of pottery fragments spanning two centuries of stylistic development, from early geometric patterning to the refined figural work of the late Archaic period.',
    sections: [
      { heading: 'Overview', body: 'Displayed together, these fragments trace a visible evolution in decorative technique, offering a compact timeline of ancient ceramic art.' },
    ],
    facts: ['Set includes 9 individual fragments', 'Spans roughly two centuries of production', 'Sourced from multiple excavation sites'],
    related: ['Black-Figure Amphora', 'Ancient Coin Collection'],
  },
];

// Arrange exhibits in a comfortable grid across the given footprint,
// leaving a walkway margin. Called by Museum.js once the model's
// bounds are known, so exhibits always land inside the actual space
// regardless of which building is loaded.
export function layoutExhibits(bounds) {
  const margin = 1.6;
  const usableW = Math.max(bounds.size.width - margin * 2, 4);
  const usableD = Math.max(bounds.size.depth - margin * 2, 4);
  const cols = Math.ceil(Math.sqrt(EXHIBITS.length * (usableW / usableD)));
  const rows = Math.ceil(EXHIBITS.length / cols);
  const cellW = usableW / cols;
  const cellD = usableD / rows;

  return EXHIBITS.map((ex, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const jitterX = (Math.sin(i * 12.9898) * 0.5) * cellW * 0.15;
    const jitterZ = (Math.cos(i * 78.233) * 0.5) * cellD * 0.15;
    const x = bounds.center.x - usableW / 2 + cellW * (col + 0.5) + jitterX;
    const z = bounds.center.z - usableD / 2 + cellD * (row + 0.5) + jitterZ;
    return { ...ex, position: new THREE.Vector3(x, 1, z) };
  });
}
