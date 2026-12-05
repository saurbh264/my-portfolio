export const ABOUT = {
  title: 'About Saurabh',
  paragraphs: [
    'I’m Saurabh Kumar Sonkar, a software engineer in Tokyo and a Data Science and Engineering graduate of IIT Mandi. I build applied AI systems, from LLMs and retrieval to computer vision and deployment on AWS.',
  ],
  name: 'Saurabh Kumar Sonkar',
  role: 'Software Development Engineer I',
  edition: 'Portfolio — 2026',
  interests: 'LLMs · Computer Vision · AWS',
  location: 'Based in Tokyo, Japan',
}

export const CONTACT = {
  email: 'saurabhsonkar625@gmail.com',
  github: 'https://github.com/saurbh264',
  linkedin: 'https://www.linkedin.com/in/saurabhsonkar',
}

export interface ResumeGroup {
  heading?: string
  logo?: string
  logoImg?: string
  sub?: string
  link?: string
  items?: string[]
  links?: { id: string; label: string; href: string }[]
}

export interface ResumeEntry {
  period: string
  place: string
  role?: string
  logo?: { src: string; alt: string }
  points?: string[]
  groups?: ResumeGroup[]
}

// Keep five entries in the order of the model’s camera stops.
export const RESUME: { title: string; entries: ResumeEntry[] } = {
  title: 'Résumé',
  entries: [
    {
      period: 'November 2022 – June 2026',
      place: 'IIT Mandi · Himachal Pradesh',
      role: 'B.Tech in Data Science and Engineering',
      points: [
        'CGPA: 8.07/10',
        'Coursework in machine learning, deep learning, generative AI, data structures and algorithms, DBMS, and high-performance scientific computing.',
      ],
    },
    {
      period: 'June – July 2024',
      place: 'Indian Space Research Organisation',
      role: 'Research Intern · RACS-ISRO · Remote',
      points: [
        'Fine-tuned VGG-19 on microscopy images of blood smears to classify abnormal cells and indicators of cancer.',
        'Reported classification accuracy: 92%.',
      ],
    },
    {
      period: 'May – July 2025',
      place: 'Tonichi Insatsu · Tokyo',
      role: 'AI SDE Intern',
      points: [
        'Built dynamic web scraping and LLM orchestration pipelines for company-information retrieval.',
        'Reported retrieval accuracy: 90%.',
      ],
    },
    {
      period: 'During IIT Mandi · 2022–2026',
      place: 'Teaching and Leadership',
      role: 'IIT Mandi',
      points: [
        'Undergraduate Placement Coordinator, Career and Placement Cell.',
        'Branch Representative, Academic Council.',
        'Web Development Team Mentor, Exodia ’25.',
        'Teaching assistant for Introduction to Python and Data Science and Data Handling and Visualization.',
      ],
    },
    {
      period: 'October 2026 – Present',
      place: 'Tonichi Insatsu · Tokyo',
      role: 'Software Development Engineer I · On-site',
      points: [
        'Revamped the Nexta Meishi marketing site from requirements through deployment.',
        'Deployed the site on Amazon EC2 with Docker and GitHub Actions. Also worked with AWS Lambda.',
        'Five-year Japan work visa.',
      ],
    },
  ],
}
