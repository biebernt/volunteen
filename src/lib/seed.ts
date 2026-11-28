import type { DatabaseSync } from "node:sqlite";
import { hashPassword } from "./password";
import { awardManual, audit, evaluateAchievements } from "./gamification";
import { addHours, shiftDate, stamp } from "./time";

/* =========================================================================
   Starting content for a brand-new VOLUNTEEN database.
   This runs exactly once, only when the database has no categories yet.
   Everything created here lives in the same tables as real user data and is
   fully editable / deletable from VOLUNTEEN HQ.
   ========================================================================= */

const CATEGORIES = [
  {
    slug: "environment",
    name: "Environment",
    icon: "🌱",
    accent: "teal",
    description: "Rivers, forests, coasts and the climate. Hands in the dirt, results you can see.",
  },
  {
    slug: "animals",
    name: "Animals",
    icon: "🐾",
    accent: "yellow",
    description: "Shelters, rescues and wildlife. Care work that asks for patience, not perfection.",
  },
  {
    slug: "community",
    name: "Community",
    icon: "🤝",
    accent: "pink",
    description: "Neighbours, food, housing and belonging. The closest impact you will ever measure.",
  },
  {
    slug: "culture",
    name: "Culture",
    icon: "🎭",
    accent: "violet",
    description: "Museums, music, murals and local memory. Culture is infrastructure too.",
  },
  {
    slug: "education",
    name: "Education",
    icon: "📚",
    accent: "blue",
    description: "Tutoring, workshops and digital skills. Teach one thing and you learn two.",
  },
  {
    slug: "wellbeing",
    name: "Health & Wellbeing",
    icon: "💚",
    accent: "teal",
    description: "Mental health, active ageing and healthy habits. Care for people, starting with you.",
  },
];

const PARTNERS = [
  {
    name: "Fundación Raíces Verdes",
    slug: "raices-verdes",
    description:
      "Environmental foundation restoring riverbanks and urban green corridors across the region since 2009.",
    contact_name: "Elena Marín",
    contact_email: "voluntariado@raicesverdes.org",
    contact_phone: "+34 961 22 40 18",
    website: "https://raicesverdes.org",
    location: "Valencia",
    status: "active",
  },
  {
    name: "Refugio Patitas",
    slug: "refugio-patitas",
    description:
      "No-kill animal shelter run by a team of six vets and an army of weekend volunteers.",
    contact_name: "Rubén Alcaraz",
    contact_email: "hola@refugiopatitas.org",
    contact_phone: "+34 963 88 12 07",
    website: "https://refugiopatitas.org",
    location: "Paterna",
    status: "active",
  },
  {
    name: "Ateneo Juvenil La Chispa",
    slug: "la-chispa",
    description:
      "Youth cultural ateneo programming concerts, murals, radio and neighbourhood festivals.",
    contact_name: "Carla Domínguez",
    contact_email: "programacion@lachispa.cat",
    contact_phone: "+34 962 14 55 90",
    website: "https://lachispa.cat",
    location: "Valencia",
    status: "active",
  },
  {
    name: "Red Vecinal Sur",
    slug: "red-vecinal-sur",
    description:
      "Neighbourhood association coordinating food aid, housing support and community events in the southern districts.",
    contact_name: "Amparo López",
    contact_email: "contacto@redvecinalsur.org",
    contact_phone: "+34 960 03 71 22",
    website: null,
    location: "Valencia",
    status: "active",
  },
  {
    name: "Colegio Horizonte",
    slug: "colegio-horizonte",
    description:
      "State secondary school with an after-hours learning hub for students who need a quiet place to study.",
    contact_name: "Jorge Peiró",
    contact_email: "secretaria@colegiohorizonte.edu",
    contact_phone: "+34 961 77 30 44",
    website: null,
    location: "Burjassot",
    status: "active",
  },
  {
    name: "Centre Salut Jove",
    slug: "salut-jove",
    description:
      "Youth health centre offering mental health support, sexual education and healthy ageing programmes.",
    contact_name: "Nuria Sanchis",
    contact_email: "info@salutjove.org",
    contact_phone: "+34 963 55 08 61",
    website: "https://salutjove.org",
    location: "Valencia",
    status: "pending",
  },
];

