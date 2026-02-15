import {
  API_BASE_PATTERN,
  librarianDashboardFixture,
  librarianUser,
  memberDashboardFixture,
  memberUser,
} from '../support/testData'

describe('Dashboard page', () => {
  beforeEach(() => {
    cy.clearCookies()
    cy.clearLocalStorage()
  })

  it('renders librarian dashboard metrics and overdue members list', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/dashboard/librarian`, {
      statusCode: 200,
      body: librarianDashboardFixture,
    }).as('librarianDashboard')

    cy.visitWithSession({ path: '/dashboard', user: librarianUser, token: 'jwt-librarian' })
    cy.wait('@librarianDashboard')

    cy.contains('span', 'Total Books').closest('div').parent().contains('40').should('be.visible')
    cy.contains('span', 'Total Borrowed').closest('div').parent().contains('14').should('be.visible')
    cy.contains('span', 'Due Today').closest('div').parent().contains('3').should('be.visible')
    cy.contains('h3', 'Overdue Members').should('be.visible')
    cy.contains('member@example.com').should('be.visible')
    cy.contains('2 Overdue').should('be.visible')
  })

  it('renders no-overdue state for librarian dashboard', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/dashboard/librarian`, {
      statusCode: 200,
      body: {
        ...librarianDashboardFixture,
        overdue_members: [],
      },
    }).as('librarianDashboard')

    cy.visitWithSession({ path: '/dashboard', user: librarianUser, token: 'jwt-librarian' })
    cy.wait('@librarianDashboard')
    cy.contains('No overdue members found.').should('be.visible')
  })

  it('renders member dashboard summary', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/dashboard/member`, {
      statusCode: 200,
      body: memberDashboardFixture,
    }).as('memberDashboard')

    cy.visitWithSession({ path: '/dashboard', user: memberUser, token: 'jwt-member' })
    cy.wait('@memberDashboard')

    cy.contains('span', 'Active Borrowings').closest('div').parent().contains('1').should('be.visible')
    cy.contains('span', 'Overdue Borrowings').closest('div').parent().contains('1').should('be.visible')
  })

  it('shows API error on forbidden response', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/dashboard/member`, {
      statusCode: 403,
      body: { error: 'Forbidden' },
    }).as('memberDashboard')

    cy.visitWithSession({ path: '/dashboard', user: memberUser, token: 'jwt-member' })
    cy.wait('@memberDashboard')
    cy.contains('Forbidden').should('be.visible')
    cy.location('pathname').should('eq', '/dashboard')
  })

  it('logs out on unauthorized member dashboard response', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/dashboard/member`, {
      statusCode: 401,
      body: { error: 'Unauthorized' },
    }).as('memberDashboard')

    cy.visitWithSession({ path: '/dashboard', user: memberUser, token: 'jwt-member' })
    cy.wait('@memberDashboard')
    cy.location('pathname').should('eq', '/login')
    cy.readAuthSession().should('eq', null)
  })

  it('logs out on unauthorized librarian dashboard response', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/dashboard/librarian`, {
      statusCode: 401,
      body: { error: 'Unauthorized' },
    }).as('librarianDashboard')

    cy.visitWithSession({ path: '/dashboard', user: librarianUser, token: 'jwt-librarian' })
    cy.wait('@librarianDashboard')
    cy.location('pathname').should('eq', '/login')
    cy.readAuthSession().should('eq', null)
  })
})
