import { defaults, monochrome } from './art.js'
import { sampleLayout, valid, duplicate } from './planner.js'
const key = 'refold.studio.7'
export function example() {
  const s = defaults()
  sampleLayout(s)
  return s
}
export function projectHistory(storage) {
  let current = example(),
    past = [],
    future = []
  try {
    const item = JSON.parse(
      storage.getItem(key) ||
        storage.getItem('refold.studio.6') ||
        storage.getItem('refold.studio.5.1') ||
        storage.getItem('refold.studio.4.3') ||
        storage.getItem('refold.studio.4.2') ||
        storage.getItem('refold.studio.v4.1'),
    )
    if (item && item.q?.length === 4 && item.col?.length === 6 && valid(item)) {
      // The app auto-saves on first open. Only refresh an exact, untouched old sample.
      // The edition also protects deliberate monochrome choices on subsequent visits.
      const previousSample = { ...current, col: monochrome, sampleEdition: 2 }
      if (
        item.sampleEdition !== 2 ||
        item.photo ||
        item.logo ||
        JSON.stringify(item) !== JSON.stringify(previousSample)
      ) {
        current = { ...current, ...item }
      }
    }
  } catch {}
  const copy = () => duplicate(current)
  function write() {
    try {
      storage.setItem(key, JSON.stringify({ ...current, sampleEdition: 3 }))
      return true
    } catch {
      return false
    }
  }
  return {
    copy,
    write,
    get canUndo() {
      return !!past.length
    },
    get canRedo() {
      return !!future.length
    },
    save(project) {
      if (JSON.stringify(current) !== JSON.stringify(project)) {
        past.push(current)
        if (past.length > 24) past.shift()
        current = duplicate(project)
        future = []
      }
      return write()
    },
    undo() {
      if (past.length) {
        future.push(current)
        current = past.pop()
      }
      return copy()
    },
    redo() {
      if (future.length) {
        past.push(current)
        current = future.pop()
      }
      return copy()
    },
  }
}
