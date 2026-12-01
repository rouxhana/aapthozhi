import { SchemeInfo } from '../types';

export const SCHEMES_DATA: SchemeInfo[] = [
  {
    id: 'scheme-education-girl',
    category: 'education',
    title: 'Education Support for Your Daughter',
    tagline: 'Financial grant, uniform, textbook support & school fee assistance',
    description: 'A dedicated welfare grant designed to ensure girl children complete secondary and higher secondary education without financial burden on the family.',
    benefits: [
      'Direct annual educational grant credited to student/mother bank account',
      'Free uniforms, study materials, and examination fee reimbursement',
      'Special merit bonus upon completing 10th and 12th standard',
      'Assistance with bicycle or local bus pass for school transit',
    ],
    eligibility: [
      'Girl child enrolled in government, municipal, or aided school / college',
      'Family annual income below prescribed rural/urban threshold',
      'Valid student or mother bank savings account',
      'Resident certificate or local ration card copy',
    ],
    documents: [
      {
        id: 'doc-aadhaar',
        name: 'Identity Document (Aadhaar Card)',
        description: 'Aadhaar of student and mother/guardian',
        iconType: 'id-card',
        isRequired: true,
        helpTip: 'Ensure name and date of birth match your school register.',
      },
      {
        id: 'doc-passbook',
        name: 'Bank Passbook / Account Details',
        description: 'First page showing account number and IFSC code',
        iconType: 'bank-passbook',
        isRequired: true,
        helpTip: 'Account must be active and linked with Aadhaar (DBT enabled).',
      },
      {
        id: 'doc-school',
        name: 'School / College Bonafide Certificate',
        description: 'Proof of current year enrollment signed by Headmaster/Principal',
        iconType: 'certificate',
        isRequired: true,
        helpTip: 'Ask your school office for a Bonafide/Study certificate.',
      },
      {
        id: 'doc-photo',
        name: 'Passport-size Photographs',
        description: 'Two recent color photos of the student',
        iconType: 'photo',
        isRequired: false,
        helpTip: 'Recent photo taken within the last 6 months.',
      },
      {
        id: 'doc-unknown',
        name: 'I do not know this document',
        description: 'Unsure about any paper? Tap here for simple explanation',
        iconType: 'unknown',
        isRequired: false,
        helpTip: 'Do not worry! You can visit the nearby Anganwadi or CSC centre and they will help verify your papers for free.',
      },
    ],
    officialUrl: 'https://scholarships.gov.in',
    officialPortalName: 'National Scholarship Portal (NSP)',
    offlineCenterTypes: ['Seva Sahayata Kendra', 'Anganwadi Centre', 'Common Service Centre (CSC)'],
    whatToSayText: 'Hello. I need help finding and applying for government education support for my daughter. Please tell me which form I need and which documents I should bring.',
    slowExplanationSteps: [
      {
        stepNumber: 1,
        title: 'Gather Your Papers',
        description: 'Keep your daughter’s school study certificate, her Aadhaar card, and your bank passbook ready.',
        icon: 'folder-check',
      },
      {
        stepNumber: 2,
        title: 'Choose Online or Nearby Help',
        description: 'If you have a smartphone helper, apply online. Otherwise, walk to your nearest Seva Kendra or Anganwadi.',
        icon: 'map-pin',
      },
      {
        stepNumber: 3,
        title: 'Show the "What to Say" Card',
        description: 'Show the message on your phone screen to the helper at the desk so they understand immediately.',
        icon: 'message-square',
      },
      {
        stepNumber: 4,
        title: 'Receive Acknowledgement Slip',
        description: 'Never leave the desk without your stamped receipt or application tracking number.',
        icon: 'file-text',
      },
    ],
  },
  {
    id: 'scheme-maternity-care',
    category: 'maternity',
    title: 'Maternal Nutrition & Health Grant',
    tagline: 'Nutritional support & direct benefit transfer for expectant & nursing mothers',
    description: 'A comprehensive healthcare and cash assistance scheme providing financial compensation for wage loss and nutritious diet during pregnancy and early child care.',
    benefits: [
      'Direct cash transfer of ₹5,000 - ₹6,000 in scheduled installments',
      'Free ante-natal checkups and nutritional supplements at health sub-centres',
      'Institutional delivery incentives and free newborn vaccination',
      'Dedicated guidance from local ASHA / Anganwadi worker',
    ],
    eligibility: [
      'Pregnant women and lactating mothers for first or second live birth',
      'Early pregnancy registration at local Anganwadi or Primary Health Centre (PHC)',
      'Possession of Mother and Child Protection (MCP) card',
    ],
    documents: [
      {
        id: 'doc-mcp-card',
        name: 'MCP Card (Mother & Child Protection Card)',
        description: 'Issued by your local PHC or Anganwadi worker',
        iconType: 'certificate',
        isRequired: true,
        helpTip: 'Carried during every monthly health checkup.',
      },
      {
        id: 'doc-aadhaar-mother',
        name: 'Mother & Husband Aadhaar Cards',
        description: 'Identity proof for both parents',
        iconType: 'id-card',
        isRequired: true,
        helpTip: 'Aadhaar of mother is mandatory for DBT transfers.',
      },
      {
        id: 'doc-bank-mother',
        name: 'Mother’s Single Bank Account Passbook',
        description: 'Account solely in mother’s name',
        iconType: 'bank-passbook',
        isRequired: true,
        helpTip: 'Joint accounts are often not accepted; ensure it is an individual account.',
      },
      {
        id: 'doc-photo-mother',
        name: 'Passport-size Photos',
        description: 'Recent photographs of mother',
        iconType: 'photo',
        isRequired: false,
        helpTip: 'Needed for MCP card registration and file record.',
      },
      {
        id: 'doc-unknown-maternity',
        name: 'I do not know this document',
        description: 'Confused about MCP card or registration?',
        iconType: 'unknown',
        isRequired: false,
        helpTip: 'Your local ASHA didi can make this card for you at zero cost.',
      },
    ],
    officialUrl: 'https://pmmvy.wcd.gov.in',
    officialPortalName: 'Pradhan Mantri Matru Vandana Yojana (PMMVY) Portal',
    offlineCenterTypes: ['Anganwadi Centre', 'Primary Health Centre (PHC)', 'Sub-District Hospital'],
    whatToSayText: 'Hello. I am expecting a child and would like to register for the maternity nutritional grant and MCP card. Please guide me through the registration steps.',
    slowExplanationSteps: [
      {
        stepNumber: 1,
        title: 'Visit Local Anganwadi or PHC',
        description: 'Meet your village or ward ASHA worker to register your pregnancy early.',
        icon: 'heart-pulse',
      },
      {
        stepNumber: 2,
        title: 'Collect Your MCP Card',
        description: 'Receive your official Mother and Child Protection Card with medical dates.',
        icon: 'clipboard-list',
      },
      {
        stepNumber: 3,
        title: 'Submit Bank Passbook Copy',
        description: 'Give a photocopy of your bank passbook so government funds can reach your account.',
        icon: 'credit-card',
      },
      {
        stepNumber: 4,
        title: 'Check Payment in Bank',
        description: 'You will receive an SMS when the grant installment is credited to your bank.',
        icon: 'bell-ring',
      },
    ],
  },
  {
    id: 'scheme-elderly-pension',
    category: 'pension',
    title: 'Elderly & Widow Social Security Pension',
    tagline: 'Monthly direct financial security for senior women and widowed mothers',
    description: 'A monthly social pension directly deposited to provide dignity, basic food security, and medicinal independence to senior citizens and single women.',
    benefits: [
      'Monthly direct bank deposit of ₹1,000 - ₹3,000 (varies by state policy)',
      'Free doorstep cash delivery via Postal Bank (IPPB) in select rural areas',
      'Priority access to government hospital geriatric counters and free medicines',
    ],
    eligibility: [
      'Women aged 60 years or above (Old Age Pension) OR widowed / destitute women (Widow Pension)',
      'BPL / low income criteria as defined by state social welfare department',
      'No other regular government or commercial pension in receipt',
    ],
    documents: [
      {
        id: 'doc-pension-age',
        name: 'Age Proof (Aadhaar or Voter ID Card)',
        description: 'Official proof verifying age 60+ or birth year',
        iconType: 'id-card',
        isRequired: true,
        helpTip: 'Voter ID or Aadhaar card is commonly accepted.',
      },
      {
        id: 'doc-pension-bank',
        name: 'Post Office or Bank Passbook',
        description: 'Savings account linked with mobile and Aadhaar',
        iconType: 'bank-passbook',
        isRequired: true,
        helpTip: 'Post office savings accounts are especially helpful for home delivery of cash.',
      },
      {
        id: 'doc-pension-cert',
        name: 'Income Certificate or Ration Card (BPL)',
        description: 'Issued by Revenue Inspector / Tahsildar office',
        iconType: 'certificate',
        isRequired: true,
        helpTip: 'Your local Ward Councillor or Panchayat member can help certify this.',
      },
      {
        id: 'doc-pension-photo',
        name: 'Passport-size Photos',
        description: 'Three recent photographs',
        iconType: 'photo',
        isRequired: true,
        helpTip: 'One photo will be pasted on the pension physical verification form.',
      },
      {
        id: 'doc-pension-unknown',
        name: 'I do not have age proof',
        description: 'What if birth certificate or date is missing?',
        iconType: 'unknown',
        isRequired: false,
        helpTip: 'A medical age assessment certificate from a government hospital doctor is accepted.',
      },
    ],
    officialUrl: 'https://nsap.nic.in',
    officialPortalName: 'National Social Assistance Programme (NSAP) Portal',
    offlineCenterTypes: ['Taluk / Tahsildar Office', 'Gram Panchayat Office', 'CSC Kendra'],
    whatToSayText: 'Namaste. I am applying for the monthly social security pension for elderly women. Here are my identity card and passbook. Please tell me if any other verification is required.',
    slowExplanationSteps: [
      {
        stepNumber: 1,
        title: 'Check Age on Aadhaar Card',
        description: 'Verify that your Aadhaar card shows age 60 or above.',
        icon: 'id-card',
      },
      {
        stepNumber: 2,
        title: 'Visit Tahsildar or Panchayat Office',
        description: 'Meet the Social Welfare officer at the Taluk or Panchayat office with your documents.',
        icon: 'building-2',
      },
      {
        stepNumber: 3,
        title: 'Complete Biometric Verification',
        description: 'Place your thumbprint on the verification scanner for verification.',
        icon: 'fingerprint',
      },
      {
        stepNumber: 4,
        title: 'Receive Monthly Pension Notice',
        description: 'Keep your application number safe. Money will come every month to your account.',
        icon: 'check-circle-2',
      },
    ],
  },
  {
    id: 'scheme-health-care',
    category: 'health',
    title: 'Ayushman Arogya & Women Health Card',
    tagline: 'Cashless hospital treatment up to ₹5 Lakhs per family per year',
    description: 'Complete cashless secondary and tertiary medical treatment coverage at empanelled government and private hospitals across India.',
    benefits: [
      'Cashless hospitalisation coverage up to ₹5,00,000 per family annually',
      'Covers pre-existing diseases, maternal surgeries, cancer, and diagnostics',
      'Free medicines, diagnostic tests, and post-discharge recovery checkups',
      'Dedicated Arogya Mitra assistant at hospital reception desks',
    ],
    eligibility: [
      'Listed under SECC / NFSA Ration card database',
      'Families holding Antyodaya Anna Yojana (AAY) or Priority Household (PHH) cards',
      'No cap on family size or age of family members',
    ],
    documents: [
      {
        id: 'doc-health-ration',
        name: 'Ration Card (NFSA / BPL / PHH Card)',
        description: 'Family ration card showing all member names',
        iconType: 'certificate',
        isRequired: true,
        helpTip: 'Ensure names of all female family members are listed.',
      },
      {
        id: 'doc-health-aadhaar',
        name: 'Aadhaar Card of Each Family Member',
        description: 'Required for biometric e-KYC',
        iconType: 'id-card',
        isRequired: true,
        helpTip: 'Children under 5 can use birth certificate with parent Aadhaar.',
      },
      {
        id: 'doc-health-mobile',
        name: 'Active Mobile Number',
        description: 'For OTP verification at hospital reception',
        iconType: 'id-card',
        isRequired: true,
        helpTip: 'Any family mobile phone that receives SMS.',
      },
      {
        id: 'doc-health-unknown',
        name: 'I do not know if our name is on the list',
        description: 'Check family eligibility status',
        iconType: 'unknown',
        isRequired: false,
        helpTip: 'Visit any empanelled hospital or CSC centre and they can check your name on the government tablet immediately.',
      },
    ],
    officialUrl: 'https://beneficiary.nha.gov.in',
    officialPortalName: 'National Health Authority — Ayushman Bharat PM-JAY Portal',
    offlineCenterTypes: ['Empanelled Government Hospital', 'Primary Health Centre (PHC)', 'Common Service Centre (CSC)'],
    whatToSayText: 'Hello. I want to generate our family health treatment card under Ayushman Arogya. Here is our ration card and Aadhaar. Please verify our eligibility.',
    slowExplanationSteps: [
      {
        stepNumber: 1,
        title: 'Check Name with Ration Card',
        description: 'Show your ration card at the hospital helpdesk (Arogya Mitra desk).',
        icon: 'search',
      },
      {
        stepNumber: 2,
        title: 'Fingerprint / Face Verification',
        description: 'A quick 1-minute digital scan confirms your identity.',
        icon: 'shield-check',
      },
      {
        stepNumber: 3,
        title: 'Collect Ayushman PVC / Paper Card',
        description: 'Receive your card with unique 14-digit ABHA / Ayushman number.',
        icon: 'credit-card',
      },
      {
        stepNumber: 4,
        title: 'Show at Hospital for Free Treatment',
        description: 'Show this card whenever any medical emergency or treatment arises.',
        icon: 'heart-handshake',
      },
    ],
  },
  {
    id: 'scheme-sukanya-samriddhi',
    category: 'education',
    title: 'Sukanya Samriddhi Yojana (SSY)',
    tagline: 'High-interest safe savings bank account for your daughter’s college & marriage',
    description: 'A dedicated government-backed high-interest savings account (8.2% p.a.) designed for parents to secure funds for their daughter’s higher education and future.',
    benefits: [
      'Guaranteed high government interest rate (8.2% per year) compounded annually',
      'Triple tax exemption under Section 80C (deposit, interest, and maturity are tax-free)',
      'Account can be opened with an initial deposit of just ₹250 at any Post Office or Bank',
      'Partial withdrawal of up to 50% allowed when daughter turns 18 for college admission fees'
    ],
    eligibility: [
      'Girl child must be an Indian citizen under 10 years of age',
      'Account opened by parent or legal guardian on behalf of the girl',
      'Maximum of two accounts per family (one for each girl child)'
    ],
    documents: [
      {
        id: 'doc-ssy-birth',
        name: 'Girl Child Birth Certificate',
        description: 'Issued by hospital, municipal office, or Gram Panchayat',
        iconType: 'certificate',
        isRequired: true,
        helpTip: 'Ensure date of birth and daughter’s name are clearly legible.'
      },
      {
        id: 'doc-ssy-parent-id',
        name: 'Parent / Guardian Aadhaar Card',
        description: 'Identity and address proof of depositing parent',
        iconType: 'id-card',
        isRequired: true,
        helpTip: 'Name on Aadhaar must match guardian details on the form.'
      },
      {
        id: 'doc-ssy-photo',
        name: 'Passport-size Photos',
        description: 'Photographs of daughter and parent/guardian',
        iconType: 'photo',
        isRequired: true,
        helpTip: 'Two photos each of parent and daughter.'
      },
      {
        id: 'doc-ssy-unknown',
        name: 'I need help filling the post office slip',
        description: 'Unsure about deposit form?',
        iconType: 'unknown',
        isRequired: false,
        helpTip: 'The Post Office clerk or bank helpdesk will fill out the deposit slip for you for free.'
      }
    ],
    officialUrl: 'https://www.indiapost.gov.in/Financial/Pages/Content/SSY.aspx',
    officialPortalName: 'India Post / RBI Sukanya Samriddhi Portal',
    offlineCenterTypes: ['Post Office Counter', 'Public Sector Bank (SBI / PNB / Canara)', 'Common Service Centre (CSC)'],
    whatToSayText: 'Namaste. I want to open a Sukanya Samriddhi account for my daughter. I have brought her birth certificate, my Aadhaar card, and the initial deposit. Please give me the account opening form.',
    slowExplanationSteps: [
      {
        stepNumber: 1,
        title: 'Collect Birth Certificate & Aadhaar',
        description: 'Keep your daughter’s birth certificate and your Aadhaar card copy ready.',
        icon: 'folder-check'
      },
      {
        stepNumber: 2,
        title: 'Visit Nearest Post Office or Bank',
        description: 'Go to the savings counter of any Post Office or national bank.',
        icon: 'building-2'
      },
      {
        stepNumber: 3,
        title: 'Submit Form with ₹250 Deposit',
        description: 'Deposit ₹250 or more to initiate the account and verify biometric identity.',
        icon: 'credit-card'
      },
      {
        stepNumber: 4,
        title: 'Collect Sukanya Passbook',
        description: 'Receive your physical passbook with account number to track yearly interest growth.',
        icon: 'book-open'
      }
    ]
  },
  {
    id: 'scheme-ujjwala-gas',
    category: 'social',
    title: 'Pradhan Mantri Ujjwala Yojana (PMUY)',
    tagline: 'Free gas cylinder connection, double-burner stove & first refill for safe cooking',
    description: 'A flagship national program providing women from low-income households with a deposit-free LPG connection and stove to end firewood smoke in the kitchen.',
    benefits: [
      'Zero-cost deposit-free LPG gas connection in the name of the adult woman in the family',
      'Free double-burner gas stove and first 14.2kg gas cylinder refill completely free',
      'Direct benefit transfer (DBT) subsidy deposited directly into your bank on future cylinder refills',
      'Protects women and children from firewood smoke, eye irritation, and chronic lung infections'
    ],
    eligibility: [
      'Adult woman (18 years or older) residing in the household',
      'Household must belong to BPL, Antyodaya, SC/ST, or PM Awas Yojana beneficiary category',
      'No existing LPG gas connection in the household under any family member’s name'
    ],
    documents: [
      {
        id: 'doc-ujjwala-ration',
        name: 'Family Ration Card (BPL / Antyodaya)',
        description: 'Showing names of all family members in household',
        iconType: 'certificate',
        isRequired: true,
        helpTip: 'Must show the woman applicant as family member.'
      },
      {
        id: 'doc-ujjwala-aadhaar',
        name: 'Aadhaar Card of Woman & Adult Members',
        description: 'Required for e-KYC verification',
        iconType: 'id-card',
        isRequired: true,
        helpTip: 'Ensure name matches ration card records.'
      },
      {
        id: 'doc-ujjwala-bank',
        name: 'Woman’s Bank Account Passbook',
        description: 'Account linked with Aadhaar for DBT refill subsidy',
        iconType: 'bank-passbook',
        isRequired: true,
        helpTip: 'Subsidies on cylinder refills will be sent directly here.'
      },
      {
        id: 'doc-ujjwala-unknown',
        name: 'I don’t know my nearest gas distributor',
        description: 'Need help finding the gas agency counter?',
        iconType: 'unknown',
        isRequired: false,
        helpTip: 'Your local Gram Panchayat or CSC centre can tell you which gas agency covers your village.'
      }
    ],
    officialUrl: 'https://www.pmuy.gov.in',
    officialPortalName: 'Pradhan Mantri Ujjwala Yojana (PMUY) Official Portal',
    offlineCenterTypes: ['Local Gas Agency (Indane, Bharat Gas, HP Gas)', 'Common Service Centre (CSC)', 'Gram Panchayat Office'],
    whatToSayText: 'Namaste. I am applying for the free Ujjwala gas connection. I have brought our family ration card, Aadhaar card, and my bank passbook. Please register my connection.',
    slowExplanationSteps: [
      {
        stepNumber: 1,
        title: 'Gather Ration Card & Aadhaar',
        description: 'Keep your ration card and Aadhaar copies of all adult family members ready.',
        icon: 'folder-check'
      },
      {
        stepNumber: 2,
        title: 'Visit Nearest LPG Gas Agency',
        description: 'Walk into any Indane, Bharat Gas, or HP Gas distributor counter in your area.',
        icon: 'map-pin'
      },
      {
        stepNumber: 3,
        title: 'Complete Biometric e-KYC',
        description: 'Scan your fingerprint to confirm eligibility and link your bank account for subsidy.',
        icon: 'fingerprint'
      },
      {
        stepNumber: 4,
        title: 'Receive Gas Cylinder & Stove',
        description: 'Collect your gas stove, regulator pipe, and first filled cylinder for safe cooking.',
        icon: 'check-circle-2'
      }
    ]
  },
  {
    id: 'scheme-sewing-machine',
    category: 'skills',
    title: 'Free Sewing Machine Scheme (Silai Machine Yojana)',
    tagline: 'Free sewing machine or direct cash grant to earn a steady income from home tailoring',
    description: 'Government self-employment assistance providing working-class women with free sewing machines or financial aid to start tailoring clothes at home.',
    benefits: [
      'Free brand new electric or manual sewing machine delivered to beneficiary',
      'Or direct financial grant sent to bank account for purchasing sewing machine and tailor tools',
      'Enables women to earn steady monthly income stitching clothes and doing local alterations',
      'Opportunity to join free local vocational tailoring skill classes conducted by the block office'
    ],
    eligibility: [
      'Working-class women aged between 20 and 40 years old',
      'Family annual income under prescribed state threshold (usually below ₹1,20,000)',
      'Priority given to rural artisans, widowed mothers, and economically weaker sections'
    ],
    documents: [
      {
        id: 'doc-silai-aadhaar',
        name: 'Aadhaar Card (Identity & Age Proof)',
        description: 'Verifying age between 20 and 40 years',
        iconType: 'id-card',
        isRequired: true,
        helpTip: 'Date of birth must be clearly visible.'
      },
      {
        id: 'doc-silai-income',
        name: 'Income Certificate / BPL Card',
        description: 'Issued by Tahsildar, Revenue Inspector, or Panchayat',
        iconType: 'certificate',
        isRequired: true,
        helpTip: 'Certifies annual family income is within eligibility limits.'
      },
      {
        id: 'doc-silai-bank',
        name: 'Bank Savings Passbook Copy',
        description: 'Passbook showing account number and IFSC code',
        iconType: 'bank-passbook',
        isRequired: true,
        helpTip: 'Needed if cash grant route is disbursed by your state.'
      },
      {
        id: 'doc-silai-photo',
        name: 'Passport-size Photographs',
        description: 'Two color photographs of woman applicant',
        iconType: 'photo',
        isRequired: true,
        helpTip: 'Pasted on the physical application form at the Block Office.'
      }
    ],
    officialUrl: 'https://www.india.gov.in',
    officialPortalName: 'Ministry of Labour & Employment / State Social Welfare Portal',
    offlineCenterTypes: ['Block Development Office (BDO)', 'Gram Panchayat Office', 'Tahsildar / Taluk Office'],
    whatToSayText: 'Namaste. I am applying for the Free Sewing Machine Scheme for self-employment. Here are my income certificate, age proof, and passbook. Please verify my application.',
    slowExplanationSteps: [
      {
        stepNumber: 1,
        title: 'Get Income Certificate from Tahsildar',
        description: 'Obtain an income certificate or keep your BPL ration card copy ready.',
        icon: 'file-text'
      },
      {
        stepNumber: 2,
        title: 'Visit Block Development Office (BDO)',
        description: 'Go to your local Block Office or Gram Panchayat and ask for the Silai Machine application form.',
        icon: 'building-2'
      },
      {
        stepNumber: 3,
        title: 'Submit Form & Documents',
        description: 'Attach your Aadhaar, income proof, photos, and submit to the social welfare desk.',
        icon: 'clipboard-list'
      },
      {
        stepNumber: 4,
        title: 'Collect Sewing Machine Allotment',
        description: 'Once approved, collect your sewing machine or receive the grant in your bank account.',
        icon: 'check-circle-2'
      }
    ]
  },
  {
    id: 'scheme-pragati-scholarship',
    category: 'education',
    title: 'AICTE Pragati Scholarship for Girl Students',
    tagline: '₹50,000 annual scholarship for girls studying technical degrees or diploma courses',
    description: 'Empowers young women pursuing higher technical education (Engineering, Architecture, Pharmacy, Diploma) with ₹50,000 per year directly in their bank account for college fees, laptop, and books.',
    benefits: [
      '₹50,000 per annum paid directly to student bank account every year of study',
      'Can be used for college tuition fees, purchase of laptop/books, and hostel expenses',
      'Covers all 4 years of Degree courses or 3 years of Diploma programs',
      '10,000 scholarships awarded annually across India on merit criteria'
    ],
    eligibility: [
      'Girl student admitted to 1st year of technical degree or diploma course at an AICTE approved college',
      'Family annual income from all sources below ₹8,00,000',
      'Maximum of two girl children per family allowed'
    ],
    documents: [
      {
        id: 'doc-pragati-admission',
        name: 'College Admission Allotment Letter',
        description: 'Proof of 1st year enrollment in AICTE approved college',
        iconType: 'certificate',
        isRequired: true,
        helpTip: 'Must mention student name, department, and course.'
      },
      {
        id: 'doc-pragati-fees',
        name: 'Tuition Fee Payment Receipt',
        description: 'Official college receipt showing fee payment',
        iconType: 'certificate',
        isRequired: true,
        helpTip: 'Keep original and copy signed by college accounts office.'
      },
      {
        id: 'doc-pragati-income',
        name: 'Family Income Certificate',
        description: 'Issued by competent authority showing income below 8 Lakhs',
        iconType: 'certificate',
        isRequired: true,
        helpTip: 'Must be issued in the current financial year.'
      },
      {
        id: 'doc-pragati-passbook',
        name: 'Student Bank Passbook',
        description: 'Student’s own savings bank account (Aadhaar linked)',
        iconType: 'bank-passbook',
        isRequired: true,
        helpTip: 'Must be an individual account in the student’s name, not joint.'
      }
    ],
    officialUrl: 'https://scholarships.gov.in',
    officialPortalName: 'National Scholarship Portal (NSP) - AICTE Pragati',
    offlineCenterTypes: ['College Student Affairs Cell', 'Common Service Centre (CSC)', 'District Welfare Office'],
    whatToSayText: 'Hello. I am a first-year college student applying for the AICTE Pragati Scholarship. Here are my college admission slip, fee receipt, and income certificate. Please guide me through NSP verification.',
    slowExplanationSteps: [
      {
        stepNumber: 1,
        title: 'Collect Admission Letter & Fee Slip',
        description: 'Get your official admission confirmation letter and fee receipt from the college office.',
        icon: 'folder-check'
      },
      {
        stepNumber: 2,
        title: 'Register on National Scholarship Portal',
        description: 'Apply on scholarships.gov.in under AICTE Pragati Scholarship with your Aadhaar.',
        icon: 'globe'
      },
      {
        stepNumber: 3,
        title: 'College Level Verification',
        description: 'Inform your college nodal officer to approve and forward your application online.',
        icon: 'building-2'
      },
      {
        stepNumber: 4,
        title: 'Receive ₹50,000 Grant in Bank',
        description: 'Funds are credited directly to your bank account via DBT every academic year.',
        icon: 'bell-ring'
      }
    ]
  },
  {
    id: 'scheme-lakhpati-didi',
    category: 'skills',
    title: 'Lakhpati Didi Scheme (SHG Loan & Micro-Enterprise)',
    tagline: 'Collateral-free loans, equipment & business training to help women earn ₹1 Lakh+ per year',
    description: 'Flagship national mission transforming women self-help group members into successful micro-entrepreneurs with collateral-free loans, technical training, and market linkages.',
    benefits: [
      'Collateral-free low-interest business loans up to ₹5,00,000 through Self-Help Groups (SHGs)',
      'Free training in food processing, tailoring, handicrafts, organic farming, and digital retail',
      'Direct market linkages and stalls provided at government SARAS melas and online platforms',
      'Opportunity to train as "Drone Didi" for modern agricultural technology in rural clusters'
    ],
    eligibility: [
      'Woman member of an active Self-Help Group (SHG / Bachat Gat) for at least 6 months',
      'Committed to starting or expanding a small business activity individually or with group',
      'Good track record of regular savings and timely internal loan repayments'
    ],
    documents: [
      {
        id: 'doc-shg-passbook',
        name: 'SHG Member Passbook / Group ID',
        description: 'Showing active membership in recognized SHG',
        iconType: 'bank-passbook',
        isRequired: true,
        helpTip: 'Signed by SHG President or Secretary.'
      },
      {
        id: 'doc-shg-aadhaar',
        name: 'Aadhaar Card of Woman Member',
        description: 'Identity and address proof',
        iconType: 'id-card',
        isRequired: true,
        helpTip: 'Must be linked with your mobile number.'
      },
      {
        id: 'doc-shg-bank',
        name: 'Individual Savings Bank Passbook',
        description: 'Member’s personal bank account for loan credit',
        iconType: 'bank-passbook',
        isRequired: true,
        helpTip: 'Loan amount will be credited to this account.'
      },
      {
        id: 'doc-shg-plan',
        name: 'Business Activity Plan (Simple 1-page)',
        description: 'Brief description of proposed business or equipment',
        iconType: 'certificate',
        isRequired: false,
        helpTip: 'Your Village Organization (VO) animator can help write this for you.'
      }
    ],
    officialUrl: 'https://nrlm.gov.in',
    officialPortalName: 'National Rural Livelihoods Mission (NRLM) Lakhpati Didi Portal',
    offlineCenterTypes: ['Village Organization (VO)', 'Gram Panchayat NRLM Desk', 'Block Development Office (BDO)'],
    whatToSayText: 'Namaste. I am an SHG member applying under the Lakhpati Didi enterprise scheme. Here is my SHG passbook and business idea. Please guide me with the loan application and training registration.',
    slowExplanationSteps: [
      {
        stepNumber: 1,
        title: 'Discuss Plan with SHG Group',
        description: 'Present your business idea (tailoring, food processing, dairy, shop) in your monthly SHG meeting.',
        icon: 'users'
      },
      {
        stepNumber: 2,
        title: 'Submit Request to Village Organization',
        description: 'Meet your Village Organization (VO) animator or Community Resource Person (CRP).',
        icon: 'map-pin'
      },
      {
        stepNumber: 3,
        title: 'Attend Free Skill Training',
        description: 'Complete 3-5 days of hands-on business and financial literacy training at the Block centre.',
        icon: 'award'
      },
      {
        stepNumber: 4,
        title: 'Receive Loan & Start Enterprise',
        description: 'Receive loan disbursement directly in your bank account and begin earning ₹1 Lakh+ annually.',
        icon: 'check-circle-2'
      }
    ]
  }
];

export { getLocalizedScheme } from './schemeLocalization';

