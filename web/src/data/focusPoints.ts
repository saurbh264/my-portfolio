// Keep these GLB anchor names in the same order as the résumé entries in profile.ts.
// CameraAction starts at frame 0 and reaches each anchor at k * FRAMES_PER_NODE.
// The final frame belongs to the works section. Scene.tsx resolves the hero and works anchors.
export const FOCUS_POINTS = ['focus-1', 'focus-2', 'focus-3', 'focus-4', 'focus-5'] as const

export const FRAMES_PER_NODE = 50
