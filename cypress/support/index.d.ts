import type { TestUser, VisitWithSessionOptions } from './commands'

declare global {
  namespace Cypress {
    type AuthRole = 'member' | 'librarian'

    interface Chainable {
      visitWithSession(options: VisitWithSessionOptions): Chainable<void>
      readAuthSession(): Chainable<{ token: string; user: TestUser } | null>
      clearAuthSession(): Chainable<void>
      getSessionForRole(role: AuthRole): Chainable<{ token: string; user: TestUser }>
      visitAsRole(path: string, role: AuthRole): Chainable<void>
    }
  }
}

export {}
