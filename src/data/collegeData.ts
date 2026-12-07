export type PageId = 'home' | 'about' | 'courses' | 'faculties' | 'academics' | 'contact' | 'admin';

export interface FacultyMember {
  id: string;
  name: string;
  designation: string;
  department: string;
  qualification: string;
  experience: string;
  experienceYears: number;
  photo: string;
  pdfUrl: string;
  pdfLabel: string;
  htmlProfileUrl?: string;
  ncismVerified: boolean;
  displayOrder?: number;
}

export interface DepartmentRecord {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  displayOrder?: number;
}

export interface AcademicSettingsRecord {
  institutionId: string;
  trustName: string;
  affiliation: string;
  academicSession: string;
  intakeCapacity: string;
  hospitalBeds: string;
  masterStaffPdfUrl: string;
  academicNotice: string;
}

export type AcademicDocumentCategory =
  | 'NCISM Disclosure'
  | 'Academic Calendar'
  | 'Curriculum'
  | 'Hospital & Clinical'
  | 'Admissions'
  | 'Circular';

export interface AcademicDocumentRecord {
  id: string;
  title: string;
  category: AcademicDocumentCategory;
  documentUrl: string;
  publishedDate: string;
  notes?: string;
}

export interface CourseProgram {
  id: string;
  code: string;
  category: string;
  title: string;
  duration: string;
  eligibility: string;
  image: string;
  summary: string;
  highlights: string[];
  departments: string[];
}

export interface DeskQuote {
  id: string;
  name: string;
  role: string;
  photo: string;
  quote: string;
}

export const ASSETS = {
  logoDach: '/assets/aistudio/dach_7f65ff8e.png',
  logoDaliaCampus: '/assets/aistudio/daliacampus3_1852e2d1.png',
  logoDaliaCampusAlt: '/assets/aistudio/daliacampus2_7a9d8908.png',
  favicon: '/assets/aistudio/favicon_d34a2ea7.png',
  heroParchment: '/assets/aistudio/hero-bg_623a1efb.jpg',
  campusAerial: '/assets/aistudio/hero-bg1_99c8978c.jpg',
  campusBuilding: '/assets/aistudio/hero-bg2_d7d44c28.jpg',
  chairmanPortrait: '/assets/aistudio/member-01_6bb4ab5a.jpg',
  chairmanCutout: '/assets/aistudio/member-03_7d70a736.png',
  mandelaPortrait: '/assets/aistudio/mandela_0c178f99.jpg',
  course1: '/assets/aistudio/course-1_d3297228.jpg',
  course2: '/assets/aistudio/course-2_94977fa3.jpg',
  course3: '/assets/aistudio/course-3_3d04e292.jpg',
  visionMissionGraphic: '/assets/aistudio/visionmission_83bb6733.png',
  masterStaffPdf: '/assets/aistudio/College_Teaching_Staff_Details_05ca7fad.pdf',
};

export const COLLEGE_INFO = {
  name: 'Dalia Ayurved College & Hospital',
  shortName: 'DAC&H',
  trustName: 'Shri Dalia Education Foundation Trust',
  campusName: 'Dalia Campus',
  campusUrl: 'https://daliacampus.in',
  institutionId: 'AYU0850',
  addressLine1: 'Dalia Campus,',
  addressLine2: 'NH8, Kanera, Gujarat 387540',
  fullAddress: 'Dalia Campus, NH8, Kanera, Gujarat 387540',
  phone: '+91 81540 11000',
  email: 'info@dac.edu.in',
  mapEmbedUrl:
    'https://maps.google.com/maps?width=600&height=400&hl=en&q=dalia%20ayurved&t=&z=16&ie=UTF8&iwloc=B&output=embed',
  welcomeExcerpt:
    'This harmony has to be preserved for a person to be healthy and requires some basic factors like proper diet, proper balance of mental and physical rest and activity, adaptations to changes in the environment etc.',
};

