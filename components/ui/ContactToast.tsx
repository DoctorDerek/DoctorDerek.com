import { Fragment, useEffect, type CSSProperties } from "react"
import { resolveValue, toast, type Toast } from "react-hot-toast/headless"
import ContactMascot from "@/components/ui/ContactMascot"
import { CONTACT_COMPLETION } from "@/constants/CONTACT_COMPLETION"

const timing = {
  "--reading-time": `${CONTACT_COMPLETION.durationMs}ms`,
  "--fade-time": `${CONTACT_COMPLETION.fadeMs}ms`,
} as CSSProperties

export default function ContactToast({
  notice,
  shouldReduceMotion,
}: {
  notice: Toast
  shouldReduceMotion: boolean
}) {
  const { id, visible } = notice
  const dismiss = shouldReduceMotion ? toast.remove : toast.dismiss

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) dismiss(id)
    }

    window.addEventListener("keydown", handleEscape)
    return () => window.removeEventListener("keydown", handleEscape)
  }, [dismiss, id])

  return (
    <button
      type="button"
      aria-label="Dismiss celebration"
      className="contact-toast text-site-foreground pointer-events-auto relative flex max-h-[calc(100dvh-var(--contact-clearance)-min(5rem,33dvh)-env(safe-area-inset-top))] max-w-full origin-bottom cursor-pointer touch-manipulation flex-col rounded-xl text-center font-sans! text-base leading-snug disabled:pointer-events-none motion-reduce:disabled:opacity-0"
      style={timing}
      disabled={!visible}
      onClick={() => dismiss(id)}
    >
      <Fragment key={notice.createdAt}>
        <ContactMascot />
        <span className="contact-invitation border-site-border relative isolate block w-full shrink-0 overflow-hidden rounded-xl border bg-[light-dark(white,#171126)] px-4 pt-3.5 pb-4 text-balance whitespace-pre-line shadow-lg max-[380px]:px-2.5">
          {resolveValue(notice.message, notice)}
          <span aria-hidden="true">&nbsp;🥳</span>
        </span>
      </Fragment>
    </button>
  )
}
