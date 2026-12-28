import { act, fireEvent, renderHook } from "@testing-library/react"
import { toast } from "react-hot-toast/headless"
import { afterEach, describe, expect, it, vi } from "vitest"
import { CONTACT_COMPLETION } from "@/constants/CONTACT_COMPLETION"
import useEndOfSiteCelebration from "@/hooks/useEndOfSiteCelebration"
import type { FullPageApi, FullPageSection } from "@/types/MapacheFullPageProps"

const createTouchList = (clientY: number | null) => {
  const touches = clientY === null ? [] : ([{ clientY } as Touch] as Touch[])
  return Object.assign(touches, {
    item: (index: number) => touches[index] ?? null,
  }) satisfies TouchList
}

const fireTouch = (
  target: HTMLElement,
  eventName: "touchstart" | "touchend",
  clientY: number | null,
) => {
  const event = new Event(eventName, { bubbles: true })
  Object.defineProperty(
    event,
    eventName === "touchstart" ? "touches" : "changedTouches",
    {
      value: createTouchList(clientY),
    },
  )
  fireEvent(target, event)
}

const createContactBoundary = () => {
  const activeSectionElement = document.createElement("section")
  const scrollContainer = document.createElement("div")
  scrollContainer.className = "fp-overflow"
  activeSectionElement.append(scrollContainer)
  document.body.append(activeSectionElement)

  Object.defineProperties(scrollContainer, {
    clientHeight: { configurable: true, value: 400 },
    scrollHeight: { configurable: true, value: 1000 },
    scrollTop: { configurable: true, value: 0, writable: true },
  })

  const activeSection: FullPageSection = {
    anchor: "contact",
    index: 8,
    isFirst: false,
    isLast: true,
    item: activeSectionElement,
  }
  const fullPageApiReference = {
    current: {
      getActiveSection: () => activeSection,
    } as FullPageApi,
  }

  return { activeSection, fullPageApiReference, scrollContainer }
}

