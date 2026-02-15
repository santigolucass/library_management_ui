import { API_BASE_PATTERN, booksFixture, memberUser } from '../support/testData'

describe('Books page - member', () => {
  beforeEach(() => {
    cy.clearCookies()
    cy.clearLocalStorage()
  })

  it('renders borrow actions and hides librarian create form', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/books*`, {
      statusCode: 200,
      body: { data: booksFixture },
    }).as('listBooks')

    cy.visitWithSession({ path: '/books', user: memberUser, token: 'jwt-member' })
    cy.wait('@listBooks')

    cy.contains('button', 'Add Book').should('not.exist')
    cy.contains('tr', 'The Hobbit').within(() => {
      cy.contains('button', 'Borrow').should('be.enabled')
    })
    cy.contains('tr', 'Dune').within(() => {
      cy.contains('button', 'Borrow').should('be.disabled')
    })
  })

  it('borrows a book successfully', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/books*`, {
      statusCode: 200,
      body: { data: booksFixture },
    }).as('listBooks')

    cy.intercept('POST', `${API_BASE_PATTERN}/borrowings/borrow`, (request) => {
      expect(request.body).to.deep.equal({ book_id: 1 })
      request.reply({
        statusCode: 201,
        body: {
          data: {
            id: 300,
            user_id: memberUser.id,
            book_id: 1,
            borrowed_at: '2026-02-11T10:00:00.000Z',
            due_at: '2026-02-21T10:00:00.000Z',
            returned_at: null,
          },
        },
      })
    }).as('borrowBook')

    cy.visitWithSession({ path: '/books', user: memberUser, token: 'jwt-member' })
    cy.wait('@listBooks')

    cy.contains('tr', 'The Hobbit').within(() => {
      cy.contains('button', 'Borrow').click()
    })

    cy.wait('@borrowBook')
    cy.contains('Book borrowed successfully.').should('be.visible')
  })

  it('shows API error message when borrowing fails', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/books*`, {
      statusCode: 200,
      body: { data: booksFixture },
    }).as('listBooks')

    cy.intercept('POST', `${API_BASE_PATTERN}/borrowings/borrow`, {
      statusCode: 409,
      body: { error: 'Book unavailable' },
    }).as('borrowBook')

    cy.visitWithSession({ path: '/books', user: memberUser, token: 'jwt-member' })
    cy.wait('@listBooks')

    cy.contains('tr', 'The Hobbit').within(() => {
      cy.contains('button', 'Borrow').click()
    })

    cy.wait('@borrowBook')
    cy.contains('Book unavailable').should('be.visible')
  })

  it('shows no books state when response is empty', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/books*`, {
      statusCode: 200,
      body: { data: [] },
    }).as('listBooks')

    cy.visitWithSession({ path: '/books', user: memberUser, token: 'jwt-member' })
    cy.wait('@listBooks')
    cy.contains('No books found.').should('be.visible')
  })

  it('logs out and redirects to login on unauthorized books response', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/books*`, {
      statusCode: 401,
      body: { error: 'Unauthorized' },
    }).as('listBooks')

    cy.visitWithSession({ path: '/books', user: memberUser, token: 'jwt-member' })
    cy.wait('@listBooks')
    cy.location('pathname').should('eq', '/login')
    cy.readAuthSession().should('eq', null)
  })
})
