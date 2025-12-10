import { BeatSheet as BeatSheetFeature } from '../../features/beat-sheet/BeatSheet'

/**
 * BeatSheet component wrapper
 * Delegates to the feature component
 */
export function BeatSheet() {
  return <BeatSheetFeature />
}
