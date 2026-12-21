import { expect, type Page } from "@playwright/test"
import { CONTACT_COMPLETION } from "@/constants/CONTACT_COMPLETION"
import test from "./fixtures"

async function openContact(page: Page) {
  await page.goto("/")
  await expect(page.locator("body")).toHaveClass(/fp-viewing-home/)
  await page.getByRole("button", { name: "Open navigation" }).click()
  const contactLink = page
    .getByRole("navigation")
    .getByRole("link", { name: "Contact" })
  await contactLink.scrollIntoViewIfNeeded()
  await contactLink.click()
  await expect(page).toHaveURL(/#contact$/)
  await expect(page.locator('.fp-section[data-anchor="contact"]')).toHaveClass(
    /fp-completely/,
  )
}

async function reachContactScrollEnd(page: Page) {
  await page
    .locator('.fp-section[data-anchor="contact"] .fp-overflow')
    .evaluateAll((scrollContainers) => {
      for (const scrollContainer of scrollContainers)
        scrollContainer.scrollTop = scrollContainer.scrollHeight
    })
}

const completionStatus = (page: Page) =>
  page.getByRole("status").filter({ hasText: CONTACT_COMPLETION.toastMessage })

const dismissal = (page: Page) =>
  page.getByRole("button", { name: "Dismiss celebration" })

test("rewards a deliberate attempt past Contact and cancels confetti on departure", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await openContact(page)

  await expect(completionStatus(page)).toHaveCount(0)
  await expect(page.locator(".end-of-site-confetti")).toHaveCount(0)

  await reachContactScrollEnd(page)
  await page.mouse.wheel(0, 500)
  await expect(completionStatus(page)).toHaveCount(1)
  await expect(completionStatus(page)).toContainText(
    CONTACT_COMPLETION.toastMessage,
  )
  await expect(page.locator(".end-of-site-confetti")).toBeVisible()

  await page.mouse.wheel(0, 500)
  await expect(completionStatus(page)).toHaveCount(1)
  await expect(page.locator(".end-of-site-confetti")).toHaveCount(1)

  await page.evaluate(() => {
    window.location.hash = "#blog"
  })
  await expect(page).toHaveURL(/#blog$/)
  await expect(completionStatus(page)).toHaveCount(0)
  await expect(dismissal(page)).toHaveCount(0)
  await expect(page.locator(".end-of-site-confetti")).toHaveCount(0)
})

test("replays the mascot, countdown and confetti without replacing the focused button", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await openContact(page)
  await reachContactScrollEnd(page)
  await page.keyboard.press("ArrowDown")
  const button = dismissal(page)
  const confetti = page.locator(".end-of-site-confetti")
  await expect(confetti).toBeVisible()
  await button.focus()
  const animatedParts =
    ".contact-mascot, .contact-invitation, .end-of-site-confetti"
  await expect(page.locator(animatedParts)).toHaveCount(3)
  const firstRun = await page.evaluateHandle(
    (selector) => document.querySelectorAll(selector),
    animatedParts,
  )

  await page.keyboard.press("PageDown")
  await expect
    .poll(() =>
      firstRun.evaluate((parts) =>
        Array.from(parts).every((part) => !part.isConnected),
      ),
    )
    .toBe(true)
  await expect(button).toBeFocused()
  await expect(completionStatus(page)).toHaveCount(1)
  await expect(button.locator(".party-popper")).toHaveCount(2)
  await expect(button.locator(".contact-invitation")).toBeVisible()
  await expect(confetti).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(button).toHaveCount(0)
  await expect(confetti).toHaveCount(0)
})

test("announces the Contact boundary without confetti for reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await openContact(page)
  await reachContactScrollEnd(page)

  await page.keyboard.press("PageDown")

  await expect(completionStatus(page)).toHaveCount(1)
  await expect(completionStatus(page)).toContainText(
    CONTACT_COMPLETION.toastMessage,
  )
  await expect(page.locator(".end-of-site-confetti")).toHaveCount(0)
  await expect(dismissal(page).locator(".party-popper")).toHaveCount(2)
  expect(
    await dismissal(page).evaluate(
      (button) => button.getAnimations({ subtree: true }).length,
    ),
  ).toBe(0)
  await page.keyboard.press("Escape")
  await expect(dismissal(page)).toHaveCount(0)
  await page.keyboard.press("PageDown")
  await expect(completionStatus(page)).toHaveCount(0)
})

test("keeps both poppers visible and the email link clickable after the burst", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await openContact(page)
  await reachContactScrollEnd(page)
  const email = page.getByRole("link", { name: "Email Me" })
  await email.focus()
  await page.keyboard.press("ArrowDown")
  const button = dismissal(page)
  await expect(button).toBeVisible()
  await expect(email).toBeFocused()
  const burstCount = await button.evaluate(async (element) => {
    const bursts = element
      .getAnimations({ subtree: true })
      .filter(
        (animation) =>
          animation instanceof CSSAnimation &&
          animation.animationName === "popper-scatter",
      )
    await Promise.all(bursts.map((animation) => animation.finished))
    return bursts.length
  })
  expect(burstCount).toBeGreaterThan(0)
  const poppers = button.locator(".party-popper")
  await expect(poppers).toHaveCount(2)
  await expect(poppers.first()).toBeVisible()
  await expect(poppers.last()).toBeVisible()
  await expect(button).toBeInViewport({ ratio: 1 })
  await email.click({ trial: true })
  await button.click()
  await expect(button).toHaveCount(0)
  await expect(page.locator(".end-of-site-confetti")).toHaveCount(0)

  await page.keyboard.press("PageDown")
  await expect(button).toBeVisible()
  await button.press("Enter")
  await expect(button).toHaveCount(0)
})
