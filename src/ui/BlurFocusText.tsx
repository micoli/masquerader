import { Fragment, type CSSProperties } from 'react'

export const BlurFocusText = ({ text }: { text: string }) => {
  let index = 0

  return (
    <p className="blur-focus" role="img" aria-label={text}>
      {text.split(' ').map((word, position) => (
        <Fragment key={position}>
          {position > 0 && ' '}
          <span className="word" aria-hidden="true">
            {[...word].map((letter) => (
              <b key={index} style={{ '--i': index++ } as CSSProperties}>
                {letter}
              </b>
            ))}
          </span>
        </Fragment>
      ))}
    </p>
  )
}
