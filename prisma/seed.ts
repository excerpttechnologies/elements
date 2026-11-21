import { PrismaClient } from "@prisma/client";
import { readFileSync } from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();
const SOURCE_DATE = new Date("2026-11-06T00:00:00.000Z");
const SOURCE_NOTE = "Company profile dated 6 November 2026";

type ProjectSeed = {
  slug: string;
  name: string;
  location?: string;
  projectType: string;
  client?: string;
  sourceServices: string;
  status: "COMPLETED" | "ONGOING";
  featured?: boolean;
  verificationNotes?: string;
};

const services = [
  {
    slug: "plumbing-phe",
    name: "Plumbing / PHE",
    summary:
      "Plumbing and public health engineering works for residential, commercial, institutional and hospitality projects.",
    body: `EEPL's company profile lists plumbing works as a core service line. The company describes professional, client-focused and sustainable solutions, delivered in full compliance with contract requirements and within target dates.

The management team brings experience in the design, engineering, planning and installation of plumbing services for hotel, commercial and residential projects in India and overseas. Execution is supported by an in-house facility for the preparation of shop drawings, a full-fledged procurement team and a workforce deployed across projects.

All activities are described as being performed under stringent QA/QC system procedures, with health and safety commitments integrated into project delivery.

This description is based on the ${SOURCE_NOTE}. Project counts and staffing figures are profile-era information; see the dated figures published on this site.`,
    sortOrder: 1,
  },
  {
    slug: "fire-protection",
    name: "Fire Protection / Fire Fighting",
    summary:
      "Fire fighting installation works carried out under EEPL's project QA/QC and HSE procedures.",
    body: `Fire protection and fire fighting works are listed in the company profile as one of EEPL's specialist service lines. The profile also records that Maharashtra Fire Services approved EEPL as a Fire Fighting Contractor.

The management team's experience includes design, engineering and installation of fire protection and fire fighting services, alongside execution of fire alarm works. Projects in the published catalogue include fire fighting scope at residential, commercial and mixed-use developments.

Each project record on this site states only the services supplied in the source profile. Not every project includes fire protection scope. Compliance claims are limited to the commitments in EEPL's published policies.

This description is based on the ${SOURCE_NOTE}. Approval references and project statuses are profile-era facts and are marked for company verification.`,
    sortOrder: 2,
  },
  {
    slug: "fire-alarm",
    name: "Fire Alarm",
    summary:
      "Fire alarm works, identified in the company profile as part of EEPL's service offering.",
    body: `The company profile names fire alarm works among the services EEPL provides. The management team's experience includes the design, planning and execution of fire alarm works alongside plumbing and fire fighting projects across India.

Fire alarm scope is listed as a distinct service line, separate from fire protection and fire fighting. Project service tags on this website therefore identify fire alarm only where the source profile does.

This description is based on the ${SOURCE_NOTE}. No certification, code-compliance guarantee or technical specification beyond the source wording is claimed.`,
    sortOrder: 3,
  },
  {
    slug: "voice-evacuation",
    name: "Voice Evacuation",
    summary:
      "Voice evacuation works, listed in the company profile as part of EEPL's MEP service range.",
    body: `Voice evacuation is listed in the company profile among the services for which EEPL provides client-focused solutions, together with plumbing, fire protection, fire alarm and swimming pool works.

It is presented here as a separate service line so that project scope is not overstated. No project in the profile's completed or ongoing lists explicitly records voice evacuation scope, and none is tagged as such on this site.

This description is based on the ${SOURCE_NOTE}. EEPL should add verified technical scope, standards and project examples before this page is used in a tender submission.`,
    sortOrder: 4,
  },
  {
    slug: "swimming-pool",
    name: "Swimming Pool Works",
    summary:
      "Swimming pool works, listed in the company profile alongside EEPL's other MEP service lines.",
    body: `Swimming pool works are named in the company profile as one of the service areas for which EEPL provides professional, client-focused and sustainable solutions.

The published project catalogue does not identify swimming pool scope for any project, and no project on this site is tagged with this service. The service page is retained because the profile states it as a company capability.

This description is based on the ${SOURCE_NOTE}. Additional scope, references and imagery should be supplied and verified by EEPL before publication is expanded.`,
    sortOrder: 5,
  },
];

