export type SceneName =
  | 'about'
  | 'resume'
  | 'vision'
  | 'retrieval'
  | 'voice'
  | 'skills'
  | 'achievements'
  | 'contact'

export type Chapter = Exclude<SceneName, 'vision' | 'retrieval' | 'voice'> | 'projects'

export type Stage = { name: SceneName; item: number }
export type ViewportFrame = { top: number; right: number; bottom: number; left: number }
export type StoryView = {
  from: Stage
  to: Stage
  mix: number
  frame: ViewportFrame | null
}

export const ABOUT_STAGE: Stage = { name: 'about', item: 0 }

export const CHAPTERS = [
  ['resume', 'Résumé'],
  ['projects', 'Selected work'],
  ['skills', 'Skills'],
  ['achievements', 'Achievements'],
  ['contact', 'Contact'],
] as const

export function chapterFor(name: SceneName): Chapter {
  return name === 'vision' || name === 'retrieval' || name === 'voice' ? 'projects' : name
}
