// Bajpai Family Tree — Structured Family Data
// Compiled from handwritten family record and confirmed corrections.

window.BAJPAI_FAMILY_DATA = {
  meta: {
    title: "Bajpai Family Tree",
    subtitle: "Vanshavali · Five Generations",
    devanagari: "वाजपेयी वंशवृक्ष",
    patriarchId: "ruda-ram",
    compiledBy: "Srijan",
    note: "Compiled from the handwritten family record with updates and clarifications confirmed by the family."
  },

  // Main lineage branch definitions (for connector hues & filtering)
  branches: {
    root: { id: "root", label: "Patriarch", color: "#9c6d36" },
    "rauti-ram": { id: "rauti-ram", label: "Rauti Ram Branch", shortLabel: "Rauti Ram", color: "#3d5a73" },
    ramashree: { id: "ramashree", label: "Ramashree Branch", shortLabel: "Ramashree", color: "#446a52" }
  },

  // All individuals keyed by unique ID
  people: [
    // ── GENERATION I ──────────────────────────────────────────────
    {
      id: "ruda-ram",
      name: "RudaRam Bajpai",
      generation: 1,
      branch: "root",
      gender: "M",
      role: "Patriarch",
      parentId: null,
      childrenIds: ["rauti-ram", "ramashree"],
      notes: "Root ancestor of the recorded Bajpai family lineage."
    },

    // ── GENERATION II ─────────────────────────────────────────────
    {
      id: "rauti-ram",
      name: "Rauti Ram Bajpai",
      generation: 2,
      branch: "rauti-ram",
      gender: "M",
      tag: "Elder",
      parentId: "ruda-ram",
      childrenIds: ["brahma-nand", "jaya-devi", "sada-anand"],
      notes: "Elder son of RudaRam Bajpai."
    },
    {
      id: "ramashree",
      name: "Ramashree Bajpai",
      generation: 2,
      branch: "ramashree",
      gender: "M",
      tag: "Younger",
      parentId: "ruda-ram",
      childrenIds: ["lakshmi", "santu", "sushila"],
      notes: "Younger son of RudaRam Bajpai."
    },

    // ── GENERATION III — RAUTI RAM BRANCH ─────────────────────────
    {
      id: "brahma-nand",
      name: "Brahma Nand Bajpai",
      generation: 3,
      branch: "rauti-ram",
      gender: "M",
      parentId: "rauti-ram",
      childrenIds: ["badi-bua", "ramu", "satya-prakash", "suresh", "ved-prakash", "parmanand"]
    },
    {
      id: "jaya-devi",
      name: "Jaya Devi",
      generation: 3,
      branch: "rauti-ram",
      gender: "F",
      location: "Silhua, Khutar",
      parentId: "rauti-ram",
      childrenIds: ["lmp", "anil", "gappu", "ajay", "ganesh", "tarun", "pushpa", "kusum"],
      notes: "Married family settled in Silhua, Khutar."
    },
    {
      id: "sada-anand",
      name: "Sada Anand Bajpai",
      generation: 3,
      branch: "rauti-ram",
      gender: "M",
      parentId: "rauti-ram",
      childrenIds: ["anand-gen4", "sushma-tiwari"]
    },

    // ── GENERATION III — RAMASHREE BRANCH ─────────────────────────
    {
      id: "lakshmi",
      name: "Lakshmi Bajpai",
      generation: 3,
      branch: "ramashree",
      gender: "U",
      parentId: "ramashree",
      childrenIds: ["dabbu", "rahul"]
    },
    {
      id: "santu",
      name: "Santu",
      nickname: "Chacha",
      generation: 3,
      branch: "ramashree",
      gender: "M",
      parentId: "ramashree",
      childrenIds: ["santu-daughter"],
      notes: "Known as Santu Chacha."
    },
    {
      id: "sushila",
      name: "Sushila Bua",
      generation: 3,
      branch: "ramashree",
      gender: "F",
      location: "Terwa",
      parentId: "ramashree",
      childrenIds: ["surpullu", "mugdhara", "rinki", "ruchi"],
      notes: "Family based in Terwa."
    },

    // ── GENERATION IV — BRAHMA NAND CHILDREN ──────────────────────
    {
      id: "badi-bua",
      name: "Badi Bua",
      isUnnamed: true,
      generation: 4,
      branch: "rauti-ram",
      gender: "F",
      tag: "Eldest",
      parentId: "brahma-nand",
      childrenIds: ["shivani", "badi-bua-son", "tushar"],
      notes: "Eldest daughter of Brahma Nand Bajpai (given name not yet recorded)."
    },
    {
      id: "ramu",
      name: "Gyaan Prakash Bajpai",
      nickname: "Ramu",
      generation: 4,
      branch: "rauti-ram",
      gender: "M",
      parentId: "brahma-nand",
      childrenIds: ["rohit", "sonu", "anshu"],
      notes: "Known by nickname Ramu."
    },
    {
      id: "satya-prakash",
      name: "Satya Prakash",
      nickname: "Ramesh",
      generation: 4,
      branch: "rauti-ram",
      gender: "M",
      parentId: "brahma-nand",
      childrenIds: ["lalit"]
    },
    {
      id: "suresh",
      name: "Suresh",
      generation: 4,
      branch: "rauti-ram",
      gender: "M",
      parentId: "brahma-nand",
      childrenIds: ["vishal"]
    },
    {
      id: "ved-prakash",
      name: "Ved Prakash",
      nickname: "Guddu",
      generation: 4,
      branch: "rauti-ram",
      gender: "M",
      parentId: "brahma-nand",
      childrenIds: ["radha", "mahesh"]
    },
    {
      id: "parmanand",
      name: "Parmanand",
      nickname: "Bhainu",
      generation: 4,
      branch: "rauti-ram",
      gender: "M",
      parentId: "brahma-nand",
      childrenIds: ["pratham", "nistha"]
    },

    // ── GENERATION V — BRAHMA NAND GRANDCHILDREN ──────────────────
    {
      id: "shivani",
      name: "Shivani",
      generation: 5,
      branch: "rauti-ram",
      gender: "F",
      tag: "Eldest",
      status: "Married",
      parentId: "badi-bua",
      childrenIds: [],
      notes: "Eldest child of Badi Bua; married."
    },
    {
      id: "badi-bua-son",
      name: "Son",
      isUnnamed: true,
      generation: 5,
      branch: "rauti-ram",
      gender: "M",
      status: "To be married",
      parentId: "badi-bua",
      childrenIds: [],
      notes: "Son of Badi Bua (name not yet recorded; to be married)."
    },
    {
      id: "tushar",
      name: "Tushar",
      generation: 5,
      branch: "rauti-ram",
      gender: "M",
      tag: "Youngest",
      parentId: "badi-bua",
      childrenIds: [],
      notes: "Youngest child of Badi Bua."
    },

    { id: "rohit", name: "Rohit", generation: 5, branch: "rauti-ram", gender: "M", parentId: "ramu", childrenIds: [] },
    { id: "sonu", name: "Sonu", generation: 5, branch: "rauti-ram", gender: "U", parentId: "ramu", childrenIds: [] },
    { id: "anshu", name: "Anshu", generation: 5, branch: "rauti-ram", gender: "U", parentId: "ramu", childrenIds: [] },

    {
      id: "lalit",
      name: "Lalit",
      nickname: "Lallu",
      generation: 5,
      branch: "rauti-ram",
      gender: "M",
      parentId: "satya-prakash",
      childrenIds: []
    },
    {
      id: "vishal",
      name: "Vishal",
      nickname: "Gillu",
      profession: "Bank",
      generation: 5,
      branch: "rauti-ram",
      gender: "M",
      parentId: "suresh",
      childrenIds: []
    },
    { id: "radha", name: "Radha", generation: 5, branch: "rauti-ram", gender: "F", parentId: "ved-prakash", childrenIds: [] },
    { id: "mahesh", name: "Mahesh", generation: 5, branch: "rauti-ram", gender: "M", parentId: "ved-prakash", childrenIds: [] },
    { id: "pratham", name: "Pratham", generation: 5, branch: "rauti-ram", gender: "M", tag: "Boy", parentId: "parmanand", childrenIds: [] },
    { id: "nistha", name: "Nistha", generation: 5, branch: "rauti-ram", gender: "F", tag: "Girl", parentId: "parmanand", childrenIds: [] },

    // ── GENERATION IV — JAYA DEVI CHILDREN (SILHUA, KHUTAR) ───────
    {
      id: "lmp",
      name: "Lakhimu",
      nickname: "Tau",
      location: "Lakhimpur Kheri",
      generation: 4,
      branch: "rauti-ram",
      gender: "M",
      parentId: "jaya-devi",
      childrenIds: ["lakhimu-namit", "lakhimu-deept", "lakhimu-preeti", "lakhimu-g1", "lakhimu-g2", "lakhimu-g3"],
      notes: "Known as Lakhimu Tau (Lakhimpur Kheri). Listed as 'Lmp' in the handwritten record."
    },
    {
      id: "anil",
      name: "Anil",
      generation: 4,
      branch: "rauti-ram",
      gender: "M",
      parentId: "jaya-devi",
      childrenIds: ["anil-atul", "anil-daughter"]
    },
    {
      id: "gappu",
      name: "Gappu",
      generation: 4,
      branch: "rauti-ram",
      gender: "M",
      parentId: "jaya-devi",
      childrenIds: ["gappu-g1", "gappu-g2", "gappu-g3"]
    },
    {
      id: "ajay",
      name: "Ajay",
      generation: 4,
      branch: "rauti-ram",
      gender: "M",
      deceased: true,
      parentId: "jaya-devi",
      childrenIds: []
    },
    {
      id: "ganesh",
      name: "Gynesh",
      generation: 4,
      branch: "rauti-ram",
      gender: "M",
      parentId: "jaya-devi",
      childrenIds: ["gynesh-b1", "gynesh-b2", "gynesh-g1"]
    },
    {
      id: "tarun",
      name: "Tarun",
      generation: 4,
      branch: "rauti-ram",
      gender: "M",
      parentId: "jaya-devi",
      childrenIds: ["tarun-g1", "tarun-g2", "tarun-g3"]
    },
    { id: "pushpa", name: "Pushpa", generation: 4, branch: "rauti-ram", gender: "F", parentId: "jaya-devi", childrenIds: [] },
    {
      id: "kusum",
      name: "Kusum",
      generation: 4,
      branch: "rauti-ram",
      gender: "F",
      deceased: true,
      parentId: "jaya-devi",
      childrenIds: []
    },

    // ── GENERATION V — JAYA DEVI GRANDCHILDREN ────────────────────
    // Lakhimu Tau (6 children: Namit, Deept, Preeti, 3 girls)
    { id: "lakhimu-namit", name: "Namit", generation: 5, branch: "rauti-ram", gender: "M", tag: "Boy", parentId: "lmp", childrenIds: [] },
    { id: "lakhimu-deept", name: "Deept", generation: 5, branch: "rauti-ram", gender: "F", tag: "Girl", parentId: "lmp", childrenIds: [] },
    { id: "lakhimu-preeti", name: "Preeti", generation: 5, branch: "rauti-ram", gender: "F", tag: "Girl", parentId: "lmp", childrenIds: [] },
    {
      id: "lakhimu-g1",
      name: "Daughter (1)",
      isUnnamed: true,
      generation: 5,
      branch: "rauti-ram",
      gender: "F",
      parentId: "lmp",
      childrenIds: [],
      notes: "Name not yet recorded."
    },
    {
      id: "lakhimu-g2",
      name: "Daughter (2)",
      isUnnamed: true,
      generation: 5,
      branch: "rauti-ram",
      gender: "F",
      parentId: "lmp",
      childrenIds: [],
      notes: "Name not yet recorded."
    },
    {
      id: "lakhimu-g3",
      name: "Daughter (3)",
      isUnnamed: true,
      generation: 5,
      branch: "rauti-ram",
      gender: "F",
      parentId: "lmp",
      childrenIds: [],
      notes: "Name not yet recorded."
    },

    // Anil (2 children: Atul, 1 girl)
    { id: "anil-atul", name: "Atul", generation: 5, branch: "rauti-ram", gender: "M", tag: "Boy", parentId: "anil", childrenIds: [] },
    {
      id: "anil-daughter",
      name: "Daughter",
      isUnnamed: true,
      generation: 5,
      branch: "rauti-ram",
      gender: "F",
      parentId: "anil",
      childrenIds: [],
      notes: "Name not yet recorded."
    },

    // Gappu (3 girls)
    {
      id: "gappu-g1",
      name: "Daughter (1)",
      isUnnamed: true,
      generation: 5,
      branch: "rauti-ram",
      gender: "F",
      parentId: "gappu",
      childrenIds: [],
      notes: "Name not yet recorded."
    },
    {
      id: "gappu-g2",
      name: "Daughter (2)",
      isUnnamed: true,
      generation: 5,
      branch: "rauti-ram",
      gender: "F",
      parentId: "gappu",
      childrenIds: [],
      notes: "Name not yet recorded."
    },
    {
      id: "gappu-g3",
      name: "Daughter (3)",
      isUnnamed: true,
      generation: 5,
      branch: "rauti-ram",
      gender: "F",
      parentId: "gappu",
      childrenIds: [],
      notes: "Name not yet recorded."
    },

    // Gynesh (3 children: 2 boys, 1 girl)
    {
      id: "gynesh-b1",
      name: "Son (1)",
      isUnnamed: true,
      generation: 5,
      branch: "rauti-ram",
      gender: "M",
      parentId: "ganesh",
      childrenIds: [],
      notes: "Name not yet recorded."
    },
    {
      id: "gynesh-b2",
      name: "Son (2)",
      isUnnamed: true,
      generation: 5,
      branch: "rauti-ram",
      gender: "M",
      parentId: "ganesh",
      childrenIds: [],
      notes: "Name not yet recorded."
    },
    {
      id: "gynesh-g1",
      name: "Daughter",
      isUnnamed: true,
      generation: 5,
      branch: "rauti-ram",
      gender: "F",
      parentId: "ganesh",
      childrenIds: [],
      notes: "Name not yet recorded."
    },

    // Tarun (3 girls)
    {
      id: "tarun-g1",
      name: "Daughter (1)",
      isUnnamed: true,
      generation: 5,
      branch: "rauti-ram",
      gender: "F",
      parentId: "tarun",
      childrenIds: [],
      notes: "Name not yet recorded."
    },
    {
      id: "tarun-g2",
      name: "Daughter (2)",
      isUnnamed: true,
      generation: 5,
      branch: "rauti-ram",
      gender: "F",
      parentId: "tarun",
      childrenIds: [],
      notes: "Name not yet recorded."
    },
    {
      id: "tarun-g3",
      name: "Daughter (3)",
      isUnnamed: true,
      generation: 5,
      branch: "rauti-ram",
      gender: "F",
      parentId: "tarun",
      childrenIds: [],
      notes: "Name not yet recorded."
    },

    // ── GENERATION IV — SADA ANAND CHILDREN ───────────────────────
    {
      id: "anand-gen4",
      name: "Anand Bajpai",
      generation: 4,
      branch: "rauti-ram",
      gender: "M",
      role: "Father",
      spouseId: "sudha-bajpai",
      parentId: "sada-anand",
      childrenIds: ["srijan", "keshav-gen5", "nimisha"],
      notes: "Son of Sada Anand Bajpai; married to Sudha Bajpai."
    },
    {
      id: "sudha-bajpai",
      name: "Sudha Bajpai",
      generation: 4,
      branch: "rauti-ram",
      gender: "F",
      role: "Mother",
      isSpouse: true,
      spouseId: "anand-gen4",
      parentId: null,
      childrenIds: ["srijan", "keshav-gen5", "nimisha"],
      notes: "Wife of Anand Bajpai (Sada Anand branch)."
    },
    {
      id: "sushma-tiwari",
      name: "Sushma Tiwari",
      generation: 4,
      branch: "rauti-ram",
      gender: "F",
      parentId: "sada-anand",
      childrenIds: ["raghav"]
    },

    // ── GENERATION V — SADA ANAND GRANDCHILDREN ───────────────────
    {
      id: "srijan",
      name: "Srijan",
      nickname: "Krishna",
      profession: "HCL",
      generation: 5,
      branch: "rauti-ram",
      gender: "M",
      isCompiler: true,
      tag: "Compiler",
      parentId: "anand-gen4",
      secondParentId: "sudha-bajpai",
      childrenIds: [],
      notes: "Son of Anand Bajpai & Sudha Bajpai. Known by nickname Krishna (HCL). Compiler of this digital family tree."
    },
    {
      id: "keshav-gen5",
      name: "Keshav",
      profession: "AI",
      generation: 5,
      branch: "rauti-ram",
      gender: "M",
      parentId: "anand-gen4",
      secondParentId: "sudha-bajpai",
      childrenIds: [],
      notes: "Son of Anand Bajpai & Sudha Bajpai. Works in AI; brother of Srijan and Nimisha."
    },
    {
      id: "nimisha",
      name: "Nimisha",
      nickname: "Gauri",
      profession: "Upcoming IAS",
      generation: 5,
      branch: "rauti-ram",
      gender: "F",
      parentId: "anand-gen4",
      secondParentId: "sudha-bajpai",
      childrenIds: [],
      notes: "Daughter of Anand Bajpai & Sudha Bajpai. Known by nickname Gauri (Upcoming IAS); sister of Srijan and Keshav."
    },
    { id: "raghav", name: "Raghav", profession: "Railway", generation: 5, branch: "rauti-ram", gender: "M", parentId: "sushma-tiwari", childrenIds: [] },

    // ── GENERATION IV — LAKSHMI BAJPAI CHILDREN ───────────────────
    { id: "dabbu", name: "Dabbu", generation: 4, branch: "ramashree", gender: "M", parentId: "lakshmi", childrenIds: [] },
    {
      id: "rahul",
      name: "Rahul",
      generation: 4,
      branch: "ramashree",
      gender: "M",
      deceased: true,
      parentId: "lakshmi",
      childrenIds: []
    },

    // ── GENERATION IV — SANTU CHACHA CHILDREN ─────────────────────
    {
      id: "santu-daughter",
      name: "Daughter",
      isUnnamed: true,
      generation: 4,
      branch: "ramashree",
      gender: "F",
      parentId: "santu",
      childrenIds: [],
      notes: "Daughter of Santu Chacha (name not yet recorded)."
    },

    // ── GENERATION IV — SUSHILA BUA CHILDREN (TERWA) ──────────────
    {
      id: "surpullu",
      name: "Surpullu",
      location: "Terwa",
      generation: 4,
      branch: "ramashree",
      gender: "U",
      parentId: "sushila",
      childrenIds: ["surpullu-d1", "surpullu-d2", "juli", "mausam"]
    },
    { id: "mugdhara", name: "Mugdhara", generation: 4, branch: "ramashree", gender: "F", parentId: "sushila", childrenIds: [] },
    { id: "rinki", name: "Rinki", generation: 4, branch: "ramashree", gender: "F", parentId: "sushila", childrenIds: [] },
    { id: "ruchi", name: "Ruchi", generation: 4, branch: "ramashree", gender: "F", parentId: "sushila", childrenIds: [] },

    // ── GENERATION V — SURPULLU CHILDREN ──────────────────────────
    {
      id: "surpullu-d1",
      name: "Daughter (1)",
      isUnnamed: true,
      generation: 5,
      branch: "ramashree",
      gender: "F",
      parentId: "surpullu",
      childrenIds: [],
      notes: "Name not yet recorded."
    },
    {
      id: "surpullu-d2",
      name: "Daughter (2)",
      isUnnamed: true,
      generation: 5,
      branch: "ramashree",
      gender: "F",
      parentId: "surpullu",
      childrenIds: [],
      notes: "Name not yet recorded."
    },
    { id: "juli", name: "Juli", generation: 5, branch: "ramashree", gender: "F", parentId: "surpullu", childrenIds: [] },
    { id: "mausam", name: "Mausam", generation: 5, branch: "ramashree", gender: "U", parentId: "surpullu", childrenIds: [] }
  ]
};