export const DESK_QUOTES: DeskQuote[] = [
  {
    id: 'chairman',
    name: 'Yogeshkumar N. Patel',
    role: 'Chairman, Shri Dalia Education Foundation Trust',
    photo: ASSETS.chairmanPortrait,
    quote:
      'Our Institutes of higher learning have the major goal of enabling the learners to grab their present learning and embrace the uncertain future with confidence, enthusiasm, commitment and dynamic energy overflowing with impressive ideas.',
  },
  {
    id: 'mandela',
    name: 'Nelson Mandela',
    role: 'Former President of South Africa',
    photo: ASSETS.mandelaPortrait,
    quote: 'Education is the most powerful weapon which you can use to change the world.',
  },
];

export const COURSES: CourseProgram[] = [
  {
    id: 'bams-undergraduate',
    code: 'Program 01',
    category: 'Undergraduate Degree · NCISM Affiliated',
    title: 'B.A.M.S. (Bachelor of Ayurvedic Medicine & Surgery)',
    duration: '5.5 Years (4.5 Years Academic + 1 Year Internship)',
    eligibility: '10+2 (Physics, Chemistry, Biology) with NEET-UG Qualification',
    image: ASSETS.course1,
    summary:
      'A comprehensive professional degree uniting classical Ayurvedic medicinal science, Dravyaguna pharmacology, anatomy, physiology, and hands-on hospital training.',
    highlights: [
      'Structured across First, Second, and Final Professional terms under NCISM norms',
      'Direct clinical rotations at the attached Dalia Ayurved Hospital',
      'Botanical pharmacology and medicinal preparation laboratories',
      'One-year compulsory rotatory clinical internship across core specialties',
    ],
    departments: ['Dravyaguna', 'Samhita & Siddhant', 'Rachana Sharir', 'Kriya Sharir'],
  },
  {
    id: 'samhita-siddhanta',
    code: 'Program 02',
    category: 'Classical Foundations & Sanskrit',
    title: 'Samhita, Siddhanta & Ayurvedic Literary Studies',
    duration: 'Core Academic Curriculum · All Professional Phases',
    eligibility: 'Integrated within B.A.M.S. & Scholarly Mentorship',
    image: ASSETS.course2,
    summary:
      'Deep textual and philosophical grounding in classical treatises including Charaka Samhita, Sushruta Samhita, Ashtanga Hridaya, and Sanskrit comprehension.',
    highlights: [
      'Guided Sanskrit instruction tailored to original Ayurvedic compendia',
      'Comparative study of Padartha Vigyana and Ayurveda Itihas',
      'Seminar mentorship by senior Professors and Vaidyas',
      'Research methodology bridging classical principles with contemporary science',
    ],
    departments: ['Samhita & Siddhant'],
  },
  {
    id: 'clinical-panchakarma',
    code: 'Program 03',
    category: 'Hospital Care & Holistic Practice',
    title: 'Clinical Ayurveda, Sharir Sciences & Panchakarma',
    duration: 'Hospital & Laboratory Practical Training',
    eligibility: 'Clinical Track · Outpatient & Inpatient Care',
    image: ASSETS.course3,
    summary:
      'Applied clinical training in Rachana Sharir (anatomy), Kriya Sharir (physiology), personalized Prakriti assessment, Panchakarma therapies, and rural community outreach.',
    highlights: [
      'Modern dissection, anatomical models, and physiology laboratories',
      'Authentic Panchakarma treatment rooms and outpatient consultation units',
      'Preventive dietetics, lifestyle balance, and holistic wellness counseling',
      'Community health camps serving Kanera and surrounding Gujarat villages',
    ],
    departments: ['Rachana Sharir', 'Kriya Sharir'],
  },
];

