import { API_BASE_PATTERN, borrowingsFixture, memberDashboardFixture, memberUser } from '../support/testData'

describe('App shell and routing', () => {
  beforeEach(() => {
    cy.clearCookies()
    cy.clearLocalStorage()
  })

  it('redirects index route to dashboard and allows navigation between tabs', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/borrowings`, {
      statusCode: 200,
      body: { data: borrowingsFixture },
    }).as('listBorrowings')

    cy.intercept('GET', `${API_BASE_PATTERN}/dashboard/member`, {
      statusCode: 200,
      body: memberDashboardFixture,
    }).as('memberDashboard')

    cy.visitWithSession({ path: '/', user: memberUser, token: 'jwt-member' })
    cy.wait('@memberDashboard')
    cy.location('pathname').should('eq', '/dashboard')

    cy.contains('a', 'Borrowings').click()
    cy.wait('@listBorrowings')
    cy.location('pathname').should('eq', '/borrowings')
    cy.contains('h1', 'Borrowings').should('be.visible')

    cy.contains('a', 'Overview').click()
    cy.location('pathname').should('eq', '/dashboard')
    cy.contains('h1', 'Dashboard').should('be.visible')
  })

  it('redirects unknown routes to dashboard for authenticated users', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/dashboard/member`, {
      statusCode: 200,
      body: memberDashboardFixture,
    }).as('memberDashboard')

    cy.visitWithSession({ path: '/not-a-real-page', user: memberUser, token: 'jwt-member' })
    cy.wait('@memberDashboard')
    cy.location('pathname').should('eq', '/dashboard')
  })

  it('logs out successfully and clears local session', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/dashboard/member`, {
      statusCode: 200,
      body: memberDashboardFixture,
    }).as('memberDashboard')

    cy.visitWithSession({ path: '/dashboard', user: memberUser, token: 'jwt-member' })
    cy.wait('@memberDashboard')

    cy.contains('button', 'Sign out').click()
    cy.location('pathname').should('eq', '/login')
    cy.readAuthSession().should('eq', null)
  })

  it('clears local session even without a logout API request', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/dashboard/member`, {
      statusCode: 200,
      body: memberDashboardFixture,
    }).as('memberDashboard')

    cy.visitWithSession({ path: '/dashboard', user: memberUser, token: 'jwt-member' })
    cy.wait('@memberDashboard')

    cy.contains('button', 'Sign out').click()
    cy.location('pathname').should('eq', '/login')
    cy.readAuthSession().should('eq', null)
  })
})
