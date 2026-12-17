import type { Cell } from './tools'

const COORDINATE = /\((\d+),(\d+)\)/g

const partsOf = (issue: string): (string | Cell)[] => {
  const chunks = issue.split(COORDINATE)
  const parts: (string | Cell)[] = []
  for (let i = 0; i < chunks.length; i += 3) {
    parts.push(chunks[i])
    if (i + 2 < chunks.length) parts.push({ x: Number(chunks[i + 1]), y: Number(chunks[i + 2]) })
  }
  return parts
}

interface Props {
  issues: string[]
  onHover: (cell: Cell | null) => void
}

export const IssuesPanel = ({ issues, onHover }: Props) => (
  <ul className="issues">
    {issues.map((issue, index) => (
      <li key={`${index}-${issue}`}>
        {partsOf(issue).map((part, at) =>
          typeof part === 'string' ? (
            part
          ) : (
            <span key={at} className="coordinate" onMouseEnter={() => onHover(part)} onMouseLeave={() => onHover(null)}>
              ({part.x},{part.y})
            </span>
          ),
        )}
      </li>
    ))}
  </ul>
)