export const CAMPUS_HIGHLIGHTS: { title: string; description: string }[] = [
  {
    title: 'Holistic Sports & Physical Well-being',
    description:
      "One of the defining features of the Dalia Education Campus is its commitment to providing a holistic environment for students to thrive in. The campus boasts a wide range of sports facilities, including cricket, volleyball, and badminton, allowing students to indulge in their favorite athletic pursuits. For those inclined towards indoor games, there are options such as chess, carom, and more. The belief in the importance of physical well-being is ingrained in the campus's ethos, encouraging students to lead active and healthy lives.",
  },
  {
    title: 'State-of-the-Art Laboratories & Practical Spaces',
    description:
      'Beyond sports, the Dalia Education Campus prides itself on its state-of-the-art facilities. Equipped with cutting-edge laboratories and workshop spaces, students have access to the latest technology and equipment to conduct experiments and practical work. This hands-on approach to learning ensures that students gain practical skills and knowledge, preparing them for the challenges of the real world.',
  },
  {
    title: 'Clean & Nutritious Campus Canteen',
    description:
      'Amidst the rigorous academic environment, the campus also recognizes the need for nourishment and relaxation. A fully functional and clean canteen caters to the diverse tastes and preferences of students, offering a variety of nutritious and delicious meals. The campus understands that a well-fed student is a focused student, and thus ensures that culinary needs are met with utmost care.',
  },
  {
    title: 'Seamless Ahmedabad & Nadiad Transport Connectivity',
    description:
      'Transportation is also made convenient for students commuting from Ahmedabad and Nadiad. With hassle-free transport facilities available, students can easily access the campus without worrying about the logistics of travel. This seamless connectivity enhances the accessibility of the Dalia Education Campus, attracting students from various locations.',
  },
  {
    title: 'Multidisciplinary Healthcare & Technical Ecosystem',
    description:
      'Within the campus, students can explore a range of educational opportunities. Dalia Ayurved College and Hospital offers a comprehensive range of Ayurvedic education, healthcare services, and research opportunities to promote holistic well-being and traditional healing practices. Dalia Nursing College offers comprehensive programs in nursing, providing students with the skills and knowledge to excel in the healthcare industry. Dalia Institute of Diploma Studies offers a diverse array of diploma courses, enabling students to pursue specialized fields of study. Lastly, the Dalia College of Physiotherapy equips students with the expertise needed to promote physical well-being and rehabilitation.',
  },
];

export const CHAIRMAN_MESSAGE_PARAGRAPHS: string[] = [
  'Every success story is interwoven with tales of resilience, tenacity, and the relentless pursuit of excellence. The narrative of Shri Dalia Education Foundation Trust encapsulates the embodiment of determination, perseverance, and a remarkable ability to surmount adversity.',
  'At the heart of our mission is the recognition of a disheartening nurse-to-patient ratio and the urgent need to nurture future healthcare professionals who will serve as pillars of strength within the healthcare system. The Shri Dalia Education Foundation Trust is steadfast in its commitment to providing invaluable education that empowers aspiring practitioners to become reliable and indispensable contributors to the field.',
  'As the custodians of the Dalia Group of Institutions, we firmly believe that it is our duty to establish a learning environment that fosters self-directed learning and cultivates a lifelong thirst for knowledge. We understand that the traditional approach to education falls short in equipping students with the skills and mindset necessary to excel in their careers. Therefore, we have embraced a forward-thinking philosophy that nurtures independent thinking, problem-solving abilities, and a deep-rooted passion for continuous learning.',
  'Our educational institutions transcend the boundaries of conventional teaching methodologies. We have created an ecosystem that empowers students to take charge of their educational journey, enabling them to develop critical thinking skills, adaptability, and a comprehensive understanding of their chosen profession. By instilling a sense of ownership and self-direction, we prepare our students not only for the challenges they will encounter but also for the opportunities that await them.',
  'We firmly believe that education is not a destination but a lifelong voyage. This belief forms the cornerstone of the Shri Dalia Education Foundation Trust. We understand that the pursuit of knowledge does not end with the acquisition of a degree or diploma. Instead, it is an ongoing process that necessitates a commitment to continual growth, adaptability, and the embrace of emerging advancements. We strive to instill in our students a lifelong learning mindset, ensuring that they remain at the forefront of their profession, equipped with the skills and knowledge to thrive in an ever-evolving healthcare landscape.',
  'Our college boasts a team of highly experienced and qualified Ayurvedic scholars, practitioners, and specialists. They are committed to imparting their knowledge and experience to nurture the next generation of Ayurvedic professionals. At Dalia Ayurved College and Hospital, we strive to uphold the principles of Ayurveda while embracing modern advancements, empowering our students and practitioners to make a positive impact on the world through the profound healing science of Ayurveda.',
  'In conclusion, the story of the Shri Dalia Education Foundation Trust is a testament to the power of determination, grit, and perseverance. It serves as an inspiration to all those who face obstacles on their path to success. Committed to giving back to society, we engage in various community outreach programs to promote Ayurveda and its benefits, as well as provide healthcare services to underprivileged populations. Together, let us rise above the odds and build a legacy of excellence that transcends boundaries and transforms lives.',
];

