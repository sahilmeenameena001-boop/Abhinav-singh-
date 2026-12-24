// All site copy lives here. Facts come only from the chambers' existing approved copy.

export const site = {
  firm: 'Chambers of Abhinav Singh',
  name: 'Abhinav Singh',
  title: 'Advocate-on-Record, Supreme Court of India',
  city: 'New Delhi',
  since: 2009,
  phone: '98111 88892',
  phoneHref: 'tel:+919811188892',
  whatsapp: 'https://wa.me/919811188892',
  email: 'abhinavsinghadv@gmail.com',
  url: 'https://chambers-of-abhinav-singh.vercel.app',
  instagram: 'https://www.instagram.com/chambersofabhinavsingh/',
  instagramHandle: 'chambersofabhinavsingh',
};

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about/' },
  { label: 'Practice', href: '/practice-areas/' },
  { label: 'Insights', href: '/insights/' },
  { label: 'Blogs', href: '/blogs/' },
  { label: 'FAQs', href: '/faqs/' },
];

export const values = ['Integrity', 'Independence', 'Diligence'];

export const courts = [
  'Supreme Court of India',
  'High Court of Delhi',
  'District courts of Delhi',
  'National Consumer Disputes Redressal Commission',
  'Arbitral and specialised forums',
];

export const stats = [
  { n: 15, suffix: '+', label: 'Years in practice' },
  { n: 2009, plain: true, label: 'Entered the profession' },
  { n: 4, label: 'Governments represented' },
  { n: 6, label: 'Areas of practice' },
];

export const appointments = [
  { role: 'Panel Counsel', body: 'Government of India', forum: 'Supreme Court of India' },
  { role: 'Senior Counsel', body: 'Government of Uttar Pradesh', forum: 'Supreme Court of India' },
  { role: 'Counsel', body: 'Government of Madhya Pradesh', forum: 'Supreme Court of India' },
  { role: 'Senior Panel Counsel', body: 'Union of India', forum: 'High Court of Delhi' },
];

export const institutions = [
  'Municipal Corporation of Delhi',
  'Insolvency and Bankruptcy Board of India',
  'Oil India Limited',
  'University of Delhi',
  'Government of NCT of Delhi',
];

export const roles = [
  { role: 'Mediator', body: 'National Consumer Disputes Redressal Commission' },
  { role: 'Editor', body: 'Indian Legal Information Institute' },
];

