import { API_BASE_PATTERN } from '../support/testData'

describe('App shell and routing', () => {
  beforeEach(() => {
    cy.visit('/login', {
      onBeforeLoad(window) {
        window.localStorage.clear()
      },
    })
    cy.clearCookies()
  })

  it('redirects index route to dashboard and allows navigation between tabs', () => {
    cy.visitAsRole('/', 'member')
    cy.location('pathname').should('eq', '/dashboard')

    cy.contains('a', 'Borrowings').click()
    cy.location('pathname').should('eq', '/borrowings')
    cy.contains('h1', 'Borrowings').should('be.visible')

    cy.contains('a', 'Overview').click()
    cy.location('pathname').should('eq', '/dashboard')
    cy.contains('h1', 'Dashboard').should('be.visible')
  })

  it('redirects unknown routes to dashboard for authenticated users', () => {
    cy.visitAsRole('/not-a-real-page', 'member')
    cy.location('pathname').should('eq', '/dashboard')
  })

  it('logs out successfully and clears local session', () => {
    cy.intercept('DELETE', `${API_BASE_PATTERN}/auth/logout`).as('logout')

    cy.visitAsRole('/dashboard', 'member')
    cy.contains('button', 'Sign out').click()

    cy.wait('@logout').its('response.statusCode').should('eq', 204)
    cy.location('pathname').should('eq', '/login')
    cy.readAuthSession().should('eq', null)
  })

  it('clears local session even when logout API request fails', () => {
    cy.intercept('DELETE', `${API_BASE_PATTERN}/auth/logout`, {
      forceNetworkError: true,
    }).as('logout')

    cy.visitAsRole('/dashboard', 'member')
    cy.contains('button', 'Sign out').click()

    cy.wait('@logout')
    cy.location('pathname').should('eq', '/login')
    cy.readAuthSession().should('eq', null)
  })
})