const ACHIEVEMENTS = [
  {
    slug: "first-quest",
    name: "First Steps",
    description: "Complete and validate your very first Quest.",
    icon: "🥾",
    tier: "bronze",
    criteria_type: "quests",
    criteria_value: 1,
    criteria_extra: null,
  },
  {
    slug: "explorer-3",
    name: "Explorer",
    description: "Complete 3 Quests in different places and teams.",
    icon: "🧭",
    tier: "silver",
    criteria_type: "quests",
    criteria_value: 3,
    criteria_extra: null,
  },
  {
    slug: "regular-5",
    name: "Regular",
    description: "Complete 5 validated Quests.",
    icon: "🎖",
    tier: "gold",
    criteria_type: "quests",
    criteria_value: 5,
    criteria_extra: null,
  },
  {
    slug: "veteran-10",
    name: "Veteran",
    description: "Complete 10 Quests. This is a lifestyle now.",
    icon: "🏆",
    tier: "legend",
    criteria_type: "quests",
    criteria_value: 10,
    criteria_extra: null,
  },
  {
    slug: "hours-10",
    name: "Ten Hours In",
    description: "Accumulate 10 verified volunteering hours.",
    icon: "⏱",
    tier: "bronze",
    criteria_type: "hours",
    criteria_value: 10,
    criteria_extra: null,
  },
  {
    slug: "hours-25",
    name: "Quarter Century",
    description: "Accumulate 25 verified volunteering hours.",
    icon: "⏳",
    tier: "silver",
    criteria_type: "hours",
    criteria_value: 25,
    criteria_extra: null,
  },
  {
    slug: "hours-50",
    name: "Fifty Club",
    description: "Accumulate 50 verified volunteering hours.",
    icon: "💎",
    tier: "gold",
    criteria_type: "hours",
    criteria_value: 50,
    criteria_extra: null,
  },
  {
    slug: "many-causes",
    name: "Many Causes",
    description: "Volunteer across 3 different cause categories.",
    icon: "🌍",
    tier: "silver",
    criteria_type: "categories",
    criteria_value: 3,
    criteria_extra: null,
  },
  {
    slug: "animal-friend",
    name: "Animal Friend",
    description: "Complete 2 Quests with animals.",
    icon: "🐾",
    tier: "bronze",
    criteria_type: "category",
    criteria_value: 2,
    criteria_extra: "animals",
  },
  {
    slug: "green-team",
    name: "Green Team",
    description: "Complete 2 environmental Quests.",
    icon: "🌿",
    tier: "bronze",
    criteria_type: "category",
    criteria_value: 2,
    criteria_extra: "environment",
  },
  {
    slug: "connector",
    name: "Connector",
    description: "Work with 3 different partner organisations.",
    icon: "🤝",
    tier: "silver",
    criteria_type: "partners",
    criteria_value: 3,
    criteria_extra: null,
  },
  {
    slug: "quest-leader",
    name: "Quest Leader",
    description: "Awarded by the team for helping organise a Quest.",
    icon: "🛡",
    tier: "gold",
    criteria_type: "manual",
    criteria_value: 0,
    criteria_extra: null,
  },
  {
    slug: "game-master",
    name: "Game Master",
    description: "Awarded for leading your own Quest with team support.",
    icon: "👑",
    tier: "legend",
    criteria_type: "manual",
    criteria_value: 0,
    criteria_extra: null,
  },
];

type QuestSeed = {
  slug: string;
  title: string;
  summary: string;
  description: string;
  objectives: string[];
  activities: string[];
  requirements: string[];
  bring: string[];
  safety: string;
  category: string;
  partner: string;
  location: string;
  address: string;
  dayOffset: number;
  startTime: string;
  hours: number;
  capacity: number;
  difficulty: "easy" | "medium" | "hard";
  type: "field" | "workshop" | "remote" | "event";
  status: "draft" | "published" | "archived";
  accent: string;
  approvalRequired: boolean;
  minAge: number;
};

