import { useEffect, type CSSProperties } from "react"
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
      className="contact-toast text-site-foreground pointer-events-auto relative max-w-full origin-bottom cursor-pointer touch-manipulation rounded-xl text-center font-sans! text-base leading-snug disabled:pointer-events-none motion-reduce:disabled:opacity-0"
      style={timing}
      disabled={!visible}
      onClick={() => dismiss(id)}
    >
      <ContactMascot />
      <span className="contact-invitation bg-site-surface-strong border-site-border relative isolate block overflow-hidden rounded-xl border px-4 pt-3.5 pb-4 whitespace-pre-line shadow-lg max-[380px]:px-2.5">
        {resolveValue(notice.message, notice)}
        <span aria-hidden="true"> 🥳</span>
      </span>
    </button>
  )
}
