"use client"

import { useState } from "react"
import ReactConfetti from "react-confetti"
import { createPortal } from "react-dom"
import type { Toast } from "react-hot-toast/headless"
import ContactToast from "@/components/ui/ContactToast"
import { CONTACT_COMPLETION } from "@/constants/CONTACT_COMPLETION"
import useViewportSize from "@/hooks/useViewportSize"

const MAPACHITO_VIVID_CONFETTI_COLORS = [
  "#008b8b",
  "#9c0052",
  "#008ec1",
  "#ff4500",
  "#790fc5",
  "#008f39",
]

function ConfettiShower({ leaving }: { leaving: boolean }) {
  const [complete, setComplete] = useState(false)
  const { height, width } = useViewportSize()

  if (complete) return null

  return (
    <ReactConfetti
      aria-hidden="true"
      data-leaving={leaving}
      style={{ animationDuration: `${CONTACT_COMPLETION.fadeMs}ms` }}
      className="end-of-site-confetti pointer-events-none fixed! z-20"
      colors={MAPACHITO_VIVID_CONFETTI_COLORS}
      height={height}
      numberOfPieces={240}
      onConfettiComplete={() => setComplete(true)}
      recycle={false}
      width={width}
    />
  )
}

export default function EndOfSiteCelebration({
  notice,
  shouldReduceMotion,
}: {
  notice: Toast | undefined
  shouldReduceMotion: boolean
}) {
  const anchor = document.getElementById(CONTACT_COMPLETION.toasterId)
  if (!anchor) return null

  return (
    <>
      {createPortal(
        <>
          <span role="status" aria-live="polite" className="sr-only">
            {notice?.visible && CONTACT_COMPLETION.toastMessage}
          </span>
          {notice && (
            <ContactToast
              key={notice.id}
              notice={notice}
              shouldReduceMotion={shouldReduceMotion}
            />
          )}
        </>,
        anchor,
      )}
      {notice && !shouldReduceMotion && (
        <ConfettiShower key={notice.createdAt} leaving={!notice.visible} />
      )}
    </>
  )
}