const QUESTS: QuestSeed[] = [
  {
    slug: "operation-river-clean",
    title: "Operation River Clean",
    summary: "Two kilometres of riverbank, one morning, and a very satisfying before/after photo.",
    description:
      "The Turia riverbank collects everything the city leaves behind. Fundación Raíces Verdes needs a crew to clear a stretch of the old riverbed before the spring nesting season.\n\nYou will work in teams of four with gloves, grabbers and reusable sacks. Halfway through there is a water-and-fruit break, and at the end the foundation weighs the total haul and logs it into their public impact register.",
    objectives: [
      "Remove litter and plastics from a 2 km stretch of riverbank",
      "Separate recyclable material from landfill waste",
      "Log the total weight collected for the foundation's public register",
    ],
    activities: [
      "Safety briefing and team formation (20 min)",
      "Collection sweep in two shifts (150 min)",
      "Sorting station and weighing (40 min)",
      "Group photo and wrap-up (20 min)",
    ],
    requirements: [
      "Ages 14 and up",
      "Closed shoes required",
      "No previous experience needed",
    ],
    bring: ["Reusable water bottle", "Sun cream", "Clothes you do not mind getting muddy"],
    safety:
      "Gloves and grabbers are provided and must be worn at all times. Never pick up sharp objects or anything in a sealed bag — flag it and an adult supervisor will handle it. Two first-aid trained staff are on site the whole morning.",
    category: "environment",
    partner: "raices-verdes",
    location: "Parque de Cabecera",
    address: "South entrance, by the lake car park, Valencia",
    dayOffset: -31,
    startTime: "09:30",
    hours: 4,
    capacity: 24,
    difficulty: "easy",
    type: "field",
    status: "published",
    accent: "teal",
    approvalRequired: true,
    minAge: 14,
  },
  {
    slug: "shelter-morning-shift",
    title: "Shelter Morning Shift",
    summary: "Walk, feed and socialise rescue dogs while the shelter's vets do their rounds.",
    description:
      "Refugio Patitas houses around 60 animals at any given time. Mornings are the busiest moment of the day and the one where an extra pair of hands changes everything.\n\nYou will prep food stations, take dogs to the exercise yard, clean kennels, and spend time with animals that are waiting for their family. Expect noise, fur, and dogs who remember you next time.",
    objectives: [
      "Prepare and distribute morning meals across kennel blocks",
      "Exercise and socialise dogs in the yard",
      "Help clean and reset 12 kennels",
    ],
    activities: [
      "Induction and animal-behaviour briefing",
      "Food prep and feeding round",
      "Yard time and basic leash handling",
      "Kennel cleaning and reset",
    ],
    requirements: [
      "Ages 15 and up",
      "Comfortable around large dogs",
      "No allergies to animal hair",
    ],
    bring: ["Old clothes", "Closed shoes", "A hair tie if you have long hair"],
    safety:
      "You will never handle an animal flagged as reactive; staff supervise all introductions. Hand-washing stations are mandatory between blocks. Tell a staff member immediately if a dog seems stressed.",
    category: "animals",
    partner: "refugio-patitas",
    location: "Refugio Patitas",
    address: "Camí de la Mar 44, Paterna",
    dayOffset: -24,
    startTime: "09:00",
    hours: 3.5,
    capacity: 10,
    difficulty: "medium",
    type: "field",
    status: "published",
    accent: "yellow",
    approvalRequired: true,
    minAge: 15,
  },
  {
    slug: "neighbourhood-food-drive",
    title: "Neighbourhood Food Drive",
    summary: "Sort, pack and deliver a week of groceries for 120 local families.",
    description:
      "Every Saturday the Red Vecinal Sur turns a community hall into a small logistics operation. Being part of it means understanding how a neighbourhood actually feeds itself.\n\nYou will sort donations by date and category, build family boxes to a checklist, and in the second half join a delivery route with an adult driver. The last hour is a debrief where the team explains how the boxes are allocated.",
    objectives: [
      "Sort and date-check incoming donations",
      "Assemble 120 family food boxes",
      "Support delivery routes across three districts",
    ],
    activities: [
      "Warehouse briefing and stock rotation",
      "Sorting and boxing lines",
      "Delivery routes in pairs with an adult driver",
      "Debrief on food insecurity in the district",
    ],
    requirements: ["Ages 14 and up", "Able to lift around 8 kg", "Sensible shoes"],
    bring: ["Water bottle", "A hoodie — the hall is cold in the morning"],
    safety:
      "Deliveries always happen in pairs with an adult driver and are logged. Volunteers never enter a home. Allergen information is explained before packing so boxes are built correctly.",
    category: "community",
    partner: "red-vecinal-sur",
    location: "Centro Cívico Sur",
    address: "Carrer de la Solidaritat 12, Valencia",
    dayOffset: -18,
    startTime: "10:00",
    hours: 4,
    capacity: 18,
    difficulty: "easy",
    type: "field",
    status: "published",
    accent: "pink",
    approvalRequired: true,
    minAge: 14,
  },
  {
    slug: "mural-lab",
    title: "Mural Lab: Walls That Speak",
    summary: "Design and paint a 14-metre community mural with a local illustrator.",
    description:
      "Ateneo La Chispa has permission for a blank wall and a neighbourhood that has opinions about what should go on it. Over one intense day, a group of young people designs and paints the mural.\n\nYou do not need to draw. The session starts with a visual-thinking workshop, then the group votes on a concept before splitting into colour, line and detail crews.",
    objectives: [
      "Run a concept workshop with neighbourhood input",
      "Agree on a final design as a group",
      "Complete the mural base, line work and detailing",
    ],
    activities: [
      "Visual thinking workshop (60 min)",
      "Concept pitch and group vote",
      "Base coats and grid transfer",
      "Line work and detail crews",
    ],
    requirements: ["Ages 14 and up", "Willing to work outdoors", "No artistic experience needed"],
    bring: ["Clothes that can get paint on them", "Water", "A cap"],
    safety:
      "Only water-based exterior paint is used. Masks are available. Scaffolding is off-limits to volunteers — all high sections are handled by the professional team.",
    category: "culture",
    partner: "la-chispa",
    location: "Plaça del Mercat",
    address: "Carrer dels Cavallers 8, Valencia",
    dayOffset: -12,
    startTime: "10:30",
    hours: 5,
    capacity: 12,
    difficulty: "medium",
    type: "workshop",
    status: "published",
    accent: "violet",
    approvalRequired: true,
    minAge: 14,
  },
  {
    slug: "homework-hub-tutor",
    title: "Homework Hub Tutor",
    summary: "Two hours of maths, English or simply being the person who believes they can.",
    description:
      "Colegio Horizonte opens its library after class for students aged 12 to 16 who need a quiet space and someone to ask. Most of the work is not academic — it is confidence.\n\nYou will support one or two students at a time, with a teacher present in the room. You choose the subject you feel comfortable with at sign-up.",
    objectives: [
      "Support 2–3 students with homework tasks",
      "Model study routines and organisation",
      "Report progress notes to the coordinating teacher",
    ],
    activities: [
      "Briefing with the coordinating teacher",
      "One-to-one or small group tutoring",
      "Progress notes and handover",
    ],
    requirements: [
      "Ages 15 and up",
      "Comfortable with secondary-level maths, science or English",
      "Commitment to the full session",
    ],
    bring: ["Notebook", "Your own pencil case", "Patience"],
    safety:
      "A teacher is present for the entire session and all spaces have open doors. Volunteers never contact students outside the programme and never share personal social media.",
    category: "education",
    partner: "colegio-horizonte",
    location: "Biblioteca Colegio Horizonte",
    address: "Avinguda de la Universitat 21, Burjassot",
    dayOffset: -9,
    startTime: "17:00",
    hours: 3,
    capacity: 8,
    difficulty: "medium",
    type: "workshop",
    status: "published",
    accent: "blue",
    approvalRequired: true,
    minAge: 15,
  },
  {
    slug: "tree-nursery-day",
    title: "Tree Nursery Day",
    summary: "Pot 400 native saplings that will shade the city in ten years.",
    description:
      "Raíces Verdes grows its own native trees. The nursery needs help transplanting saplings into larger pots before the summer growth spurt.\n\nIt is physical, repetitive, weirdly meditative work — with a team that will teach you the difference between a holm oak and a cork oak by the end of the morning.",
    objectives: [
      "Transplant 400 native saplings",
      "Label and organise nursery rows by species",
      "Prepare irrigation lines for the summer",
    ],
    activities: [
      "Nursery tour and species identification",
      "Potting stations in rotation",
      "Labelling and row organisation",
      "Irrigation setup",
    ],
    requirements: ["Ages 14 and up", "Comfortable kneeling and lifting light loads"],
    bring: ["Gardening gloves if you have them", "Water", "Sun protection"],
    safety:
      "Potting compost is peat-free and gloves are provided. Rotate stations every 40 minutes to avoid back strain. Shade and water are always available.",
    category: "environment",
    partner: "raices-verdes",
    location: "Viver Municipal",
    address: "Camí de l'Horta 90, Valencia",
    dayOffset: -6,
    startTime: "10:00",
    hours: 4,
    capacity: 16,
    difficulty: "medium",
    type: "field",
    status: "published",
    accent: "teal",
    approvalRequired: true,
    minAge: 14,
  },
  {
    slug: "tech-help-seniors",
    title: "Tech Help for Seniors",
    summary: "One hour to unlock a phone. One hour to unlock someone's week.",
    description:
      "Half of the people who show up to this session want to video-call a grandchild. The other half want to stop being afraid of a banking app.\n\nYou will sit with one person at a time and work through whatever is blocking them, with a facilitator from Centre Salut Jove on hand. Patience matters more than technical skill.",
    objectives: [
      "Help 2–3 older adults with practical phone or tablet tasks",
      "Explain online safety basics without jargon",
      "Write a simple take-home cheat sheet for each person",
    ],
    activities: [
      "Welcome circle and pairing",
      "One-to-one support sessions",
      "Cheat-sheet writing",
      "Closing circle",
    ],
    requirements: ["Ages 15 and up", "Comfortable with smartphones and tablets"],
    bring: ["A charged phone (for demonstrations)", "A pen"],
    safety:
      "Volunteers never handle passwords, banking credentials or identity documents. If a task involves money or personal data, the facilitator takes over. Sessions happen in an open room.",
    category: "wellbeing",
    partner: "salut-jove",
    location: "Centre Salut Jove",
    address: "Carrer de Cuba 30, Valencia",
    dayOffset: -3,
    startTime: "17:30",
    hours: 2.5,
    capacity: 10,
    difficulty: "easy",
    type: "workshop",
    status: "published",
    accent: "teal",
    approvalRequired: true,
    minAge: 15,
  },
  {
    slug: "coastal-cleanup-squad",
    title: "Coastal Cleanup Squad",
    summary: "Microplastics out of the sand before the nesting season starts.",
    description:
      "The last cleanup of the season focuses on the dune area, where microplastics accumulate and are hardest to remove.\n\nExpect sieving, sorting and a lot of counting. The data you collect goes straight into a regional coastal study.",
    objectives: [
      "Sieve 500 m of dune line for microplastics",
      "Record item counts by category",
      "Remove invasive plant debris from the nesting zone",
    ],
    activities: [
      "Coastal ecology briefing",
      "Sieving and collection",
      "Data recording",
      "Sorting and recycling",
    ],
    requirements: ["Ages 14 and up", "Able to walk on sand for 2 hours"],
    bring: ["Hat", "Water", "Trainers, not sandals"],
    safety:
      "Do not enter the water and do not approach wildlife. Dune roping stays up. Supervisors carry first-aid kits and there is a lifeguard post 200 m away.",
    category: "environment",
    partner: "raices-verdes",
    location: "Platja de la Devesa",
    address: "Access 3, El Saler",
    dayOffset: -61,
    startTime: "09:00",
    hours: 4,
    capacity: 20,
    difficulty: "easy",
    type: "field",
    status: "archived",
    accent: "blue",
    approvalRequired: true,
    minAge: 14,
  },
  {
    slug: "winter-kit-assembly",
    title: "Winter Kit Assembly",
    summary: "Build 200 cold-weather kits for people sleeping rough this month.",
    description:
      "Red Vecinal Sur assembles winter kits every year: thermal blanket, socks, gloves, hygiene items, and a card listing where to find a warm meal.\n\nThis is an indoor, fast-paced session with music and a clear target. By the end you will know exactly how a 200-unit line operates.",
    objectives: [
      "Assemble 200 complete winter kits",
      "Quality-check every kit against the checklist",
      "Label and stack kits for the night outreach team",
    ],
    activities: [
      "Line setup and station briefing",
      "Assembly in rotating stations",
      "Quality check and stacking",
      "Handover to the outreach team",
    ],
    requirements: ["Ages 14 and up", "Standing for long periods"],
    bring: ["Water bottle", "Comfortable shoes"],
    safety:
      "Indoor session with adult supervision. No direct contact with outreach users during this activity; distribution is handled by trained staff.",
    category: "community",
    partner: "red-vecinal-sur",
    location: "Local Red Vecinal Sur",
    address: "Carrer de Sant Vicent 210, Valencia",
    dayOffset: 4,
    startTime: "18:00",
    hours: 3,
    capacity: 20,
    difficulty: "easy",
    type: "event",
    status: "published",
    accent: "pink",
    approvalRequired: true,
    minAge: 14,
  },
  {
    slug: "puppy-socialisation-lab",
    title: "Puppy Socialisation Lab",
    summary: "The most important work a rescue dog will ever do: learning that people are safe.",
    description:
      "Puppies rescued in their first months need controlled, calm exposure to people, sounds and handling. That is what this session is for — and it is far more technical than it sounds.\n\nThe shelter's behaviour team will show you the handling protocol first. Then you rotate through stations with the puppies, recording reactions and learning to read stress signals.",
    objectives: [
      "Follow the shelter's handling and calm-approach protocol",
      "Run three socialisation stations with the behaviour team",
      "Record behaviour notes for each puppy",
    ],
    activities: [
      "Behaviour briefing and protocol demo",
      "Station rotation with puppies",
      "Note-taking and debrief",
      "Kennel enrichment toys",
    ],
    requirements: ["Ages 15 and up", "No fear of dogs", "Quiet, calm approach"],
    bring: ["Old clothes", "Closed shoes"],
    safety:
      "Only puppies cleared by the vet take part. Handling is always supervised, sessions are capped at 20 minutes per puppy, and any sign of stress ends the interaction immediately.",
    category: "animals",
    partner: "refugio-patitas",
    location: "Refugio Patitas",
    address: "Camí de la Mar 44, Paterna",
    dayOffset: 7,
    startTime: "10:00",
    hours: 3,
    capacity: 8,
    difficulty: "medium",
    type: "workshop",
    status: "published",
    accent: "yellow",
    approvalRequired: true,
    minAge: 15,
  },
  {
    slug: "rooftop-garden-build",
    title: "Rooftop Garden Build",
    summary: "Turn a dead concrete roof into a food garden for the neighbourhood.",
    description:
      "This is the build weekend. Raíces Verdes has the plans, the soil and the containers; the community centre has the roof; you bring the muscle.\n\nYou will assemble raised beds, move substrate, install irrigation and plant the first round of crops. Lunch is provided by the centre's kitchen.",
    objectives: [
      "Assemble 12 raised growing beds",
      "Install drip irrigation lines",
      "Plant the first crops with the gardening team",
    ],
    activities: [
      "Structural briefing and safety walk",
      "Bed assembly",
      "Substrate and irrigation",
      "Planting and labelling",
    ],
    requirements: ["Ages 15 and up", "Able to carry 10 kg", "No fear of heights (roof has railings)"],
    bring: ["Work gloves", "Water", "Clothes you can get dirty"],
    safety:
      "The roof has full railings and a trained site coordinator. Power tools are staff-only. Sun and hydration breaks are scheduled every 45 minutes.",
    category: "environment",
    partner: "raices-verdes",
    location: "Centre Cívic Rooftop",
    address: "Carrer del Pintor Sorolla 5, Valencia",
    dayOffset: 10,
    startTime: "10:00",
    hours: 5,
    capacity: 14,
    difficulty: "hard",
    type: "field",
    status: "published",
    accent: "teal",
    approvalRequired: true,
    minAge: 15,
  },
  {
    slug: "youth-radio-takeover",
    title: "Youth Radio Takeover",
    summary: "Four hours of live radio, produced entirely by under-18s.",
    description:
      "La Chispa hands over the studio for an afternoon. You can host, produce, research, run the desk or handle social clips — no experience required, just curiosity.\n\nThere is a short training session in the morning, then the show goes live at 18:00.",
    objectives: [
      "Produce and broadcast a two-hour live show",
      "Research and prepare at least one segment",
      "Publish three short clips after the broadcast",
    ],
    activities: [
      "Studio orientation and desk training",
      "Editorial meeting and segment planning",
      "Rehearsal",
      "Live broadcast",
    ],
    requirements: ["Ages 14 and up", "Happy to speak in front of a microphone (or support behind it)"],
    bring: ["Headphones", "Notes for your segment"],
    safety:
      "Broadcast content follows the ateneo's youth media guidelines; a producer reviews all segments before they air. Personal contact details are never shared on air.",
    category: "culture",
    partner: "la-chispa",
    location: "Estudis La Chispa",
    address: "Carrer de la Reina 88, Valencia",
    dayOffset: 13,
    startTime: "15:00",
    hours: 4,
    capacity: 10,
    difficulty: "medium",
    type: "workshop",
    status: "published",
    accent: "violet",
    approvalRequired: true,
    minAge: 14,
  },
  {
    slug: "code-club-mentors",
    title: "Code Club Mentors",
    summary: "Help a group of 12-year-olds make their first game — remotely, one evening a week.",
    description:
      "The Horizonte code club runs online. Volunteers support small groups through Scratch and basic Python, with a teacher in the call at all times.\n\nThis Quest runs as a four-session block. You are expected to attend at least three of the four sessions.",
    objectives: [
      "Support 4–6 students through a guided project",
      "Debug together without taking over the keyboard",
      "Share a short progress note after each session",
    ],
    activities: [
      "Kick-off call and curriculum walkthrough",
      "Three live mentoring sessions",
      "Final showcase with students",
    ],
    requirements: ["Ages 16 and up", "Basic Scratch or Python", "Reliable connection"],
    bring: ["A computer with a camera", "Headphones"],
    safety:
      "All sessions happen on the school's platform with a teacher present, recorded for safeguarding. Volunteers use school accounts only and never contact students directly.",
    category: "education",
    partner: "colegio-horizonte",
    location: "Online",
    address: "Video call — link sent after approval",
    dayOffset: 16,
    startTime: "18:00",
    hours: 2,
    capacity: 6,
    difficulty: "hard",
    type: "remote",
    status: "published",
    accent: "blue",
    approvalRequired: true,
    minAge: 16,
  },
  {
    slug: "mind-gym-exam-season",
    title: "Mind Gym: Exam Season",
    summary: "A calm, practical workshop on stress, sleep and study pressure — co-led by young people.",
    description:
      "Centre Salut Jove runs Mind Gym twice a year, right before exam season. It is part workshop, part peer space, and it works because the people running it are close in age to the room.\n\nVolunteers co-facilitate small groups after a training session with the centre's psychologist.",
    objectives: [
      "Co-facilitate three small-group sessions",
      "Share practical study and sleep routines",
      "Signpost support resources without diagnosing anyone",
    ],
    activities: [
      "Facilitator training (90 min)",
      "Three small-group sessions",
      "Debrief with the psychologist",
    ],
    requirements: ["Ages 16 and up", "Attend the full training", "No personal disclosure required"],
    bring: ["Notebook"],
    safety:
      "A clinical psychologist supervises every session. Volunteers are trained not to give clinical advice and to hand over immediately if a participant discloses risk. Safeguarding protocol is explained in the training.",
    category: "wellbeing",
    partner: "salut-jove",
    location: "Centre Salut Jove",
    address: "Carrer de Cuba 30, Valencia",
    dayOffset: 20,
    startTime: "17:00",
    hours: 3,
    capacity: 3,
    difficulty: "hard",
    type: "workshop",
    status: "published",
    accent: "teal",
    approvalRequired: true,
    minAge: 16,
  },
  {
    slug: "riverwatch-spring",
    title: "Riverwatch: Spring Edition",
    summary: "Citizen-science patrol of the river corridor. Draft — dates being confirmed.",
    description:
      "A quarterly citizen-science patrol measuring water quality, bird populations and litter density along the Turia corridor.\n\nDates are being confirmed with the foundation and the regional environment office.",
    objectives: [
      "Collect water samples at four fixed points",
      "Record bird counts along the transect",
      "Enter data into the regional platform",
    ],
    activities: ["Training walk", "Sampling", "Data entry"],
    requirements: ["Ages 15 and up"],
    bring: ["Water", "Closed shoes"],
    safety: "Standard fieldwork protocol. No water entry.",
    category: "environment",
    partner: "raices-verdes",
    location: "Turia corridor",
    address: "Meeting point TBC",
    dayOffset: 34,
    startTime: "09:00",
    hours: 4,
    capacity: 12,
    difficulty: "medium",
    type: "field",
    status: "draft",
    accent: "teal",
    approvalRequired: true,
    minAge: 15,
  },
];