const completedProjects: ProjectSeed[] = [
  {
    slug: "pixie-dust-resort-chennai",
    name: "Pixie Dust Resort",
    location: "Chennai",
    projectType: "Resort and Hotel",
    client: "K Resort",
    sourceServices: "Plumbing & Fire Fighting",
    status: "COMPLETED",
    featured: true,
  },
  {
    slug: "lodha-amara-thane",
    name: "Lodha Amara",
    location: "Thane, Mumbai",
    projectType: "G+27 Floor Residential Buildings (4 Towers)",
    client: "Lodha Developers",
    sourceServices: "Plumbing Works",
    status: "COMPLETED",
    featured: true,
  },
  {
    slug: "lodha-palava-sec4-dombivili",
    name: "Lodha Palava, Sec4",
    location: "Dombivili, Mumbai",
    projectType: "G+17 Floor Residential Buildings (3 Towers)",
    client: "Lodha Developers",
    sourceServices: "Plumbing Works",
    status: "COMPLETED",
  },
  {
    slug: "pvr-hitech-city",
    name: "PVR Hitech City",
    location: "Hyderabad / Mysore",
    projectType: "Cinemas",
    client: "PVR Cinemas",
    sourceServices: "Plumbing Works",
    status: "COMPLETED",
  },
  {
    slug: "link-palace-santacruz",
    name: "Link Palace",
    location: "Santacruz, Mumbai",
    projectType: "Residential building",
    client: "Kolte Patil",
    sourceServices: "Plumbing & Fire Fighting",
    status: "COMPLETED",
  },
  {
    slug: "lodha-world-one-mumbai",
    name: "Lodha World One",
    location: "Mumbai",
    projectType: "(2B+G+79 Floors) Luxury Residential Tower",
    client: "Lodha Developers",
    sourceServices: "Plumbing Works",
    status: "COMPLETED",
    featured: true,
  },
  {
    slug: "ford-research-center-chennai",
    name: "Ford Research Center",
    location: "Chennai",
    projectType: "Office Buildings for FORD Motors",
    client: "Ford Motors",
    sourceServices: "Plumbing Works",
    status: "COMPLETED",
  },
  {
    slug: "midvalley-city-guntur",
    name: "Midvalley City",
    location: "Guntur, Andhra Pradesh",
    projectType: "Residential Building",
    client: "LEPL",
    sourceServices: "Plumbing Works",
    status: "COMPLETED",
  },
  {
    slug: "lodha-sterling-thane",
    name: "Lodha Sterling",
    location: "Thane, Mumbai",
    projectType: "Residential and Infra Works",
    client: "Lodha Developers",
    sourceServices: "Plumbing & Fire Fighting",
    status: "COMPLETED",
  },
  {
    slug: "multi-level-car-park-thane",
    name: "Multi Level Car Park",
    location: "Thane, Mumbai",
    projectType: "G+11 Storey Carpark",
    client: "Lodha Developers",
    sourceServices: "Plumbing Works",
    status: "COMPLETED",
  },
  {
    slug: "aptidco-guntur",
    name: "APTIDCO",
    location: "Guntur, Andhra Pradesh",
    projectType: "Residential Building",
    client: "Shapoorji Pallonji",
    sourceServices: "Plumbing Works",
    status: "COMPLETED",
  },
  {
    slug: "wing-28-31-amara",
    name: "WING 28 & 31, Amara",
    location: "Mumbai",
    projectType: "G+30 Floors Residential Bldgs (2 Towers)",
    client: "Lodha Developers",
    sourceServices: "Fire Fighting",
    status: "COMPLETED",
  },
  {
    slug: "jai-vijay-chs-vile-parle",
    name: "Jai Vijay CHS",
    location: "Vile Parle, Mumbai",
    projectType: "2B+G+11 (6 WINGS)",
    client: "Kolte Patil Developers",
    sourceServices: "Plumbing & Firefighting works",
    status: "COMPLETED",
  },
  {
    slug: "world-view-mumbai",
    name: "World View",
    location: "Mumbai",
    projectType: "2B+G+79 Floors Luxury Residential Building",
    client: "Lodha Developers",
    sourceServices: "Plumbing Works",
    status: "COMPLETED",
  },
  {
    slug: "rustomjee-crown-parel",
    name: "Rustomjee Crown",
    location: "Parel, Mumbai",
    projectType: "Residential Building",
    client: "Rustomjee",
    sourceServices: "Plumbing Works",
    status: "COMPLETED",
  },
  {
    slug: "hiranandani-khandala",
    name: "Hiranandani",
    location: "Khandala",
    projectType: "External water supply",
    client: "Hirandnai",
    sourceServices: "Plumbing Works",
    status: "COMPLETED",
    verificationNotes:
      "The source profile spells the client 'Hirandnai' and the project 'Hirandnani - Khandala'. Both spellings are retained and flagged for EEPL review.",
  },
  {
    slug: "ct-05-ncp-wadala",
    name: "CT 05 - NCP Wadala",
    location: "Wadala, Mumbai",
    projectType: "Commercial Tower",
    client: "Lodha Developers",
    sourceServices: "Plumbing & Firefighting works",
    status: "COMPLETED",
  },
  {
    slug: "reliance-diacec-bkc",
    name: "Reliance DIACEC",
    location: "BKC, Mumbai",
    projectType: "Maharajah Kitchen and Retails area",
    client: "Reliance Industries",
    sourceServices: "Fire Fighting works",
    status: "COMPLETED",
  },
  {
    slug: "lodha-luxuria-crown-thane",
    name: "Lodha Luxuria Crown",
    location: "Thane",
    projectType: "Residential Building",
    client: "Lodha Developers",
    sourceServices: "Plumbing Works",
    status: "COMPLETED",
  },
  {
    slug: "lodha-ncp-school-wadala",
    name: "Lodha NCP School Wadala",
    location: "Wadala, Mumbai",
    projectType: "School",
    client: "Lodha Developers",
    sourceServices: "Plumbing & Firefighting works",
    status: "COMPLETED",
  },
  {
    slug: "indian-institute-of-management-vizag",
    name: "Indian Institute of Management",
    location: "Vizag",
    projectType: "Institutional Building",
    client: "Shapoorji Pallonji",
    sourceServices: "Plumbing Works",
    status: "COMPLETED",
  },
  {
    slug: "irep-kurnool",
    name: "IREP – KURNOOL",
    location: "Andhra Pradesh",
    projectType: "Office Campus",
    client: "Shapoorji Pallonji",
    sourceServices: "Plumbing Works",
    status: "COMPLETED",
  },
  {
    slug: "lodha-belmondo-pune",
    name: "Lodha Belmondo",
    location: "Pune",
    projectType: "Residential Building",
    client: "Lodha Developers",
    sourceServices: "External FF & Plumbing works",
    status: "COMPLETED",
  },
  {
    slug: "hiranandani-janapachatram-phase-1-chennai",
    name: "Hiranandani Janapachatram, Phase 1",
    location: "Chennai",
    projectType: "Residential Building",
    client: "Hiranandani",
    sourceServices: "External Plumbing Works",
    status: "COMPLETED",
  },
  {
    slug: "philips-carbon-black-chennai",
    name: "Philips Carbon Black Ltd",
    location: "Chennai",
    projectType: "Factory",
    client: "RP - Sanjeev Goenka",
    sourceServices: "Plumbing Works",
    status: "COMPLETED",
  },
  {
    slug: "ins-seabird-karwar",
    name: "INS Seabird",
    location: "Karwar",
    projectType: "Residential Building",
    client: "Shapoorji Pallonji",
    sourceServices: "Plumbing works",
    status: "COMPLETED",
  },
  {
    slug: "enigma-mulund",
    name: "Enigma",
    location: "Mulund, Mumbai",
    projectType: "3B+G+64 Floors Luxury Res Bldgs (2 Towers)",
    client: "Oberoi Relaty",
    sourceServices: "Plumbing Works",
    status: "COMPLETED",
    featured: true,
    verificationNotes:
      "The source profile spells the client 'Oberoi Relaty'. The listing is retained as supplied and flagged for EEPL review; it may refer to Oberoi Realty Ltd.",
  },
  {
    slug: "puravankara-bangalore",
    name: "Puravankara",
    location: "Bangalore",
    projectType: "Land Development",
    client: "Puravankara",
    sourceServices: "External Services",
    status: "COMPLETED",
    verificationNotes:
      "The source lists 'External Services' and includes a trailing comma after the client name. No specific EEPL service line has been assigned to this record; EEPL should confirm the scope.",
  },
];

