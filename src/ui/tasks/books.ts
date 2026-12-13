export const BOOK_COUNT = 6

// A shelf lists the book heights, from the left to the right of the shelf.
export const isSorted = (shelf: number[]): boolean => shelf.every((height, index) => index === 0 || shelf[index - 1]! <= height)

export const swap = (shelf: number[], a: number, b: number): number[] =>
  shelf.map((height, index) => (index === a ? shelf[b]! : index === b ? shelf[a]! : height))

// Distinct heights from 1 to count, shuffled until they are out of order.
export const randomShelf = (count = BOOK_COUNT, random: () => number = Math.random): number[] => {
  const shelf = Array.from({ length: count }, (_, index) => index + 1)
  for (let i = shelf.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[shelf[i], shelf[j]] = [shelf[j]!, shelf[i]!]
  }
  return isSorted(shelf) ? swap(shelf, 0, count - 1) : shelf
}
