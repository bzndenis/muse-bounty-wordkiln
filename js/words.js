/* Wordkiln — word bank.
 * Every entry: the hidden word, its clue (riddle), its true syllables
 * in order, decoy syllables that must NOT appear in the word, and a
 * difficulty tier (1 = gentle, 2 = warm, 3 = blazing).
 * All clues are original, written for this game.
 */
window.WORDKILN_WORDS = [
  /* ---- Tier 1: two syllables, two decoys ---- */
  { w: "ember",     clue: "A glowing piece of coal in a dying fire.",        syl: ["em", "ber"],      decoys: ["ash", "um"],      tier: 1 },
  { w: "lantern",   clue: "A portable light with a handle, carried into the dark.", syl: ["lan", "tern"], decoys: ["glow", "ter"],  tier: 1 },
  { w: "harbor",    clue: "A sheltered place where ships rest.",            syl: ["har", "bor"],     decoys: ["port", "dock"],  tier: 1 },
  { w: "velvet",    clue: "A soft, smooth fabric fit for royalty.",         syl: ["vel", "vet"],     decoys: ["silk", "soft"],  tier: 1 },
  { w: "meadow",    clue: "A grassy field full of wildflowers.",            syl: ["mead", "ow"],     decoys: ["fern", "dow"],   tier: 1 },
  { w: "pumpkin",   clue: "An orange squash carved at harvest time.",       syl: ["pump", "kin"],    decoys: ["squash", "mel"], tier: 1 },
  { w: "river",     clue: "Water that flows, bends, and finds the sea.",    syl: ["riv", "er"],      decoys: ["flow", "ver"],   tier: 1 },
  { w: "candle",    clue: "Wax that burns to give a small light.",          syl: ["can", "dle"],     decoys: ["wick", "dan"],   tier: 1 },
  { w: "basket",    clue: "A woven container for carrying things.",         syl: ["bas", "ket"],     decoys: ["weave", "wov"],  tier: 1 },
  { w: "garden",    clue: "A plot of earth where flowers and food grow.",   syl: ["gar", "den"],     decoys: ["soil", "bloom"], tier: 1 },
  { w: "thunder",   clue: "The loud sound that follows lightning.",         syl: ["thun", "der"],    decoys: ["storm", "bolt"], tier: 1 },
  { w: "whisper",   clue: "Speaking so quietly that only one ear can catch it.", syl: ["whis", "per"], decoys: ["hush", "mur"], tier: 1 },
  { w: "blanket",   clue: "A warm cover for cold nights.",                  syl: ["blan", "ket"],    decoys: ["wool", "ank"],   tier: 1 },
  { w: "ladder",    clue: "Rungs you climb to reach high places.",          syl: ["lad", "der"],     decoys: ["rung", "step"],  tier: 1 },
  { w: "mirror",    clue: "Glass that shows your own reflection.",          syl: ["mir", "ror"],     decoys: ["glass", "shine"],tier: 1 },
  { w: "pillow",    clue: "A soft cushion for your head at night.",         syl: ["pil", "low"],     decoys: ["dream", "feath"],tier: 1 },

  /* ---- Tier 2: three syllables, two decoys ---- */
  { w: "volcano",   clue: "A mountain that erupts with fire and lava.",     syl: ["vol", "ca", "no"],   decoys: ["ash", "mo"],     tier: 2 },
  { w: "adventure", clue: "A bold and exciting journey into the unknown.",  syl: ["ad", "ven", "ture"], decoys: ["quest", "jour"], tier: 2 },
  { w: "butterfly", clue: "An insect with bright, painted wings.",          syl: ["but", "ter", "fly"], decoys: ["wing", "moth"], tier: 2 },
  { w: "waterfall", clue: "Water that drops from a high cliff.",            syl: ["wa", "ter", "fall"],  decoys: ["cliff", "drop"],tier: 2 },
  { w: "telephone", clue: "A device for talking to someone far away.",      syl: ["tel", "e", "phone"],  decoys: ["ring", "call"], tier: 2 },
  { w: "elephant",  clue: "The largest land animal, with a trunk.",         syl: ["el", "e", "phant"],   decoys: ["trunk", "tusk"],tier: 2 },
  { w: "tornado",   clue: "A spinning column of wind that touches the ground.", syl: ["tor", "na", "do"], decoys: ["wind", "spin"], tier: 2 },
  { w: "cinnamon",  clue: "A sweet, warm spice made from tree bark.",       syl: ["cin", "na", "mon"],   decoys: ["spice", "bark"],tier: 2 },
  { w: "chocolate", clue: "A sweet treat made from cacao beans.",           syl: ["choc", "o", "late"],  decoys: ["cacao", "sweet"],tier: 2 },
  { w: "umbrella",  clue: "It keeps you dry when the rain falls.",          syl: ["um", "brel", "la"],   decoys: ["rain", "dry"],  tier: 2 },
  { w: "kangaroo",  clue: "An Australian animal that hops with a pouch.",   syl: ["kan", "ga", "roo"],   decoys: ["hop", "pouch"], tier: 2 },
  { w: "penguin",   clue: "A flightless bird that waddles on the ice.",     syl: ["pen", "guin"],        decoys: ["ice", "waddle"],tier: 2 },
  { w: "piano",     clue: "A musical instrument with black and white keys.",syl: ["pi", "a", "no"],      decoys: ["keys", "tune"], tier: 2 },
  { w: "banana",    clue: "A yellow fruit that monkeys love to peel.",      syl: ["ba", "na", "na"],     decoys: ["peel", "yellow"],tier: 2 },
  { w: "mountain",  clue: "A very tall, rocky hill that touches the clouds.",syl: ["moun", "tain"],      decoys: ["peak", "rock"], tier: 2 },
  { w: "compass",   clue: "A small tool whose needle always points north.", syl: ["com", "pass"],        decoys: ["north", "needle"],tier: 2 },

  /* ---- Tier 3: three to four syllables, three decoys ---- */
  { w: "constellation", clue: "A pattern of stars drawn in the night sky.", syl: ["con", "stel", "la", "tion"], decoys: ["star", "tel", "night"], tier: 3 },
  { w: "chandelier", clue: "A fancy hanging light with many sparkling arms.", syl: ["chan", "de", "lier"], decoys: ["light", "crys", "tal"], tier: 3 },
  { w: "labyrinth", clue: "A maze of winding paths with only one way out.", syl: ["lab", "y", "rinth"], decoys: ["maze", "path", "turn"], tier: 3 },
  { w: "telescope", clue: "It brings faraway stars close to your eye.",     syl: ["tel", "e", "scope"], decoys: ["stars", "lens", "far"], tier: 3 },
  { w: "watermelon", clue: "A big green fruit with sweet red flesh inside.", syl: ["wa", "ter", "mel", "on"], decoys: ["green", "seed", "red"], tier: 3 },
  { w: "caterpillar", clue: "A crawling creature that will become a butterfly.", syl: ["cat", "er", "pil", "lar"], decoys: ["crawl", "leaf", "silk"], tier: 3 },
  { w: "thunderstorm", clue: "A storm that brings lightning and loud booms.", syl: ["thun", "der", "storm"], decoys: ["light", "boom", "cloud"], tier: 3 },
  { w: "helicopter", clue: "An aircraft that flies on spinning blades.",    syl: ["hel", "i", "cop", "ter"], decoys: ["blades", "fly", "rotor"], tier: 3 },
  { w: "sunflower", clue: "A tall yellow flower that turns to follow the sun.", syl: ["sun", "flow", "er"], decoys: ["tall", "seed", "gold"], tier: 3 },
  { w: "magnificent", clue: "Grand and splendid — a sight that takes your breath away.", syl: ["mag", "nif", "i", "cent"], decoys: ["grand", "splen", "did"], tier: 3 },
  { w: "strawberry", clue: "A small red fruit with its seeds on the outside.", syl: ["straw", "ber", "ry"], decoys: ["red", "jam", "sweet"], tier: 3 },
  { w: "library",   clue: "A quiet house full of books.",                   syl: ["li", "brar", "y"],    decoys: ["book", "read", "quiet"], tier: 3 },
  { w: "orchestra", clue: "A large group of musicians playing together.",   syl: ["or", "ches", "tra"],  decoys: ["music", "violin", "stage"], tier: 3 },
  { w: "avalanche", clue: "A sudden rush of snow racing down a mountain.",  syl: ["av", "a", "lanche"],  decoys: ["snow", "rush", "cold"], tier: 3 },
  { w: "crocodile", clue: "A big reptile with a long snout and many teeth.",syl: ["croc", "o", "dile"],  decoys: ["snout", "swamp", "teeth"], tier: 3 },
  { w: "fireworks", clue: "Bursts of color and light that bloom in the night sky.", syl: ["fire", "works"], decoys: ["burst", "night", "sky"], tier: 3 }
];