const ongoingProjects: ProjectSeed[] = [
  {
    slug: "tower-4-piramal-revanta",
    name: "Tower 4, Piramal Revanta",
    location: "Mumbai",
    projectType: "B+G+43 Floors Residential Building",
    client: "Piramal Developers",
    sourceServices: "Fire Fighting Works",
    status: "ONGOING",
  },
  {
    slug: "lodha-w24-w25-thane",
    name: "Lodha W24 & W25",
    location: "Thane",
    projectType: "G+39 Floors (2 Towers)",
    client: "Lodha Developers",
    sourceServices: "Plumbing & Firefighting works",
    status: "ONGOING",
  },
  {
    slug: "siddharth-hospital-goregaon",
    name: "Siddharth Hospital",
    location: "Goregaon, Mumbai",
    projectType: "Hospital Building",
    client: "Avighna/BMC",
    sourceServices: "Plumbing Works",
    status: "ONGOING",
  },
  {
    slug: "bren-bangalore",
    name: "Bren",
    location: "Bangalore",
    projectType: "Residential & Office Building",
    client: "Bren Corp",
    sourceServices: "Plumbing Works",
    status: "ONGOING",
  },
  {
    slug: "endress-hauser-thane",
    name: "Endress + Hauser",
    location: "Thane",
    projectType: "Office and Facility Building",
    client: "Endress+Hauser",
    sourceServices: "Plumbing & Firefighting works",
    status: "ONGOING",
  },
  {
    slug: "chm-college-mumbai",
    name: "CHM College",
    location: "Mumbai",
    projectType: "Institutional Building",
    client: "Hiranandani",
    sourceServices: "Plumbing & Firefighting works",
    status: "ONGOING",
  },
  {
    slug: "tvs-motors-hosur",
    name: "TVS Motors",
    location: "Hosur",
    projectType: "Infra Works",
    client: "TVS",
    sourceServices: "Plumbing works",
    status: "ONGOING",
  },
  {
    slug: "belleza-resort-goa",
    name: "Belleza Resort",
    location: "Goa",
    projectType: "Resort",
    client: "Bellaza",
    sourceServices: "Plumbing works",
    status: "ONGOING",
    verificationNotes:
      "The source profile spells the client 'Bellaza'. Retained as supplied and flagged for EEPL review.",
  },
  {
    slug: "ngo-housing-amaravati",
    name: "NGO Housing",
    location: "Amaravati, AP",
    projectType: "Residential Building",
    client: "L&T/APCRDA",
    sourceServices: "Plumbing works",
    status: "ONGOING",
  },
  {
    slug: "fortune-city-hiranandani-mumbai",
    name: "Fortune city Hiranandani",
    location: "Mumbai",
    projectType: "Residential Building (G+38 Floors)",
    client: "Hiranandani",
    sourceServices: "Plumbing works",
    status: "ONGOING",
  },
  {
    slug: "itc-bhadrachalam",
    name: "ITC",
    location: "Bhadrachalam, Telangana",
    projectType: "Residential Building",
    client: "Amaraja/ITC",
    sourceServices: "Plumbing & Firefighting works",
    status: "ONGOING",
  },
  {
    slug: "mumbai-ahmedabad-high-speed-rail-c3",
    name: "Mumbai Ahmedabad High Speed Rail (C3)",
    projectType: "Infra Works",
    client: "L&T/NHSRCL",
    sourceServices: "Plumbing works",
    status: "ONGOING",
  },
];

const clients = [
  "Lodha Developers",
  "Oberoi Realty Ltd",
  "Reliance Industries",
  "Shapoorji & Pallonji",
  "Hiranandani Realty",
  "Piramal Developers",
  "Larsen & Toubro",
  "Endress + Hauser",
  "Kolte Patil",
  "Brihanmumbai Municipal Corporation",
  "ITC Ltd - PSPD",
];

const team = [
  {
    name: "Pramoth Sivaraman",
    role: null,
    bio: "A Mechanical Engineer by profession, with more than 25 years of experience in Indian and international companies involved in design, engineering and installation of plumbing, fire protection and mechanical services for prestigious hotel, commercial and residential projects.",
    sortOrder: 1,
  },
  {
    name: "Adalapuram Sivaiah",
    role: null,
    bio: "A Civil Engineer by profession, Mr. Adalapuram Sivaiah has 25 years of experience in design, planning and execution of plumbing, fire fighting and fire alarm works, having completed various prestigious projects across India.",
    sortOrder: 2,
  },
  {
    name: "Earath Unnikrishnan",
    role: null,
    bio: "An engineering procurement professional with 30 years' experience at leading contracting companies in the Middle East. He was heading the procurement division of M/s MMG, described in the profile as a leading engineering contracting company in Saudi Arabia.",
    sortOrder: 3,
  },
];

