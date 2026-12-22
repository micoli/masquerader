export const SearchProgress = ({ durationMs }: { durationMs: number }) => (
  <span className="search-progress" aria-hidden="true" style={{ animationDuration: `${durationMs}ms` }} />
)