export const VISION_MISSION = {
  vision:
    'Dalia Ayurved College and Hospital envisions becoming a globally recognized center of excellence in Ayurvedic education, healthcare, and research, preserving and promoting the ancient wisdom of Ayurveda for the holistic well-being of individuals and society.',
  missionPillars: [
    {
      title: 'Education',
      text: 'Our mission is to provide high-quality Ayurvedic education, incorporating traditional teachings with modern advancements, to produce competent and compassionate Ayurvedic practitioners who can contribute effectively to the healthcare sector.',
    },
    {
      title: 'Healthcare',
      text: 'We are committed to offering authentic Ayurvedic healthcare services through our hospital, focusing on personalized treatment plans, Panchakarma therapies, and traditional healing practices to address various health conditions.',
    },
    {
      title: 'Community Outreach',
      text: 'We are dedicated to engaging in community outreach programs, promoting Ayurvedic wellness practices, and providing healthcare services to underserved communities, making Ayurveda accessible to all.',
    },
  ],
  closing:
    'By adhering to our vision and mission, we aim to play a pivotal role in reviving and elevating Ayurveda as a respected and effective system of medicine, enhancing the health and happiness of individuals and communities worldwide.',
};

export const FACULTY_MEMBERS: FacultyMember[] = [
  {
    id: 'dr-nirajkumar-mehta',
    name: 'Dr. Nirajkumar D. Mehta',
    designation: 'Principal & Professor',
    department: 'Dravyaguna',
    qualification: 'MD (Ayu)',
    experience: '19 Years',
    experienceYears: 19,
    photo: '/assets/aistudio/nirajkumar_0db40f90.jpg',
    pdfUrl: ASSETS.masterStaffPdf,
    pdfLabel: 'Teaching Staff Directory PDF',
    ncismVerified: true,
  },
  {
    id: 'dr-sangeeta-patil',
    name: 'Dr. Sangeeta P. Patil',
    designation: 'Professor',
    department: 'Samhita & Siddhant',
    qualification: 'MD (Ayu)',
    experience: '16 Years',
    experienceYears: 16,
    photo: '/assets/aistudio/sangeeta_51c66e67.jpg',
    pdfUrl: '/assets/aistudio/Sangeeta_Patil_bb7985a9.pdf',
    pdfLabel: 'NCISM Faculty Registration PDF',
    htmlProfileUrl: '/assets/aistudio/Sangeeta-Patil_fb8ac7d4.html',
    ncismVerified: true,
  },
  {
    id: 'dr-rakesh-changani',
    name: 'Dr. Rakesh M. Changani',
    designation: 'Associate Professor',
    department: 'Samhita & Siddhant',
    qualification: 'MD (Ayu)',
    experience: '8 Years',
    experienceYears: 8,
    photo: '/assets/aistudio/rakesh_020b6d26.jpg',
    pdfUrl: '/assets/aistudio/Rakesh_Changani_922c5529.pdf',
    pdfLabel: 'NCISM Faculty Registration PDF',
    ncismVerified: true,
  },
  {
    id: 'dr-madhuri-vitekar',
    name: 'Dr. Madhuri B. Vitekar',
    designation: 'Associate Professor',
    department: 'Samhita & Siddhant',
    qualification: 'MD (Ayu)',
    experience: '2 Years',
    experienceYears: 2,
    photo: '/assets/aistudio/madhuri_aa2d9bea.jpg',
    pdfUrl: '/assets/aistudio/Madhuri_Vitekar_c8cd5ac5.pdf',
    pdfLabel: 'NCISM Faculty Registration PDF',
    ncismVerified: true,
  },
  {
    id: 'dr-jayeshbhai-shiyani',
    name: 'Dr. Jayeshbhai G. Shiyani',
    designation: 'Associate Professor (Sanskrit)',
    department: 'Samhita & Siddhant',
    qualification: 'MD (Ayu)',
    experience: '2 Years',
    experienceYears: 2,
    photo: '/assets/aistudio/jayeshbhai_1bb6243d.jpg',
    pdfUrl: '/assets/aistudio/Jayesh_Shiyani_901656f0.pdf',
    pdfLabel: 'NCISM Faculty Registration PDF',
    ncismVerified: true,
  },
  {
    id: 'dr-suresh-hanmante',
    name: 'Dr. Suresh S. Hanmante',
    designation: 'Professor',
    department: 'Rachana Sharir',
    qualification: 'MD (Ayu)',
    experience: '23 Years',
    experienceYears: 23,
    photo: '/assets/aistudio/suresh_c675855e.jpg',
    pdfUrl: '/assets/aistudio/Suresh_Hanmante_009eab68.pdf',
    pdfLabel: 'NCISM Faculty Registration PDF',
    ncismVerified: true,
  },
  {
    id: 'dr-jayantibhai-vaghela',
    name: 'Dr. Jayantibhai D. Vaghela',
    designation: 'Professor',
    department: 'Rachana Sharir',
    qualification: 'MD (Ayu)',
    experience: '39 Years',
    experienceYears: 39,
    photo: '/assets/aistudio/jayantibhai_86a4d34a.jpg',
    pdfUrl: '/assets/aistudio/J_D_Vaghela_977b2111.pdf',
    pdfLabel: 'NCISM Faculty Registration PDF',
    ncismVerified: true,
  },
  {
    id: 'dr-vijay-patel',
    name: 'Dr. Vijay A. Patel',
    designation: 'Professor',
    department: 'Rachana Sharir',
    qualification: 'MD (Ayu)',
    experience: '10 Years',
    experienceYears: 10,
    photo: '/assets/aistudio/vijay_46443065.jpg',
    pdfUrl: '/assets/aistudio/Vijay_Patel_cf707b49.pdf',
    pdfLabel: 'NCISM Faculty Registration PDF',
    ncismVerified: true,
  },
  {
    id: 'dr-vrunda-hirpara',
    name: 'Dr. Vrunda G. Hirpara',
    designation: 'Assistant Professor',
    department: 'Rachana Sharir',
    qualification: 'MD (Ayu)',
    experience: 'Academic Faculty',
    experienceYears: 0,
    photo: '/assets/aistudio/Vrunda_1dc1cb4f.jpg',
    pdfUrl: ASSETS.masterStaffPdf,
    pdfLabel: 'Teaching Staff Directory PDF',
    ncismVerified: true,
  },
  {
    id: 'dr-sampada-korde',
    name: 'Dr. Sampada R. Korde',
    designation: 'Assistant Professor',
    department: 'Rachana Sharir',
    qualification: 'MD (Ayu)',
    experience: '3.5 Years',
    experienceYears: 3.5,
    photo: '/assets/aistudio/Sampada_1d8c3f63.jpg',
    pdfUrl: '/assets/aistudio/Sampada_Korde_f69c092d.pdf',
    pdfLabel: 'NCISM Faculty Registration PDF',
    ncismVerified: true,
  },
  {
    id: 'dr-vikram-shah',
    name: 'Dr. Vikram A. Shah',
    designation: 'Professor',
    department: 'Kriya Sharir',
    qualification: 'MD (Ayu)',
    experience: '18 Years',
    experienceYears: 18,
    photo: '/assets/aistudio/Vikram_41e24246.jpg',
    pdfUrl: '/assets/aistudio/Vikram_shah_4463f8d4.pdf',
    pdfLabel: 'NCISM Faculty Registration PDF',
    ncismVerified: true,
  },
  {
    id: 'dr-priya-thakur',
    name: 'Dr. Priya C. Thakur',
    designation: 'Professor',
    department: 'Kriya Sharir',
    qualification: 'MD (Ayu)',
    experience: '14 Years',
    experienceYears: 14,
    photo: '/assets/aistudio/Priya_bbd75595.jpg',
    pdfUrl: '/assets/aistudio/Priya_Thakur_-_Patil_b4c87050.pdf',
    pdfLabel: 'NCISM Faculty Registration PDF',
    ncismVerified: true,
  },
  {
    id: 'dr-chirag-chand',
    name: 'Dr. Chirag P. Chand',
    designation: 'Assistant Professor',
    department: 'Kriya Sharir',
    qualification: 'MD (Ayu)',
    experience: '3 Years',
    experienceYears: 3,
    photo: '/assets/aistudio/Chirag_97795e8f.jpg',
    pdfUrl: '/assets/aistudio/Chirag_Popat_Chand_46e37710.pdf',
    pdfLabel: 'NCISM Faculty Registration PDF',
    ncismVerified: true,
  },
];