const metrics = [
  {
    label: "Years of collective management experience",
    value: "75+",
    note: "Across India and the Middle East, in design, engineering and procurement.",
    sortOrder: 1,
  },
  {
    label: "Technical staff",
    value: "40+",
    note: "Engineers, senior supervisors and technicians with experience at MEP contracting companies in India and the Middle East.",
    sortOrder: 2,
  },
  {
    label: "Workmen across projects",
    value: "150+",
    note: "Of whom 30 are in-house workers.",
    sortOrder: 3,
  },
  {
    label: "In-house shop-drawing design facility",
    value: "In-house",
    note: "A design facility for the preparation of shop drawings.",
    sortOrder: 4,
  },
];

const accomplishments = [
  {
    title: "Safe Plumbing Contractor of the Year",
    description:
      "Recognition received for 2016–17 and 2017–18 from Lodha Developers, described in the profile as a leading builder in India.",
    year: "2016–17, 2017–18",
    sortOrder: 1,
  },
  {
    title: "100 million Safe Man Hours",
    description:
      "Recognition received from Reliance Industries for achieving 100 million safe man hours on the Jio World Centre project.",
    year: null,
    sortOrder: 2,
  },
  {
    title: "4 towers of 28 floors and 3 towers of 18 floors",
    description:
      "Completion of plumbing works for four towers of 28 floors and three towers of 18 floors in a span of 12 months.",
    year: null,
    sortOrder: 3,
  },
  {
    title: "World Towers — 79 floors, 2 towers",
    description:
      "Completed plumbing works for World Towers, described in the profile as a high-end luxury project.",
    year: null,
    sortOrder: 4,
  },
  {
    title: "Maharashtra Fire Services approved Fire Fighting Contractor",
    description:
      "Recorded in the company profile as an approved Fire Fighting Contractor under Maharashtra Fire Services.",
    year: null,
    sortOrder: 5,
  },
];

const pageContent = [
  {
    key: "home.intro",
    title: "Home introduction",
    body: "Elements Electromech Pvt. Ltd. (EEPL) is an MEP contracting company incorporated by like-minded professionals with a strong desire and vision to create an industry-leading MEP organisation that will enhance the methodologies and systems of the existing construction standards.",
  },
  {
    key: "about.intro",
    title: "About EEPL",
    body: `Elements Electromech Pvt. Ltd. (EEPL) is incorporated by like-minded professionals with a strong desire and vision to create an industry-leading MEP organisation that will enhance the methodologies and systems of the existing construction standards.

EEPL is supported by a consolidated team of specialised, dedicated engineers and a committed management with collective experience of over 75 years in India and the Middle East countries in various aspects of design, engineering and procurement.

We provide professional, client-focused sustainable solutions to plumbing, fire protection, fire alarm, voice evacuation and swimming pool works. We go the extra mile in delivering our commitments to complete the project within the target date, in full compliance with the contract requirements. We emphasise our commitment to health and safety regulations and to implementing such policies in our projects. With stringent QA/QC system procedures and instructions, we ensure that all activities are performed in accordance with the specified requirements.`,
  },
  {
    key: "about.projectManagement",
    title: "Project management team",
    body: `We have an experienced team of senior managers and coordinators to ensure that the works are carried out as per the schedule and the clients'/projects' requirements. A full-fledged procurement team plans for the needs of the company and its projects ahead of time for effective resource management. We have an in-house design facility for the preparation of shop drawings.

More than 40 technical staff, including engineers, senior supervisors and technicians, have worked with leading MEP contracting companies in India and Middle Eastern countries. More than 150 workmen are working across projects, of which 30 are in-house workers.`,
  },
  {
    key: "vision",
    title: "Vision",
    body: "Our Vision is to become a leading PHE and Firefighting Contracting company in India, driven by sustainable growth with a serious commitment towards Safety, Quality and Customer Satisfaction.",
  },
  {
    key: "mission",
    title: "Mission",
    body: `To ensure the longevity of our company through repeat and referral business achieved by customer satisfaction in all areas including Quality, timeliness, and service-minded attitudes.

To maintain the highest levels of professionalism, integrity and fairness in our relationships with our suppliers, subcontractors, professional associates and customers.`,
  },
  {
    key: "hse.intro",
    title: "HSE policy introduction",
    body: "We, at Elements Electromech Pvt. Ltd., are committed to protect the health and safety of all employees and workplace and sustainability of the environment. We shall strive for continual improvement and the adoption of international codes and standards where practicable. In order to achieve the commitments, we will strive to:",
  },
  {
    key: "quality.intro",
    title: "Quality policy introduction",
    body: "Elements Electromech Pvt. Ltd. (EEPL) recognises that in today's competitive market place, an effective quality system is essential when providing quality cost-effective services to our clients. Management is totally committed to providing contracting services that comply fully with the specifications and local authority's requirements.",
  },
  {
    key: "clients.note",
    title: "Clients page note",
    body: "Names are reproduced from the 'Major Clients / Consultants' slide of the company profile dated 6 November 2026. They are shown for information only and do not imply endorsement, a current contract or a testimonial.",
  },
  {
    key: "projects.note",
    title: "Projects page note",
    body: "Project records are taken from the company profile dated 6 November 2026. 'Ongoing' statuses reflect that date and have not been confirmed as current. Client names are shown as listed in the source and do not imply endorsement.",
  },
  {
    key: "accomplishments.note",
    title: "Accomplishments page note",
    body: "These recognitions and milestones are reproduced from the company profile dated 6 November 2026 and remain subject to company verification. No certificate graphics have been created.",
  },
  {
    key: "contact.intro",
    title: "Contact page introduction",
    body: "Tell us about your project, its location and the MEP services you are considering. Your enquiry is stored securely and reviewed by the EEPL team.",
  },
  {
    key: "contact.note",
    title: "Contact page notice",
    body: "EEPL's verified phone number, email address and office address have not been supplied for publication. Please submit the enquiry form and the team will respond using the details you provide. The profile names Mumbai and Bengaluru as locations only; no street address is published.",
  },
  {
    key: "privacy.body",
    title: "Privacy notice",
    body: `This notice explains how Elements Electromech Pvt. Ltd. (EEPL) handles information submitted through the enquiry form on this website. It is a working draft prepared for the website and must be reviewed by EEPL's legal advisers before launch.

What we collect: your name, work email address, optional company, phone number and project/location details, the enquiry type, your message and the time you gave consent. We also process limited technical information needed to protect the form from abuse.

Why we collect it: to respond to your enquiry, understand the project you are asking about, and keep a record of business correspondence. We do not sell personal information.

How long we keep it: enquiry records are retained for as long as needed to handle the enquiry and maintain business records, then deleted or anonymised in line with EEPL's retention policy.

Who can see it: authorised EEPL staff through the password-protected administration area. Email notifications may be delivered through a configured service provider. Public visitors cannot access enquiry records.

Your choices: you can ask EEPL to access, correct or delete your enquiry data, subject to legal and contractual obligations, by replying to the team using the contact details you provided.

Security: access is restricted by authentication, server-side validation and rate limiting. No online transmission is completely secure, so please do not send confidential or sensitive personal information through the form.

Status: draft copy for company and legal review. It is not legal advice and has not been reviewed for every jurisdiction in which EEPL operates.`,
  },
];