type MemberSeed = {
  email: string;
  name: string;
  username: string;
  birthDate: string;
  guardian?: { name: string; email: string; consent: boolean };
  location: string;
  bio: string;
  interests: string;
  categories: string[];
  completed: string[];
  upcoming: { slug: string; status: string }[];
  demographics: number;
};

const MEMBERS: MemberSeed[] = [
  {
    email: "lucia@example.org",
    name: "Lucía Ferrer",
    username: "lucia",
    birthDate: "2009-04-12",
    location: "Valencia",
    bio: "Second-year bachillerato. I collect river cleanups the way other people collect stickers.",
    interests: "Rivers, photography, cycling",
    categories: ["environment", "culture", "community"],
    completed: [
      "operation-river-clean",
      "neighbourhood-food-drive",
      "mural-lab",
      "tree-nursery-day",
      "tech-help-seniors",
    ],
    upcoming: [{ slug: "rooftop-garden-build", status: "approved" }],
    demographics: 0,
  },
  {
    email: "marco@example.org",
    name: "Marco Silva",
    username: "marco",
    birthDate: "2008-09-03",
    location: "Paterna",
    bio: "Dogs, football, and getting up early on Saturdays for some reason.",
    interests: "Animals, football, cooking",
    categories: ["animals", "environment"],
    completed: ["operation-river-clean", "shelter-morning-shift", "coastal-cleanup-squad"],
    upcoming: [{ slug: "puppy-socialisation-lab", status: "pending" }],
    demographics: 1,
  },
  {
    email: "ainhoa@example.org",
    name: "Ainhoa Ruiz",
    username: "ainhoa",
    birthDate: "2010-11-21",
    guardian: { name: "Iratxe Ruiz", email: "irratxe@example.org", consent: true },
    location: "Valencia",
    bio: "15. First year of volunteering, already planning the next one.",
    interests: "Art, animals",
    categories: ["animals", "culture"],
    completed: ["operation-river-clean"],
    upcoming: [{ slug: "youth-radio-takeover", status: "pending" }],
    demographics: 2,
  },
  {
    email: "deniz@example.org",
    name: "Deniz Yılmaz",
    username: "deniz",
    birthDate: "2009-01-30",
    location: "Burjassot",
    bio: "Tutoring maths because explaining it is the only way I actually understand it.",
    interests: "Maths, chess, teaching",
    categories: ["education", "wellbeing"],
    completed: ["shelter-morning-shift", "homework-hub-tutor", "mural-lab", "tech-help-seniors"],
    upcoming: [],
    demographics: 3,
  },
  {
    email: "pablo@example.org",
    name: "Pablo Ortega",
    username: "pablo",
    birthDate: "2008-06-17",
    location: "Valencia",
    bio: "Just signed up. Looking for something real to do on weekends.",
    interests: "Music, skateboarding",
    categories: ["community", "culture"],
    completed: [],
    upcoming: [{ slug: "winter-kit-assembly", status: "approved" }],
    demographics: 4,
  },
  {
    email: "sofia@example.org",
    name: "Sofía Núñez",
    username: "sofia",
    birthDate: "2009-08-25",
    location: "Valencia",
    bio: "I like logistics more than I expected. Food drives are my thing.",
    interests: "Community, cooking, podcasts",
    categories: ["community", "environment"],
    completed: ["neighbourhood-food-drive", "tree-nursery-day"],
    upcoming: [{ slug: "mind-gym-exam-season", status: "approved" }],
    demographics: 5,
  },
  {
    email: "ivan@example.org",
    name: "Iván Costa",
    username: "ivan",
    birthDate: "2007-12-09",
    location: "Valencia",
    bio: "I help organise the Saturday food drive. Ask me about the box checklist.",
    interests: "Community organising, radio, running",
    categories: ["community", "environment", "education"],
    completed: [
      "operation-river-clean",
      "shelter-morning-shift",
      "neighbourhood-food-drive",
      "coastal-cleanup-squad",
      "tree-nursery-day",
      "homework-hub-tutor",
    ],
    upcoming: [{ slug: "winter-kit-assembly", status: "approved" }],
    demographics: 6,
  },
  {
    email: "marta@example.org",
    name: "Marta Gil",
    username: "marta",
    birthDate: "2010-03-02",
    guardian: { name: "Pau Gil", email: "pau.gil@example.org", consent: true },
    location: "Valencia",
    bio: "Painting walls and helping people with their phones, in that order.",
    interests: "Mural art, design, elderly care",
    categories: ["culture", "wellbeing"],
    completed: ["mural-lab", "homework-hub-tutor", "tech-help-seniors"],
    upcoming: [{ slug: "mind-gym-exam-season", status: "approved" }],
    demographics: 7,
  },
  {
    email: "hugo@example.org",
    name: "Hugo Benet",
    username: "hugo",
    birthDate: "2010-05-14",
    guardian: { name: "Mercè Benet", email: "merce.benet@example.org", consent: false },
    location: "Mislata",
    bio: "Waiting on my guardian form, but I already read every Quest briefing twice.",
    interests: "Animals, video games",
    categories: ["animals"],
    completed: [],
    upcoming: [{ slug: "mind-gym-exam-season", status: "waitlisted" }],
    demographics: 8,
  },
  {
    email: "nadia@example.org",
    name: "Nadia Okafor",
    username: "nadia",
    birthDate: "2008-02-27",
    location: "Valencia",
    bio: "Coastal cleanups and anything with spreadsheets. Future environmental scientist.",
    interests: "Marine biology, data, swimming",
    categories: ["environment", "education"],
    completed: ["coastal-cleanup-squad", "operation-river-clean"],
    upcoming: [{ slug: "code-club-mentors", status: "approved" }],
    demographics: 9,
  },
];

