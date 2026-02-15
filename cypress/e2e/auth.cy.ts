import { API_BASE_PATTERN } from '../support/testData'

const DEFAULT_PASSWORD = '123123123'
const LIBRARIAN_EMAIL = 'librarian@demo.local'

function uniqueEmail(prefix: string): string {
  return `${prefix}.${Date.now()}.${Math.floor(Math.random() * 10_000)}@demo.local`
}

describe('Authentication', () => {
  beforeEach(() => {
    cy.visit('/login', {
      onBeforeLoad(window) {
        window.localStorage.clear()
      },
    })
    cy.clearCookies()
  })

  it('redirects unauthenticated users to login and returns to requested route after sign in', () => {
    cy.visit('/books')
    cy.location('pathname').should('eq', '/login')

    cy.contains('h2', 'Sign in to your account').should('be.visible')
    cy.get('input[type="email"]').type(LIBRARIAN_EMAIL)
    cy.get('input[type="password"]').type(DEFAULT_PASSWORD)
    cy.contains('button', 'Sign in').click()

    cy.location('pathname', { timeout: 10_000 }).should('match', /\/(books|dashboard)$/)
    cy.contains('librarian@demo.local').should('be.visible')
    cy.readAuthSession().its('user.email').should('eq', LIBRARIAN_EMAIL)
  })

  it('shows API error on failed sign in', () => {
    cy.visit('/login')
    cy.get('input[type="email"]').type('bad@example.com')
    cy.get('input[type="password"]').type('wrong-password')
    cy.contains('button', 'Sign in').click()

    cy.contains('Invalid email or password').should('be.visible')
    cy.location('pathname').should('eq', '/login')
  })

  it('shows fallback error on network failures during sign in', () => {
    cy.intercept('POST', `${API_BASE_PATTERN}/auth/login`, {
      forceNetworkError: true,
    }).as('login')

    cy.visit('/login')
    cy.get('input[type="email"]').type('network@example.com')
    cy.get('input[type="password"]').type(DEFAULT_PASSWORD)
    cy.contains('button', 'Sign in').click()

    cy.wait('@login')
    cy.contains('Unexpected error, please retry.').should('be.visible')
  })

  it('allows registration as librarian and redirects to dashboard', () => {
    const email = uniqueEmail('cypress-librarian')

    cy.visit('/register')
    cy.contains('h2', 'Create a new account').should('be.visible')

    cy.get('input[type="email"]').type(email)
    cy.get('input[type="password"]').type(DEFAULT_PASSWORD)
    cy.get('select').select('Librarian')
    cy.contains('button', 'Create account').click()

    cy.location('pathname', { timeout: 10_000 }).should('eq', '/dashboard')
    cy.contains(email).should('be.visible')
    cy.readAuthSession().its('user.role').should('eq', 'librarian')
  })

  it('shows normalized validation error on failed registration', () => {
    cy.visit('/register')
    cy.get('input[type="email"]').type(LIBRARIAN_EMAIL)
    cy.get('input[type="password"]').type(DEFAULT_PASSWORD)
    cy.contains('button', 'Create account').click()

    cy.contains('has already been taken').should('be.visible')
    cy.location('pathname').should('eq', '/register')
  })

  it('redirects authenticated users away from login/register pages', () => {
    cy.visitAsRole('/login', 'member')
    cy.location('pathname').should('eq', '/dashboard')
    cy.readAuthSession().its('user.role').should('eq', 'member')

    cy.visit('/register')
    cy.location('pathname').should('eq', '/dashboard')
  })

  it('navigates between login and register using the footer link', () => {
    cy.visit('/login')
    cy.contains('a', 'create a new account').click()
    cy.location('pathname').should('eq', '/register')
    cy.contains('a', 'sign in here').click()
    cy.location('pathname').should('eq', '/login')
  })
})