export const practices = [
  {
    slug: 'commercial-litigation-recovery',
    no: '01',
    title: 'Commercial Litigation & Recovery',
    short: 'Contractual and payment disputes, recovery suits and the execution of decrees.',
    image: 'library-wide',
    intro:
      'The Chambers undertakes commercial litigation arising from contractual obligations, financial liabilities, payment defaults and business transactions. Its practice encompasses commercial recovery suits, execution proceedings and matters involving dishonoured negotiable instruments before the High Court of Delhi and various district courts.',
    body: 'The scope of representation extends from the adjudication of financial disputes to the enforcement of legally recognised obligations and judicial decrees. The approach integrates commercial understanding with rigorous legal analysis, from the institution of recovery proceedings through to execution.',
    points: [
      'Commercial and contractual disputes',
      'Recovery of outstanding payments and financial liabilities',
      'Commercial and civil recovery suits',
      'Execution and enforcement of civil decrees',
      'Cheque dishonour proceedings under the Negotiable Instruments Act, 1881',
      'Disputes arising from legally enforceable debts',
    ],
  },
  {
    slug: 'civil-litigation',
    no: '02',
    title: 'Civil & Miscellaneous Litigation',
    short: 'Civil suits, appeals, contempt petitions, consumer and motor accident claims.',
    image: 'chambers-desk',
    intro:
      'The Chambers maintains a diverse civil litigation practice encompassing disputes concerning individual rights, civil obligations and enforceable legal interests. Its portfolio includes civil suits, appeals, contempt petitions and miscellaneous judicial proceedings.',
    body: 'The practice also extends to consumer dispute proceedings before the National Consumer Disputes Redressal Commission and matters relating to motor accident compensation claims. Experience across original and appellate jurisdictions informs a structured approach to pleadings and procedural strategy.',
    points: [
      'Civil suits and appellate proceedings',
      'Contempt petitions and miscellaneous civil applications',
      'Disputes concerning civil rights and obligations',
      'Consumer protection and redressal proceedings',
      'Representation before the NCDRC',
      'Motor accident compensation-related proceedings',
    ],
  },
  {
    slug: 'criminal-litigation',
    no: '03',
    title: 'Criminal Litigation',
    short: 'Bail, criminal complaints, petitions and Negotiable Instruments Act proceedings.',
    image: 'at-work',
    intro:
      'The Chambers represents parties in criminal proceedings before the High Court of Delhi and various district courts. Its practice encompasses bail applications, criminal complaints and miscellaneous criminal petitions, addressing matters involving criminal liability, procedural safeguards and statutory remedies.',
    body: 'The practice includes criminal complaint proceedings arising from cheque dishonour under the Negotiable Instruments Act, with due consideration of the applicable substantive, procedural and evidentiary framework.',
    points: [
      'Bail applications',
      'Criminal complaints and related proceedings',
      'Criminal miscellaneous petitions',
      'Matters involving criminal liability and procedural safeguards',
      'Criminal proceedings under the Negotiable Instruments Act',
      'Statutory and procedural remedies under applicable criminal laws',
    ],
  },
  {
    slug: 'constitutional-writ',
    no: '04',
    title: 'Constitutional Law & Writ Petitions',
    short: 'Civil and criminal writs, judicial review and challenges to public action.',
    image: 'supreme-court',
    intro:
      'The Chambers undertakes civil and criminal writ proceedings, primarily before the High Court of Delhi, addressing matters involving constitutional protections, statutory entitlements and the exercise of public authority.',
    body: 'Its practice encompasses proceedings concerning judicial review, administrative decisions and the enforcement of legal and constitutional rights. Abhinav Singh’s background in government representation is a relevant dimension of his engagement with public law.',
    points: [
      'Civil and criminal writ petitions',
      'Constitutional and statutory remedies',
      'Judicial review of administrative action',
      'Matters involving government and public authorities',
      'Proceedings concerning fundamental and legal rights',
      'Challenges to administrative and governmental decisions',
    ],
  },
  {
    slug: 'arbitration',
    no: '05',
    title: 'Arbitration & Dispute Resolution',
    short: 'Arbitration petitions, challenges to awards and their enforcement.',
    image: 'conference-address',
    intro:
      'The Chambers undertakes representation in arbitration-related judicial proceedings arising from commercial arrangements and contractual relationships, including petitions before the High Court of Delhi.',
    body: 'This area brings together commercial litigation and the legal mechanisms governing arbitration under the Arbitration and Conciliation Act, 1996, including judicial intervention and proceedings relating to arbitral awards.',
    points: [
      'Arbitration-related petitions',
      'Commercial and contractual disputes involving arbitration',
      'Judicial intervention in arbitral proceedings',
      'Challenges to arbitral awards',
      'Enforcement of arbitral awards',
      'Matters under the Arbitration and Conciliation Act, 1996',
    ],
  },
  {
    slug: 'supreme-court-appellate',
    no: '06',
    title: 'Supreme Court & Appellate Practice',
    short: 'Special Leave Petitions, civil appeals and government representation.',
    image: 'barrister-library',
    intro:
      'The Chambers undertakes appellate representation before the Supreme Court of India and the High Court of Delhi, encompassing civil appeals, Special Leave Petitions and challenges to judicial decisions.',
    body: 'The practice is distinguished by Abhinav Singh’s appointments as Panel Counsel for the Government of India, Senior Counsel for the Government of Uttar Pradesh and Counsel for the Government of Madhya Pradesh before the Supreme Court of India.',
    points: [
      'Special Leave Petitions (SLPs)',
      'Civil appeals and appellate proceedings',
      'Representation before the Supreme Court of India',
      'Challenges to judicial decisions',
      'Questions of law and statutory interpretation',
      'Central and State Government representation',
    ],
  },
];

export const principles = [
  {
    icon: 'integrity',
    title: 'Professional integrity',
    body: 'Transparency, accountability and discretion. Particular emphasis on confidentiality and the protection of legitimate interests.',
  },
  {
    icon: 'judgment',
    title: 'Independent judgment',
    body: 'An objective view of every matter, informed by its merits, the applicable jurisprudence and the procedure that governs it.',
  },
  {
    icon: 'diligence',
    title: 'Diligence & precision',
    body: 'Meticulous attention to the record, the statute and the precedent: the foundation of well-structured submissions.',
  },
];

export const process = [
  { title: 'Understand', body: 'We begin with what is at stake for you, the facts, the documents and the timeline.' },
  { title: 'Assess', body: 'An honest view of the remedies available, the forum, and their wider consequences.' },
  { title: 'Prepare', body: 'Pleadings and submissions built on the record, the statute and settled precedent.' },
  { title: 'Represent', body: 'Considered advocacy before the court or tribunal, through every stage of the matter.' },
];

