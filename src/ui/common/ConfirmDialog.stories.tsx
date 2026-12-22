import type { Meta, StoryObj } from '@storybook/react-vite'
import { useI18n } from '../../i18n/language'
import { Restarting } from '../stories/Restarting'
import { ConfirmDialog } from './ConfirmDialog'

const meta = {
  title: 'Common/ConfirmDialog',
  component: ConfirmDialog,
  args: { message: '', action: '', onConfirm: () => {}, onCancel: () => {} },
} satisfies Meta<typeof ConfirmDialog>

export default meta

type Story = StoryObj<typeof meta>

export const Quit: Story = {
  render: () => {
    const { t } = useI18n()
    return (
      <Restarting>
        {(restart) => <ConfirmDialog message={t.confirmQuit} action={t.quit} onConfirm={restart} onCancel={restart} />}
      </Restarting>
    )
  },
}

export const InterruptRound: Story = {
  render: () => {
    const { t } = useI18n()
    return (
      <Restarting>
        {(restart) => <ConfirmDialog message={t.confirmInterruptRound} action={t.backToLobby} onConfirm={restart} onCancel={restart} />}
      </Restarting>
    )
  },
}
