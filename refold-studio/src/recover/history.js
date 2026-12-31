// Images are shared by reference. History stores small snapshots of corners,
// classified regions and placements. File imports start a new history.
export function checkpoints(read, restore, update) {
  let past = [],
    future = [],
    current
  const badge = () => update(past.length, future.length)
  function reset() {
    past = []
    future = []
    current = read()
    badge()
  }
  function commit() {
    const next = read()
    if (!current || next.signature === current.signature) {
      current = next
      return badge()
    }
    past.push(current)
    if (past.length > 32) past.shift()
    future = []
    current = next
    badge()
  }
  function travel(from, to) {
    if (!from.length) return
    to.push(current)
    current = from.pop()
    restore(current)
    badge()
  }
  return { commit, reset, undo: () => travel(past, future), redo: () => travel(future, past) }
}
