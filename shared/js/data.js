/* Nashas Power Jobs: everything both concepts and the chat read. Sources are noted beside each block.
   Copy rule for the whole site: no em or en dashes; ranges are written with "to". */
(() => {
  const NP = window.NP;

  NP.data = {
    /* Google Business Profile, Facebook, LinkedIn, nashaspowerjobs.co.ke and the agency's own posters (Nov 2026) */
    brand: {
      name: 'Nashas Power Jobs',
      since: 2015, // LinkedIn company page: founded 2015
      phone: '0791 790 301', tel: '+254791790301', whatsapp: '254791790301',
      phone2: '0712 662 342', tel2: '+254712662342', // employer line on the "pre vetted candidates" posters and Ms Naseem's card
      email: 'nashaspowerjobs2026@gmail.com', // latest posters; the website and older posters use nashaspowerjobs2020@gmail.com
      address: 'Tudor Water Sports, Tom Mboya Road, Tudor, Mombasa',
      line1: 'Inside Tudor Water Sports', line2: 'Tom Mboya Road, Tudor, Mombasa',
      plus: 'XM97+HF Mombasa',
      lat: -4.0310366, lng: 39.6636982,
      placeId: 'ChIJK2pQlxQTQBgRLSfqo1daYXU',
      embed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3979.9479784643345!2d39.6636982!3d-4.0310366!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1840131497506a2b%3A0x75615a57a3ea272d!2sNashas%20Power%20Jobs!5e0!3m2!1sen!2sin!4v1795881171383!5m2!1sen!2sin',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Nashas%20Power%20Jobs&query_place_id=ChIJK2pQlxQTQBgRLSfqo1daYXU',
      reviewsUrl: 'https://search.google.com/local/reviews?placeid=ChIJK2pQlxQTQBgRLSfqo1daYXU',
      writeReviewUrl: 'https://search.google.com/local/writereview?placeid=ChIJK2pQlxQTQBgRLSfqo1daYXU',
      hours: [
        ['Monday to Friday', '8:00 am to 5:30 pm'],
        ['Saturday', '8:00 am to 2:30 pm'],
        ['Sunday', 'Closed'],
      ],
      open: { 1: [480, 1050], 2: [480, 1050], 3: [480, 1050], 4: [480, 1050], 5: [480, 1050], 6: [480, 870] },
      areas: ['Mombasa', 'Diani', 'Mtwapa', 'Malindi', 'Nairobi', 'Nyeri', 'Meru', 'Embu', 'Kisii'], // Facebook service area plus posted job locations
      from: ['Mombasa CBD', 'Nyali Bridge', 'Bamburi', 'Likoni Ferry', 'Moi International Airport', 'Mtwapa'],
      socials: [
        { id: 'facebook', name: 'Facebook', url: 'https://www.facebook.com/nashaspowerjobs' },
        { id: 'instagram', name: 'Instagram', url: 'https://www.instagram.com/nashaspowerjobs' },
        { id: 'linkedin', name: 'LinkedIn', url: 'https://www.linkedin.com/company/nashaspowerjobs' },
      ],
      lines: {
        linkedin: 'Your dream job, just a step away.',
        poster: 'Connecting talent to opportunity.',
        site: 'Empowering Kenya’s workforce with integrity and purpose.',
        employers: 'Trusted. Vetted. Job ready candidates.',
        hire: 'Hire with confidence. We deliver top quality, pre vetted staff.',
        screening: 'Let us handle the screening, you hire with confidence.',
      },
    },

    /* Google: 5.0 from 129 reviews; review topics with their mention counts, as Google lists them (28 Nov 2026) */
    rating: {
      score: 5.0, count: 129,
      topics: [
        { id: 'job placement', n: 22 }, { id: 'helpfulness', n: 8 }, { id: 'welcoming staff', n: 6 }, { id: 'career guidance', n: 4 },
        { id: 'professional team', n: 4 }, { id: 'clear communication', n: 3 }, { id: 'resume writing training', n: 2 },
        { id: 'interview skills training', n: 2 }, { id: 'interview tips', n: 2 }, { id: 'professional approach', n: 2 },
      ],
    },

    /* Fifteen Google reviews, word for word (emoji dropped). Five from Google Maps (dated), ten from the Google review
       widget on nashaspowerjobs.co.ke. Names shortened to first name and initial. */
    reviews: [
      { id: 'afsana', name: 'Afsana A.', when: 'November 2026', lead: 'They helped me secure a job in less than 48 hours!', text: 'I had a great experience with Nash Power. Their consultancy services are excellent, with great coordination, professionalism and timely communication. They helped me secure a job in less than 48 hours! Highly recommend their services to anyone looking for reliable and effective support. Thank you, Nash Power!', topics: ['job placement', 'clear communication', 'professional approach'] },
      { id: 'fridah', name: 'Fridah T.', when: 'November 2026', naseem: true, lead: 'She’s a game changer, a destiny helper and inspiring.', text: 'It was pleasure engaging madam Naseem, She’s a game changer, a destiny helper and inspiring. Even in my next move, I would wish to hear from her advise. Thank you and God bless you.', topics: ['career guidance', 'helpfulness'] },
      { id: 'naomi', name: 'Naomi S.', lead: 'Nasha connects job seekers with big companies.', text: 'Nasha Power Recruitment Services are real. It took me only a week to get interview calls with a confirmation of getting employed. Nasha connects job seekers with big companies. Their fees are reasonable. I recommend all disappointed job seekers from other recruiters to visit Nasha Power Jobs.', topics: ['job placement'] },
      { id: 'dennis', name: 'Dennis W.', when: 'November 2026', lead: 'Their team is professional, welcoming and supportive.', text: 'I had a great experience with Nashas Power Jobs. Their team is professional, welcoming and supportive. They offer helpful career guidance and demonstrate a genuine commitment to helping people access job opportunities. I highly recommend their services to anyone seeking employment assistance.', topics: ['professional team', 'welcoming staff', 'career guidance', 'helpfulness'] },
      { id: 'real', name: 'Real M.', when: 'September 2026', lead: 'One of best career experiences ever had.', text: 'One of best career experiences ever had. Good costumer experience, very educative and professional. Honestly if you feel lost in your career path kindly visit Nasha for a talk. Thank me later', topics: ['career guidance', 'professional approach'] },
      { id: 'yusuf', name: 'Yusuf R.', when: 'September 2026', lead: 'The team is professional, responsive, and genuinely helpful throughout the process.', text: 'Great experience with Nasha Power Jobs. The team is professional, responsive, and genuinely helpful throughout the process. They provide clear information, communicate well, and make the whole job-search process much easier. I really appreciate their support and would definitely recommend Nasha Power Jobs to anyone looking for reliable employment opportunities. God bless!', topics: ['professional team', 'helpfulness', 'clear communication'] },
      { id: 'duncan', name: 'Duncan M.', lead: 'It has been very simple to get a job with this company.', text: 'It has been very simple to get a Job with this company, they also offers training ranging from How to write a resume and how to response during an interview. With good human resources', topics: ['job placement', 'resume writing training', 'interview skills training', 'interview tips'] },
      { id: 'taher', name: 'Taher G.', lead: 'The team was professional, helpful, and communicated clearly throughout the process.', text: 'I had a good experience with Nasha Power Jobs in Mombasa. The team was professional, helpful, and communicated clearly throughout the process. I appreciate their support and would recommend them to anyone looking for job opportunities.', topics: ['professional team', 'helpfulness', 'clear communication'] },
      { id: 'raya', name: 'Raya S.', lead: 'Very professional and extremely helpful.', text: 'Excellent customer service! Very professional and extremely helpful, they do offer great opportunities and help guide you through securing one for yourself. I’m very grateful for the service j was provided.', topics: ['helpfulness', 'job placement', 'professional approach'] },
      { id: 'fatma', name: 'Fatma J.', lead: 'They were very helpful in connecting me with the job.', text: 'I had a positive experience working with Nashas power They were very helpful in connecting me with the job. Nashas power was always responsive and provided valuable insights throughout the application process. I particularly appreciated.', topics: ['job placement', 'helpfulness'] },
      { id: 'mujtaba', name: 'Mohammad M.', lead: 'Perfect agency I’ve ever met.', text: 'Perfect Agency I’ve Ever Met in My Carrier Life. Alhamdulillah.', topics: [] },
      { id: 'saleem', name: 'Saleem A.', lead: 'Got good service and advices.', text: 'Good experience. Got good service and advices. Thanks.', topics: ['career guidance'] },
      { id: 'maleehah', name: 'Maleehah K.', lead: 'Very happy with their service.', text: '“Very happy with their service”... thank you for your help.... may god bless you...', topics: ['helpfulness'] },
      { id: 'mohamed', name: 'Mohamed A.', lead: 'Their service is top notch.', text: 'MashaAllah their service is top notch', topics: [] },
      { id: 'amaan', name: 'Amaan A.', lead: 'Excellent service.', text: 'Excellent service', topics: [] },
    ],

    /* Candidate database categories from nashaspowerjobs.co.ke, plus logistics and operations from the posters */
    sectors: [
      { id: 'hospitality', short: 'Hospitality', name: 'Hospitality and tourism', roles: 'Chefs, waiters, receptionists, housekeepers', img: 'chef', pos: '62% 30%', icon: 'cloche' },
      { id: 'accounts', short: 'Accounting', name: 'Accounting and finance', roles: 'Interns and juniors to financial controllers', img: 'poster-accountant', pos: '50% 20%', icon: 'calc' },
      { id: 'admin', short: 'Administration', name: 'Corporate and administration', roles: 'Secretaries, office assistants, personal assistants, managers', img: 'poster-manager', pos: '50% 20%', icon: 'brief' },
      { id: 'sales', short: 'Sales and retail', name: 'Sales and retail', roles: 'Cashiers, promoters, merchandisers, business development managers', img: 'poster-showroom', pos: '50% 20%', icon: 'bag' },
      { id: 'logistics', short: 'Logistics', name: 'Logistics and operations', roles: 'Transport managers, supervisors, delivery riders', img: null, pos: '50% 35%', icon: 'truck' },
      { id: 'security', short: 'Security', name: 'Security and maintenance', roles: 'Guards, drivers, cleaners, technicians', img: null, pos: '50% 25%', icon: 'shield' },
      { id: 'domestic', short: 'Domestic staff', name: 'Domestic and support staff', roles: 'Nannies, caregivers, cooks', img: null, pos: '50% 35%', icon: 'home' },
      { id: 'beauty', short: 'Beauty', name: 'Beauty and wellness', roles: 'Beauticians, spa attendants', img: null, pos: '50% 30%', icon: 'spark' },
      { id: 'it', short: 'IT and digital', name: 'IT and digital', roles: 'IT technicians, graphic designers, digital marketers', img: null, pos: '50% 30%', icon: 'monitor' },
    ],

    /* Open roles, from the agency's own vacancy posters (Google Business photos, late 2026, and the website, Feb 2026).
       Where a poster gives no job location the role is listed under Mombasa, where the agency is. */
    jobs: [
      { id: 'transport-manager', ref: 'NPJ-101', title: 'Transport Manager', level: 'Senior position', sector: 'logistics', location: 'Mombasa', type: 'Full time', salary: null, urgent: true, fresh: true,
        summary: 'Run transport and logistics for a client company, ready to start immediately.',
        reqs: ['Honest and trustworthy', 'Proven hands on experience in transport or logistics', 'Strong leadership and operational capability', 'Ready to start immediately'] },
      { id: 'supervisor', ref: 'NPJ-102', title: 'Supervisor', sector: 'logistics', location: 'Mombasa', type: 'Full time', salary: null, urgent: true, fresh: true,
        summary: 'Oversee daily operations and lead a team. Experience is a must.',
        reqs: ['Experience is a must', 'Highly organised', 'Relevant papers', 'Strong leadership and team management', 'Able to oversee daily operations', 'A high level of dedication and integrity', 'Ready to start immediately'] },
      { id: 'showroom-organiser', ref: 'NPJ-103', title: 'Showroom Organiser', level: 'Sanitary, tiles and plumbing items', sector: 'sales', location: 'Mombasa', type: 'Full time', salary: 'Around KSh 80,000', min: 80000, urgent: true, fresh: true,
        summary: 'Keep a sanitary ware, tiles and plumbing showroom in order. Long term role.',
        reqs: ['Hands on experience in the industry', 'Willing to take on job training', 'Available with immediate effect', 'Kenyan citizen', 'Looking for a long term job', 'Letters of recommendation from former employers'] },
      { id: 'junior-accountant', ref: 'NPJ-104', title: 'Junior Accountant', sector: 'accounts', location: 'Mombasa', type: 'Full time', salary: 'KSh 45,000 to 50,000', min: 45000, max: 50000, urgent: true, fresh: true,
        summary: 'Day to day accounts in QuickBooks and Excel for a Mombasa business.',
        reqs: ['CPA or ACCA at diploma level as a minimum, or a relevant degree', 'Proficiency in Excel', 'Experience with QuickBooks', 'Familiarity with any ERP system'] },
      { id: 'digital-marketer', ref: 'NPJ-105', title: 'Digital Marketer', sector: 'it', location: 'Mombasa', type: 'Full time', salary: 'KSh 20,000 to 35,000', min: 20000, max: 35000, urgent: true, fresh: true,
        summary: 'A digital marketing role for someone at home with digital tools and platforms.',
        reqs: ['Excellent knowledge of digital tools and platforms'] },
      { id: 'logistics-accountant', ref: 'NPJ-106', title: 'Logistics Accountant', sector: 'accounts', location: 'Mombasa', type: 'Full time', salary: null, fresh: true,
        summary: 'Keep the books for a logistics operation: transport costs, suppliers and statutory compliance.',
        reqs: ['Bachelor’s degree in Accounting, Finance or a related field', 'ACCA, CPA or an equivalent is an added advantage'],
        duties: ['Maintain accurate financial records for logistics operations', 'Prepare financial reports and reconcile accounts', 'Manage supplier and transport costs', 'Support tax and statutory compliance'] },
      { id: 'sales-marketing', ref: 'NPJ-107', title: 'Sales and Marketing', level: 'Several openings', sector: 'sales', location: 'Mombasa', type: 'Full time', salary: null, fresh: true,
        summary: 'Openings in sales and marketing. Send your CV and the team will match you to the right one.',
        reqs: [], offers: ['Grow your career', 'Build valuable experience', 'Be part of a dynamic team'] },
      { id: 'senior-accountant', ref: 'NPJ-108', title: 'Senior Accountant', sector: 'accounts', location: 'Mombasa', type: 'Full time', salary: 'KSh 400,000, negotiable at interview', min: 400000,
        summary: 'Lead financial accounting, audits, payroll and compliance. SAP is mandatory.',
        reqs: ['A mature professional over 35 years old', 'Stable job history with long term references', 'CPA or ACCA qualification', 'Bachelor’s degree in Commerce (Accounting, Finance) or related', 'Strong knowledge of SAP accounting software (mandatory)', 'Proven experience in financial accounting, auditing, statutory compliance and payroll', 'Familiar with tax filing and financial reporting', 'Able to manage financial operations, budgets and audits'] },
      { id: 'manager-diani', ref: 'NPJ-109', title: 'Manager', sector: 'admin', location: 'Diani', type: 'Full time', salary: 'KSh 50,000 to 70,000', min: 50000, max: 70000,
        summary: 'Run daily business operations and staff for a business in Diani. Age 40 to 50.',
        reqs: ['Proven experience in management or supervisory roles', 'Knowledge of basic HR tasks: staff management, attendance, discipline', 'Able to oversee business operations day to day', 'Strong leadership, decision making and organisational skills', 'Mature, responsible and professional', 'Age 40 to 50 years'] },
      { id: 'personal-assistant', ref: 'NPJ-110', title: 'Personal Assistant', sector: 'admin', location: 'Mombasa', type: 'Full time', salary: null,
        summary: 'Office management, coordination and Excel, for a business in Mombasa.',
        reqs: ['Strong business management skills', 'Excellent communication and coordination', 'Proven office management experience', 'High proficiency in Excel and MS Office', 'Well organised, proactive and trustworthy', 'Able to multitask and work independently', 'Valid driving licence (preferred)'] },
      { id: 'waitress', ref: 'NPJ-111', title: 'Waitress', level: 'Bubble tea café', sector: 'hospitality', location: 'Mombasa', type: 'Full time', salary: 'KSh 20,000 gross', min: 20000,
        summary: 'Serve customers and make bubble tea, with an eye for upselling.',
        reqs: ['Diploma or certificate in Hospitality', 'Experience making boba (bubble tea)', 'Able to handle sales and upselling', 'Excellent customer service skills', 'Friendly, presentable and hardworking', 'Able to work in a fast paced environment'] },
      { id: 'junior-accountant-mtwapa', ref: 'NPJ-112', title: 'Junior Accountant', sector: 'accounts', location: 'Mtwapa', type: 'Full time', salary: 'KSh 25,000', min: 25000,
        summary: 'Data entry, invoicing and reconciliations in QuickBooks.',
        reqs: ['Diploma in Accounting, Finance or a related field', 'CPA or ACCA, part qualified or in progress', 'Experience with QuickBooks', 'Data entry, invoicing and reconciliations', 'Attention to detail and eager to learn'] },
      { id: 'bike-riders', ref: 'NPJ-113', title: 'Delivery Riders', level: 'Motorbike', sector: 'logistics', location: 'Mombasa', type: 'Full time', salary: 'KSh 15,000 to 18,000', min: 15000, max: 18000,
        summary: 'Deliver around Mombasa on a motorbike.',
        reqs: ['Valid motorcycle licence', 'Riding experience', 'Reliable and punctual', 'Familiar with Mombasa routes'] },
      { id: 'cashier', ref: 'NPJ-114', title: 'Cashier', sector: 'sales', location: 'Mombasa', type: 'Full time', salary: 'Discussed at interview',
        summary: 'Handle payments on a POS system. At least three years of experience.',
        reqs: ['Mature and responsible', 'At least 3 years of experience in a similar role', 'Computer literate and proficient in POS systems', 'CPA Part 1 or KATC qualification', 'A background in business administration'] },
    ],

    /* Ms Naseem: nashaspowerjobs.co.ke (founder's profile), LinkedIn, the MB Kenya Magazine cover */
    naseem: {
      name: 'Naseem Amin Sokwalla', short: 'Ms Naseem', role: 'Founder and Director',
      bio: [
        'A passionate entrepreneur and people builder, Naseem Amin Sokwalla founded Nashas Power Jobs to uplift Kenyan youth and professionals through dignified employment.',
        'With a strong background in business management, training and human resource development, she believes that every individual deserves a fair chance to succeed.',
        'Her leadership is guided by integrity, empathy and a commitment to excellence: values that define the Nashas brand across all its ventures.',
      ],
      honour: 'MomBoss of the Year 2020, Mombasa',
      honourSource: 'Cover of MB Kenya Magazine',
    },

    /* Meeting with Ms Naseem. Types, lengths and hours are proposals for the agency to confirm. */
    meetings: [
      { id: 'office', name: 'At the office', short: 'Office visit', dur: 30, note: 'Tudor Water Sports, Mombasa', icon: 'building' },
      { id: 'call', name: 'Phone call', short: 'Phone call', dur: 20, note: 'Ms Naseem calls you', icon: 'phone' },
      { id: 'video', name: 'Video call', short: 'Video call', dur: 30, note: 'Google Meet or WhatsApp video', icon: 'video' },
    ],
    purposes: [
      { id: 'career', label: 'Career guidance', note: 'Where you are, where you could go next' },
      { id: 'application', label: 'A job I applied for', note: 'Talk through a role you sent your CV for' },
      { id: 'prep', label: 'CV and interview preparation', note: 'Your CV, and how to answer at interview' },
      { id: 'hiring', label: 'Hiring staff', note: 'For employers: roles, numbers, timing' },
    ],
    diary: { from: 540, to: 1020, satTo: 780, lunch: [780, 840], every: 30, window: 42,
      /* Kenyan public holidays in the window: Jamhuri Day, Christmas, Boxing Day, New Year's Day */
      holidays: ['2026-12-12', '2026-12-25', '2026-12-26', '2027-01-01', '2027-12-12', '2027-12-25', '2027-12-26'] },
    /* what the seeded busy slots are called in Ms Naseem's diary (sample entries) */
    busyLabels: ['Candidate interviews', 'Employer visit', 'Reference checks', 'Counselling session', 'Shortlist review', 'Client call'],

    /* The vetting process (nashaspowerjobs.co.ke and the "pre vetted candidates" posters) */
    vetting: [
      { name: 'Screening', text: 'Every applicant is screened for credibility, professionalism and fit before anyone is recommended.' },
      { name: 'One to one interview', text: 'A member of the team meets each candidate in person or by video.' },
      { name: 'Background and reference checks', text: 'Former employers and referees are called, and papers are checked.' },
      { name: 'Skills and experience', text: 'Qualifications are verified and experience is tested against the role.' },
      { name: 'Character and communication', text: 'How the candidate speaks, listens and presents for the job in question.' },
      { name: 'Your shortlist', text: 'You meet only the most suitable, pre vetted candidates, and you make the final call.' },
    ],

    /* Services, in the agency's words where they exist */
    services: [
      { id: 'placement', name: 'Recruitment and placement', short: 'Matching the right talent to the right opportunity.', img: 'chef', pos: '62% 30%',
        text: 'Nashas Power Jobs is a Kenyan recruitment and staffing agency that connects skilled job seekers with trusted employers across Kenya, efficiently, transparently and with genuine care. We do talent acquisition on behalf of our clients.',
        list: ['Permanent roles, from cashiers and riders to senior accountants', 'A candidate database across nine sectors', 'Roles in Mombasa, Diani, Mtwapa and further afield'] },
      { id: 'vetting', name: 'Pre vetted candidates', short: 'Let us handle the screening, you hire with confidence.', img: 'three-pros', pos: '50% 25%',
        text: 'Every candidate is thoroughly screened before recommendation: interviews, background and reference checks, skills and experience, character and communication. Employers see only pre vetted, job ready candidates, which saves time and recruitment costs.',
        list: ['Background and reference checks', 'Skills and experience verified', 'Interview ready candidates only', 'An ethical and reliable recruitment process'] },
      { id: 'counselling', name: 'Counselling and training', short: 'CV writing, interview skills and career direction.', img: 'hero-b', pos: '50% 35%',
        text: 'Structured counselling for applicants to improve work readiness, communication and career direction, with training in writing a CV and answering at interview. Reviewers mention it by name: resume writing training, interview skills training and interview tips.',
        list: ['CV and resume writing', 'Interview skills and practice', 'Career guidance with Ms Naseem', 'Performance counselling once placed'] },
    ],
  };

  NP.job = (id) => NP.data.jobs.find((j) => j.id === id);
  NP.sector = (id) => NP.data.sectors.find((s) => s.id === id);
  NP.review = (id) => NP.data.reviews.find((r) => r.id === id);
  NP.svc = (id) => NP.data.services.find((s) => s.id === id);
})();
