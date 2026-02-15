import { API_BASE_PATTERN, borrowingsFixture, librarianUser, memberUser } from '../support/testData'

describe('Borrowings page', () => {
  beforeEach(() => {
    cy.clearCookies()
    cy.clearLocalStorage()
  })

  it('shows member view with active and returned states', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/borrowings`, {
      statusCode: 200,
      body: { data: borrowingsFixture },
    }).as('listBorrowings')

    cy.visitWithSession({ path: '/borrowings', user: memberUser, token: 'jwt-member' })
    cy.wait('@listBorrowings')

    cy.contains('View your borrowing history and due dates.').should('be.visible')
    cy.contains('Active').should('be.visible')
    cy.contains('Returned').should('be.visible')
    cy.contains('button', 'Return').should('not.exist')
  })

  it('shows empty state when borrowings list is empty', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/borrowings`, {
      statusCode: 200,
      body: { data: [] },
    }).as('listBorrowings')

    cy.visitWithSession({ path: '/borrowings', user: memberUser, token: 'jwt-member' })
    cy.wait('@listBorrowings')
    cy.contains('No borrowing records found.').should('be.visible')
  })

  it('shows loading state while borrowings are fetched', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/borrowings`, {
      delay: 200,
      statusCode: 200,
      body: { data: borrowingsFixture },
    }).as('listBorrowings')

    cy.visitWithSession({ path: '/borrowings', user: memberUser, token: 'jwt-member' })
    cy.get('.animate-pulse').should('have.length.at.least', 1)
    cy.wait('@listBorrowings')
  })

  it('shows librarian view and allows marking active borrowings as returned', () => {
    const state = structuredClone(borrowingsFixture)

    cy.intercept('GET', `${API_BASE_PATTERN}/borrowings`, (request) => {
      request.reply({
        statusCode: 200,
        body: { data: state },
      })
    }).as('listBorrowings')

    cy.intercept('POST', `${API_BASE_PATTERN}/borrowings/101/return`, (request) => {
      state[0].returned_at = '2026-02-12T10:00:00.000Z'
      request.reply({
        statusCode: 200,
        body: { data: state[0] },
      })
    }).as('returnBorrowing')

    cy.visitWithSession({ path: '/borrowings', user: librarianUser, token: 'jwt-librarian' })
    cy.wait('@listBorrowings')

    cy.contains('Track and manage book loans and returns.').should('be.visible')
    cy.contains('tr', '#101').within(() => {
      cy.contains('button', 'Return').click()
    })

    cy.wait('@returnBorrowing')
    cy.wait('@listBorrowings')
    cy.contains('tr', '#101').within(() => {
      cy.contains('Returned').should('be.visible')
      cy.contains('button', 'Return').should('not.exist')
    })
  })

  it('shows API errors from the list request', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/borrowings`, {
      statusCode: 500,
      body: { error: 'Unable to load borrowings' },
    }).as('listBorrowings')

    cy.visitWithSession({ path: '/borrowings', user: librarianUser, token: 'jwt-librarian' })
    cy.wait('@listBorrowings')
    cy.contains('Unable to load borrowings').should('be.visible')
  })

  it('shows API errors from return action', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/borrowings`, {
      statusCode: 200,
      body: { data: borrowingsFixture },
    }).as('listBorrowings')

    cy.intercept('POST', `${API_BASE_PATTERN}/borrowings/101/return`, {
      statusCode: 422,
      body: { errors: { borrowing: ['already returned'] } },
    }).as('returnBorrowing')

    cy.visitWithSession({ path: '/borrowings', user: librarianUser, token: 'jwt-librarian' })
    cy.wait('@listBorrowings')

    cy.contains('tr', '#101').within(() => {
      cy.contains('button', 'Return').click()
    })

    cy.wait('@returnBorrowing')
    cy.contains('borrowing already returned').should('be.visible')
  })

  it('logs out on unauthorized list response', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/borrowings`, {
      statusCode: 401,
      body: { error: 'Unauthorized' },
    }).as('listBorrowings')

    cy.visitWithSession({ path: '/borrowings', user: memberUser, token: 'jwt-member' })
    cy.wait('@listBorrowings')
    cy.location('pathname').should('eq', '/login')
    cy.readAuthSession().should('eq', null)
  })

  it('logs out on unauthorized return response', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/borrowings`, {
      statusCode: 200,
      body: { data: borrowingsFixture },
    }).as('listBorrowings')

    cy.intercept('POST', `${API_BASE_PATTERN}/borrowings/101/return`, {
      statusCode: 401,
      body: { error: 'Unauthorized' },
    }).as('returnBorrowing')

    cy.visitWithSession({ path: '/borrowings', user: librarianUser, token: 'jwt-librarian' })
    cy.wait('@listBorrowings')

    cy.contains('tr', '#101').within(() => {
      cy.contains('button', 'Return').click()
    })

    cy.wait('@returnBorrowing')
    cy.location('pathname').should('eq', '/login')
    cy.readAuthSession().should('eq', null)
  })
})
