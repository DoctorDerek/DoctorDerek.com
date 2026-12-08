import { fireEvent, render, screen } from "@testing-library/react"
import type { CSSProperties } from "react"
import { renderToString } from "react-dom/server"
import type { Toast } from "react-hot-toast/headless"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import EndOfSiteCelebration from "@/components/EndOfSiteCelebration"
import { CONTACT_COMPLETION } from "@/constants/CONTACT_COMPLETION"
import useViewportSize from "@/hooks/useViewportSize"

type ConfettiProperties = {
  "aria-hidden"?: boolean | "false" | "true"
  className?: string
  colors?: string[]
  height?: number
  numberOfPieces?: number
  onConfettiComplete?: () => void
  recycle?: boolean
  style?: CSSProperties
  width?: number
}

const { captureConfettiProperties } = vi.hoisted(() => ({
  captureConfettiProperties: vi.fn(),
}))

vi.mock("react-confetti", () => ({
  default: (properties: ConfettiProperties) => {
    captureConfettiProperties(properties)
    return (
      <button type="button" onClick={properties.onConfettiComplete}>
        Complete confetti animation
      </button>
    )
  },
}))

function ViewportSizeHarness() {
  const { height, width } = useViewportSize()
  return <output>{`${width}×${height}`}</output>
}

const notice: Toast = {
  id: "celebration",
  type: "blank",
  createdAt: 0,
  pauseDuration: 0,
  message: CONTACT_COMPLETION.toastMessage,
  visible: true,
  dismissed: false,
  ariaProps: { role: "status", "aria-live": "polite" },
}

describe("EndOfSiteCelebration", () => {
  afterEach(() => {
    document.getElementById(CONTACT_COMPLETION.toasterId)?.remove()
  })

  beforeEach(() => {
    const anchor = document.createElement("div")
    anchor.id = CONTACT_COMPLETION.toasterId
    document.body.append(anchor)
    captureConfettiProperties.mockClear()
    window.innerWidth = 1280
    window.innerHeight = 720
  })

  it("mounts finite decorative confetti only while the reward is active", () => {
    const { rerender } = render(
      <EndOfSiteCelebration notice={undefined} shouldReduceMotion={false} />,
    )

    expect(
      screen.queryByRole("button", { name: "Complete confetti animation" }),
    ).not.toBeInTheDocument()

    rerender(
      <EndOfSiteCelebration notice={notice} shouldReduceMotion={false} />,
    )

    expect(captureConfettiProperties).toHaveBeenLastCalledWith(
      expect.objectContaining({
        "aria-hidden": "true",
        className: "end-of-site-confetti pointer-events-none fixed! z-20",
        height: 720,
        numberOfPieces: 240,
        recycle: false,
        width: 1280,
      }),
    )

    fireEvent.click(
      screen.getByRole("button", { name: "Complete confetti animation" }),
    )
    expect(
      screen.queryByText("Complete confetti animation"),
    ).not.toBeInTheDocument()
    expect(screen.getByRole("status").textContent).toBe(
      CONTACT_COMPLETION.toastMessage,
    )
    expect(
      screen.getByRole("button", { name: "Dismiss celebration" }),
    ).toBeEnabled()
  })

  it("resizes the active celebration with the browser viewport", () => {
    render(<EndOfSiteCelebration notice={notice} shouldReduceMotion={false} />)

    window.innerWidth = 834
    window.innerHeight = 1112
    fireEvent(window, new Event("resize"))

    expect(captureConfettiProperties).toHaveBeenLastCalledWith(
      expect.objectContaining({ height: 1112, width: 834 }),
    )
  })

  it("uses a stable zero-sized viewport snapshot during server rendering", () => {
    expect(renderToString(<ViewportSizeHarness />)).toContain("0×0")
  })
})
