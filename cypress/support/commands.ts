const AUTH_STORAGE_KEY = 'library_management.auth'

export interface TestUser {
  id: number
  email: string
  role: 'member' | 'librarian'
}

export interface VisitWithSessionOptions {
  path: string
  user: TestUser
  token?: string
}

Cypress.Commands.add('visitWithSession', ({ path, user, token = 'test-token' }: VisitWithSessionOptions) => {
  cy.visit(path, {
    onBeforeLoad(window) {
      window.localStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({
          token,
          user,
        }),
      )
    },
  })
})

Cypress.Commands.add('readAuthSession', () => {
  return cy.window({ log: false }).then((window) => {
    const serialized = window.localStorage.getItem(AUTH_STORAGE_KEY)
    return serialized ? (JSON.parse(serialized) as { token: string; user: TestUser }) : null
  })
})

Cypress.Commands.add('clearAuthSession', () => {
  cy.window({ log: false }).then((window) => {
    window.localStorage.removeItem(AUTH_STORAGE_KEY)
  })
})
