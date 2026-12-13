import * as Sentry from '@sentry/react'

// One record, with no attribute, when a player has finished both lessons.
export const reportTutorialCompleted = () => Sentry.logger.info('tutorial.completed')
