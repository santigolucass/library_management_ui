import type { TestUser, VisitWithSessionOptions } from './commands'

declare global {
  namespace Cypress {
    interface Chainable {
      visitWithSession(options: VisitWithSessionOptions): Chainable<void>
      readAuthSession(): Chainable<{ token: string; user: TestUser } | null>
      clearAuthSession(): Chainable<void>
    }
  }
}

export {}
