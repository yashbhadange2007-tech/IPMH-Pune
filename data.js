/* ============================================================
   IPMH Clinic - Review Assistant
   Fragment bank. Every line here is a *fragment*, never a full
   review. Nothing is emitted unless the patient selected the
   chip it belongs to.
   ============================================================ */

const CLINIC = {
  name: "IPMH Clinic",
  doctor: "Dr. Vinayak Dendge (PT)",
  phone: "+919730480101",
  phoneDisplay: "+91 97304 80101",
  logo: "https://ipmhclinic.org/wp-content/uploads/2025/12/Ipmhclinic-logo-1-1024x241.jpg",
  site: "https://ipmhclinic.org/",
  reviewUrl: "https://g.page/r/CchJ8sqwDFxgEBM/review"
};

/* Treatment picker + the opening line of the draft. */
const TREATMENTS = [
  {
    id: "back-pain",
    label: "Back Pain Treatment",
    openers: [
      "I came to IPMH Clinic with constant back pain that was affecting my daily life.",
      "My back pain had been bothering me for a while before I visited IPMH Clinic."
    ]
  },
  {
    id: "neck-pain",
    label: "Neck Pain Treatment",
    openers: [
      "I visited IPMH Clinic because of neck pain and stiffness that had been building up from long desk hours.",
      "I came to IPMH Clinic with a stiff, painful neck that was making it hard to turn my head or sleep properly."
    ]
  },
  {
    id: "knee-pain",
    label: "Knee Pain Treatment",
    openers: [
      "I came to IPMH Clinic with knee pain that made stairs and long walks difficult.",
      "My knee had been troubling me for months before I started treatment at IPMH Clinic."
    ]
  },
  {
    id: "low-back-pain",
    label: "Low Back Pain Treatment",
    openers: [
      "I came to IPMH Clinic with constant lower back pain that was affecting my daily life.",
      "Lower back pain had been making sitting and standing for long periods difficult, so I visited IPMH Clinic."
    ]
  },
  {
    id: "osteopathy",
    label: "Osteopathy Treatment",
    openers: [
      "I tried osteopathy at IPMH Clinic after other approaches had not given me lasting relief.",
      "I came to IPMH Clinic for osteopathy treatment for a problem that had been troubling me for a long time."
    ]
  },
  {
    id: "sports-physio",
    label: "Sports Physiotherapy",
    openers: [
      "I came to IPMH Clinic with a sports injury that was keeping me away from training.",
      "I started sports physiotherapy at IPMH Clinic to recover from an injury and get back to my sport safely."
    ]
  },
  {
    id: "advanced-physio",
    label: "Advanced Physiotherapy",
    openers: [
      "I came to IPMH Clinic for advanced physiotherapy after a long-standing problem that had not improved elsewhere.",
      "I started advanced physiotherapy at IPMH Clinic for pain that had been limiting my daily routine."
    ]
  },
  {
    id: "visceral-osteopathy",
    label: "Visceral Osteopathy",
    openers: [
      "I came to IPMH Clinic for visceral osteopathy, which was a completely new approach for me.",
      "I tried visceral osteopathy at IPMH Clinic for a long-standing internal discomfort that had not settled with other treatment."
    ]
  },
  {
    id: "craniosacral",
    label: "Craniosacral Therapy",
    openers: [
      "I came to IPMH Clinic for craniosacral therapy after dealing with persistent headaches and tension.",
      "I tried craniosacral therapy at IPMH Clinic for tension I had been carrying for a very long time."
    ]
  }
];

/* Same options for 4- and 5-star; only the closing line differs by tier. */
const CHIPS = [
  { id: "best_physio", label: "Best physiotherapy in Pune" },
  { id: "machines", label: "Use of advanced machines" },
  { id: "osteo_helpful", label: "Osteopathy treatment was helpful" },
  { id: "physio_effective", label: "Physiotherapy sessions were effective" },
  { id: "chiro_mobility", label: "Chiropractic care improved mobility" },
  { id: "manual_comfort", label: "Manual therapy was comfortable" },
  { id: "cranio_relaxing", label: "Craniosacral therapy was relaxing" },
  { id: "back_neck", label: "Helpful for back & neck movement" },
  { id: "sports_rehab", label: "Sports injury rehab was well planned" },
  { id: "posture", label: "Posture correction guidance was useful" },
  { id: "structured_rehab", label: "Rehab was structured and progressive" },
  { id: "improve_note", label: "Something could improve…", needsText: true, prompt: "What could have been better?" }
];

const LINES = {
  best_physio: [
    "In my experience this is the best physiotherapy care I have found in Pune.",
    "For physiotherapy in Pune, this is the best I have come across so far."
  ],
  machines: [
    "The clinic uses advanced machines that I had not seen at other places.",
    "The equipment here is modern, and it made a difference to my treatment."
  ],
  osteo_helpful: [
    "The osteopathy treatment was helpful for my condition.",
    "I found the osteopathy sessions genuinely useful."
  ],
  physio_effective: [
    "The physiotherapy sessions were effective and I could feel the progress.",
    "My physiotherapy sessions worked well for me."
  ],
  chiro_mobility: [
    "The chiropractic care improved my mobility noticeably.",
    "After the chiropractic sessions I could move much more freely."
  ],
  manual_comfort: [
    "The manual therapy was done gently and stayed comfortable throughout.",
    "I was comfortable during the manual therapy — nothing felt rough or rushed."
  ],
  cranio_relaxing: [
    "The craniosacral therapy was a genuinely relaxing experience.",
    "I found the craniosacral sessions calming and easy to sit through."
  ],
  back_neck: [
    "It helped my back and neck movement a great deal.",
    "My back and neck move much more easily than they did before."
  ],
  sports_rehab: [
    "The sports injury rehabilitation was well planned from start to finish.",
    "My sports rehab followed a clear plan rather than random exercises."
  ],
  posture: [
    "The posture correction guidance was useful in everyday life.",
    "I was given practical posture advice that I still follow."
  ],
  structured_rehab: [
    "The rehabilitation was structured and progressed step by step.",
    "My rehab moved forward gradually instead of being rushed."
  ]
};

