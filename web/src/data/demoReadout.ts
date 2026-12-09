export const TRACE = [
  { label: 'Retrieve', action: 'Search MATLAB documentation', detail: 'FAISS retrieves passages related to the error and its functions.' },
  { label: 'Evaluate', action: 'Check the evidence', detail: 'The orchestrator evaluates relevance and adds web search when the local results are weak.' },
  { label: 'Answer', action: 'Explain the mismatch', detail: 'Check the inner matrix dimensions. For element-wise multiplication, use .* when the array sizes are compatible.' },
]

export const VOICE = {
  English: 'How can I view satellite imagery in Bhuvan?',
  Hindi: 'मैं भुवन में उपग्रह चित्र कैसे देख सकता हूँ?',
}

export type DemoReadout = { vision: number; retrieval: number; voice: keyof typeof VOICE }

export const INITIAL_READOUT: DemoReadout = { vision: 54, retrieval: 0, voice: 'English' }