const hseCommitments = [
  "Integrate HSE requirements into the business planning and provide adequate resources.",
  "Ensure that our entire execution plan complies with applicable health, safety and environment standards and regulations.",
  "Promote HSE culture and awareness among employees and contractors.",
  "Provide HSE training to equip our employees at all levels with the knowledge, skills and attitude to achieve high standards.",
  "Identify hazards and implement the appropriate control measures to protect all personnel involved in the activities.",
  "Monitor and conduct regular reviews to ensure our HSE policies and controls are effectively implemented in all our projects.",
  "All employees of the company shall be obliged to implement and comply with the HSE policies.",
];

const qualityCommitments = [
  "Management is totally committed to providing contracting services that comply fully with the specifications and local authority's requirements.",
  "Our Project Quality Assurance and Control Plan is prepared in a manner that strives to comply with the latest standards that establish the requirements for an ISO-compliant management system.",
  "It is the policy of EEPL to adhere strictly to this quality control programme and to ensure that this programme and the requirements of our clients are met in all our projects.",
  "The ultimate objective of the Project Quality and Assurance Plan is to comply fully, if not exceed, the quality standards established by the International Organization for Standards.",
];

const settings = [
  ["org.legalName", "Elements Electromech Pvt. Ltd."],
  ["org.shortName", "EEPL"],
  ["org.sourceDate", "2026-11-06"],
  ["org.sourceLabel", SOURCE_NOTE],
  ["org.profileLocations", "Mumbai; Bengaluru"],
  ["contact.email", ""],
  ["contact.phone", ""],
  ["contact.address", ""],
  ["contact.responseNote", "The team will respond using the details you submit. No public phone, email or street address is published until EEPL supplies verified information."],
  ["contact.responseTime", "Enquiries are reviewed during business hours."],
] as const;

const mediaSeeds = [
  {
    file: "world-one-and-world-view.jpg",
    alt: "Three tall curved residential towers photographed from street level, captioned 'World One & World View, Mumbai' in the company profile.",
    width: 500,
    height: 650,
    size: 164538,
  },
  {
    file: "lodha-amara.jpg",
    alt: "A cluster of high-rise residential towers against a blue sky, captioned 'Lodha Amara, Mumbai' in the company profile.",
    width: 826,
    height: 475,
    size: 198219,
  },
  {
    file: "mid-valley-city.jpg",
    alt: "High-rise residential buildings lit at dusk around a landscaped courtyard, captioned 'Mid-valley City – Guntur, AP' in the company profile.",
    width: 531,
    height: 385,
    size: 97412,
  },
  {
    file: "enigma-oberoi.jpg",
    alt: "Architectural rendering of two slender residential towers at sunset, captioned 'Enigma Oberoi, Mumbai' in the company profile.",
    width: 231,
    height: 218,
    size: 8471,
  },
  {
    file: "pixie-dust-resort.jpg",
    alt: "A resort swimming pool with loungers at dusk, captioned 'Pixie Dust Resort, Chennai' in the company profile.",
    width: 507,
    height: 180,
    size: 42279,
  },
  {
    file: "ford-centre.jpg",
    alt: "A lit office campus at night with a blue oval sign, captioned 'Ford Centre, Chennai' in the company profile.",
    width: 495,
    height: 250,
    size: 56197,
  },
  {
    file: "kaynes-mysore.jpg",
    alt: "A long industrial building with red and grey cladding, captioned 'Kaynes, Mysore' in the company profile.",
    width: 660,
    height: 355,
    size: 100989,
  },
  {
    file: "piramal-revanta.jpg",
    alt: "Architectural rendering of two tall residential towers, captioned 'Revanta Piramal, Mumbai' in the company profile.",
    width: 437,
    height: 646,
    size: 189454,
  },
  {
    file: "bren-soho.jpg",
    alt: "Architectural rendering of low-rise office buildings with the BREN name, captioned 'BREN SOHO, Bangalore' in the company profile.",
    width: 709,
    height: 342,
    size: 476211,
  },
  {
    file: "raheja-commerzone.jpg",
    alt: "A modern office building with a glass facade and palm trees, captioned 'Raheja Commerzone, Chennai' in the company profile.",
    width: 566,
    height: 364,
    size: 106373,
  },
  {
    file: "lodha-supremus.jpg",
    alt: "An office building with LODHA signage, captioned 'Lodha Supremus, Mumbai' in the company profile.",
    width: 893,
    height: 474,
    size: 195564,
  },
  {
    file: "lodha-school.jpg",
    alt: "A contemporary mid-rise building with a glass frontage, captioned 'Lodha School, Mumbai' in the company profile.",
    width: 893,
    height: 440,
    size: 160380,
  },
  {
    file: "naval-officers-quarters.jpg",
    alt: "A mid-rise residential block with landscaped grounds, captioned 'Naval Officers Qtrs, Karwar' in the company profile.",
    width: 259,
    height: 194,
    size: 11265,
  },
];

