interface Props {
  title: string
  help: string
  seconds: number | null
}

export const PhaseCountdown = ({ title, help, seconds }: Props) => (
  <section className="real-countdown">
    <h2>{title}</h2>
    {seconds !== null && <strong role="timer">{seconds}</strong>}
    <p>{help}</p>
  </section>
)