export const DEPARTMENTS: DepartmentRecord[] = [
  {
    id: 'dept-dravyaguna',
    name: 'Dravyaguna',
    subtitle: 'Ayurvedic Pharmacology & Materia Medica',
    description:
      'Study of medicinal plants, botanical identification, pharmacodynamics (Rasa, Guna, Virya, Vipaka), and therapeutic formulation led by Principal Dr. Nirajkumar D. Mehta.',
    displayOrder: 1,
  },
  {
    id: 'dept-samhita-siddhant',
    name: 'Samhita & Siddhant',
    subtitle: 'Classical Treatises, Philosophy & Sanskrit',
    description:
      'Mastery of foundational Ayurvedic compendia, philosophical tenets, history of Ayurveda, and Sanskrit linguistic precision for authentic textual interpretation.',
    displayOrder: 2,
  },
  {
    id: 'dept-rachana-sharir',
    name: 'Rachana Sharir',
    subtitle: 'Human Anatomy & Structural Sciences',
    description:
      'Comprehensive anatomical education combining classical Ayurvedic Sharir descriptions with modern anatomical dissection, histology, and museum specimens.',
    displayOrder: 3,
  },
  {
    id: 'dept-kriya-sharir',
    name: 'Kriya Sharir',
    subtitle: 'Ayurvedic & Modern Human Physiology',
    description:
      'Exploration of Dosha, Dhatu, Mala, Prakriti assessment, and systemic human physiology supported by dedicated diagnostic and experimental laboratories.',
    displayOrder: 4,
  },
];

export const DEFAULT_ACADEMIC_SETTINGS: AcademicSettingsRecord = {
  institutionId: COLLEGE_INFO.institutionId,
  trustName: COLLEGE_INFO.trustName,
  affiliation: 'National Commission for Indian System of Medicine (NCISM) · Gujarat Ayurved University',
  academicSession: '2025–2026',
  intakeCapacity: '60 B.A.M.S. Seats',
  hospitalBeds: '60-Bed Attached Ayurved Hospital',
  masterStaffPdfUrl: ASSETS.masterStaffPdf,
  academicNotice: '',
};

export const DEFAULT_ACADEMIC_DOCUMENTS: AcademicDocumentRecord[] = [
  {
    id: 'doc-ncism-teaching-staff',
    title: 'NCISM College Teaching Staff Directory & Verification Record',
    category: 'NCISM Disclosure',
    documentUrl: ASSETS.masterStaffPdf,
    publishedDate: '2025–2026',
    notes:
      'Master register of NCISM-verified teaching faculty across Dravyaguna, Samhita & Siddhant, Rachana Sharir, and Kriya Sharir.',
  },
];