const mediaAttachments: Record<string, Array<{ projectSlug: string; caption: string }>> = {
  "world-one-and-world-view.jpg": [
    { projectSlug: "lodha-world-one-mumbai", caption: "World One & World View, Mumbai" },
    { projectSlug: "world-view-mumbai", caption: "World One & World View, Mumbai" },
  ],
  "lodha-amara.jpg": [{ projectSlug: "lodha-amara-thane", caption: "Lodha Amara, Mumbai" }],
  "mid-valley-city.jpg": [
    { projectSlug: "midvalley-city-guntur", caption: "Mid-valley City – Guntur, AP" },
  ],
  "enigma-oberoi.jpg": [{ projectSlug: "enigma-mulund", caption: "Enigma Oberoi, Mumbai" }],
  "pixie-dust-resort.jpg": [
    { projectSlug: "pixie-dust-resort-chennai", caption: "Pixie Dust Resort, Chennai" },
  ],
  "ford-centre.jpg": [
    { projectSlug: "ford-research-center-chennai", caption: "Ford Centre, Chennai" },
  ],
  "piramal-revanta.jpg": [
    { projectSlug: "tower-4-piramal-revanta", caption: "Revanta Piramal, Mumbai" },
  ],
  "bren-soho.jpg": [{ projectSlug: "bren-bangalore", caption: "BREN SOHO, Bangalore" }],
};

function serviceSlugsFor(sourceServices: string) {
  const normalized = sourceServices.toLowerCase();
  const slugs: string[] = [];
  if (normalized.includes("plumbing") || normalized.includes("external services")) {
    if (normalized.includes("plumbing")) slugs.push("plumbing-phe");
  }
  if (normalized.includes("fire fighting") || normalized.includes("firefighting")) {
    slugs.push("fire-protection");
  }
  return [...new Set(slugs)];
}

async function ensureService(seed: (typeof services)[number]) {
  const existing = await prisma.service.findUnique({ where: { slug: seed.slug } });
  if (existing) return existing;
  return prisma.service.create({
    data: {
      slug: seed.slug,
      name: seed.name,
      summary: seed.summary,
      body: seed.body,
      sortOrder: seed.sortOrder,
      published: true,
    },
  });
}

async function ensureProjects() {
  const all = [
    ...completedProjects.map((project, index) => ({ ...project, index })),
    ...ongoingProjects.map((project, index) => ({
      ...project,
      index: completedProjects.length + index,
    })),
  ];

  for (const seed of all) {
    const existing = await prisma.project.findUnique({ where: { slug: seed.slug } });
    if (existing) continue;

    const serviceRecords = await prisma.service.findMany({
      where: { slug: { in: serviceSlugsFor(seed.sourceServices) } },
      select: { id: true, slug: true },
    });

    await prisma.project.create({
      data: {
        slug: seed.slug,
        name: seed.name,
        location: seed.location ?? null,
        projectType: seed.projectType,
        clientName: seed.client ?? null,
        sourceServices: seed.sourceServices,
        status: seed.status,
        featured: Boolean(seed.featured),
        published: true,
        sourceDate: SOURCE_DATE,
        verificationStatus: seed.status === "ONGOING" ? "NEEDS_REVIEW" : "SOURCE_ONLY",
        verificationNotes:
          seed.verificationNotes ??
          (seed.status === "ONGOING"
            ? `Listed as ongoing in the ${SOURCE_NOTE}. Current status has not been confirmed.`
            : `Listed as completed in the ${SOURCE_NOTE}; not independently verified.`),
        sortOrder: seed.index,
        services: {
          create: serviceRecords.map((service, order) => ({
            serviceId: service.id,
            sortOrder: order,
          })),
        },
      },
    });
  }
}

async function ensureMedia() {
  for (const seed of mediaSeeds) {
    const storageKey = `seed/projects/${seed.file}`;
    const existing = await prisma.mediaAsset.findUnique({ where: { storageKey } });
    const asset =
      existing ??
      (await prisma.mediaAsset.create({
        data: {
          storageKey,
          url: `/media/projects/${seed.file}`,
          mimeType: seed.file.endsWith(".png") ? "image/png" : "image/jpeg",
          size: seed.size,
          width: seed.width,
          height: seed.height,
          alt: seed.alt,
        },
      }));

    const attachments = mediaAttachments[seed.file] ?? [];
    for (const attachment of attachments) {
      const project = await prisma.project.findUnique({
        where: { slug: attachment.projectSlug },
        select: { id: true },
      });
      if (!project) continue;
      await prisma.projectMedia.upsert({
        where: {
          projectId_mediaId: { projectId: project.id, mediaId: asset.id },
        },
        create: {
          projectId: project.id,
          mediaId: asset.id,
          caption: attachment.caption,
          sortOrder: 0,
        },
        update: {},
      });
    }
  }
}

