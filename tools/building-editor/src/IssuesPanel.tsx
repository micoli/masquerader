export const IssuesPanel = ({ issues }: { issues: string[] }) => (
  <section className={issues.length ? 'issues bad' : 'issues'}>
    <h3>{issues.length ? `${issues.length} problem${issues.length > 1 ? 's' : ''}` : 'Playable'}</h3>
    <ul>
      {issues.map((issue) => (
        <li key={issue}>{issue}</li>
      ))}
    </ul>
  </section>
)