const CLOSERS = {
  5: [
    "I am genuinely grateful for the care I received here.",
    "Thank you to the whole team at IPMH Clinic.",
    "Overall, a very good experience and a clinic I trust."
  ],
  4: [
    "Overall a good experience, and I would suggest it to others.",
    "On the whole I am satisfied with the treatment here.",
    "A good clinic, and I would come back if needed."
  ]
};

const TIER_HEADINGS = {
  5: "What made the difference?",
  4: "What worked for you?"
};

/* ============================================================
   Personal detail templates.
   The three optional fields in "Say it your way" are woven into
   ONE grammatical sentence instead of being dumped on the end.
   {d} doctor (name, "Dr." already supplied by the template)
   {s} sessions / duration, as the patient wrote it
   {f} the patient's own "anything specific" line
   No template adds praise or an outcome. Grammar only.
   "long" variants are used when the doctor field carries a
   description as well as a name, so it can run to the end of a
   sentence instead of being wedged mid-clause.
   ============================================================ */
const PERSONAL = {
  /* A · doctor + sessions + specific */
  dsf: {
    short: [
      "Dr. {d} treated me for {s}, and one thing I would add: {f}.",
      "I was under Dr. {d}'s care for {s}, and something I want to mention: {f}.",
      "Dr. {d} looked after my treatment for {s}, and one thing worth mentioning: {f}."
    ],
    long: [
      "My treatment ran for {s}, and one thing I would add: {f}. I was seen by Dr. {d}.",
      "I was treated for {s}, and something I want to mention: {f}. My treatment was with Dr. {d}.",
      "One thing I would add: {f}. I was treated for {s} by Dr. {d}."
    ]
  },
  /* B · doctor + sessions */
  ds: {
    short: [
      "Dr. {d} treated me for {s}.",
      "I was under Dr. {d}'s care for {s}.",
      "I was treated by Dr. {d} for {s}."
    ],
    long: [
      "I was treated for {s} by Dr. {d}.",
      "My treatment ran for {s}, and I was seen by Dr. {d}.",
      "My treatment here lasted {s}, and it was handled by Dr. {d}."
    ]
  },
  /* C · doctor + specific */
  df: {
    short: [
      "Dr. {d} treated me, and one thing I would add: {f}.",
      "I was treated by Dr. {d}, and something I want to mention: {f}.",
      "My treatment was with Dr. {d}. One thing worth mentioning: {f}."
    ],
    long: [
      "One thing I would add: {f}. I was treated by Dr. {d}.",
      "Something I want to mention: {f}. My treatment was with Dr. {d}.",
      "One thing worth mentioning: {f}. I was seen by Dr. {d}."
    ]
  },
  /* D · sessions + specific */
  sf: {
    short: [
      "I was treated here for {s}, and one thing I would add: {f}.",
      "My treatment ran for {s}, and something I want to mention: {f}.",
      "I completed {s} here, and one thing worth mentioning: {f}."
    ]
  },
  /* E · doctor only */
  d: {
    short: [
      "Dr. {d} treated me through my visits here.",
      "I was treated by Dr. {d}.",
      "My treatment was handled by Dr. {d}."
    ],
    long: [
      "I was treated by Dr. {d}.",
      "My treatment was with Dr. {d}.",
      "I was seen by Dr. {d}."
    ]
  },
  /* F · sessions only */
  s: {
    short: [
      "My treatment ran for {s}.",
      "I completed {s} here.",
      "I was treated here for {s}."
    ]
  },
  /* G · specific only */
  f: {
    short: [
      "One thing I would add: {f}.",
      "Something I want to mention: {f}.",
      "One thing worth mentioning: {f}."
    ]
  }
  /* H · nothing typed -> no entry, nothing emitted */
};

/* ============================================================
   What the doctor was like. Reported traits from real patients,
   offered as options - never assumed. Each one only reaches the
   draft if the patient taps it.
   Adjectives merge into one sentence; the rest stand alone.
   ============================================================ */
const DOC_TRAITS = [
  { id: "friendly",    label: "Friendly",                     adj: "friendly" },
  { id: "caring",      label: "Caring",                       adj: "caring" },
  { id: "experienced", label: "Experienced",                  adj: "experienced" },
  { id: "flexible",    label: "Worked around my timings",
    lines: [
      "When my timings did not match, they adjusted the sessions around my schedule.",
      "They rearranged my session timings when my own schedule could not stretch."
    ] },
  { id: "explains",    label: "Answered my questions clearly",
    lines: [
      "Whatever I asked about my treatment, I got a clear answer.",
      "They explained what they were treating and why, in a way I could follow."
    ] }
];