const roleSeeds = [
  {
    key: "SUPER_ADMIN",
    name: "Super Admin",
    description: "Unrestricted access, including users and system settings.",
    permissions: [
      "dashboard.view", "pages.manage", "pages.publish", "projects.manage",
      "projects.publish", "services.manage", "company.manage", "clients.manage",
      "media.manage", "inquiries.manage", "inquiries.export", "settings.manage",
      "navigation.manage", "users.manage", "reports.view", "audit.view",
    ],
  },
  {
    key: "ADMIN",
    name: "Administrator",
    description: "Manages website content and operational modules.",
    permissions: [
      "dashboard.view", "pages.manage", "pages.publish", "projects.manage",
      "projects.publish", "services.manage", "company.manage", "clients.manage",
      "media.manage", "inquiries.manage", "inquiries.export", "settings.manage",
      "navigation.manage", "reports.view", "audit.view",
    ],
  },
  {
    key: "CONTENT_EDITOR",
    name: "Content Editor",
    description: "Creates and edits content without system or account access.",
    permissions: [
      "dashboard.view", "pages.manage", "projects.manage", "services.manage",
      "company.manage", "clients.manage", "media.manage",
    ],
  },
  {
    key: "PROJECT_MANAGER",
    name: "Project Manager",
    description: "Manages projects, galleries and project media.",
    permissions: ["dashboard.view", "projects.manage", "projects.publish", "media.manage"],
  },
  {
    key: "INQUIRY_MANAGER",
    name: "Inquiry Manager",
    description: "Manages enquiries, follow-ups and exports.",
    permissions: ["dashboard.view", "inquiries.manage", "inquiries.export", "reports.view"],
  },
  {
    key: "VIEWER",
    name: "Viewer",
    description: "Read-only dashboard and reports access.",
    permissions: ["dashboard.view", "reports.view"],
  },
];

const headerNavSeed = [
  ["About", "/about"],
  ["Services", "/services"],
  ["Projects", "/projects"],
  ["HSE", "/hse"],
  ["Quality", "/quality"],
  ["Clients", "/clients"],
  ["Accomplishments", "/accomplishments"],
] as const;

const footerNavSeed = [
  ["About EEPL", "/about"],
  ["Services", "/services"],
  ["Project catalogue", "/projects"],
  ["HSE policy", "/hse"],
  ["Quality policy", "/quality"],
  ["Clients & consultants", "/clients"],
  ["Accomplishments", "/accomplishments"],
  ["Contact & enquiries", "/contact"],
  ["Privacy notice", "/privacy"],
] as const;

function homeSections() {
  return [
    {
      type: "HERO",
      label: "Homepage hero",
      settings: {
        eyebrow: "EEPL · MEP contracting · Mumbai · Bengaluru",
        title: "The engineering behind buildings that work.",
        intro:
          "Elements Electromech Pvt. Ltd. (EEPL) is an MEP contracting company incorporated by like-minded professionals with a strong desire and vision to create an industry-leading MEP organisation that will enhance the methodologies and systems of the existing construction standards.",
        imageUrl: "",
        imageAlt: "",
        imageCaption: "From the project photo pages",
        primaryLabel: "Discuss a project",
        primaryHref: "/contact",
        secondaryLabel: "Explore the project catalogue",
        secondaryHref: "/projects",
        align: "left",
        overlay: 55,
        showSourceNote: true,
      },
    },
    {
      type: "STATISTICS",
      label: "Company figures",
      settings: {
        eyebrow: "The company at a glance",
        title: "",
        intro: "",
        limit: 4,
        variant: "light",
      },
    },
    {
      type: "SERVICES",
      label: "Service lines",
      settings: {
        eyebrow: "Service lines",
        title: "Five disciplines, kept distinct.",
        intro:
          "EEPL's profile names plumbing/PHE, fire protection/fire fighting, fire alarm, voice evacuation and swimming pool works. Each project below states only the services supplied in the source.",
        limit: 6,
      },
    },
    {
      type: "PROJECTS",
      label: "Selected projects",
      settings: {
        eyebrow: "Selected projects",
        title: "Work across residential, commercial and institutional sites.",
        intro:
          "A database-driven selection from the profile's completed and ongoing lists. Status is source-dated and marked accordingly.",
        limit: 3,
        featuredOnly: true,
      },
    },
    {
      type: "ABOUT",
      label: "About EEPL",
      settings: {
        eyebrow: "About EEPL",
        title: "Built around disciplined delivery.",
        intro: "",
        body: "",
        imageUrl: "",
        imageAlt: "",
        imageSide: "right",
        quote: "",
        quoteAttribution: "Vision",
        buttonLabel: "More about the company",
        buttonHref: "/about",
      },
    },
    {
      type: "POLICIES",
      label: "HSE & quality commitments",
      settings: {
        eyebrow: "HSE & quality",
        title: "Commitments that govern the work.",
        intro:
          "Policy statements are reproduced from the company profile. They describe commitments and goals — not third-party certification.",
        limit: 3,
        variant: "dark",
      },
    },
    {
      type: "CLIENTS",
      label: "Clients & associations",
      settings: {
        eyebrow: "OUR CLIENTS & ASSOCIATIONS",
        title: "Trusted Relationships. Stronger Engineering.",
        intro:
          "Names from the company profile. Inclusion does not imply endorsement, a current contract or a testimonial.",
        note: "",
        limit: 30,
        showAction: true,
      },
    },
    {
      type: "CTA",
      label: "Contact call to action",
      settings: {
        eyebrow: "Project enquiries",
        title: "Have a project with MEP scope?",
        intro:
          "Share the location, project type and services you are considering. The team will respond using the details you provide.",
        primaryLabel: "Start an enquiry",
        primaryHref: "/contact",
        variant: "orange",
      },
    },
  ];
}