const ADMIN = {
  email: "hq@volunteen.org",
  name: "VOLUNTEEN HQ",
  username: "hq",
  password: "HQ-Volunteen-2026",
};

const MEMBER_PASSWORD = "Quest-2026";

export function seedDatabase(db: DatabaseSync): void {
  const existing = db.prepare(`SELECT COUNT(*) AS c FROM categories`).get() as { c: number };
  if (Number(existing.c) > 0) return;

  const now = stamp();
  db.exec("BEGIN");
  try {
    const insertCategory = db.prepare(
      `INSERT INTO categories (slug, name, icon, accent, description) VALUES (?, ?, ?, ?, ?)`,
    );
    const categoryIds = new Map<string, number>();
    for (const category of CATEGORIES) {
      const res = insertCategory.run(
        category.slug,
        category.name,
        category.icon,
        category.accent,
        category.description,
      );
      categoryIds.set(category.slug, Number(res.lastInsertRowid));
    }

    const insertPartner = db.prepare(
      `INSERT INTO partners (name, slug, description, logo_url, contact_name, contact_email, contact_phone, website, location, status, created_at)
       VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const partnerIds = new Map<string, number>();
    for (const partner of PARTNERS) {
      const res = insertPartner.run(
        partner.name,
        partner.slug,
        partner.description,
        partner.contact_name,
        partner.contact_email,
        partner.contact_phone,
        partner.website,
        partner.location,
        partner.status,
        now,
      );
      partnerIds.set(partner.slug, Number(res.lastInsertRowid));
    }

    const insertAchievement = db.prepare(
      `INSERT INTO achievements (slug, name, description, icon, tier, criteria_type, criteria_value, criteria_extra)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const achievement of ACHIEVEMENTS) {
      insertAchievement.run(
        achievement.slug,
        achievement.name,
        achievement.description,
        achievement.icon,
        achievement.tier,
        achievement.criteria_type,
        achievement.criteria_value,
        achievement.criteria_extra,
      );
    }

    const insertUser = db.prepare(
      `INSERT INTO users (email, password_hash, name, username, role, status, birth_date, guardian_name,
        guardian_email, guardian_consent, bio, avatar_url, location, interests, categories, created_at)
       VALUES (?, ?, ?, ?, ?, 'active', ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?)`,
    );

    const adminRes = insertUser.run(
      ADMIN.email,
      hashPassword(ADMIN.password),
      ADMIN.name,
      ADMIN.username,
      "admin",
      null,
      null,
      null,
      0,
      null,
      "Valencia",
      null,
      null,
      now,
    );
    const adminId = Number(adminRes.lastInsertRowid);

    const memberIds = new Map<string, number>();
    const memberPasswords = hashPassword(MEMBER_PASSWORD);
    for (const member of MEMBERS) {
      const res = insertUser.run(
        member.email,
        memberPasswords,
        member.name,
        member.username,
        "member",
        member.birthDate,
        member.guardian?.name ?? null,
        member.guardian?.email ?? null,
        member.guardian?.consent ? 1 : 0,
        member.bio,
        member.location,
        member.interests,
        JSON.stringify(member.categories),
        now,
      );
      memberIds.set(member.username, Number(res.lastInsertRowid));
    }

    const insertQuest = db.prepare(
      `INSERT INTO quests (slug, title, summary, description, objectives, activities, requirements, bring,
        safety, category_id, partner_id, location, address, starts_at, ends_at, capacity, difficulty, type,
        hours, status, cover_url, cover_accent, approval_required, min_age, created_by, created_at,
        updated_at, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?)`,
    );

    const questIds = new Map<string, number>();
    const questHours = new Map<string, number>();
    for (const quest of QUESTS) {
      const startsAt = shiftDate(quest.dayOffset, quest.startTime);
      const endsAt = addHours(startsAt, quest.hours);
      const res = insertQuest.run(
        quest.slug,
        quest.title,
        quest.summary,
        quest.description,
        JSON.stringify(quest.objectives),
        JSON.stringify(quest.activities),
        JSON.stringify(quest.requirements),
        JSON.stringify(quest.bring),
        quest.safety,
        categoryIds.get(quest.category) ?? 1,
        partnerIds.get(quest.partner) ?? null,
        quest.location,
        quest.address,
        startsAt,
        endsAt,
        quest.capacity,
        quest.difficulty,
        quest.type,
        quest.hours,
        quest.status,
        quest.accent,
        quest.approvalRequired ? 1 : 0,
        quest.minAge,
        adminId,
        now,
        now,
        quest.status === "published" ? now : null,
      );
      questIds.set(quest.slug, Number(res.lastInsertRowid));
      questHours.set(quest.slug, quest.hours);
    }

    const insertRegistration = db.prepare(
      `INSERT INTO registrations (quest_id, user_id, status, attended, completed, hours_awarded, note,
        guardian_consent, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?, ?)`,
    );

    for (const member of MEMBERS) {
      const userId = memberIds.get(member.username)!;
      member.completed.forEach((slug) => {
        const quest = QUESTS.find((item) => item.slug === slug);
        if (!quest) return;
        const daysAgo = quest.dayOffset;
        insertRegistration.run(
          questIds.get(slug)!,
          userId,
          "completed",
          1,
          1,
          quest.hours,
          member.guardian ? 1 : 0,
          `${shiftDate(daysAgo - 3, "12:00")}:00.000Z`,
          now,
        );
      });
      for (const reg of member.upcoming) {
        insertRegistration.run(
          questIds.get(reg.slug)!,
          userId,
          reg.status,
          0,
          0,
          0,
          member.guardian ? 1 : 0,
          now,
          now,
        );
      }
    }

    // A couple of full-capacity registrations so the "full" state is real data.
    const extraForMindGym = ["nadia"];
    for (const username of extraForMindGym) {
      insertRegistration.run(
        questIds.get("mind-gym-exam-season")!,
        memberIds.get(username)!,
        "approved",
        0,
        0,
        0,
        0,
        now,
        now,
      );
    }

    // Two withdrawn registrations, so the Quest Log has a real cancelled state.
    insertRegistration.run(
      questIds.get("mind-gym-exam-season")!,
      memberIds.get("deniz")!,
      "cancelled",
      0,
      0,
      0,
      0,
      now,
      now,
    );

    // Auto achievements for seeded history, then the manual award for the organiser.
    for (const member of MEMBERS) {
      evaluateAchievements(db, memberIds.get(member.username)!);
    }
    awardManual(db, memberIds.get("ivan")!, "quest-leader");

    const seedActivity: [string, string, string][] = [
      ["lucia", "quest", "Registered for Rooftop Garden Build."],
      ["pablo", "welcome", "Joined the VOLUNTEEN community."],
      ["ivan", "level", "Awarded Quest Leader for organising the food drive."],
      ["marco", "registration", "Applied to Puppy Socialisation Lab — awaiting review."],
      ["nadia", "quest", "Registered for Code Club Mentors."],
      ["hugo", "registration", "Joined the waiting list for Mind Gym."],
    ];
    for (const [username, type, message] of seedActivity) {
      audit(db, memberIds.get(username) ?? null, type, message);
    }

    audit(
      db,
      adminId,
      "system",
      `VOLUNTEEN platform initialised with ${QUESTS.length} Quests, ${PARTNERS.length} partners and ${MEMBERS.length} members.`,
    );

    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