export const faqs = [
  {
    q: 'What can I do when a contractual obligation is not fulfilled or an agreement is breached?',
    a: 'Depending on the contract and the nature of the breach, remedies may include a suit for recovery of money or damages, specific performance, or, where the contract contains an arbitration clause, invoking arbitration. Limitation periods apply, so it is important to have the documents reviewed early.',
    link: 'commercial-litigation-recovery',
  },
  {
    q: 'What protections are available to someone facing criminal proceedings or an investigation?',
    a: 'The law provides procedural safeguards at every stage, including the right to legal representation and remedies such as regular or anticipatory bail and petitions before the High Court in appropriate cases. The right course depends on the stage of the proceedings and the allegations.',
    link: 'criminal-litigation',
  },
  {
    q: 'Can a decision of a government department or public authority be challenged?',
    a: 'Action by the State and public authorities can, in appropriate cases, be challenged through a writ petition before the High Court, or before the Supreme Court where fundamental rights are involved, on grounds such as illegality, arbitrariness or breach of natural justice.',
    link: 'constitutional-writ',
  },
  {
    q: 'A cheque given to me has bounced. What are the time limits?',
    a: 'Under Section 138 of the Negotiable Instruments Act, the cheque must be presented within its validity, a written demand notice must be sent within 30 days of learning of the dishonour, and the drawer then has 15 days to pay. If payment is not made, a complaint may be filed within one month after that period ends.',
    link: 'commercial-litigation-recovery',
  },
  {
    q: 'When is arbitration appropriate, and can an arbitral award be challenged or enforced?',
    a: 'Arbitration is available where the parties have agreed to it and is often suited to commercial disputes. An award may be challenged on the limited grounds in the Arbitration and Conciliation Act, 1996, and is otherwise enforceable as a decree of the court.',
    link: 'arbitration',
  },
  {
    q: 'How do I arrange a consultation?',
    a: 'Call or email the chambers, or send a request through the contact page with a short description of the matter. Please do not send confidential documents until you have spoken with the chambers.',
    link: null,
  },
];

export const bio = {
  lead: 'Abhinav Singh is a New Delhi-based advocate whose practice is distinguished by a diverse litigation portfolio and significant government counsel appointments before the Supreme Court of India.',
  paras: [
    'With a postgraduate specialisation in Corporate Law, his practice reflects a sophisticated understanding of commercial interests, constitutional principles and the complexities of judicial proceedings.',
    'A practice grounded in intellectual rigour, analytical precision and strategic foresight defines his approach to advocacy, and to the highest standards of legal representation.',
  ],
  about: [
    'Abhinav Singh is an Advocate-on-Record of the Supreme Court of India, with over fifteen years of legal practice spanning constitutional, civil, criminal and commercial litigation, arbitration and appellate advocacy.',
    'Since entering the legal profession in 2009, his practice has evolved across different levels of the Indian judiciary, engaging with complex questions of constitutional governance, administrative accountability, commercial obligations and individual rights.',
  ],
  institutional: [
    'A defining aspect of his professional journey has been his representation of governments and public institutions. His appointments include Panel Counsel for the Government of India before the Supreme Court of India and Senior Panel Counsel for the Union of India before the High Court of Delhi, alongside engagements with the Governments of Uttar Pradesh, Madhya Pradesh and the National Capital Territory of Delhi.',
    'His institutional empanelments extend to the Municipal Corporation of Delhi, the Insolvency and Bankruptcy Board of India, Oil India Limited and the University of Delhi, reflecting the breadth of his engagement across governmental, regulatory, commercial and academic institutions.',
  ],
  philosophy: [
    'Alongside institutional representation, his practice encompasses disputes involving private individuals and commercial enterprises, where personal liberties, financial interests, contractual relationships and substantive legal rights are at stake.',
    'His association with the National Consumer Disputes Redressal Commission as a Mediator and the Indian Legal Information Institute as an Editor complements his courtroom practice through alternative dispute resolution, legal research and knowledge dissemination.',
  ],
  quote:
    'Meaningful legal representation requires more than knowledge of the law. It requires an appreciation of the circumstances in which it operates, the interests it seeks to protect and the responsibilities it places upon those who practise it.',
};

export const disclaimer =
  'As per the rules of the Bar Council of India, advocates are not permitted to solicit work or advertise. By clicking “I agree”, you acknowledge that you are seeking information about the Chambers of Abhinav Singh of your own accord, that there has been no advertisement, solicitation or inducement, and that nothing on this website creates an advocate–client relationship or constitutes legal advice.';

export const credit =
  'Supreme Court of India photograph by Subhashish Panigrahi, CC BY-SA 4.0, via Wikimedia Commons.';
