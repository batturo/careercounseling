/*
 * CareerCounselling India — data
 * Qualifications, courses (with eligibility rules), entrance exams, institutions and cities.
 * Information is indicative and meant for guidance; always verify on official websites.
 */
(function (root) {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Qualification options (the five dropdowns on the home screen)       */
  /* ------------------------------------------------------------------ */
  const QUALIFICATIONS = {
    cls: [
      { id: '10', label: 'Class 10 (Passed)' },
      { id: '12', label: 'Class 12 (Passed)' }
    ],
    stream: [
      { id: 'PCM', short: 'PCM', label: 'Science – PCM (Physics, Chemistry, Maths)' },
      { id: 'PCB', short: 'PCB', label: 'Science – PCB (Physics, Chemistry, Biology)' },
      { id: 'PCMB', short: 'PCMB', label: 'Science – PCMB (Maths + Biology)' },
      { id: 'COMM', short: 'Commerce with Maths', label: 'Commerce with Maths' },
      { id: 'COM', short: 'Commerce', label: 'Commerce without Maths' },
      { id: 'ARTS', short: 'Arts', label: 'Arts / Humanities' },
      { id: 'VOC', label: 'Vocational' }
    ],
    grad: [
      { id: 'BTECH', label: 'B.Tech / B.E.' },
      { id: 'BSC_PCM', label: 'B.Sc – Physics / Chemistry / Maths / Statistics' },
      { id: 'BSC_CS', label: 'B.Sc – Computer Science / IT' },
      { id: 'BSC_BIO', label: 'B.Sc – Biology / Life Sciences / Biotech' },
      { id: 'BSC_AGRI', label: 'B.Sc – Agriculture' },
      { id: 'BCOM', label: 'B.Com' },
      { id: 'BA', label: 'B.A.' },
      { id: 'BBA', label: 'BBA / BMS' },
      { id: 'BCA', label: 'BCA' },
      { id: 'MBBS', label: 'MBBS' },
      { id: 'BDS', label: 'BDS' },
      { id: 'AYUSH', label: 'BAMS / BHMS / BUMS (AYUSH)' },
      { id: 'BPHARM', label: 'B.Pharm' },
      { id: 'BSC_NURSING', label: 'B.Sc Nursing' },
      { id: 'BVSC', label: 'B.V.Sc & A.H. (Veterinary)' },
      { id: 'LLB', label: 'LLB / BA LLB (Law)' },
      { id: 'BARCH', label: 'B.Arch' },
      { id: 'BDES', label: 'B.Des' },
      { id: 'BHM', label: 'BHM / Hotel Management' },
      { id: 'BJMC', label: 'BJMC / Mass Communication' },
      { id: 'BED', label: 'B.Ed' }
    ],
    pg: [
      { id: 'MTECH', label: 'M.Tech / M.E.' },
      { id: 'MSC', label: 'M.Sc' },
      { id: 'MA', label: 'M.A.' },
      { id: 'MCOM', label: 'M.Com' },
      { id: 'MBA', label: 'MBA / PGDM' },
      { id: 'MCA', label: 'MCA' },
      { id: 'MD_MS', label: 'MD / MS (Medical)' },
      { id: 'MDS', label: 'MDS (Dental)' },
      { id: 'MPHARM', label: 'M.Pharm' },
      { id: 'MSC_NURSING', label: 'M.Sc Nursing' },
      { id: 'LLM', label: 'LLM' },
      { id: 'MED', label: 'M.Ed' },
      { id: 'MARCH', label: 'M.Arch' },
      { id: 'MDES', label: 'M.Des' },
      { id: 'MSW', label: 'MSW (Social Work)' }
    ],
    phd: [
      { id: 'PHD_SCI', label: 'Ph.D – Science / Engineering' },
      { id: 'PHD_MED', label: 'Ph.D – Medical / Health Sciences' },
      { id: 'PHD_HUM', label: 'Ph.D – Arts / Humanities / Social Sciences / Law' },
      { id: 'PHD_MGMT', label: 'Ph.D – Commerce / Management' }
    ]
  };

  /* Level of study each course belongs to, in display order (highest first). */
  const LEVELS = [
    { id: 'afterPhD', field: 'phd', title: 'After Doctorate' },
    { id: 'afterPG', field: 'pg', title: 'After Post Graduation' },
    { id: 'afterGrad', field: 'grad', title: 'After Graduation' },
    { id: 'after12', field: 'stream', title: 'After Class 12' },
    { id: 'after10', field: 'cls', title: 'After Class 10' }
  ];

  /* ------------------------------------------------------------------ */
  /* Rule helpers — q is the user's (normalised) qualification profile   */
  /* ------------------------------------------------------------------ */
  const any12 = q => q.has12;
  const anyGrad = q => q.hasGrad;
  const anyPG = q => q.hasPG;
  const anyPhD = q => q.hasPhD;
  const streams = (...ids) => q => ids.includes(q.stream);
  const grads = (...ids) => q => ids.includes(q.grad);
  const pgs = (...ids) => q => ids.includes(q.pg);
  const phds = (...ids) => q => ids.includes(q.phd);

  /* ------------------------------------------------------------------ */
  /* Entrance / competitive exams                                        */
  /* ------------------------------------------------------------------ */
  const NTA = 'https://nta.ac.in';
  const NBEMS = 'https://natboard.edu.in';
  const AIIMS_EXAMS = 'https://www.aiimsexams.ac.in';
  const MAHACET = 'https://cetcell.mahacet.org';

  // id: [short name, full name, conducted by, level, usual schedule (or null), official site (or null)]
  const EXAM_ROWS = {
    jee_main: ['JEE Main', 'Joint Entrance Examination (Main) – B.E./B.Tech (Paper 1), B.Arch/B.Planning (Paper 2)', 'National Testing Agency (NTA)', 'National', 'Two sessions: January & April', NTA],
    jee_adv: ['JEE Advanced', 'Joint Entrance Examination (Advanced) – admission to IITs', 'IITs (organising IIT rotates every year)', 'National', 'May–June, for top JEE Main qualifiers', 'https://jeeadv.ac.in'],
    bitsat: ['BITSAT', 'BITS Admission Test', 'BITS Pilani', 'University', 'Two sessions: May & June', 'https://www.bitsadmission.com'],
    viteee: ['VITEEE', 'VIT Engineering Entrance Examination', 'Vellore Institute of Technology', 'University', 'April', 'https://viteee.vit.ac.in'],
    mht_cet: ['MHT CET', 'Maharashtra Common Entrance Test (Engineering, Pharmacy, Agriculture)', 'State CET Cell, Maharashtra', 'State', 'April–May', MAHACET],
    kcet: ['KCET', 'Karnataka Common Entrance Test', 'Karnataka Examinations Authority (KEA)', 'State', 'April', 'https://kea.kar.nic.in'],
    wbjee: ['WBJEE', 'West Bengal Joint Entrance Examination', 'WBJEE Board', 'State', 'April', 'https://wbjeeb.nic.in'],
    comedk: ['COMEDK UGET', 'COMEDK Under-Graduate Entrance Test (private colleges of Karnataka)', 'COMEDK', 'State', 'May', 'https://www.comedk.org'],
    ap_eapcet: ['AP EAPCET', 'Andhra Pradesh Engineering, Agriculture & Pharmacy Common Entrance Test', 'APSCHE', 'State', 'May', null],
    ts_eapcet: ['TS EAPCET', 'Telangana Engineering, Agriculture & Pharmacy Common Entrance Test', 'TGCHE (conducted by JNTU Hyderabad)', 'State', 'May', null],
    nata: ['NATA', 'National Aptitude Test in Architecture', 'Council of Architecture (CoA)', 'National', 'Multiple attempts, roughly March–June', 'https://www.nata.in'],
    neet_ug: ['NEET-UG', 'National Eligibility cum Entrance Test (UG) – MBBS, BDS, AYUSH, BVSc & more', 'National Testing Agency (NTA)', 'National', 'May', NTA],
    aiims_nursing: ['AIIMS B.Sc Nursing', 'AIIMS B.Sc (Hons) Nursing Entrance Examination', 'AIIMS New Delhi', 'National', 'June', AIIMS_EXAMS],
    allied_state: ['State Nursing / Paramedical Tests', 'State & university nursing and allied-health entrance tests', 'State boards & universities', 'State', null, null],
    cuet_ug: ['CUET-UG', 'Common University Entrance Test (UG) – central & many state/private universities', 'National Testing Agency (NTA)', 'National', 'May–June', NTA],
    nda: ['NDA & NA', 'National Defence Academy & Naval Academy Examination', 'Union Public Service Commission (UPSC)', 'National', 'Twice a year (NDA-I & NDA-II)', 'https://upsc.gov.in'],
    imu_cet: ['IMU CET', 'Indian Maritime University Common Entrance Test', 'Indian Maritime University', 'National', 'May–June', 'https://www.imu.edu.in'],
    clat: ['CLAT', 'Common Law Admission Test (UG for 5-year LLB, PG for LLM)', 'Consortium of National Law Universities', 'National', 'December', 'https://consortiumofnlus.ac.in'],
    ailet: ['AILET', 'All India Law Entrance Test (UG & PG) – NLU Delhi', 'National Law University Delhi', 'University', 'December', 'https://nationallawuniversitydelhi.in'],
    mh_cet_law: ['MAH LLB CET', 'Maharashtra Law CET (3-year & 5-year LLB)', 'State CET Cell, Maharashtra', 'State', null, MAHACET],
    ts_lawcet: ['TS LAWCET', 'Telangana Law Common Entrance Test', 'TGCHE', 'State', null, null],
    ap_lawcet: ['AP LAWCET', 'Andhra Pradesh Law Common Entrance Test', 'APSCHE', 'State', null, null],
    set_symb: ['SET / SLAT', 'Symbiosis Entrance Test & Symbiosis Law Admission Test', 'Symbiosis International (Deemed University)', 'University', 'May', 'https://www.set-test.org'],
    npat: ['NMIMS NPAT', 'NMIMS Programs After Twelfth', 'NMIMS (Deemed University)', 'University', null, null],
    ipmat: ['IPMAT', 'Integrated Programme in Management Aptitude Test (5-year IPM)', 'IIM Indore (IIM Rohtak holds its own IPMAT)', 'National', 'May', 'https://www.iimidr.ac.in'],
    jipmat: ['JIPMAT', 'Joint Integrated Programme in Management Admission Test – IIM Bodh Gaya & IIM Jammu', 'National Testing Agency (NTA)', 'National', null, NTA],
    uceed: ['UCEED', 'Undergraduate Common Entrance Examination for Design (B.Des at IITs)', 'IIT Bombay', 'National', 'January', 'https://www.uceed.iitb.ac.in'],
    ceed: ['CEED', 'Common Entrance Examination for Design (M.Des / Ph.D)', 'IIT Bombay', 'National', 'January', 'https://www.ceed.iitb.ac.in'],
    nid_dat: ['NID DAT', 'NID Design Aptitude Test (B.Des & M.Des)', 'National Institute of Design', 'National', 'Prelims around December–January', 'https://admissions.nid.edu'],
    nift: ['NIFT Entrance', 'NIFT Entrance Examination (B.Des, B.FTech, M.Des, MFM)', 'NIFT (conducted through NTA)', 'National', 'February', 'https://www.nift.ac.in'],
    nchm_jee: ['NCHM JEE', 'National Council for Hotel Management Joint Entrance Examination', 'NTA for NCHMCT', 'National', 'April', NTA],
    ncet: ['NCET', 'National Common Entrance Test for ITEP (4-year integrated B.Ed)', 'NTA for NCTE', 'National', 'April', NTA],
    ipu_cet: ['IPU CET', 'GGSIPU Common Entrance Test (some programmes use CUET/JEE/NEET scores)', 'Guru Gobind Singh Indraprastha University', 'University', 'April–May', 'https://ipu.ac.in'],
    ca_found: ['CA Foundation', 'Chartered Accountancy Foundation Examination', 'Institute of Chartered Accountants of India (ICAI)', 'National', 'Three times a year', 'https://www.icai.org'],
    cseet: ['CSEET', 'Company Secretary Executive Entrance Test', 'Institute of Company Secretaries of India (ICSI)', 'National', 'Several sessions a year', 'https://www.icsi.edu'],
    cma_found: ['CMA Foundation', 'Cost & Management Accountancy Foundation Examination', 'Institute of Cost Accountants of India (ICMAI)', 'National', 'June & December', 'https://icmai.in'],
    cat: ['CAT', 'Common Admission Test – IIMs and 1000+ B-schools', 'IIMs (organising IIM rotates)', 'National', 'November', 'https://iimcat.ac.in'],
    xat: ['XAT', 'Xavier Aptitude Test', 'XLRI Jamshedpur', 'National', 'January', 'https://xatonline.in'],
    cmat: ['CMAT', 'Common Management Admission Test (AICTE-approved institutes)', 'National Testing Agency (NTA)', 'National', null, NTA],
    mat: ['MAT', 'Management Aptitude Test', 'All India Management Association (AIMA)', 'National', 'Several times a year', 'https://mat.aima.in'],
    snap: ['SNAP', 'Symbiosis National Aptitude Test (Symbiosis MBA programmes)', 'Symbiosis International (Deemed University)', 'National', 'December (up to 3 attempts)', 'https://www.snaptest.org'],
    nmat: ['NMAT', 'NMAT by GMAC (NMIMS & other B-schools)', 'GMAC', 'National', 'October–December window', 'https://www.mba.com'],
    mah_cet_mba: ['MAH MBA CET', 'Maharashtra MBA/MMS Common Entrance Test', 'State CET Cell, Maharashtra', 'State', 'March', MAHACET],
    gmat: ['GMAT', 'Graduate Management Admission Test (ISB & global programmes)', 'GMAC', 'International', 'Year-round', 'https://www.mba.com'],
    gate: ['GATE', 'Graduate Aptitude Test in Engineering – M.Tech, PhD & PSU jobs', 'IISc & IITs (organising institute rotates)', 'National', 'February', null],
    iit_jam: ['IIT JAM', 'Joint Admission Test for Masters (M.Sc at IITs, IISc, NITs)', 'IITs (organising IIT rotates)', 'National', 'February', null],
    cuet_pg: ['CUET-PG', 'Common University Entrance Test (PG)', 'National Testing Agency (NTA)', 'National', 'March', NTA],
    icar_pg: ['ICAR AIEEA PG', 'ICAR All India Entrance Exam for PG (and AICE-JRF/SRF for Ph.D)', 'NTA for ICAR', 'National', null, NTA],
    nimcet: ['NIMCET', 'NIT MCA Common Entrance Test', 'NITs (organising NIT rotates)', 'National', 'June', null],
    tancet: ['TANCET', 'Tamil Nadu Common Entrance Test (MBA / MCA)', 'Anna University', 'State', null, null],
    bed_cet: ['State B.Ed CETs', 'State B.Ed entrance tests (e.g. Rajasthan PTET, UP B.Ed JEE, Bihar B.Ed CET, MAH B.Ed CET)', 'State universities / CET cells', 'State', null, null],
    univ_test: ['University Tests', 'University / institute admission tests or merit-based admission', 'Individual universities & institutes', 'University', null, null],
    neet_pg: ['NEET-PG', 'National Eligibility cum Entrance Test (PG) – MD / MS / DNB', 'National Board of Examinations in Medical Sciences (NBEMS)', 'National', null, NBEMS],
    ini_cet: ['INI-CET', 'INI Combined Entrance Test – AIIMS, JIPMER, PGIMER, NIMHANS (MD/MS/MDS)', 'AIIMS New Delhi', 'National', 'Twice a year (January & July sessions)', AIIMS_EXAMS],
    neet_mds: ['NEET-MDS', 'National Eligibility cum Entrance Test (MDS)', 'NBEMS', 'National', null, NBEMS],
    neet_ss: ['NEET-SS', 'NEET Super Speciality – DM / M.Ch / DrNB', 'NBEMS', 'National', null, NBEMS],
    ini_ss: ['INI-SS', 'INI Super Speciality Entrance – AIIMS, JIPMER, PGIMER, NIMHANS', 'AIIMS New Delhi', 'National', 'Twice a year', AIIMS_EXAMS],
    gpat: ['GPAT', 'Graduate Pharmacy Aptitude Test (M.Pharm)', 'NBEMS', 'National', null, NBEMS],
    niper_jee: ['NIPER JEE', 'NIPER Joint Entrance Examination (M.S. Pharm / M.Pharm)', 'National Institutes of Pharmaceutical Education & Research', 'National', null, null],
    nursing_pg: ['M.Sc Nursing Tests', 'AIIMS M.Sc Nursing entrance & state PG nursing entrance tests', 'AIIMS New Delhi / State bodies', 'National / State', null, AIIMS_EXAMS],
    ugc_net: ['UGC NET', 'UGC National Eligibility Test – JRF, Assistant Professor & Ph.D admission', 'National Testing Agency (NTA)', 'National', 'June & December cycles', NTA],
    csir_net: ['CSIR NET', 'CSIR-UGC NET (Sciences) – JRF & Assistant Professor', 'National Testing Agency (NTA)', 'National', 'June & December cycles', NTA],
    jest: ['JEST', 'Joint Entrance Screening Test – Ph.D / Integrated Ph.D in Physics & Theoretical CS', 'Participating research institutes (TIFR, IISc, RRI, IUCAA, etc.)', 'National', 'February–March', 'https://www.jest.org.in'],
    icmr_jrf: ['ICMR JRF', 'ICMR Junior Research Fellowship (Life Sciences / Social Sciences)', 'Indian Council of Medical Research', 'National', null, 'https://www.icmr.gov.in'],
    iat: ['IISER IAT', 'IISER Aptitude Test – 5-year BS-MS at IISERs (also IISc BS)', 'IISERs', 'National', 'May–June', 'https://iiseradmission.in'],
    nest: ['NEST', 'National Entrance Screening Test – Integrated M.Sc at NISER & UM-DAE CEBS', 'NISER Bhubaneswar', 'National', 'June', 'https://www.nestexam.in'],
    isi_cmi: ['ISI / CMI Tests', 'ISI Admission Test (B.Stat, B.Math, M.Stat) & CMI Entrance Exam', 'Indian Statistical Institute / Chennai Mathematical Institute', 'Institute', 'May', null],
    polycet: ['Polytechnic CETs', 'State polytechnic entrance tests (e.g. UP JEECUP, AP POLYCET, TS POLYCET, Delhi CET, Bihar DCECE)', 'State technical education boards', 'State', 'April–June', null],
    iti_adm: ['ITI Admission', 'State ITI admissions – mostly merit-based on Class 8/10 marks', 'State Directorates of Training (under DGT)', 'State', 'May–August', 'https://dgt.gov.in'],
    jnvst11: ['JNVST (Class 11)', 'Jawahar Navodaya Vidyalaya Lateral Entry Selection Test for Class 11', 'Navodaya Vidyalaya Samiti', 'National', null, 'https://navodaya.gov.in'],
    anrf_npdf: ['ANRF N-PDF', 'National Post-Doctoral Fellowship (formerly SERB N-PDF)', 'Anusandhan National Research Foundation (ANRF)', 'National', null, null],
    ugc_kothari: ['UGC-DSKPDF', 'Dr. D.S. Kothari Post-Doctoral Fellowship', 'University Grants Commission (UGC)', 'National', null, 'https://www.ugc.gov.in'],
    icmr_pdf: ['ICMR-PDF', 'ICMR Post-Doctoral Fellowship (biomedical research)', 'Indian Council of Medical Research', 'National', null, 'https://www.icmr.gov.in'],
    inst_pdf: ['Institute PDFs', 'Institute post-doctoral positions (IITs, IISc, IISERs, TIFR, CSIR labs)', 'Individual institutes', 'Institute', 'Rolling', null],
    state_set: ['State SET', 'State Eligibility Test for Assistant Professor', 'State agencies / universities', 'State', null, null],
    faculty_rec: ['Faculty Recruitment', 'Assistant Professor recruitment – UPSC, State PSCs & university advertisements', 'UPSC / State PSCs / Universities', 'National / State', 'Rolling', 'https://upsc.gov.in']
  };

  const EXAMS = {};
  Object.keys(EXAM_ROWS).forEach(id => {
    const [name, full, body, level, when, url] = EXAM_ROWS[id];
    EXAMS[id] = { id, name, full, body, level, when, url };
  });

  /* ------------------------------------------------------------------ */
  /* Courses                                                              */
  /* exams: exam id, or [exam id, note specific to this course]           */
  /* ------------------------------------------------------------------ */
  const SCHOOL_NOTE = 'Class 11 admission happens in schools. Continue in your current school, or apply to Kendriya Vidyalayas (kvsangathan.nic.in), Jawahar Navodaya Vidyalayas (lateral entry) and CBSE / ICSE / State-board schools near you.';

  const COURSES = [
    /* ---------- After Class 10 ---------- */
    {
      id: 'c11sci', levels: ['after10'], rule: q => q.cls === '10',
      name: 'Class 11–12 Science (PCM / PCB / PCMB)', dur: '2 years',
      about: 'Physics and Chemistry with Maths and/or Biology. Opens the door to engineering, medicine, pure sciences, architecture, pharmacy and defence.',
      elig: 'Passed Class 10 from a recognised board. Many schools set a minimum score in Science and Maths.',
      exams: [['jnvst11', 'For a Class 11 seat at Jawahar Navodaya Vidyalayas'], ['jee_main', 'Prepare from Class 11 – taken in/after Class 12'], ['neet_ug', 'Prepare from Class 11 – taken in/after Class 12'], ['nda', 'Can be taken while in Class 12']],
      careers: 'Engineer, Doctor, Scientist, Architect, Pharmacist, Defence Officer, Data Scientist',
      schoolNote: SCHOOL_NOTE
    },
    {
      id: 'c11com', levels: ['after10'], rule: q => q.cls === '10',
      name: 'Class 11–12 Commerce', dur: '2 years',
      about: 'Accountancy, Business Studies and Economics (optionally Maths). Leads to B.Com, BBA, CA, CS, CMA, economics and finance careers.',
      elig: 'Passed Class 10 from a recognised board.',
      exams: [['jnvst11', 'For a Class 11 seat at Jawahar Navodaya Vidyalayas'], ['ca_found', 'Register after Class 12'], ['cuet_ug', 'For B.Com / BBA / Economics after Class 12'], ['ipmat', 'For the 5-year IIM programme after Class 12']],
      careers: 'Chartered Accountant, Company Secretary, Banker, Financial Analyst, Entrepreneur',
      schoolNote: SCHOOL_NOTE
    },
    {
      id: 'c11arts', levels: ['after10'], rule: q => q.cls === '10',
      name: 'Class 11–12 Arts / Humanities', dur: '2 years',
      about: 'History, Political Science, Geography, Economics, Psychology, Sociology, languages and more. Strong base for law, civil services, media, design and teaching.',
      elig: 'Passed Class 10 from a recognised board.',
      exams: [['jnvst11', 'For a Class 11 seat at Jawahar Navodaya Vidyalayas'], ['clat', 'For 5-year law after Class 12'], ['cuet_ug', 'For B.A. at central universities after Class 12'], ['nift', 'For design after Class 12']],
      careers: 'Lawyer, Civil Servant, Journalist, Psychologist, Designer, Teacher',
      schoolNote: SCHOOL_NOTE
    },
    {
      id: 'poly', levels: ['after10'], rule: q => q.cls === '10',
      name: 'Polytechnic Diploma in Engineering', dur: '3 years',
      about: 'Hands-on diploma in Civil, Mechanical, Electrical, Electronics, Computer and other branches. Diploma holders can join B.Tech directly in the 2nd year (lateral entry).',
      elig: 'Class 10 pass, usually with Maths and Science (minimum marks vary by state, typically 35–50%).',
      exams: ['polycet'],
      careers: 'Junior Engineer (JE) in Railways / PWD / PSUs, Technician, Site Supervisor; lateral entry to B.Tech'
    },
    {
      id: 'iti', levels: ['after10'], rule: q => q.cls === '10',
      name: 'ITI Certificate (Industrial Training Institute)', dur: '1–2 years',
      about: 'Skill training in trades such as Electrician, Fitter, Welder, Mechanic, COPA (computer operator) and Plumber, followed by apprenticeship.',
      elig: 'Class 8 or Class 10 pass depending on the trade; minimum age 14.',
      exams: ['iti_adm'],
      careers: 'Technician / Apprentice in Railways, PSUs, factories; self-employment; Diploma via lateral entry'
    },

    /* ---------- After Class 12 ---------- */
    {
      id: 'btech', levels: ['after12'], rule: streams('PCM', 'PCMB'),
      name: 'B.Tech / B.E. (Engineering)', dur: '4 years',
      about: 'Engineering degree in Computer Science, Electronics, Mechanical, Civil, Electrical, Chemical, AI & Data Science and more.',
      elig: '10+2 with Physics and Maths plus Chemistry/Biology/CS (min. 45%, 40% reserved). NITs/IIITs via JoSAA also need 75% in Class 12 or a top-20 percentile.',
      exams: ['jee_main', 'jee_adv', 'bitsat', 'viteee', 'mht_cet', 'kcet', 'wbjee', 'comedk', 'ap_eapcet', 'ts_eapcet'],
      careers: 'Software Engineer, Core Engineer, PSU Engineer (via GATE), Researcher, Entrepreneur'
    },
    {
      id: 'barch', levels: ['after12'], rule: streams('PCM', 'PCMB'),
      name: 'B.Arch (Architecture)', dur: '5 years',
      about: 'Professional degree in architectural design, building technology and planning, regulated by the Council of Architecture.',
      elig: '10+2 with Physics, Chemistry & Maths and min. 50% aggregate (or 10+3 diploma with Maths).',
      exams: ['nata', ['jee_main', 'Paper 2A (B.Arch) – for NITs, SPAs and other JoSAA institutes']],
      careers: 'Architect, Urban Designer, Interior Architect, Landscape Architect'
    },
    {
      id: 'bsc_phy', levels: ['after12'], rule: streams('PCM', 'PCMB'),
      name: 'B.Sc / BS – Physics, Chemistry, Maths, Statistics, CS', dur: '3–4 years (4-year Honours under NEP)',
      about: 'Pure and applied sciences. Includes research-focused BS / BS-MS programmes at IISc, IISERs, NISER, ISI and CMI.',
      elig: '10+2 with Physics, Chemistry and Maths.',
      exams: ['cuet_ug', 'iat', 'nest', 'isi_cmi', ['jee_adv', 'Also accepted for IISc BS and IIT BS/B.Sc programmes']],
      careers: 'Scientist, Data Analyst, Statistician, Teacher / Professor, Actuary'
    },
    {
      id: 'bsc_bio', levels: ['after12'], rule: streams('PCB', 'PCMB'),
      name: 'B.Sc / BS – Biology, Biotechnology, Microbiology, Biochemistry', dur: '3–4 years',
      about: 'Life sciences programmes, including research-focused BS-MS at IISERs and NISER.',
      elig: '10+2 with Physics, Chemistry and Biology.',
      exams: ['cuet_ug', 'iat', 'nest'],
      careers: 'Research Scientist, Biotechnologist, Lab Analyst, Clinical Research, Teacher'
    },
    {
      id: 'mbbs', levels: ['after12'], rule: streams('PCB', 'PCMB'),
      name: 'MBBS (Medicine)', dur: '5.5 years (incl. 1-year internship)',
      about: 'Bachelor of Medicine & Bachelor of Surgery. All MBBS seats in India, including AIIMS and JIPMER, are filled through NEET-UG.',
      elig: '10+2 with Physics, Chemistry, Biology & English; min. 50% in PCB (40% SC/ST/OBC); age 17+ by 31 December of the admission year.',
      exams: ['neet_ug'],
      careers: 'Doctor, Specialist (after MD/MS), Medical Officer, Researcher'
    },
    {
      id: 'bds', levels: ['after12'], rule: streams('PCB', 'PCMB'),
      name: 'BDS (Dental Surgery)', dur: '5 years (incl. internship)',
      about: 'Bachelor of Dental Surgery — admission through NEET-UG counselling.',
      elig: '10+2 with Physics, Chemistry, Biology & English (min. 50%, 40% reserved).',
      exams: ['neet_ug'],
      careers: 'Dentist, Oral Surgeon (after MDS), Dental Officer'
    },
    {
      id: 'ayush', levels: ['after12'], rule: streams('PCB', 'PCMB'),
      name: 'BAMS / BHMS / BUMS / BSMS (AYUSH)', dur: '5.5 years (incl. internship)',
      about: 'Ayurveda, Homoeopathy, Unani and Siddha medicine. Counselling by AACCC (All-India quota) and states, based on NEET-UG.',
      elig: '10+2 with Physics, Chemistry, Biology & English (min. 50%, 40% reserved).',
      exams: ['neet_ug'],
      careers: 'AYUSH Doctor, Medical Officer, Wellness Consultant, Researcher'
    },
    {
      id: 'bpharm', levels: ['after12'], rule: streams('PCM', 'PCB', 'PCMB'),
      name: 'B.Pharm (Pharmacy)', dur: '4 years',
      about: 'Pharmaceutical sciences — drug development, manufacturing, quality control and clinical pharmacy.',
      elig: '10+2 with Physics, Chemistry and Maths or Biology.',
      exams: ['mht_cet', 'kcet', 'wbjee', 'ap_eapcet', 'ts_eapcet', 'bitsat', 'cuet_ug'],
      careers: 'Pharmacist, Drug Inspector, QA/QC Officer, Medical Representative, Researcher'
    },
    {
      id: 'nursing', levels: ['after12'], rule: streams('PCB', 'PCMB'),
      name: 'B.Sc Nursing', dur: '4 years',
      about: 'Professional nursing degree regulated by the Indian Nursing Council.',
      elig: '10+2 with Physics, Chemistry, Biology & English (min. 45%, 40% reserved).',
      exams: ['aiims_nursing', ['neet_ug', 'Used by the Military Nursing Service and several states'], 'allied_state'],
      careers: 'Staff Nurse, Nursing Officer (AIIMS / Govt hospitals), Military Nursing, Nurse Educator'
    },
    {
      id: 'bpt', levels: ['after12'], rule: streams('PCB', 'PCMB'),
      name: 'BPT (Bachelor of Physiotherapy)', dur: '4.5 years (incl. internship)',
      about: 'Rehabilitation science — treating movement disorders, sports injuries and post-surgery recovery.',
      elig: '10+2 with Physics, Chemistry, Biology & English (min. ~50%).',
      exams: ['ipu_cet', 'allied_state', 'univ_test'],
      careers: 'Physiotherapist, Sports Physio, Rehabilitation Specialist'
    },
    {
      id: 'bvsc', levels: ['after12'], rule: streams('PCB', 'PCMB'),
      name: 'B.V.Sc & A.H. (Veterinary Science)', dur: '5.5 years (incl. internship)',
      about: 'Veterinary medicine and animal husbandry. 15% All-India quota seats are filled by VCI counselling based on NEET-UG.',
      elig: '10+2 with Physics, Chemistry, Biology & English (min. 50%, 47.5% reserved).',
      exams: [['neet_ug', 'Most states also use NEET-UG for their state quota']],
      careers: 'Veterinary Doctor, Veterinary Officer, Animal Scientist, Dairy / Poultry Industry'
    },
    {
      id: 'bsc_agri', levels: ['after12'], rule: streams('PCM', 'PCB', 'PCMB'),
      name: 'B.Sc (Hons) Agriculture', dur: '4 years',
      about: 'Crop science, soil science, horticulture, agri-business and agricultural engineering basics.',
      elig: '10+2 with Physics, Chemistry and Biology / Maths / Agriculture.',
      exams: [['cuet_ug', 'Used by ICAR for the All-India quota in agricultural universities'], 'mht_cet', 'kcet', 'ap_eapcet', 'ts_eapcet'],
      careers: 'Agricultural Officer, Agronomist, Bank Agri Officer, Agri-business, Researcher'
    },
    {
      id: 'marine', levels: ['after12'], rule: streams('PCM', 'PCMB'),
      name: 'B.Sc Nautical Science / B.Tech Marine Engineering (Merchant Navy)', dur: '3–4 years',
      about: 'Officer-track training for the merchant navy, approved by the Directorate General of Shipping.',
      elig: '10+2 with PCM (min. 60% in PCM) and min. 50% in English; medical fitness required.',
      exams: ['imu_cet'],
      careers: 'Deck Officer, Marine Engineer, Ship Captain / Chief Engineer, Port Management'
    },
    {
      id: 'nda', levels: ['after12'], rule: any12,
      name: 'NDA – Army, Navy & Air Force Officer Training', dur: '3 years at NDA + 1 year at service academy',
      about: 'Officer training with a degree (B.Sc / B.A. / B.Tech) at the National Defence Academy, Khadakwasla.',
      elig: 'Unmarried, age 16.5–19.5 years. Army wing: Class 12 in any stream. Navy & Air Force: Class 12 with Physics & Maths. Can apply while in Class 12.',
      exams: ['nda', ['jee_main', 'Indian Navy 10+2 B.Tech Cadet Entry (shortlisting by JEE Main rank)']],
      careers: 'Commissioned Officer in the Indian Army, Navy or Air Force'
    },
    {
      id: 'bca', levels: ['after12'], rule: any12,
      name: 'BCA (Computer Applications)', dur: '3–4 years',
      about: 'Programming, databases, networking, web and app development.',
      elig: '10+2 in any stream; many colleges require Maths in Class 12.',
      exams: ['cuet_ug', 'ipu_cet', 'set_symb', 'univ_test'],
      careers: 'Software Developer, Web Developer, System Administrator; MCA for higher roles'
    },
    {
      id: 'bcom', levels: ['after12'], rule: any12,
      name: 'B.Com / B.Com (Hons)', dur: '3–4 years',
      about: 'Accounting, finance, taxation, business law and economics.',
      elig: '10+2 in any stream (Commerce preferred). Some universities (e.g. DU B.Com Hons) require Maths in Class 12.',
      exams: ['cuet_ug', 'ipu_cet', 'set_symb', 'npat'],
      careers: 'Accountant, Banker, Tax Consultant, Financial Analyst; CA / CS / CMA / MBA'
    },
    {
      id: 'bba', levels: ['after12'], rule: any12,
      name: 'BBA / BMS / IPM (Integrated MBA at IIMs)', dur: '3–5 years',
      about: 'Business and management foundations. IIM Indore, Rohtak, Ranchi, Bodh Gaya and Jammu offer 5-year integrated BBA + MBA.',
      elig: '10+2 in any stream (IPM has age and Class 10/12 score limits).',
      exams: ['ipmat', 'jipmat', 'cuet_ug', 'set_symb', 'npat', 'ipu_cet'],
      careers: 'Business Analyst, Marketing / HR / Operations Executive, Entrepreneur; MBA'
    },
    {
      id: 'ba', levels: ['after12'], rule: any12,
      name: 'B.A. / B.A. (Hons)', dur: '3–4 years',
      about: 'Economics, Psychology, Political Science, History, English, Sociology, Geography, languages and more.',
      elig: '10+2 in any stream.',
      exams: ['cuet_ug', 'ipu_cet', 'univ_test'],
      careers: 'Civil Services, Teacher, Journalist, Psychologist, Economist, Content Writer'
    },
    {
      id: 'llb5', levels: ['after12'], rule: any12,
      name: 'Integrated Law – BA LLB / BBA LLB / B.Com LLB', dur: '5 years',
      about: 'Integrated undergraduate law degree — National Law Universities and other law schools.',
      elig: '10+2 in any stream with min. 45% (40% SC/ST) as per Bar Council of India norms.',
      exams: ['clat', 'ailet', ['set_symb', 'Symbiosis Law Admission Test (SLAT)'], ['mh_cet_law', '5-year LLB CET'], 'ipu_cet'],
      careers: 'Advocate, Corporate Lawyer, Judicial Services, Legal Advisor, Policy Analyst'
    },
    {
      id: 'bdes', levels: ['after12'], rule: any12,
      name: 'B.Des (Bachelor of Design)', dur: '4 years',
      about: 'Product, Communication, Fashion, Textile, Interaction/UX, Animation and Interior design.',
      elig: '10+2 in any stream.',
      exams: ['uceed', 'nid_dat', 'nift'],
      careers: 'Product / UX / Graphic / Fashion Designer, Animator, Design Researcher'
    },
    {
      id: 'bhm', levels: ['after12'], rule: any12,
      name: 'B.Sc Hospitality & Hotel Administration / BHM', dur: '3–4 years',
      about: 'Hotel operations, food production, front office, housekeeping and hospitality management.',
      elig: '10+2 in any stream with English as a subject.',
      exams: ['nchm_jee', 'univ_test'],
      careers: 'Hotel Manager, Chef, Airline / Cruise Hospitality, Event Management'
    },
    {
      id: 'bjmc', levels: ['after12'], rule: any12,
      name: 'BJMC / BA Journalism & Mass Communication', dur: '3 years',
      about: 'Journalism, advertising, PR, film and digital media.',
      elig: '10+2 in any stream.',
      exams: ['cuet_ug', 'ipu_cet', 'set_symb', 'univ_test'],
      careers: 'Journalist, Content Creator, PR / Advertising Professional, Film-maker'
    },
    {
      id: 'itep', levels: ['after12'], rule: any12,
      name: 'ITEP – Integrated B.A./B.Sc./B.Com. + B.Ed.', dur: '4 years',
      about: 'Integrated Teacher Education Programme under NEP 2020 — a degree plus B.Ed. in four years.',
      elig: '10+2 in any stream (subject choice depends on stream).',
      exams: ['ncet'],
      careers: 'School Teacher (after TET / CTET), Education Professional'
    },
    {
      id: 'ca', levels: ['after12', 'afterGrad'], rule: q => q.has12 || q.hasGrad,
      name: 'Chartered Accountancy (CA)', dur: '~4.5–5 years',
      about: 'Professional qualification in accounting, audit and taxation from ICAI, including practical training (articleship).',
      elig: 'After Class 12 (any stream) via CA Foundation. Graduates can use Direct Entry to CA Intermediate (Commerce grads 55%, others 60%).',
      exams: ['ca_found'],
      careers: 'Chartered Accountant, Auditor, Tax Consultant, CFO'
    },
    {
      id: 'cs', levels: ['after12', 'afterGrad'], rule: q => q.has12 || q.hasGrad,
      name: 'Company Secretary (CS)', dur: '~3–4 years',
      about: 'Professional qualification in corporate law, governance and compliance from ICSI.',
      elig: 'After Class 12 or graduation; register for CS Executive after clearing CSEET (some categories are exempt — check ICSI).',
      exams: ['cseet'],
      careers: 'Company Secretary, Compliance Officer, Corporate Legal Advisor'
    },
    {
      id: 'cma', levels: ['after12', 'afterGrad'], rule: q => q.has12 || q.hasGrad,
      name: 'Cost & Management Accountancy (CMA)', dur: '~3–4 years',
      about: 'Professional qualification in cost accounting and financial management from ICMAI.',
      elig: 'After Class 12 via CMA Foundation; graduates can enter CMA Intermediate directly.',
      exams: ['cma_found'],
      careers: 'Cost Accountant, Financial Controller, Management Accountant'
    },

    /* ---------- After Graduation ---------- */
    {
      id: 'mtech', levels: ['afterGrad'], rule: grads('BTECH'),
      name: 'M.Tech / M.E.', dur: '2 years',
      about: 'Specialised postgraduate engineering — also leads to research and PSU jobs.',
      elig: 'B.Tech / B.E. (some institutes also admit M.Sc / MCA holders).',
      exams: ['gate', 'univ_test'],
      careers: 'Senior Engineer, R&D Engineer, Assistant Professor, PSU Engineer'
    },
    {
      id: 'msc', levels: ['afterGrad'], rule: grads('BSC_PCM', 'BSC_CS', 'BSC_BIO', 'BSC_AGRI', 'BTECH', 'BPHARM'),
      name: 'M.Sc / M.S. (Research)', dur: '2 years',
      about: 'Master\'s in Physics, Chemistry, Maths, Statistics, Life Sciences, Biotechnology, Data Science and more.',
      elig: 'B.Sc in the relevant subject (some programmes accept B.Tech / B.Pharm).',
      exams: ['iit_jam', 'cuet_pg', ['isi_cmi', 'M.Stat, M.Math, M.Sc Data Science'], 'univ_test'],
      careers: 'Scientist, Data Scientist, Lecturer, Research (Ph.D), Industry R&D'
    },
    {
      id: 'msc_agri', levels: ['afterGrad'], rule: grads('BSC_AGRI', 'BVSC'),
      name: 'M.Sc (Agriculture) / M.V.Sc', dur: '2 years',
      about: 'Specialisation in agronomy, plant breeding, soil science, horticulture, animal science and more.',
      elig: 'B.Sc Agriculture or allied degree (B.V.Sc for M.V.Sc).',
      exams: ['icar_pg', 'univ_test'],
      careers: 'Agricultural Scientist (ARS), Agri Officer, Research, Agri-business'
    },
    {
      id: 'ma', levels: ['afterGrad'], rule: anyGrad,
      name: 'M.A.', dur: '2 years',
      about: 'Master\'s in Economics, English, History, Political Science, Psychology, Sociology and more.',
      elig: 'Any bachelor\'s degree (subject-specific requirements apply for some programmes).',
      exams: ['cuet_pg', 'univ_test'],
      careers: 'Lecturer (after NET), Researcher, Civil Services, Policy Analyst, Content & Media'
    },
    {
      id: 'mcom', levels: ['afterGrad'], rule: grads('BCOM', 'BBA'),
      name: 'M.Com', dur: '2 years',
      about: 'Advanced accounting, finance, taxation and business economics.',
      elig: 'B.Com (some universities accept BBA / BMS).',
      exams: ['cuet_pg', 'univ_test'],
      careers: 'Accountant, Finance Manager, Lecturer (after NET), Banking'
    },
    {
      id: 'mba', levels: ['afterGrad'], rule: anyGrad,
      name: 'MBA / PGDM', dur: '2 years',
      about: 'Management in Finance, Marketing, HR, Operations, Business Analytics and more — IIMs and other B-schools.',
      elig: 'Any bachelor\'s degree with min. 50% (45% reserved). Final-year students can apply.',
      exams: ['cat', 'xat', 'cmat', 'mat', 'snap', 'nmat', 'mah_cet_mba', 'gmat'],
      careers: 'Manager, Consultant, Investment Banker, Product Manager, Entrepreneur'
    },
    {
      id: 'mca', levels: ['afterGrad'], rule: q => grads('BCA', 'BSC_CS', 'BSC_PCM', 'BTECH')(q) || (q.hasGrad && ['PCM', 'PCMB', 'COMM'].includes(q.stream)),
      name: 'MCA (Master of Computer Applications)', dur: '2 years',
      about: 'Advanced software development, systems and computer applications.',
      elig: 'Graduation (BCA / B.Sc / B.Com / B.A.) with Maths at 10+2 or graduation level, as per AICTE.',
      exams: ['nimcet', 'cuet_pg', 'tancet', 'univ_test'],
      careers: 'Software Engineer, System Analyst, Developer, IT Consultant'
    },
    {
      id: 'llb3', levels: ['afterGrad'], rule: anyGrad,
      name: 'LLB (3-year)', dur: '3 years',
      about: 'Law degree for graduates of any discipline.',
      elig: 'Any bachelor\'s degree with min. 45% (40% SC/ST), as per Bar Council of India.',
      exams: [['cuet_pg', 'Used by Delhi University, BHU and others'], ['mh_cet_law', '3-year LLB CET'], 'ts_lawcet', 'ap_lawcet', 'univ_test'],
      careers: 'Advocate, Corporate Lawyer, Judicial Services, Legal Advisor'
    },
    {
      id: 'llm', levels: ['afterGrad'], rule: grads('LLB'),
      name: 'LLM (Master of Laws)', dur: '1 year',
      about: 'Specialisation in corporate, constitutional, criminal, IP or international law.',
      elig: 'LLB (3-year or 5-year integrated).',
      exams: [['clat', 'CLAT PG'], ['ailet', 'AILET PG'], 'univ_test'],
      careers: 'Law Professor, Senior Counsel, Legal Researcher, Judicial Services'
    },
    {
      id: 'bed', levels: ['afterGrad'], rule: anyGrad,
      name: 'B.Ed (Bachelor of Education)', dur: '2 years',
      about: 'Teacher training for secondary and senior-secondary schools.',
      elig: 'Graduation / PG with min. 50% (B.E./B.Tech with Science & Maths: 55%), as per NCTE.',
      exams: ['bed_cet', ['cuet_pg', 'Used by some central universities'], 'univ_test'],
      careers: 'School Teacher (after CTET / State TET), Education Counsellor'
    },
    {
      id: 'med', levels: ['afterGrad'], rule: grads('BED'),
      name: 'M.Ed (Master of Education)', dur: '2 years',
      about: 'Advanced study of education — teacher educator and research track.',
      elig: 'B.Ed with min. 50%.',
      exams: ['cuet_pg', 'univ_test'],
      careers: 'Teacher Educator, Lecturer in B.Ed colleges (after NET), Curriculum Designer'
    },
    {
      id: 'mdes', levels: ['afterGrad'], rule: anyGrad,
      name: 'M.Des (Master of Design)', dur: '2 years',
      about: 'Industrial, Communication, Interaction, Animation and Fashion design — IITs, IISc, NID, NIFT.',
      elig: 'Any bachelor\'s degree / diploma of at least 3 years after 10+2 (programme-wise conditions apply).',
      exams: ['ceed', 'nid_dat', 'nift'],
      careers: 'Senior Designer, UX Lead, Design Manager, Design Faculty'
    },
    {
      id: 'march', levels: ['afterGrad'], rule: grads('BARCH'),
      name: 'M.Arch / M.Plan', dur: '2 years',
      about: 'Specialised architecture, urban design and planning.',
      elig: 'B.Arch (B.Plan / B.Tech Civil for some planning programmes).',
      exams: [['gate', 'Architecture & Planning (AR) paper'], 'univ_test'],
      careers: 'Senior Architect, Urban Planner, Conservation Architect, Faculty'
    },
    {
      id: 'md_ms', levels: ['afterGrad'], rule: grads('MBBS'),
      name: 'MD / MS / DNB (Medical PG)', dur: '3 years',
      about: 'Clinical specialisation — Medicine, Surgery, Paediatrics, Radiology, Orthopaedics and more.',
      elig: 'MBBS with completed internship and medical registration.',
      exams: ['neet_pg', 'ini_cet'],
      careers: 'Specialist Doctor, Consultant, Medical Faculty'
    },
    {
      id: 'mds', levels: ['afterGrad'], rule: grads('BDS'),
      name: 'MDS (Master of Dental Surgery)', dur: '3 years',
      about: 'Dental specialisation — Orthodontics, Oral Surgery, Prosthodontics and more.',
      elig: 'BDS with completed internship and dental registration.',
      exams: ['neet_mds', 'ini_cet'],
      careers: 'Dental Specialist, Dental Faculty, Clinic Owner'
    },
    {
      id: 'mpharm', levels: ['afterGrad'], rule: grads('BPHARM'),
      name: 'M.Pharm / M.S. (Pharm)', dur: '2 years',
      about: 'Pharmaceutics, Pharmacology, Medicinal Chemistry, Regulatory Affairs and more.',
      elig: 'B.Pharm (min. 55% at most institutes).',
      exams: ['gpat', 'niper_jee', 'univ_test'],
      careers: 'R&D Scientist, Regulatory Affairs, Clinical Research, Pharmacy Faculty'
    },
    {
      id: 'msc_nursing', levels: ['afterGrad'], rule: grads('BSC_NURSING'),
      name: 'M.Sc Nursing', dur: '2 years',
      about: 'Specialised nursing — Medical-Surgical, Paediatric, Community Health, Psychiatric nursing.',
      elig: 'B.Sc Nursing with min. 55% and (usually) 1 year of work experience; registered nurse.',
      exams: ['nursing_pg'],
      careers: 'Nurse Educator, Nursing Superintendent, Clinical Nurse Specialist'
    },
    {
      id: 'msw', levels: ['afterGrad'], rule: anyGrad,
      name: 'MSW / MA Social Work', dur: '2 years',
      about: 'Community development, HR, healthcare and policy-focused social work.',
      elig: 'Any bachelor\'s degree.',
      exams: [['cuet_pg', 'Used by TISS, Delhi University, Jamia and others'], 'univ_test'],
      careers: 'NGO / CSR Manager, HR Professional, Counsellor, Policy & Development Sector'
    },
    {
      id: 'mjmc', levels: ['afterGrad'], rule: anyGrad,
      name: 'MA / PG Diploma in Journalism & Mass Communication', dur: '1–2 years',
      about: 'Advanced journalism, broadcast, digital media, advertising and PR.',
      elig: 'Any bachelor\'s degree.',
      exams: ['cuet_pg', ['snap', 'For MBA (Communication) at Symbiosis SIMC'], 'univ_test'],
      careers: 'Journalist, Editor, News Anchor, Media Planner, Corporate Communications'
    },

    /* ---------- After Post Graduation ---------- */
    {
      id: 'phd_sci', levels: ['afterPG'], rule: pgs('MSC', 'MTECH', 'MCA', 'MPHARM', 'MARCH', 'MDES'),
      name: 'Ph.D – Science & Engineering', dur: '3–6 years',
      about: 'Doctoral research at IITs, IISc, IISERs, NITs, CSIR labs and universities (with fellowship).',
      elig: 'Master\'s degree in science / engineering with min. 55% (outstanding B.Tech graduates can apply directly at many IITs).',
      exams: ['gate', 'csir_net', 'jest', ['icmr_jrf', 'Life sciences'], 'univ_test'],
      careers: 'Scientist (ISRO, DRDO, BARC, CSIR), Professor, Industry R&D'
    },
    {
      id: 'phd_hum', levels: ['afterPG'], rule: pgs('MA', 'MCOM', 'LLM', 'MED', 'MSW'),
      name: 'Ph.D – Humanities, Social Sciences, Commerce, Law & Education', dur: '3–6 years',
      about: 'Doctoral research in economics, history, languages, sociology, commerce, law, education and more.',
      elig: 'Master\'s degree with min. 55% (50% reserved), as per UGC.',
      exams: [['ugc_net', 'NET score is used for Ph.D admission and JRF fellowship'], 'univ_test'],
      careers: 'Professor, Researcher, Policy Expert, Think-tank Fellow'
    },
    {
      id: 'phd_mgmt', levels: ['afterPG'], rule: anyPG,
      name: 'Ph.D / FPM in Management', dur: '4–5 years',
      about: 'Doctoral programmes in management at IIMs, XLRI, MDI and universities.',
      elig: 'Master\'s degree (any discipline) with min. 55%, or a 4-year bachelor\'s degree with high scores (institute-specific).',
      exams: ['cat', 'gmat', ['ugc_net', 'Management / Commerce'], 'univ_test'],
      careers: 'Management Professor, Research Scientist, Consultant'
    },
    {
      id: 'dm_mch', levels: ['afterPG'], rule: pgs('MD_MS'),
      name: 'DM / M.Ch (Super-speciality)', dur: '3 years',
      about: 'Super-speciality medicine — Cardiology, Neurology, Gastroenterology (DM); Neurosurgery, CTVS, Urology (M.Ch).',
      elig: 'MD / MS / DNB in the relevant broad speciality.',
      exams: ['neet_ss', 'ini_ss'],
      careers: 'Super-specialist Consultant, Medical Faculty'
    },
    {
      id: 'phd_med', levels: ['afterPG'], rule: pgs('MD_MS', 'MDS', 'MPHARM', 'MSC_NURSING', 'MSC'),
      name: 'Ph.D – Medical & Health Sciences', dur: '3–5 years',
      about: 'Biomedical, clinical, public-health and pharmaceutical research at AIIMS, PGIMER, JIPMER, NIPERs and universities.',
      elig: 'MD / MS / MDS / M.Pharm / M.Sc Nursing / M.Sc (life sciences) — institute-specific.',
      exams: [['icmr_jrf', 'Fellowship for life-science researchers'], ['univ_test', 'AIIMS / PGIMER / JIPMER Ph.D entrance']],
      careers: 'Medical Scientist, Clinical Researcher, Faculty'
    },

    /* ---------- After Doctorate ---------- */
    {
      id: 'postdoc', levels: ['afterPhD'], rule: anyPhD,
      name: 'Post-Doctoral Fellowship (PDF)', dur: '1–3 years',
      about: 'Independent research positions after the Ph.D at Indian research institutes and universities.',
      elig: 'Ph.D awarded (or thesis submitted, for some schemes); age limits apply for some fellowships.',
      exams: ['anrf_npdf', 'ugc_kothari', ['icmr_pdf', 'Biomedical & health research'], 'inst_pdf'],
      careers: 'Scientist, Assistant Professor, Industry Research Lead'
    },
    {
      id: 'asst_prof', levels: ['afterPhD'], rule: anyPhD,
      name: 'Assistant Professor (Academic career)', dur: 'Career',
      about: 'Teaching and research positions at universities, IITs, NITs and colleges.',
      elig: 'Ph.D (as per UGC Regulations) or NET / SET with a master\'s degree.',
      exams: ['faculty_rec', ['ugc_net', 'Needed if your Ph.D does not meet UGC exemption conditions'], 'state_set'],
      careers: 'Assistant → Associate → Professor, Head of Department, Dean',
      collegeTags: ['phd_sci', 'phd_hum', 'phd_mgmt', 'phd_med']
    }
  ];

  /* ------------------------------------------------------------------ */
  /* Cities: key -> [name, state, lat, lng]                               */
  /* ------------------------------------------------------------------ */
  const CITY_ROWS = {
    'delhi': ['New Delhi', 'Delhi', 28.6139, 77.2090],
    'mumbai': ['Mumbai', 'Maharashtra', 19.0760, 72.8777],
    'navi-mumbai': ['Navi Mumbai', 'Maharashtra', 19.0330, 73.0297],
    'pune': ['Pune', 'Maharashtra', 18.5204, 73.8567],
    'nagpur': ['Nagpur', 'Maharashtra', 21.1458, 79.0882],
    'bengaluru': ['Bengaluru', 'Karnataka', 12.9716, 77.5946],
    'mysuru': ['Mysuru', 'Karnataka', 12.2958, 76.6394],
    'manipal': ['Manipal', 'Karnataka', 13.3525, 74.7928],
    'mangaluru': ['Mangaluru (Surathkal)', 'Karnataka', 13.0108, 74.7943],
    'chennai': ['Chennai', 'Tamil Nadu', 13.0827, 80.2707],
    'vellore': ['Vellore', 'Tamil Nadu', 12.9165, 79.1325],
    'coimbatore': ['Coimbatore', 'Tamil Nadu', 11.0168, 76.9558],
    'tiruchirappalli': ['Tiruchirappalli', 'Tamil Nadu', 10.7905, 78.7047],
    'hyderabad': ['Hyderabad', 'Telangana', 17.3850, 78.4867],
    'warangal': ['Warangal', 'Telangana', 17.9689, 79.5941],
    'kolkata': ['Kolkata', 'West Bengal', 22.5726, 88.3639],
    'kharagpur': ['Kharagpur', 'West Bengal', 22.3460, 87.2320],
    'durgapur': ['Durgapur', 'West Bengal', 23.5204, 87.3119],
    'kalyani': ['Kalyani', 'West Bengal', 22.9751, 88.4345],
    'ahmedabad': ['Ahmedabad', 'Gujarat', 23.0225, 72.5714],
    'gandhinagar': ['Gandhinagar', 'Gujarat', 23.2156, 72.6369],
    'anand': ['Anand', 'Gujarat', 22.5645, 72.9289],
    'vadodara': ['Vadodara', 'Gujarat', 22.3072, 73.1812],
    'jamnagar': ['Jamnagar', 'Gujarat', 22.4707, 70.0577],
    'jaipur': ['Jaipur', 'Rajasthan', 26.9124, 75.7873],
    'pilani': ['Pilani', 'Rajasthan', 28.3670, 75.6040],
    'jodhpur': ['Jodhpur', 'Rajasthan', 26.2389, 73.0243],
    'udaipur': ['Udaipur', 'Rajasthan', 24.5854, 73.7125],
    'ajmer': ['Ajmer', 'Rajasthan', 26.4499, 74.6399],
    'lucknow': ['Lucknow', 'Uttar Pradesh', 26.8467, 80.9462],
    'kanpur': ['Kanpur', 'Uttar Pradesh', 26.4499, 80.3319],
    'varanasi': ['Varanasi', 'Uttar Pradesh', 25.3176, 82.9739],
    'prayagraj': ['Prayagraj', 'Uttar Pradesh', 25.4358, 81.8463],
    'aligarh': ['Aligarh', 'Uttar Pradesh', 27.8974, 78.0880],
    'noida': ['Noida', 'Uttar Pradesh', 28.5355, 77.3910],
    'gorakhpur': ['Gorakhpur', 'Uttar Pradesh', 26.7606, 83.3732],
    'bareilly': ['Bareilly', 'Uttar Pradesh', 28.3670, 79.4304],
    'roorkee': ['Roorkee', 'Uttarakhand', 29.8543, 77.8880],
    'dehradun': ['Dehradun', 'Uttarakhand', 30.3165, 78.0322],
    'rishikesh': ['Rishikesh', 'Uttarakhand', 30.0869, 78.2676],
    'pantnagar': ['Pantnagar', 'Uttarakhand', 29.0222, 79.4908],
    'kashipur': ['Kashipur', 'Uttarakhand', 29.2104, 78.9619],
    'chandigarh': ['Chandigarh', 'Chandigarh', 30.7333, 76.7794],
    'mohali': ['Mohali', 'Punjab', 30.7046, 76.7179],
    'patiala': ['Patiala', 'Punjab', 30.3398, 76.3869],
    'amritsar': ['Amritsar', 'Punjab', 31.6340, 74.8723],
    'ludhiana': ['Ludhiana', 'Punjab', 30.9010, 75.8573],
    'phagwara': ['Phagwara', 'Punjab', 31.2240, 75.7708],
    'bathinda': ['Bathinda', 'Punjab', 30.2110, 74.9455],
    'rupnagar': ['Rupnagar (Ropar)', 'Punjab', 30.9664, 76.5331],
    'gurugram': ['Gurugram', 'Haryana', 28.4595, 77.0266],
    'sonipat': ['Sonipat', 'Haryana', 28.9931, 77.0151],
    'kurukshetra': ['Kurukshetra', 'Haryana', 29.9695, 76.8783],
    'rohtak': ['Rohtak', 'Haryana', 28.8955, 76.6066],
    'hisar': ['Hisar', 'Haryana', 29.1492, 75.7217],
    'bhopal': ['Bhopal', 'Madhya Pradesh', 23.2599, 77.4126],
    'indore': ['Indore', 'Madhya Pradesh', 22.7196, 75.8577],
    'jabalpur': ['Jabalpur', 'Madhya Pradesh', 23.1815, 79.9864],
    'raipur': ['Raipur', 'Chhattisgarh', 21.2514, 81.6296],
    'bhubaneswar': ['Bhubaneswar', 'Odisha', 20.2961, 85.8245],
    'cuttack': ['Cuttack', 'Odisha', 20.4625, 85.8830],
    'rourkela': ['Rourkela', 'Odisha', 22.2604, 84.8536],
    'sambalpur': ['Sambalpur', 'Odisha', 21.4669, 83.9812],
    'patna': ['Patna', 'Bihar', 25.5941, 85.1376],
    'bodh-gaya': ['Bodh Gaya', 'Bihar', 24.6961, 84.9869],
    'ranchi': ['Ranchi', 'Jharkhand', 23.3441, 85.3096],
    'dhanbad': ['Dhanbad', 'Jharkhand', 23.7957, 86.4304],
    'jamshedpur': ['Jamshedpur', 'Jharkhand', 22.8046, 86.2029],
    'guwahati': ['Guwahati', 'Assam', 26.1445, 91.7362],
    'silchar': ['Silchar', 'Assam', 24.8333, 92.7789],
    'shillong': ['Shillong', 'Meghalaya', 25.5788, 91.8933],
    'imphal': ['Imphal', 'Manipur', 24.8170, 93.9368],
    'agartala': ['Agartala', 'Tripura', 23.8315, 91.2868],
    'thiruvananthapuram': ['Thiruvananthapuram', 'Kerala', 8.5241, 76.9366],
    'kochi': ['Kochi', 'Kerala', 9.9312, 76.2673],
    'kozhikode': ['Kozhikode', 'Kerala', 11.2588, 75.7804],
    'thrissur': ['Thrissur', 'Kerala', 10.5276, 76.2144],
    'kannur': ['Kannur (Ezhimala)', 'Kerala', 11.8745, 75.3704],
    'visakhapatnam': ['Visakhapatnam', 'Andhra Pradesh', 17.6868, 83.2185],
    'vijayawada': ['Vijayawada', 'Andhra Pradesh', 16.5062, 80.6480],
    'tirupati': ['Tirupati', 'Andhra Pradesh', 13.6288, 79.4192],
    'mangalagiri': ['Mangalagiri', 'Andhra Pradesh', 16.4307, 80.5525],
    'panaji': ['Panaji (Goa)', 'Goa', 15.4909, 73.8278],
    'srinagar': ['Srinagar', 'Jammu & Kashmir', 34.0837, 74.7973],
    'jammu': ['Jammu', 'Jammu & Kashmir', 32.7266, 74.8570],
    'shimla': ['Shimla', 'Himachal Pradesh', 31.1048, 77.1734],
    'mandi': ['Mandi', 'Himachal Pradesh', 31.7084, 76.9319],
    'paonta-sahib': ['Paonta Sahib (Sirmaur)', 'Himachal Pradesh', 30.4384, 77.6245],
    'puducherry': ['Puducherry', 'Puducherry', 11.9416, 79.8083]
  };

  const CITIES = {};
  Object.keys(CITY_ROWS).forEach(key => {
    const [name, state, lat, lng] = CITY_ROWS[key];
    CITIES[key] = { key, name, state, lat, lng };
  });

  /* ------------------------------------------------------------------ */
  /* Institutions: [name, city key, type, space-separated course ids]     */
  /* Course ids here link an institution to the courses it offers.        */
  /* ------------------------------------------------------------------ */
  const INSTITUTION_ROWS = [
    /* IITs, IISc, IISERs & research institutes */
    ['IIT Bombay', 'mumbai', 'Govt (INI)', 'btech bsc_phy mtech msc mba bdes mdes phd_sci phd_hum phd_mgmt postdoc'],
    ['IIT Delhi', 'delhi', 'Govt (INI)', 'btech mtech msc mba bdes mdes phd_sci phd_hum phd_mgmt postdoc'],
    ['IIT Madras', 'chennai', 'Govt (INI)', 'btech bsc_phy mtech msc mba phd_sci phd_hum phd_mgmt postdoc'],
    ['IIT Kanpur', 'kanpur', 'Govt (INI)', 'btech bsc_phy mtech msc mba mdes phd_sci phd_hum phd_mgmt postdoc'],
    ['IIT Kharagpur', 'kharagpur', 'Govt (INI)', 'btech barch mtech msc mba llb3 phd_sci phd_hum phd_mgmt postdoc'],
    ['IIT Roorkee', 'roorkee', 'Govt (INI)', 'btech barch march mtech msc mba phd_sci phd_hum phd_mgmt postdoc'],
    ['IIT Guwahati', 'guwahati', 'Govt (INI)', 'btech bdes mdes mtech msc ma phd_sci phd_hum postdoc'],
    ['IIT Hyderabad', 'hyderabad', 'Govt (INI)', 'btech bdes mdes mtech msc phd_sci phd_hum postdoc'],
    ['IIT (BHU) Varanasi', 'varanasi', 'Govt (INI)', 'btech mtech phd_sci postdoc'],
    ['IIT (ISM) Dhanbad', 'dhanbad', 'Govt (INI)', 'btech mtech msc mba phd_sci phd_mgmt'],
    ['IIT Indore', 'indore', 'Govt (INI)', 'btech mtech msc phd_sci phd_hum'],
    ['IIT Gandhinagar', 'gandhinagar', 'Govt (INI)', 'btech mtech msc ma phd_sci phd_hum postdoc'],
    ['IIT Jodhpur', 'jodhpur', 'Govt (INI)', 'btech mtech msc mba phd_sci'],
    ['IIT Bhubaneswar', 'bhubaneswar', 'Govt (INI)', 'btech mtech msc phd_sci'],
    ['IIT Mandi', 'mandi', 'Govt (INI)', 'btech mtech msc phd_sci'],
    ['IIT Ropar', 'rupnagar', 'Govt (INI)', 'btech mtech msc phd_sci'],
    ['IIT Tirupati', 'tirupati', 'Govt (INI)', 'btech mtech msc phd_sci'],
    ['Indian Institute of Science (IISc)', 'bengaluru', 'Govt (Deemed)', 'bsc_phy bsc_bio mtech mdes mba phd_sci postdoc'],
    ['IISER Pune', 'pune', 'Govt (INI)', 'bsc_phy bsc_bio phd_sci postdoc'],
    ['IISER Kolkata', 'kalyani', 'Govt (INI)', 'bsc_phy bsc_bio phd_sci postdoc'],
    ['IISER Mohali', 'mohali', 'Govt (INI)', 'bsc_phy bsc_bio phd_sci postdoc'],
    ['IISER Bhopal', 'bhopal', 'Govt (INI)', 'bsc_phy bsc_bio phd_sci postdoc'],
    ['IISER Thiruvananthapuram', 'thiruvananthapuram', 'Govt (INI)', 'bsc_phy bsc_bio phd_sci postdoc'],
    ['IISER Tirupati', 'tirupati', 'Govt (INI)', 'bsc_phy bsc_bio phd_sci'],
    ['NISER Bhubaneswar', 'bhubaneswar', 'Govt', 'bsc_phy bsc_bio phd_sci postdoc'],
    ['Indian Statistical Institute (ISI)', 'kolkata', 'Govt (INI)', 'bsc_phy msc phd_sci postdoc'],
    ['Chennai Mathematical Institute (CMI)', 'chennai', 'Private (Deemed)', 'bsc_phy msc phd_sci'],
    ['Tata Institute of Fundamental Research (TIFR)', 'mumbai', 'Govt (Deemed)', 'phd_sci postdoc'],
    ['National Centre for Biological Sciences (NCBS)', 'bengaluru', 'Govt', 'phd_sci postdoc'],
    ['Raman Research Institute (RRI)', 'bengaluru', 'Govt', 'phd_sci postdoc'],
    ['JNCASR', 'bengaluru', 'Govt (Deemed)', 'phd_sci postdoc'],
    ['CSIR-National Chemical Laboratory', 'pune', 'Govt', 'phd_sci postdoc'],
    ['CSIR-CCMB', 'hyderabad', 'Govt', 'phd_sci postdoc'],
    ['IUCAA', 'pune', 'Govt', 'phd_sci postdoc'],
    ['Physical Research Laboratory (PRL)', 'ahmedabad', 'Govt', 'phd_sci postdoc'],

    /* NITs, IIITs & engineering colleges */
    ['NIT Tiruchirappalli', 'tiruchirappalli', 'Govt (INI)', 'btech barch mtech mca mba msc phd_sci'],
    ['NIT Karnataka, Surathkal', 'mangaluru', 'Govt (INI)', 'btech mtech mca mba msc phd_sci'],
    ['NIT Warangal', 'warangal', 'Govt (INI)', 'btech mtech mca mba msc phd_sci'],
    ['NIT Rourkela', 'rourkela', 'Govt (INI)', 'btech mtech msc mba phd_sci'],
    ['NIT Calicut', 'kozhikode', 'Govt (INI)', 'btech barch mtech mca mba msc phd_sci'],
    ['MNIT Jaipur', 'jaipur', 'Govt (INI)', 'btech barch mtech mba phd_sci'],
    ['VNIT Nagpur', 'nagpur', 'Govt (INI)', 'btech barch mtech phd_sci'],
    ['MNNIT Allahabad', 'prayagraj', 'Govt (INI)', 'btech mtech mca mba phd_sci'],
    ['MANIT Bhopal', 'bhopal', 'Govt (INI)', 'btech barch mtech mca phd_sci'],
    ['NIT Durgapur', 'durgapur', 'Govt (INI)', 'btech mtech mca mba phd_sci'],
    ['NIT Patna', 'patna', 'Govt (INI)', 'btech barch mtech phd_sci'],
    ['NIT Kurukshetra', 'kurukshetra', 'Govt (INI)', 'btech mtech mca mba phd_sci'],
    ['NIT Silchar', 'silchar', 'Govt (INI)', 'btech mtech mba phd_sci'],
    ['NIT Srinagar', 'srinagar', 'Govt (INI)', 'btech mtech phd_sci'],
    ['IIIT Hyderabad', 'hyderabad', 'Deemed', 'btech mtech phd_sci'],
    ['IIIT Delhi', 'delhi', 'Govt (State)', 'btech mtech phd_sci'],
    ['IIIT Allahabad', 'prayagraj', 'Govt (INI)', 'btech mtech mba phd_sci'],
    ['BITS Pilani', 'pilani', 'Deemed', 'btech bpharm msc mtech mba mpharm phd_sci'],
    ['BITS Pilani – Hyderabad Campus', 'hyderabad', 'Deemed', 'btech bpharm msc mtech mpharm phd_sci'],
    ['BITS Pilani – K K Birla Goa Campus', 'panaji', 'Deemed', 'btech msc mtech phd_sci'],
    ['Vellore Institute of Technology (VIT)', 'vellore', 'Deemed', 'btech mtech mca msc mba phd_sci'],
    ['SRM Institute of Science & Technology', 'chennai', 'Deemed', 'btech mtech mbbs bds bpharm nursing bba bca bcom bsc_bio llb5 bhm mba mca phd_sci'],
    ['Manipal Academy of Higher Education (MAHE)', 'manipal', 'Deemed', 'btech barch bdes bpharm mbbs bds nursing bpt bhm bjmc bsc_bio mtech mpharm md_ms mds msc_nursing phd_sci phd_med'],
    ['Jadavpur University', 'kolkata', 'Govt (State)', 'btech barch bpharm bsc_phy bsc_bio ba mtech mpharm msc ma phd_sci phd_hum'],
    ['Anna University (CEG, ACT, SAP, MIT)', 'chennai', 'Govt (State)', 'btech barch mtech march mca mba msc phd_sci phd_mgmt'],
    ['COEP Technological University', 'pune', 'Govt (State)', 'btech mtech phd_sci'],
    ['Delhi Technological University (DTU)', 'delhi', 'Govt (State)', 'btech bdes mtech mba phd_sci'],
    ['Netaji Subhas University of Technology (NSUT)', 'delhi', 'Govt (State)', 'btech mtech phd_sci'],
    ['Punjab Engineering College (PEC)', 'chandigarh', 'Govt (Deemed)', 'btech mtech phd_sci'],
    ['Thapar Institute of Engineering & Technology', 'patiala', 'Deemed', 'btech mtech mca phd_sci'],
    ['RV College of Engineering', 'bengaluru', 'Private', 'btech mtech mca'],
    ['PSG College of Technology', 'coimbatore', 'Aided', 'btech mtech mca mba msc'],
    ['IIEST Shibpur', 'kolkata', 'Govt (INI)', 'btech barch mtech phd_sci'],
    ['Institute of Chemical Technology (ICT)', 'mumbai', 'Govt (Deemed)', 'btech bpharm mtech mpharm phd_sci'],
    ['CUSAT – Cochin University of Science & Technology', 'kochi', 'Govt (State)', 'btech llb5 mtech mba mca msc llm phd_sci'],

    /* Central & state universities */
    ['University of Delhi (DU) – incl. SRCC, Hindu, Miranda House, St. Stephen\'s', 'delhi', 'Govt (Central)', 'ba bsc_phy bsc_bio bcom bba bjmc llb3 llm ma msc mcom mba mca bed med msw mbbs md_ms bds nursing phd_sci phd_hum'],
    ['Shri Ram College of Commerce (DU)', 'delhi', 'Govt (Central)', 'bcom ba mcom'],
    ['Lady Shri Ram College for Women (DU)', 'delhi', 'Govt (Central)', 'ba bcom bjmc ma'],
    ['Faculty of Management Studies (FMS), DU', 'delhi', 'Govt (Central)', 'mba phd_mgmt'],
    ['Jawaharlal Nehru University (JNU)', 'delhi', 'Govt (Central)', 'ba ma msc phd_sci phd_hum postdoc'],
    ['Jamia Millia Islamia', 'delhi', 'Govt (Central)', 'poly btech barch ba bcom bsc_phy bsc_bio llb5 bds mtech mba mca ma msc mcom msw mjmc bed med phd_sci phd_hum'],
    ['Aligarh Muslim University (AMU)', 'aligarh', 'Govt (Central)', 'poly btech barch mbbs bds ba bsc_phy bsc_bio bcom llb5 ma msc mcom mba mca msw bed med llm md_ms phd_sci phd_hum'],
    ['Banaras Hindu University (BHU)', 'varanasi', 'Govt (Central)', 'mbbs bds ayush bvsc ba bsc_phy bsc_bio bsc_agri bcom ma msc msc_agri mcom mba mca llb3 llm bed med md_ms mds phd_sci phd_hum phd_med'],
    ['University of Hyderabad', 'hyderabad', 'Govt (Central)', 'ma msc mba mtech mca mjmc phd_sci phd_hum postdoc'],
    ['Pondicherry University', 'puducherry', 'Govt (Central)', 'ma msc mcom mba mca phd_sci phd_hum'],
    ['North-Eastern Hill University (NEHU)', 'shillong', 'Govt (Central)', 'ma msc mcom mba phd_sci phd_hum'],
    ['Manipur University', 'imphal', 'Govt (Central)', 'ma msc phd_sci phd_hum'],
    ['Tripura University', 'agartala', 'Govt (Central)', 'ma msc phd_sci phd_hum'],
    ['University of Mumbai (incl. JBIMS)', 'mumbai', 'Govt (State)', 'ba bcom bsc_phy bsc_bio ma msc mcom mba mca bed phd_sci phd_hum'],
    ['Savitribai Phule Pune University', 'pune', 'Govt (State)', 'ba bcom bsc_phy bsc_bio ma msc mcom mba mca bed med phd_sci phd_hum'],
    ['University of Calcutta', 'kolkata', 'Govt (State)', 'ba bcom bsc_phy bsc_bio ma msc mcom llb3 llm bed phd_sci phd_hum'],
    ['Presidency University, Kolkata', 'kolkata', 'Govt (State)', 'ba bsc_phy bsc_bio ma msc phd_sci phd_hum'],
    ['University of Madras', 'chennai', 'Govt (State)', 'ba bcom bsc_phy bsc_bio ma msc mcom mba mca phd_sci phd_hum'],
    ['Madras Christian College', 'chennai', 'Aided', 'ba bcom bsc_phy bsc_bio ma msc mcom msw'],
    ['Loyola College, Chennai', 'chennai', 'Aided', 'ba bcom bba bsc_phy bsc_bio ma msc mcom msw'],
    ['Christ University', 'bengaluru', 'Deemed', 'ba bcom bba bca bsc_phy bsc_bio bjmc llb5 btech ma msc mcom mba mca msw phd_hum phd_mgmt'],
    ['Bangalore University', 'bengaluru', 'Govt (State)', 'ba bcom bsc_phy bsc_bio ma msc mcom mba llb3 bed phd_sci phd_hum'],
    ['University of Mysore', 'mysuru', 'Govt (State)', 'ba bcom bsc_phy bsc_bio ma msc mcom phd_sci phd_hum'],
    ['St. Xavier\'s College, Mumbai', 'mumbai', 'Aided', 'ba bsc_phy bsc_bio bba bjmc ma msc'],
    ['St. Xavier\'s College, Kolkata', 'kolkata', 'Aided', 'ba bcom bsc_phy bsc_bio bba bjmc ma msc mcom'],
    ['Fergusson College, Pune', 'pune', 'Aided', 'ba bsc_phy bsc_bio ma msc'],
    ['Osmania University', 'hyderabad', 'Govt (State)', 'btech ba bcom bsc_phy bsc_bio llb3 ma msc mcom mba mca bed phd_sci phd_hum'],
    ['Andhra University', 'visakhapatnam', 'Govt (State)', 'btech ba bcom bsc_phy bsc_bio llb5 llb3 ma msc mcom mba mca bed phd_sci phd_hum'],
    ['University of Lucknow', 'lucknow', 'Govt (State)', 'ba bcom bsc_phy bsc_bio llb3 llb5 ma msc mcom mba bed phd_sci phd_hum'],
    ['University of Rajasthan', 'jaipur', 'Govt (State)', 'ba bcom bsc_phy bsc_bio llb3 ma msc mcom bed phd_sci phd_hum'],
    ['Patna University', 'patna', 'Govt (State)', 'ba bcom bsc_phy bsc_bio llb3 ma msc mcom phd_sci phd_hum'],
    ['Gauhati University', 'guwahati', 'Govt (State)', 'ba bcom bsc_phy bsc_bio llb3 ma msc mcom phd_sci phd_hum'],
    ['Utkal University', 'bhubaneswar', 'Govt (State)', 'ba bcom bsc_phy bsc_bio ma msc mcom mba mca phd_sci phd_hum'],
    ['University of Kerala', 'thiruvananthapuram', 'Govt (State)', 'ba bcom bsc_phy bsc_bio ma msc mcom phd_sci phd_hum'],
    ['Gujarat University', 'ahmedabad', 'Govt (State)', 'ba bcom bsc_phy bsc_bio ma msc mcom mba bed phd_sci phd_hum'],
    ['The Maharaja Sayajirao University of Baroda', 'vadodara', 'Govt (State)', 'btech ba bcom bsc_phy bsc_bio ma msc mcom msw bed phd_sci phd_hum'],
    ['Devi Ahilya Vishwavidyalaya', 'indore', 'Govt (State)', 'btech ba bcom bsc_phy ma msc mcom mba mca phd_sci phd_hum'],
    ['University of Kashmir', 'srinagar', 'Govt (State)', 'ba bsc_phy bsc_bio ma msc mcom phd_sci phd_hum'],
    ['Himachal Pradesh University', 'shimla', 'Govt (State)', 'ba bcom ma msc mcom phd_sci phd_hum'],
    ['Panjab University', 'chandigarh', 'Govt (State)', 'btech ba bcom bsc_phy bsc_bio bpharm bds llb5 llb3 llm ma msc mcom mba mpharm phd_sci phd_hum'],
    ['Goa University', 'panaji', 'Govt (State)', 'ma msc mcom mba phd_sci phd_hum'],
    ['Doon University', 'dehradun', 'Govt (State)', 'ba bsc_phy ma msc phd_hum'],
    ['Guru Gobind Singh Indraprastha University (GGSIPU)', 'delhi', 'Govt (State)', 'btech bba bca bcom bjmc llb5 bpt nursing mbbs mba mca bed phd_sci phd_hum'],
    ['Amity University', 'noida', 'Private', 'btech bba bca bcom ba bjmc llb5 bpharm bsc_bio bdes bhm mba mca mtech ma msc llm phd_sci phd_mgmt'],
    ['Lovely Professional University (LPU)', 'phagwara', 'Private', 'btech bba bca bcom bpharm bhm bdes llb5 mba mca mtech msc'],
    ['Chandigarh University', 'mohali', 'Private', 'btech bba bca bpharm llb5 bhm mba mca mtech'],
    ['KIIT University', 'bhubaneswar', 'Deemed', 'btech mbbs bds llb5 bba bca bjmc mba mtech mca phd_sci'],
    ['Amrita Vishwa Vidyapeetham', 'coimbatore', 'Deemed', 'btech mtech mba mca msc phd_sci'],
    ['Amrita Institute of Medical Sciences', 'kochi', 'Deemed', 'mbbs bds nursing bpharm md_ms mds mpharm msc_nursing'],
    ['Symbiosis International University', 'pune', 'Deemed', 'bba bca llb5 llb3 bdes bjmc mba mjmc llm phd_hum phd_mgmt'],
    ['NMIMS', 'mumbai', 'Deemed', 'bba bcom btech bpharm llb5 mba mca mpharm phd_mgmt'],
    ['O.P. Jindal Global University', 'sonipat', 'Private', 'llb5 llb3 llm bba mba ba phd_hum'],

    /* Medical, dental, nursing, AYUSH, physiotherapy */
    ['AIIMS New Delhi', 'delhi', 'Govt (INI)', 'mbbs nursing md_ms mds msc_nursing dm_mch phd_med postdoc'],
    ['AIIMS Jodhpur', 'jodhpur', 'Govt (INI)', 'mbbs nursing md_ms dm_mch msc_nursing'],
    ['AIIMS Bhopal', 'bhopal', 'Govt (INI)', 'mbbs nursing md_ms dm_mch'],
    ['AIIMS Rishikesh', 'rishikesh', 'Govt (INI)', 'mbbs nursing md_ms dm_mch msc_nursing'],
    ['AIIMS Bhubaneswar', 'bhubaneswar', 'Govt (INI)', 'mbbs nursing md_ms dm_mch'],
    ['AIIMS Patna', 'patna', 'Govt (INI)', 'mbbs nursing md_ms'],
    ['AIIMS Raipur', 'raipur', 'Govt (INI)', 'mbbs nursing md_ms'],
    ['AIIMS Nagpur', 'nagpur', 'Govt (INI)', 'mbbs nursing md_ms'],
    ['AIIMS Mangalagiri', 'mangalagiri', 'Govt (INI)', 'mbbs nursing md_ms'],
    ['AIIMS Kalyani', 'kalyani', 'Govt (INI)', 'mbbs nursing md_ms'],
    ['AIIMS Guwahati', 'guwahati', 'Govt (INI)', 'mbbs'],
    ['AIIMS Gorakhpur', 'gorakhpur', 'Govt (INI)', 'mbbs md_ms'],
    ['AIIMS Bathinda', 'bathinda', 'Govt (INI)', 'mbbs md_ms'],
    ['JIPMER', 'puducherry', 'Govt (INI)', 'mbbs nursing md_ms dm_mch msc_nursing phd_med'],
    ['PGIMER Chandigarh', 'chandigarh', 'Govt (INI)', 'nursing md_ms mds dm_mch msc_nursing phd_med postdoc'],
    ['Christian Medical College (CMC)', 'vellore', 'Private (Minority)', 'mbbs nursing bpt md_ms dm_mch msc_nursing'],
    ['Armed Forces Medical College (AFMC)', 'pune', 'Govt', 'mbbs nursing md_ms'],
    ['Maulana Azad Medical College', 'delhi', 'Govt', 'mbbs md_ms'],
    ['Seth GS Medical College & KEM Hospital', 'mumbai', 'Govt', 'mbbs bpt md_ms dm_mch'],
    ['Grant Government Medical College', 'mumbai', 'Govt', 'mbbs md_ms'],
    ['Madras Medical College', 'chennai', 'Govt', 'mbbs md_ms dm_mch'],
    ['Bangalore Medical College & Research Institute', 'bengaluru', 'Govt', 'mbbs md_ms'],
    ['King George\'s Medical University (KGMU)', 'lucknow', 'Govt (State)', 'mbbs bds nursing md_ms mds dm_mch'],
    ['Osmania Medical College', 'hyderabad', 'Govt', 'mbbs md_ms'],
    ['Government Medical College, Thiruvananthapuram', 'thiruvananthapuram', 'Govt', 'mbbs md_ms'],
    ['B.J. Medical College', 'ahmedabad', 'Govt', 'mbbs md_ms'],
    ['SMS Medical College', 'jaipur', 'Govt', 'mbbs md_ms'],
    ['Medical College, Kolkata', 'kolkata', 'Govt', 'mbbs md_ms'],
    ['IPGMER & SSKM Hospital', 'kolkata', 'Govt', 'mbbs md_ms dm_mch'],
    ['Patna Medical College', 'patna', 'Govt', 'mbbs md_ms'],
    ['Maulana Azad Institute of Dental Sciences', 'delhi', 'Govt', 'bds mds'],
    ['Government Dental College & Hospital, Mumbai', 'mumbai', 'Govt', 'bds mds'],
    ['Saveetha Dental College', 'chennai', 'Deemed', 'bds mds'],
    ['Dr. R. Ahmed Dental College & Hospital', 'kolkata', 'Govt', 'bds mds'],
    ['Rajkumari Amrit Kaur College of Nursing (DU)', 'delhi', 'Govt', 'nursing msc_nursing'],
    ['National Institute of Ayurveda', 'jaipur', 'Govt (Deemed)', 'ayush'],
    ['Institute of Teaching & Research in Ayurveda (ITRA)', 'jamnagar', 'Govt (INI)', 'ayush'],
    ['National Institute of Homoeopathy', 'kolkata', 'Govt', 'ayush'],
    ['Ayurvedic & Unani Tibbia College', 'delhi', 'Govt', 'ayush'],
    ['Nehru Homoeopathic Medical College & Hospital', 'delhi', 'Govt', 'ayush'],
    ['Government Ayurveda College, Thiruvananthapuram', 'thiruvananthapuram', 'Govt', 'ayush'],
    ['Pt. Deendayal Upadhyaya National Institute for Persons with Physical Disabilities', 'delhi', 'Govt', 'bpt'],
    ['SVNIRTAR', 'cuttack', 'Govt', 'bpt'],

    /* Pharmacy */
    ['Jamia Hamdard', 'delhi', 'Deemed', 'bpharm mpharm mbbs nursing bpt ayush mba phd_sci phd_med'],
    ['Delhi Pharmaceutical Sciences & Research University (DPSRU)', 'delhi', 'Govt (State)', 'bpharm mpharm bpt phd_med'],
    ['NIPER Mohali', 'mohali', 'Govt (INI)', 'mpharm phd_med'],
    ['NIPER Hyderabad', 'hyderabad', 'Govt (INI)', 'mpharm phd_med'],
    ['NIPER Ahmedabad', 'gandhinagar', 'Govt (INI)', 'mpharm phd_med'],
    ['JSS Academy of Higher Education & Research', 'mysuru', 'Deemed', 'bpharm mpharm mbbs bds md_ms'],

    /* Veterinary & agriculture */
    ['ICAR-Indian Veterinary Research Institute (IVRI)', 'bareilly', 'Govt (Deemed)', 'bvsc msc_agri phd_sci'],
    ['Madras Veterinary College (TANUVAS)', 'chennai', 'Govt (State)', 'bvsc msc_agri'],
    ['LUVAS', 'hisar', 'Govt (State)', 'bvsc msc_agri'],
    ['GADVASU', 'ludhiana', 'Govt (State)', 'bvsc msc_agri'],
    ['Bombay Veterinary College (MAFSU)', 'mumbai', 'Govt (State)', 'bvsc'],
    ['West Bengal University of Animal & Fishery Sciences', 'kolkata', 'Govt (State)', 'bvsc msc_agri'],
    ['ICAR-Indian Agricultural Research Institute (IARI)', 'delhi', 'Govt (Deemed)', 'msc_agri phd_sci'],
    ['Punjab Agricultural University (PAU)', 'ludhiana', 'Govt (State)', 'bsc_agri msc_agri phd_sci'],
    ['Tamil Nadu Agricultural University (TNAU)', 'coimbatore', 'Govt (State)', 'bsc_agri msc_agri phd_sci'],
    ['G.B. Pant University of Agriculture & Technology', 'pantnagar', 'Govt (State)', 'bsc_agri btech bvsc msc_agri phd_sci'],
    ['University of Agricultural Sciences, Bangalore', 'bengaluru', 'Govt (State)', 'bsc_agri msc_agri phd_sci'],
    ['CCS Haryana Agricultural University', 'hisar', 'Govt (State)', 'bsc_agri msc_agri phd_sci'],
    ['Anand Agricultural University', 'anand', 'Govt (State)', 'bsc_agri bvsc msc_agri'],
    ['Jawaharlal Nehru Krishi Vishwa Vidyalaya', 'jabalpur', 'Govt (State)', 'bsc_agri msc_agri'],
    ['Kerala Agricultural University', 'thrissur', 'Govt (State)', 'bsc_agri msc_agri'],

    /* Law */
    ['National Law School of India University (NLSIU)', 'bengaluru', 'Govt (NLU)', 'llb5 llm phd_hum'],
    ['NALSAR University of Law', 'hyderabad', 'Govt (NLU)', 'llb5 llm mba phd_hum'],
    ['National Law University Delhi', 'delhi', 'Govt (NLU)', 'llb5 llm phd_hum'],
    ['WB National University of Juridical Sciences (NUJS)', 'kolkata', 'Govt (NLU)', 'llb5 llm phd_hum'],
    ['National Law University, Jodhpur', 'jodhpur', 'Govt (NLU)', 'llb5 llm'],
    ['Gujarat National Law University', 'gandhinagar', 'Govt (NLU)', 'llb5 llm'],
    ['National Law Institute University, Bhopal', 'bhopal', 'Govt (NLU)', 'llb5 llm'],
    ['Dr. Ram Manohar Lohiya National Law University', 'lucknow', 'Govt (NLU)', 'llb5 llm'],
    ['Maharashtra National Law University, Mumbai', 'mumbai', 'Govt (NLU)', 'llb5 llm'],
    ['Maharashtra National Law University, Nagpur', 'nagpur', 'Govt (NLU)', 'llb5 llm'],
    ['NUALS Kochi', 'kochi', 'Govt (NLU)', 'llb5 llm'],
    ['National Law University and Judicial Academy, Assam', 'guwahati', 'Govt (NLU)', 'llb5 llm'],
    ['Chanakya National Law University', 'patna', 'Govt (NLU)', 'llb5 llm'],
    ['Rajiv Gandhi National University of Law', 'patiala', 'Govt (NLU)', 'llb5 llm'],
    ['Damodaram Sanjivayya National Law University', 'visakhapatnam', 'Govt (NLU)', 'llb5 llm'],
    ['Tamil Nadu National Law University', 'tiruchirappalli', 'Govt (NLU)', 'llb5 llm'],
    ['Hidayatullah National Law University', 'raipur', 'Govt (NLU)', 'llb5 llm'],
    ['National Law University Odisha', 'cuttack', 'Govt (NLU)', 'llb5 llm'],
    ['National University of Study & Research in Law', 'ranchi', 'Govt (NLU)', 'llb5 llm'],
    ['Himachal Pradesh National Law University', 'shimla', 'Govt (NLU)', 'llb5 llm'],
    ['Government Law College, Mumbai', 'mumbai', 'Govt', 'llb5 llb3'],
    ['ILS Law College', 'pune', 'Aided', 'llb5 llb3'],
    ['Tamil Nadu Dr. Ambedkar Law University', 'chennai', 'Govt (State)', 'llb5 llb3 llm'],

    /* Design & architecture */
    ['National Institute of Design (NID), Ahmedabad', 'ahmedabad', 'Govt (INI)', 'bdes mdes'],
    ['NID Gandhinagar (PG campus)', 'gandhinagar', 'Govt (INI)', 'mdes'],
    ['NID Bengaluru (PG campus)', 'bengaluru', 'Govt (INI)', 'mdes'],
    ['NID Haryana', 'kurukshetra', 'Govt (INI)', 'bdes'],
    ['NID Madhya Pradesh', 'bhopal', 'Govt (INI)', 'bdes'],
    ['NID Andhra Pradesh', 'vijayawada', 'Govt (INI)', 'bdes'],
    ['NIFT Delhi', 'delhi', 'Govt', 'bdes mdes'],
    ['NIFT Mumbai', 'mumbai', 'Govt', 'bdes mdes'],
    ['NIFT Bengaluru', 'bengaluru', 'Govt', 'bdes mdes'],
    ['NIFT Chennai', 'chennai', 'Govt', 'bdes mdes'],
    ['NIFT Kolkata', 'kolkata', 'Govt', 'bdes mdes'],
    ['NIFT Hyderabad', 'hyderabad', 'Govt', 'bdes mdes'],
    ['NIFT Gandhinagar', 'gandhinagar', 'Govt', 'bdes mdes'],
    ['Pearl Academy', 'delhi', 'Private', 'bdes'],
    ['MIT Institute of Design', 'pune', 'Private', 'bdes mdes'],
    ['Srishti Manipal Institute of Art, Design & Technology', 'bengaluru', 'Private', 'bdes mdes'],
    ['School of Planning & Architecture (SPA), Delhi', 'delhi', 'Govt (INI)', 'barch march'],
    ['School of Planning & Architecture, Bhopal', 'bhopal', 'Govt (INI)', 'barch march'],
    ['School of Planning & Architecture, Vijayawada', 'vijayawada', 'Govt (INI)', 'barch march'],
    ['Sir J.J. College of Architecture', 'mumbai', 'Govt', 'barch march'],
    ['CEPT University', 'ahmedabad', 'Private', 'barch march mdes'],
    ['Chandigarh College of Architecture', 'chandigarh', 'Govt', 'barch'],

    /* Hotel management */
    ['IHM Pusa, New Delhi', 'delhi', 'Govt (NCHMCT)', 'bhm'],
    ['IHM Mumbai', 'mumbai', 'Govt (NCHMCT)', 'bhm'],
    ['IHM Bengaluru', 'bengaluru', 'Govt (NCHMCT)', 'bhm'],
    ['IHM Chennai', 'chennai', 'Govt (NCHMCT)', 'bhm'],
    ['IHM Kolkata', 'kolkata', 'Govt (NCHMCT)', 'bhm'],
    ['IHM Hyderabad', 'hyderabad', 'Govt (NCHMCT)', 'bhm'],
    ['IHM Ahmedabad', 'gandhinagar', 'Govt (NCHMCT)', 'bhm'],
    ['IHM Lucknow', 'lucknow', 'Govt (NCHMCT)', 'bhm'],
    ['IHM Jaipur', 'jaipur', 'Govt (NCHMCT)', 'bhm'],
    ['IHM Bhopal', 'bhopal', 'Govt (NCHMCT)', 'bhm'],
    ['IHM Goa', 'panaji', 'Govt (NCHMCT)', 'bhm'],

    /* Journalism & mass communication */
    ['Indian Institute of Mass Communication (IIMC)', 'delhi', 'Govt (Deemed)', 'mjmc'],
    ['Asian College of Journalism', 'chennai', 'Private', 'mjmc'],
    ['Makhanlal Chaturvedi National University of Journalism', 'bhopal', 'Govt (State)', 'bjmc mjmc'],

    /* Management */
    ['IIM Ahmedabad', 'ahmedabad', 'Govt (INI)', 'mba phd_mgmt'],
    ['IIM Bangalore', 'bengaluru', 'Govt (INI)', 'mba phd_mgmt'],
    ['IIM Calcutta', 'kolkata', 'Govt (INI)', 'mba phd_mgmt'],
    ['IIM Lucknow', 'lucknow', 'Govt (INI)', 'mba phd_mgmt'],
    ['IIM Kozhikode', 'kozhikode', 'Govt (INI)', 'mba phd_mgmt'],
    ['IIM Indore', 'indore', 'Govt (INI)', 'bba mba phd_mgmt'],
    ['IIM Mumbai', 'mumbai', 'Govt (INI)', 'mba phd_mgmt'],
    ['IIM Shillong', 'shillong', 'Govt (INI)', 'mba phd_mgmt'],
    ['IIM Udaipur', 'udaipur', 'Govt (INI)', 'mba phd_mgmt'],
    ['IIM Tiruchirappalli', 'tiruchirappalli', 'Govt (INI)', 'mba phd_mgmt'],
    ['IIM Raipur', 'raipur', 'Govt (INI)', 'mba phd_mgmt'],
    ['IIM Ranchi', 'ranchi', 'Govt (INI)', 'bba mba phd_mgmt'],
    ['IIM Rohtak', 'rohtak', 'Govt (INI)', 'bba mba phd_mgmt'],
    ['IIM Bodh Gaya', 'bodh-gaya', 'Govt (INI)', 'bba mba'],
    ['IIM Jammu', 'jammu', 'Govt (INI)', 'bba mba'],
    ['IIM Nagpur', 'nagpur', 'Govt (INI)', 'mba'],
    ['IIM Visakhapatnam', 'visakhapatnam', 'Govt (INI)', 'mba'],
    ['IIM Amritsar', 'amritsar', 'Govt (INI)', 'mba'],
    ['IIM Kashipur', 'kashipur', 'Govt (INI)', 'mba'],
    ['IIM Sambalpur', 'sambalpur', 'Govt (INI)', 'mba'],
    ['IIM Sirmaur', 'paonta-sahib', 'Govt (INI)', 'mba'],
    ['XLRI – Xavier School of Management', 'jamshedpur', 'Private', 'mba phd_mgmt'],
    ['Management Development Institute (MDI)', 'gurugram', 'Private', 'mba phd_mgmt'],
    ['SPJIMR', 'mumbai', 'Private', 'mba'],
    ['Indian Institute of Foreign Trade (IIFT)', 'delhi', 'Govt (Deemed)', 'mba phd_mgmt'],
    ['Indian School of Business (ISB)', 'hyderabad', 'Private', 'mba'],
    ['Institute of Rural Management Anand (IRMA)', 'anand', 'Private', 'mba'],

    /* Social work */
    ['Tata Institute of Social Sciences (TISS), Mumbai', 'mumbai', 'Govt (Deemed)', 'msw ma phd_hum'],
    ['TISS Hyderabad', 'hyderabad', 'Govt (Deemed)', 'msw ma'],
    ['TISS Guwahati', 'guwahati', 'Govt (Deemed)', 'msw ma'],
    ['Nirmala Niketan College of Social Work', 'mumbai', 'Aided', 'msw'],
    ['Madras School of Social Work', 'chennai', 'Aided', 'msw'],
    ['Rajagiri College of Social Sciences', 'kochi', 'Aided', 'msw'],

    /* Teacher education */
    ['Regional Institute of Education (NCERT), Ajmer', 'ajmer', 'Govt', 'itep bed med'],
    ['Regional Institute of Education (NCERT), Bhopal', 'bhopal', 'Govt', 'itep bed med'],
    ['Regional Institute of Education (NCERT), Bhubaneswar', 'bhubaneswar', 'Govt', 'itep bed med'],
    ['Regional Institute of Education (NCERT), Mysuru', 'mysuru', 'Govt', 'itep bed med'],
    ['Regional Institute of Education (NCERT), Shillong', 'shillong', 'Govt', 'bed'],

    /* Maritime & defence */
    ['Indian Maritime University – Chennai', 'chennai', 'Govt (Central)', 'marine'],
    ['Indian Maritime University – Kolkata', 'kolkata', 'Govt (Central)', 'marine'],
    ['Indian Maritime University – Mumbai Port', 'mumbai', 'Govt (Central)', 'marine'],
    ['Indian Maritime University – Navi Mumbai', 'navi-mumbai', 'Govt (Central)', 'marine'],
    ['Indian Maritime University – Visakhapatnam', 'visakhapatnam', 'Govt (Central)', 'marine'],
    ['Indian Maritime University – Kochi', 'kochi', 'Govt (Central)', 'marine'],
    ['National Defence Academy (NDA), Khadakwasla', 'pune', 'Govt (Defence)', 'nda'],
    ['Indian Naval Academy, Ezhimala', 'kannur', 'Govt (Defence)', 'nda'],

    /* CA / CS / CMA bodies */
    ['ICAI – Head Office', 'delhi', 'Statutory Body', 'ca'],
    ['ICAI – Western India Regional Council', 'mumbai', 'Statutory Body', 'ca'],
    ['ICAI – Southern India Regional Council', 'chennai', 'Statutory Body', 'ca'],
    ['ICAI – Eastern India Regional Council', 'kolkata', 'Statutory Body', 'ca'],
    ['ICAI – Central India Regional Council', 'kanpur', 'Statutory Body', 'ca'],
    ['ICSI – Head Office', 'delhi', 'Statutory Body', 'cs'],
    ['ICSI – Western India Regional Council', 'mumbai', 'Statutory Body', 'cs'],
    ['ICSI – Southern India Regional Council', 'chennai', 'Statutory Body', 'cs'],
    ['ICSI – Eastern India Regional Council', 'kolkata', 'Statutory Body', 'cs'],
    ['ICMAI – Head Office', 'kolkata', 'Statutory Body', 'cma'],
    ['ICMAI – Western India Regional Council', 'mumbai', 'Statutory Body', 'cma'],
    ['ICMAI – Southern India Regional Council', 'chennai', 'Statutory Body', 'cma'],
    ['ICMAI – Northern India Regional Council', 'delhi', 'Statutory Body', 'cma'],

    /* Polytechnics */
    ['DSEU Pusa Campus (Pusa Institute of Technology)', 'delhi', 'Govt (State)', 'poly'],
    ['Government Polytechnic, Mumbai', 'mumbai', 'Govt', 'poly'],
    ['Government Polytechnic, Pune', 'pune', 'Govt', 'poly'],
    ['Government Polytechnic, Nagpur', 'nagpur', 'Govt', 'poly'],
    ['Central Polytechnic College', 'chennai', 'Govt', 'poly'],
    ['PSG Polytechnic College', 'coimbatore', 'Aided', 'poly'],
    ['Government Polytechnic, Lucknow', 'lucknow', 'Govt', 'poly'],
    ['Government Polytechnic, Ahmedabad', 'ahmedabad', 'Govt', 'poly'],
    ['Kalaniketan Polytechnic College', 'jabalpur', 'Govt', 'poly'],
    ['Government Polytechnic College, Kalamassery', 'kochi', 'Govt', 'poly'],
    ['S.J. (Govt.) Polytechnic', 'bengaluru', 'Govt', 'poly'],
    ['Government Polytechnic, Masab Tank', 'hyderabad', 'Govt', 'poly'],
    ['Government Polytechnic, Patna', 'patna', 'Govt', 'poly'],
    ['Government Polytechnic, Bhubaneswar', 'bhubaneswar', 'Govt', 'poly'],

    /* ITIs */
    ['Government ITI, Pusa', 'delhi', 'Govt', 'iti'],
    ['Government ITI, Arab Ki Sarai', 'delhi', 'Govt', 'iti'],
    ['Government ITI, Aundh', 'pune', 'Govt', 'iti'],
    ['Government ITI, Dadar', 'mumbai', 'Govt', 'iti'],
    ['Government ITI, Guindy', 'chennai', 'Govt', 'iti'],
    ['Government ITI, Mallepally', 'hyderabad', 'Govt', 'iti'],
    ['Government ITI, Aliganj', 'lucknow', 'Govt', 'iti'],
    ['Government ITI, Kalamassery', 'kochi', 'Govt', 'iti']
  ];

  const INSTITUTIONS = INSTITUTION_ROWS.map(([name, city, type, tags], i) => ({
    id: 'i' + i, name, city, type, courses: tags.split(/\s+/)
  }));

  const DATA = { QUALIFICATIONS, LEVELS, EXAMS, COURSES, CITIES, INSTITUTIONS };
  root.CC_DATA = DATA;
  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
})(typeof globalThis !== 'undefined' ? globalThis : this);
