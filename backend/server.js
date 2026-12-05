const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

let opportunities = [
  {
    id: 1,
    category: 'Hackathon',
    title: 'Smart India Hackathon (SIH) - National Edition',
    organization: 'Ministry of Education Innovation Cell (Govt. of India)',
    deadline: '2026-12-28',
    location: 'Pan-India (Nodal Centers / Online)',
    stipendOrReward: '₹1,00,000 per winning team',
    description:
      'India’s flagship national student hackathon. Form a 6-member college team (including at least 1 female member) and nominate via your college SPOC on sih.gov.in.',
    applyUrl: 'https://www.sih.gov.in/'
  },
  {
    id: 2,
    category: 'Hackathon',
    title: 'Flipkart GRiD - Software Development Track',
    organization: 'Flipkart (via Unstop)',
    deadline: '2027-01-12',
    location: 'Online + Bengaluru Finale',
    stipendOrReward: '₹1,50,000 Prizes + Direct SDE Intern/Full-Time Interviews',
    description:
      'National engineering campus challenge for B.Tech/B.E./M.Tech students across India featuring coding rounds, system design, and prototype evaluation.',
    applyUrl: 'https://unstop.com/'
  },
  {
    id: 3,
    category: 'Hackathon',
    title: 'TCS CodeVita - Global Coding Contest (India Zone)',
    organization: 'Tata Consultancy Services (TCS)',
    deadline: '2027-01-20',
    location: 'Online',
    stipendOrReward: '$10,000 Prize Pool + Direct TCS Digital/Prime Interviews',
    description:
      'India’s largest competitive programming contest for college students graduating in 2027/2028. Register on TCS NextStep / CodeVita portal.',
    applyUrl: 'https://codevita.tcsapps.com/'
  },
  {
    id: 4,
    category: 'Hackathon',
    title: 'ETHIndia & Devfolio Builders Sprint',
    organization: 'Devfolio India',
    deadline: '2027-01-18',
    location: 'Bengaluru / Online',
    stipendOrReward: '$50,000+ Bounties & Grants',
    description:
      'Build Web3, AI agents, and open-source developer tools with mentorship from Indian startup founders. Apply with your GitHub profile on devfolio.co.',
    applyUrl: 'https://ethindia.co/'
  },
  {
    id: 5,
    category: 'Internship',
    title: 'Google Summer of Code (GSoC) - Open Source Prep',
    organization: 'Google Open Source (India Community)',
    deadline: '2027-02-15',
    location: 'Remote (Work from Home)',
    stipendOrReward: '$1,500 - $3,000 Stipend (approx. ₹1.25L - ₹2.5L)',
    description:
      'Contribute to open-source organizations under mentor guidance. Start contributing to beginner issues early to boost selection chances.',
    applyUrl: 'https://summerofcode.withgoogle.com/'
  },
  {
    id: 6,
    category: 'Internship',
    title: 'MERN Stack & Full-Stack Developer Intern',
    organization: 'Razorpay / Bengaluru Startup Track',
    deadline: '2026-12-30',
    location: 'Bengaluru / Hybrid',
    stipendOrReward: '₹25,000 - ₹40,000 / month',
    description:
      'Build scalable React frontends and Node.js/MongoDB microservices with production code reviews and PPO opportunity.',
    applyUrl: 'https://internshala.com/'
  },
  {
    id: 7,
    category: 'Internship',
    title: 'AICTE & Government Digital India Internship',
    organization: 'AICTE Internship Portal / MeitY',
    deadline: '2027-01-10',
    location: 'New Delhi / Remote',
    stipendOrReward: '₹10,000 / month + Govt. Certificate',
    description:
      'Work on e-Governance, cybersecurity, and public digital infrastructure projects across India. Apply via internship.aicte-india.org.',
    applyUrl: 'https://www.linkedin.com/jobs/'
  },
  {
    id: 8,
    category: 'Job',
    title: 'Software Development Engineer (SDE-1 / Fresher)',
    organization: 'Zoho Corporation (Chennai)',
    deadline: '2027-01-25',
    location: 'Chennai / Tenkasi (On-site)',
    stipendOrReward: '₹8.4 LPA - ₹12 LPA',
    description:
      'Off-campus fresher hiring focused on strong problem-solving, C/C++/Java/Python fundamentals, and clean application building.',
    applyUrl: 'https://www.naukri.com/'
  },
  {
    id: 9,
    category: 'Job',
    title: 'Associate Software Engineer (2026/2027 Batch)',
    organization: 'Infosys / Accenture India Off-Campus',
    deadline: '2027-02-05',
    location: 'Pune / Hyderabad / Bengaluru',
    stipendOrReward: '₹4.5 LPA - ₹6.5 LPA',
    description:
      'Entry-level full-stack, cloud, and testing roles for B.Tech, BCA, and MCA graduates across India.',
    applyUrl: 'https://www.coursera.org/'
  },
  {
    id: 10,
    category: 'Course',
    title: 'NPTEL Programming, Data Structures & Algorithms in Python',
    organization: 'IIT Madras & SWAYAM (Govt. of India)',
    deadline: '2027-01-27',
    location: 'Online (Free Enrollment)',
    stipendOrReward: 'Free Course + IIT Certificate (Optional Exam)',
    description:
      '8-week structured university-grade course by IIT professors covering Python, DSA, and algorithmic thinking on swayam.gov.in.',
    applyUrl: 'https://www.udemy.com/'
  },
  {
    id: 11,
    category: 'Course',
    title: 'ISRO IIRS Free Certificate Course: AI/ML & Geospatial Tech',
    organization: 'Indian Space Research Organisation (ISRO)',
    deadline: '2027-01-15',
    location: 'Online (Live & Recorded)',
    stipendOrReward: '100% Free + Official ISRO Certificate',
    description:
      'Free outreach certification program by IIRS-ISRO Dehradun for Indian college students interested in remote sensing, Python, and AI.',
    applyUrl: 'https://iirs.gov.in/Edusat-News'
  },
  {
    id: 12,
    category: 'Course',
    title: 'CS50x & Full-Stack Web Development Bootcamp',
    organization: 'Harvard CS50 / freeCodeCamp',
    deadline: '2027-03-01',
    location: 'Online (Self-Paced)',
    stipendOrReward: '100% Free Verified Certificate',
    description:
      'Master C, Python, SQL, HTML, CSS, JavaScript, and React with hands-on projects for your developer portfolio.',
    applyUrl: 'https://cs50.harvard.edu/'
  }
];

app.get('/api/opportunities', (req, res) => {
  res.json(opportunities);
});

app.post('/api/opportunities', (req, res) => {
  const { category, title, organization, deadline, location, stipendOrReward, description, applyUrl } = req.body;

  if (!category || !title || !organization || !deadline) {
    return res.status(400).json({ message: 'Category, title, organization, and deadline are required.' });
  }

  const newOpportunity = {
    id: opportunities.length > 0 ? Math.max(...opportunities.map((o) => o.id)) + 1 : 1,
    category,
    title,
    organization,
    deadline,
    location: location || 'Online',
    stipendOrReward: stipendOrReward || 'Certificate / Experience',
    description: description || 'Student opportunity listed on Career Hive.',
    applyUrl: (applyUrl && applyUrl.trim()) || 'https://unstop.com/'
  };

  opportunities.unshift(newOpportunity);
  res.status(201).json(newOpportunity);
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
