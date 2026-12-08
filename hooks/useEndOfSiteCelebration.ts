import { useCallback, useEffect, useRef, useState, type RefObject } from "react"
import { toast, useToaster } from "react-hot-toast/headless"
import { CONTACT_COMPLETION } from "@/constants/CONTACT_COMPLETION"
import type { FullPageApi } from "@/types/MapacheFullPageProps"

const CONTACT_ANCHOR = "contact"
const SCROLL_END_TOLERANCE_PIXELS = 2
const TOUCH_INTENT_MINIMUM_DISTANCE_PIXELS = 24
const DOWNWARD_KEYS = new Set(["ArrowDown", "PageDown"])

const isAtScrollEnd = (scrollContainer: HTMLElement) =>
  scrollContainer.scrollHeight -
    scrollContainer.scrollTop -
    scrollContainer.clientHeight <=
  SCROLL_END_TOLERANCE_PIXELS

const hasReachedContactEnd = (
  activeSection: HTMLElement,
  eventTarget: EventTarget | null,
) => {
  if (
    eventTarget instanceof Element &&
    eventTarget.closest(".scrollable-content")
  )
    return false

  const sectionScroller =
    activeSection.querySelector<HTMLElement>(".fp-overflow")
  return !sectionScroller || isAtScrollEnd(sectionScroller)
}

export default function useEndOfSiteCelebration(
  fullPageApiReference: RefObject<FullPageApi | null>,
  shouldReduceMotion: boolean,
) {
  const contactVisitIsActive = useRef(false)
  const hasAnnouncedReducedMotionThisVisit = useRef(false)
  const touchStartY = useRef<number | null>(null)
  const { toasts } = useToaster({}, CONTACT_COMPLETION.toasterId)
  const notice = toasts.at(0)
  const noticeId = notice?.id
  const [shouldRenderCelebrationRuntime, setShouldRenderCelebrationRuntime] =
    useState(false)

  const beginContactVisit = useCallback(() => {
    contactVisitIsActive.current = true
    hasAnnouncedReducedMotionThisVisit.current = false
    setShouldRenderCelebrationRuntime(true)
  }, [])

  const endContactVisit = useCallback(() => {
    if (!contactVisitIsActive.current) return
    contactVisitIsActive.current = false
    touchStartY.current = null
    toast.removeAll(CONTACT_COMPLETION.toasterId)
  }, [])

  useEffect(() => endContactVisit, [endContactVisit])

  useEffect(() => {
    const celebrateContactEnd = (eventTarget: EventTarget | null) => {
      const activeSection = fullPageApiReference.current?.getActiveSection()

      if (
        noticeId ||
        !contactVisitIsActive.current ||
        activeSection?.anchor !== CONTACT_ANCHOR ||
        !hasReachedContactEnd(activeSection.item, eventTarget)
      )
        return

      if (shouldReduceMotion && hasAnnouncedReducedMotionThisVisit.current)
        return

      if (shouldReduceMotion) hasAnnouncedReducedMotionThisVisit.current = true
      toast(CONTACT_COMPLETION.toastMessage, {
        id: CONTACT_COMPLETION.toasterId,
        toasterId: CONTACT_COMPLETION.toasterId,
        duration: CONTACT_COMPLETION.durationMs,
        removeDelay: CONTACT_COMPLETION.fadeMs,
      })
    }

    const handleWheel = (event: WheelEvent) => {
      if (event.deltaY > 0) celebrateContactEnd(event.target)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      const eventTarget = event.target
      const isFormControl =
        eventTarget instanceof HTMLElement &&
        (eventTarget.matches("input, select, textarea") ||
          eventTarget.isContentEditable)

      if (
        !event.defaultPrevented &&
        !isFormControl &&
        DOWNWARD_KEYS.has(event.key)
      )
        celebrateContactEnd(eventTarget)
    }

    const handleTouchStart = (event: TouchEvent) => {
      touchStartY.current = event.touches.item(0)?.clientY ?? null
    }

    const handleTouchEnd = (event: TouchEvent) => {
      const touchEndY = event.changedTouches.item(0)?.clientY
      const initialTouchY = touchStartY.current
      touchStartY.current = null

      if (
        initialTouchY !== null &&
        touchEndY !== undefined &&
        initialTouchY - touchEndY >= TOUCH_INTENT_MINIMUM_DISTANCE_PIXELS
      )
        celebrateContactEnd(event.target)
    }

    window.addEventListener("wheel", handleWheel, {
      capture: true,
      passive: true,
    })
    window.addEventListener("keydown", handleKeyDown, true)
    window.addEventListener("touchstart", handleTouchStart, {
      capture: true,
      passive: true,
    })
    window.addEventListener("touchend", handleTouchEnd, {
      capture: true,
      passive: true,
    })

    return () => {
      window.removeEventListener("wheel", handleWheel, true)
      window.removeEventListener("keydown", handleKeyDown, true)
      window.removeEventListener("touchstart", handleTouchStart, true)
      window.removeEventListener("touchend", handleTouchEnd, true)
    }
  }, [fullPageApiReference, noticeId, shouldReduceMotion])

  return {
    beginContactVisit,
    endContactVisit,
    notice,
    shouldRenderCelebrationRuntime,
  }
}