describe("useEndOfSiteCelebration", () => {
  afterEach(() => {
    vi.useRealTimers()
    document.body.replaceChildren()
  })

  it("celebrates only deliberate downward intent at the active Contact boundary", () => {
    const { activeSection, fullPageApiReference, scrollContainer } =
      createContactBoundary()
    const { result } = renderHook(() =>
      useEndOfSiteCelebration(fullPageApiReference, false),
    )

    fireEvent.wheel(scrollContainer, { deltaY: 120 })
    expect(result.current.notice).toBeUndefined()

    act(() => result.current.beginContactVisit())
    fireEvent.wheel(scrollContainer, { deltaY: 120 })
    expect(result.current.notice).toBeUndefined()

    scrollContainer.scrollTop = 600
    fireEvent.wheel(scrollContainer, { deltaY: -120 })
    expect(result.current.notice).toBeUndefined()

    activeSection.anchor = "blog"
    fireEvent.wheel(scrollContainer, { deltaY: 120 })
    expect(result.current.notice).toBeUndefined()

    activeSection.anchor = "contact"
    const fullPageConsumedWheelEvent = new WheelEvent("wheel", {
      bubbles: true,
      cancelable: true,
      deltaY: 120,
    })
    fullPageConsumedWheelEvent.preventDefault()
    fireEvent(scrollContainer, fullPageConsumedWheelEvent)

    const notice = result.current.notice
    expect(notice).toMatchObject({
      message: CONTACT_COMPLETION.toastMessage,
      ariaProps: { "aria-live": "polite", role: "status" },
      visible: true,
    })

    fireEvent.wheel(scrollContainer, { deltaY: 120 })
    expect(result.current.notice?.id).toBe(notice?.id)
  })

  it("supports keyboard intent while ignoring form controls", () => {
    const { fullPageApiReference, scrollContainer } = createContactBoundary()
    scrollContainer.scrollTop = 600
    const input = document.createElement("input")
    const contentEditable = document.createElement("div")
    Object.defineProperty(contentEditable, "isContentEditable", { value: true })
    scrollContainer.append(input)
    scrollContainer.append(contentEditable)
    const { result } = renderHook(() =>
      useEndOfSiteCelebration(fullPageApiReference, false),
    )

    act(() => result.current.beginContactVisit())
    fireEvent.keyDown(input, { key: "ArrowDown" })
    fireEvent.keyDown(contentEditable, { key: "PageDown" })
    fireEvent.keyDown(window, { key: "End" })
    expect(result.current.notice).toBeUndefined()

    fireEvent.keyDown(window, { key: "PageDown" })
    expect(result.current.notice?.visible).toBe(true)
  })

  it("lets the reader scroll to either end of the Contact card before celebrating outside it", () => {
    const { fullPageApiReference, scrollContainer } = createContactBoundary()
    const card = document.createElement("div")
    card.className = "scrollable-content"
    const paragraph = document.createElement("p")
    card.append(paragraph)
    scrollContainer.append(card)
    scrollContainer.scrollTop = 600
    const { result } = renderHook(() =>
      useEndOfSiteCelebration(fullPageApiReference, false),
    )
    act(() => result.current.beginContactVisit())

    fireEvent.wheel(paragraph, { deltaY: 40 })
    fireEvent.keyDown(paragraph, { key: "PageDown" })
    fireTouch(paragraph, "touchstart", 100)
    fireTouch(paragraph, "touchend", 60)
    expect(result.current.notice).toBeUndefined()

    fireEvent.wheel(scrollContainer, { deltaY: 40 })
    expect(result.current.notice?.visible).toBe(true)
  })

  it("replays only on a fresh upward swipe that reaches the threshold", () => {
    vi.useFakeTimers()
    const { fullPageApiReference, scrollContainer } = createContactBoundary()
    scrollContainer.scrollTop = 600
    const { result } = renderHook(() =>
      useEndOfSiteCelebration(fullPageApiReference, false),
    )

    act(() => result.current.beginContactVisit())
    fireTouch(scrollContainer, "touchstart", null)
    fireTouch(scrollContainer, "touchend", 60)
    expect(result.current.notice).toBeUndefined()

    fireTouch(scrollContainer, "touchstart", 100)
    fireTouch(scrollContainer, "touchend", 80)
    expect(result.current.notice).toBeUndefined()

    fireTouch(scrollContainer, "touchstart", 100)
    fireTouch(scrollContainer, "touchend", 60)
    expect(result.current.notice?.visible).toBe(true)
    const firstStart = result.current.notice!.createdAt
    act(() => {
      vi.advanceTimersByTime(4_000)
    })
    fireTouch(scrollContainer, "touchend", 10)
    expect(result.current.notice?.createdAt).toBe(firstStart)
    fireTouch(scrollContainer, "touchstart", 100)
    fireTouch(scrollContainer, "touchend", 76)
    expect(result.current.notice?.createdAt).toBe(firstStart + 4_000)
  })

  it("coalesces a wheel burst before React commits the first notice", () => {
    vi.useFakeTimers()
    const { fullPageApiReference, scrollContainer } = createContactBoundary()
    scrollContainer.scrollTop = 600
    const { result } = renderHook(() =>
      useEndOfSiteCelebration(fullPageApiReference, false),
    )

    act(() => result.current.beginContactVisit())
    act(() => {
      for (let index = 0; index < 4; index++)
        scrollContainer.dispatchEvent(
          new WheelEvent("wheel", { deltaY: 80, bubbles: true }),
        )
    })
    expect(result.current.notice?.visible).toBe(true)
    act(() => toast.dismiss(result.current.notice!.id))
    act(() => {
      vi.advanceTimersByTime(CONTACT_COMPLETION.fadeMs)
    })
    expect(result.current.notice).toBeUndefined()
  })

  it("counts wheel momentum as one gesture until 200 ms of quiet", () => {
    vi.useFakeTimers()
    const { fullPageApiReference, scrollContainer } = createContactBoundary()
    scrollContainer.scrollTop = 600
    const { result } = renderHook(() =>
      useEndOfSiteCelebration(fullPageApiReference, false),
    )
    const wheelAfter = (milliseconds: number) => {
      act(() => {
        vi.advanceTimersByTime(milliseconds)
      })
      const wheel = new WheelEvent("wheel", { bubbles: true, deltaY: 80 })
      Object.defineProperty(wheel, "timeStamp", { value: performance.now() })
      fireEvent(scrollContainer, wheel)
    }

    act(() => result.current.beginContactVisit())
    wheelAfter(0)
    const firstStart = result.current.notice!.createdAt
    wheelAfter(150)
    wheelAfter(199)
    expect(result.current.notice?.createdAt).toBe(firstStart)
    wheelAfter(200)
    expect(result.current.notice?.createdAt).toBe(Date.now())

    act(() => result.current.endContactVisit())
    act(() => result.current.beginContactVisit())
    wheelAfter(1)
    expect(result.current.notice?.createdAt).toBe(Date.now())
  })

  it("renews the same notice for ten seconds and protects its rainbow exit", () => {
    vi.useFakeTimers()
    const { fullPageApiReference, scrollContainer } = createContactBoundary()
    scrollContainer.scrollTop = 600
    const { result } = renderHook(() =>
      useEndOfSiteCelebration(fullPageApiReference, false),
    )

    act(() => result.current.beginContactVisit())
    expect(result.current.shouldRenderCelebrationRuntime).toBe(true)
    fireEvent.wheel(scrollContainer, { deltaY: 120 })
    const { id, createdAt } = result.current.notice!
    act(() => {
      vi.advanceTimersByTime(9_999)
    })
    fireEvent.keyDown(window, { key: "PageDown", repeat: true })
    expect(result.current.notice?.createdAt).toBe(createdAt)
    fireEvent.keyDown(window, { key: "PageDown" })
    const replayStart = createdAt + 9_999
    expect(result.current.notice).toMatchObject({
      id,
      createdAt: replayStart,
      visible: true,
    })

    act(() => {
      vi.advanceTimersByTime(9_999)
    })
    expect(result.current.notice?.visible).toBe(true)
    act(() => {
      vi.advanceTimersByTime(1)
    })
    fireEvent.keyDown(window, { key: "ArrowDown" })
    expect(result.current.notice).toMatchObject({
      createdAt: replayStart,
      visible: false,
    })
    act(() => {
      vi.advanceTimersByTime(CONTACT_COMPLETION.fadeMs)
    })
    expect(result.current.notice).toBeUndefined()

    fireEvent.keyDown(window, { key: "ArrowDown" })
    expect(result.current.notice?.visible).toBe(true)
    expect(result.current.notice?.createdAt).not.toBe(replayStart)
    act(() => result.current.endContactVisit())
    expect(result.current.notice).toBeUndefined()
  })

  it("limits reduced-motion announcements to one per Contact visit", () => {
    vi.useFakeTimers()
    const { fullPageApiReference, scrollContainer } = createContactBoundary()
    scrollContainer.scrollTop = 600
    const { result } = renderHook(() =>
      useEndOfSiteCelebration(fullPageApiReference, true),
    )

    act(() => result.current.beginContactVisit())
    fireEvent.wheel(scrollContainer, { deltaY: 120 })
    expect(result.current.notice?.visible).toBe(true)
    act(() => {
      vi.advanceTimersByTime(4_000)
    })
    fireEvent.keyDown(window, { key: "PageDown" })
    act(() => {
      vi.advanceTimersByTime(CONTACT_COMPLETION.durationMs - 4_000)
    })
    expect(result.current.notice?.visible).toBe(false)
    act(() => {
      vi.advanceTimersByTime(CONTACT_COMPLETION.fadeMs)
    })
    fireEvent.wheel(scrollContainer, { deltaY: 120 })
    expect(result.current.notice).toBeUndefined()

    act(() => result.current.endContactVisit())
    act(() => result.current.beginContactVisit())
    fireEvent.wheel(scrollContainer, { deltaY: 120 })
    expect(result.current.notice?.visible).toBe(true)
  })
})
