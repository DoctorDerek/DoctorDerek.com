import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

describe("Main branch workflows", () => {
  it.each(["eslint-vitest-xstate.yml", "lighthouse.yml"])(
    "keeps %s available to push and explicit dispatch",
    (workflowFileName) => {
      const workflow = fs.readFileSync(
        path.resolve(".github/workflows", workflowFileName),
        "utf8",
      )

      expect(workflow).toContain("  push:")
      expect(workflow).toContain("  workflow_dispatch:")
    },
  )
})

describe("Dependabot schedules", () => {
  it("sets both quarterly schedules to 2:37 AM Pacific", () => {
    const dependabotConfiguration = fs.readFileSync(
      path.resolve(".github/dependabot.yml"),
      "utf8",
    )
    const quarterlyCronOccurrences = dependabotConfiguration.match(
      /cronjob: "37 2 23 1,4,7,10 \*"/g,
    )
    const pacificTimezoneOccurrences = dependabotConfiguration.match(
      /timezone: "America\/Los_Angeles"/g,
    )

    expect(quarterlyCronOccurrences).toHaveLength(2)
    expect(pacificTimezoneOccurrences).toHaveLength(2)
  })
})
