import { useEffect } from "react"
import { resolveValue, toast, type Toast } from "react-hot-toast/headless"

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
      className="bg-site-surface-strong border-site-border text-site-foreground pointer-events-auto max-w-full cursor-pointer touch-manipulation rounded-xl border px-4 py-3 text-center font-sans text-base leading-snug whitespace-pre-line shadow-lg disabled:pointer-events-none disabled:opacity-0"
      disabled={!visible}
      onClick={() => dismiss(id)}
    >
      {resolveValue(notice.message, notice)}
      <span aria-hidden="true"> 🥳</span>
    </button>
  )
}
