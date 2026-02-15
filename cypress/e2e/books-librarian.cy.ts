import { API_BASE_PATTERN, booksFixture, librarianUser } from '../support/testData'

describe('Books page - librarian', () => {
  beforeEach(() => {
    cy.clearCookies()
    cy.clearLocalStorage()
  })

  it('shows loading state and renders books table', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/books*`, {
      delay: 1500,
      statusCode: 200,
      body: { data: booksFixture },
    }).as('listBooks')

    cy.visitWithSession({ path: '/books', user: librarianUser, token: 'jwt-librarian' })
    cy.get('.animate-pulse', { timeout: 10000 }).should('have.length.at.least', 1)

    cy.wait('@listBooks')
    cy.contains('td', 'The Hobbit').should('be.visible')
    cy.contains('td', 'Dune').should('be.visible')
    cy.contains('2/4').should('be.visible')
  })

  it('sends trimmed search query and updates results', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/books*`, {
      statusCode: 200,
      body: { data: booksFixture },
    }).as('listBooks')

    cy.intercept('GET', `${API_BASE_PATTERN}/books?q=hobbit`, {
      statusCode: 200,
      body: { data: [booksFixture[0]] },
    }).as('searchBooks')

    cy.visitWithSession({ path: '/books', user: librarianUser, token: 'jwt-librarian' })
    cy.wait('@listBooks')

    cy.get('input[placeholder="Search books..."]').type('hobbit ')
    cy.wait('@searchBooks')
    cy.contains('td', 'The Hobbit').should('be.visible')
  })

  it('creates a book and refreshes the list', () => {
    const booksState = [...booksFixture]

    cy.intercept('GET', `${API_BASE_PATTERN}/books*`, (request) => {
      request.reply({ statusCode: 200, body: { data: booksState } })
    }).as('listBooks')

    cy.intercept('POST', `${API_BASE_PATTERN}/books`, (request) => {
      expect(request.body).to.deep.equal({
        title: 'Clean Code',
        author: 'Robert C. Martin',
        genre: 'Software',
        isbn: '9780132350884',
        total_copies: 6,
      })

      const createdBook = {
        id: 33,
        ...request.body,
        available_copies: request.body.total_copies,
      }

      booksState.push(createdBook)
      request.reply({
        statusCode: 201,
        body: { data: createdBook },
      })
    }).as('createBook')

    cy.visitWithSession({ path: '/books', user: librarianUser, token: 'jwt-librarian' })
    cy.wait('@listBooks')

    cy.contains('button', 'Add Book').click()
    cy.get('[role="dialog"]').within(() => {
      cy.get('input#title').type('Clean Code')
      cy.get('input#author').type('Robert C. Martin')
      cy.get('input#genre').type('Software')
      cy.get('input#isbn').type('9780132350884')
      cy.get('input#copies').type('{selectall}6').should('have.value', '6')
      cy.contains('button', 'Add Book').click()
    })

    cy.wait('@createBook')
    cy.wait('@listBooks')
    cy.contains('Book created successfully.').should('be.visible')
    cy.contains('td', 'Clean Code').should('be.visible')
  })

  it('enters edit mode and cancel resets the form state', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/books*`, {
      statusCode: 200,
      body: { data: booksFixture },
    }).as('listBooks')

    cy.visitWithSession({ path: '/books', user: librarianUser, token: 'jwt-librarian' })
    cy.wait('@listBooks')

    cy.contains('tr', 'The Hobbit').find('button').first().click()

    cy.contains('h2', 'Edit Book').should('be.visible')
    cy.get('input#title').should('have.value', 'The Hobbit')
    cy.contains('button', 'Cancel').click()
    cy.contains('button', 'Add Book').click()
    cy.get('input#title').should('have.value', '')
  })

  it('updates an existing book', () => {
    const booksState = [...booksFixture]

    cy.intercept('GET', `${API_BASE_PATTERN}/books*`, (request) => {
      request.reply({ statusCode: 200, body: { data: booksState } })
    }).as('listBooks')

    cy.intercept('PATCH', `${API_BASE_PATTERN}/books/1`, (request) => {
      expect(request.body).to.deep.equal({
        title: 'The Hobbit (Updated)',
        author: 'J.R.R. Tolkien',
        genre: 'Fantasy',
        isbn: '9780007458424',
        total_copies: 8,
      })

      booksState[0] = {
        id: 1,
        available_copies: 2,
        ...request.body,
      }

      request.reply({
        statusCode: 200,
        body: { data: booksState[0] },
      })
    }).as('updateBook')

    cy.visitWithSession({ path: '/books', user: librarianUser, token: 'jwt-librarian' })
    cy.wait('@listBooks')

    cy.contains('tr', 'The Hobbit').find('button').first().click()

    cy.get('input#title').clear().type('The Hobbit (Updated)')
    cy.get('input#copies').type('{selectall}8').should('have.value', '8')
    cy.contains('button', 'Save Changes').click()

    cy.wait('@updateBook')
    cy.wait('@listBooks')
    cy.contains('Book updated successfully.').should('be.visible')
    cy.contains('td', 'The Hobbit (Updated)').should('be.visible')
  })

  it('deletes a book', () => {
    const booksState = [...booksFixture]

    cy.intercept('GET', `${API_BASE_PATTERN}/books*`, (request) => {
      request.reply({ statusCode: 200, body: { data: booksState } })
    }).as('listBooks')

    cy.intercept('DELETE', `${API_BASE_PATTERN}/books/1`, (request) => {
      booksState.splice(
        booksState.findIndex((book) => book.id === 1),
        1,
      )

      request.reply({
        statusCode: 204,
        body: '',
      })
    }).as('deleteBook')

    cy.visitWithSession({ path: '/books', user: librarianUser, token: 'jwt-librarian' })
    cy.wait('@listBooks')
    cy.contains('td', 'The Hobbit').should('be.visible')
    cy.on('window:confirm', () => true)

    cy.contains('tr', 'The Hobbit').find('button').eq(1).click()

    cy.wait('@deleteBook')
    cy.wait('@listBooks')
    cy.contains('Book deleted successfully.').should('be.visible')
    cy.contains('td', 'The Hobbit').should('not.exist')
  })

  it('shows API error message when list request fails', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/books*`, {
      statusCode: 500,
      body: { error: 'Unable to load books' },
    }).as('listBooks')

    cy.visitWithSession({ path: '/books', user: librarianUser, token: 'jwt-librarian' })
    cy.wait('@listBooks')
    cy.contains('Unable to load books').should('be.visible')
  })

  it('shows validation error message when update request returns 422', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/books*`, {
      statusCode: 200,
      body: { data: booksFixture },
    }).as('listBooks')

    cy.intercept('PATCH', `${API_BASE_PATTERN}/books/1`, {
      statusCode: 422,
      body: { errors: { author: ['is required'] } },
    }).as('updateBook')

    cy.visitWithSession({ path: '/books', user: librarianUser, token: 'jwt-librarian' })
    cy.wait('@listBooks')

    cy.contains('tr', 'The Hobbit').find('button').first().click()
    cy.get('input#title').clear().type('The Hobbit (Invalid Update)')
    cy.contains('button', 'Save Changes').click()

    cy.wait('@updateBook')
    cy.contains('author is required').should('exist')
  })

  it('logs out and redirects to login on unauthorized list response', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/books*`, {
      statusCode: 401,
      body: { error: 'Unauthorized' },
    }).as('listBooks')

    cy.visitWithSession({ path: '/books', user: librarianUser, token: 'jwt-librarian' })
    cy.wait('@listBooks')
    cy.location('pathname').should('eq', '/login')
    cy.readAuthSession().should('eq', null)
  })
})
