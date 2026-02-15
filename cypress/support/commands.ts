const AUTH_STORAGE_KEY = 'library_management.auth'
const DEFAULT_PASSWORD = '123123123'
const API_BASE_URL = 'http://backend:3000/api/v1'
const LIBRARIAN_EMAIL = 'librarian@demo.local'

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

type AuthRole = 'member' | 'librarian'

interface AuthSession {
  token: string
  user: TestUser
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

function writeSession(window: Window, session: AuthSession): void {
  window.localStorage.setItem(
    AUTH_STORAGE_KEY,
    JSON.stringify({
      token: session.token,
      user: session.user,
    }),
  )
}

function buildMemberEmail(): string {
  return `cypress.member.${Date.now()}.${Math.floor(Math.random() * 10_000)}@demo.local`
}

Cypress.Commands.add('getSessionForRole', (role: AuthRole) => {
  if (role === 'librarian') {
    return cy
      .request<AuthSession>({
        method: 'POST',
        url: `${API_BASE_URL}/auth/login`,
        body: {
          email: LIBRARIAN_EMAIL,
          password: DEFAULT_PASSWORD,
        },
      })
      .then((response) => response.body)
  }

  const email = buildMemberEmail()

  return cy
    .request<AuthSession>({
      method: 'POST',
      url: `${API_BASE_URL}/auth/register`,
      body: {
        email,
        password: DEFAULT_PASSWORD,
        role: 'member',
      },
    })
    .then((response) => response.body)
})

Cypress.Commands.add('visitAsRole', (path: string, role: AuthRole) => {
  return cy.getSessionForRole(role).then((session) => {
    cy.visit(path, {
      onBeforeLoad(window) {
        writeSession(window, session)
      },
    })
  })
})
