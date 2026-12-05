export interface WorkListItem {
  id: 'vision' | 'retrieval' | 'voice'
  name: string
  shortName: string
  category: string
  summary: string
  tags: string[]
  slug: string
  link: string
  publicSource?: string
}

export const WORKS: WorkListItem[] = [
  {
    id: 'vision',
    name: 'Adversarial Diffusion Purification',
    shortName: 'Diffusion',
    category: 'Computer vision · IIT Mandi',
    summary: 'A diffusion model cleans perturbed images before classification. Pruning and DeepCache cut the cost of each defense pass.',
    tags: ['PyTorch', 'Score SDE', 'DeepCache'],
    slug: 'diffusion-purifier',
    link: 'https://github.com/saurbh264/Efficient-Diffusion-Adversarial-Purification',
  },
  {
    id: 'retrieval',
    name: 'MATFix AI',
    shortName: 'MATFix',
    category: 'Retrieval · Developer tools',
    summary: 'From a MATLAB error or screenshot to an explanation grounded in documentation, with web search when the local evidence is thin.',
    tags: ['LangChain', 'FAISS', 'Next.js', 'FastAPI'],
    slug: 'matfix-ai',
    link: 'https://github.com/saurbh264/Matlab-Troubleshooter-AI',
  },
  {
    id: 'voice',
    name: 'SAARTHI',
    shortName: 'SAARTHI',
    category: 'Multilingual voice · ISRO Bhuvan',
    summary: 'A voice interface for India’s Bhuvan geospatial portal. Ask in one language and get an answer in your chosen language.',
    tags: ['Whisper', 'FAISS', 'Mixtral', 'Django'],
    slug: 'saarthi',
    link: 'https://github.com/saurbh264/IISF-Space-Hackathon',
    publicSource: 'https://github.com/that-coding-kid/Saarthi',
  },
]
