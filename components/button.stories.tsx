import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Button } from "@/components/button"

const meta: Meta<typeof Button> = {
  title: "Button",
  component: Button,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    label: { description: "ボタンラベル" },
    disabled: { description: "無効化フラグ" },
  },
}

export default meta

type Story = StoryObj<typeof Button>

export const Default: Story = {
  args: {
    label: "ボタン",
    disabled: false,
  },
}