async function ensureCms() {
  for (const role of roleSeeds) {
    const existing = await prisma.role.findUnique({ where: { key: role.key } });
    if (existing) {
      // Never overwrite permissions configured by an administrator on reseed.
      await prisma.role.update({
        where: { key: role.key },
        data: { name: role.name, description: role.description, isSystem: true },
      });
    } else {
      await prisma.role.create({
        data: {
          key: role.key,
          name: role.name,
          description: role.description,
          permissions: JSON.stringify(role.permissions),
          isSystem: true,
        },
      });
    }
  }

  if ((await prisma.navigationItem.count()) === 0) {
    await prisma.navigationItem.createMany({
      data: headerNavSeed.map(([label, href], index) => ({
        menu: "HEADER",
        label,
        href,
        sortOrder: index + 1,
        visible: true,
      })),
    });
    await prisma.navigationItem.createMany({
      data: footerNavSeed.map(([label, href], index) => ({
        menu: "FOOTER",
        label,
        href,
        sortOrder: index + 1,
        visible: true,
      })),
    });
  }

  const home = await prisma.page.findFirst({ where: { isHome: true } });
  if (!home) {
    const existing = await prisma.page.findUnique({ where: { slug: "home" } });
    if (existing) {
      await prisma.page.update({ where: { id: existing.id }, data: { isHome: true } });
    } else {
      await prisma.page.create({
        data: {
          title: "Home",
          slug: "home",
          status: "PUBLISHED",
          isHome: true,
          publishedAt: SOURCE_DATE,
          excerpt: "EEPL is an MEP contracting company delivering plumbing, fire protection and fire alarm works.",
          seoTitle: "MEP contracting — plumbing, fire protection and fire alarm",
          seoDescription: "Elements Electromech Pvt. Ltd. delivers plumbing, fire protection, fire alarm and associated MEP contracting works.",
          sections: {
            create: homeSections().map((section, index) => ({
              type: section.type,
              label: section.label,
              sortOrder: index,
              visible: true,
              settings: JSON.stringify(section.settings),
            })),
          },
        },
      });
    }
  }
}

async function main() {
  // Verify the profile and brand assets shipped with the project.
  for (const asset of [
    "public/brand/elements-logo.jpg",
    "public/media/projects/lodha-amara.jpg",
  ]) {
    readFileSync(path.join(process.cwd(), asset));
  }

  for (const service of services) {
    await ensureService(service);
  }

  await ensureProjects();

  for (const name of clients) {
    const existing = await prisma.client.findFirst({ where: { name } });
    if (!existing) {
      await prisma.client.create({
        data: {
          name,
          visible: true,
          sortOrder: clients.indexOf(name) + 1,
          sourceNotes: `Listed under Major Clients / Consultants in the ${SOURCE_NOTE}. No endorsement is implied.`,
        },
      });
    }
  }

  for (const member of team) {
    const existing = await prisma.teamMember.findFirst({ where: { name: member.name } });
    if (!existing) {
      await prisma.teamMember.create({ data: { ...member, published: true } });
    }
  }

  for (const metric of metrics) {
    const existing = await prisma.companyMetric.findFirst({
      where: { label: metric.label },
    });
    if (!existing) {
      await prisma.companyMetric.create({
        data: { ...metric, sourceDate: SOURCE_DATE, published: true },
      });
    }
  }

  for (const accomplishment of accomplishments) {
    const existing = await prisma.accomplishment.findFirst({
      where: { title: accomplishment.title },
    });
    if (!existing) {
      await prisma.accomplishment.create({
        data: {
          ...accomplishment,
          published: true,
          verificationStatus: "SOURCE_ONLY",
          verificationNotes: `Reproduced from the ${SOURCE_NOTE}. Company verification pending.`,
        },
      });
    }
  }

  for (const section of pageContent) {
    const existing = await prisma.pageContent.findUnique({ where: { key: section.key } });
    if (!existing) {
      await prisma.pageContent.create({
        data: { ...section, published: true },
      });
    }
  }

  for (const text of hseCommitments) {
    const existing = await prisma.policyCommitment.findFirst({
      where: { policy: "HSE", text },
    });
    if (!existing) {
      await prisma.policyCommitment.create({
        data: {
          policy: "HSE",
          text,
          sortOrder: hseCommitments.indexOf(text) + 1,
          published: true,
        },
      });
    }
  }

  for (const text of qualityCommitments) {
    const existing = await prisma.policyCommitment.findFirst({
      where: { policy: "QUALITY", text },
    });
    if (!existing) {
      await prisma.policyCommitment.create({
        data: {
          policy: "QUALITY",
          text,
          sortOrder: qualityCommitments.indexOf(text) + 1,
          published: true,
        },
      });
    }
  }

  for (const [key, value] of settings) {
    const existing = await prisma.siteSetting.findUnique({ where: { key } });
    if (!existing) {
      await prisma.siteSetting.create({ data: { key, value } });
    }
  }

  await ensureMedia();
  await ensureCms();

  const [projectCount, serviceCount, mediaCount] = await Promise.all([
    prisma.project.count(),
    prisma.service.count(),
    prisma.mediaAsset.count(),
  ]);
  console.log(
    `Seed complete: ${projectCount} projects, ${serviceCount} services, ${mediaCount} media assets.`,
  );
  console.log("No admin account is created by the seed. Run npm run admin:create.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
