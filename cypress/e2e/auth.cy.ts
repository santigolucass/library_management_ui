import { API_BASE_PATTERN, booksFixture, librarianUser, memberUser } from '../support/testData'

function authResponse(user: typeof memberUser | typeof librarianUser, token = 'jwt-token') {
  return {
    token,
    user,
  }
}

describe('Authentication', () => {
  beforeEach(() => {
    cy.clearCookies()
    cy.clearLocalStorage()
  })

  it('redirects unauthenticated users to login and returns to requested route after sign in', () => {
    cy.intercept('POST', `${API_BASE_PATTERN}/auth/login`, {
      statusCode: 200,
      body: authResponse(memberUser, 'jwt-member'),
    }).as('login')

    cy.intercept('GET', `${API_BASE_PATTERN}/books*`, {
      statusCode: 200,
      body: { data: booksFixture },
    }).as('listBooks')

    cy.visit('/books')
    cy.location('pathname').should('eq', '/login')

    cy.contains('h2', 'Sign in to your account').should('be.visible')
    cy.get('input[type="email"]').type(memberUser.email)
    cy.get('input[type="password"]').type('password123')
    cy.contains('button', 'Sign in').click()

    cy.wait('@login')
    cy.location('pathname').should('match', /\/(books|dashboard)$/)
    cy.contains(memberUser.email).should('be.visible')
    cy.readAuthSession().its('token').should('eq', 'jwt-member')
  })

  it('shows API error on failed sign in', () => {
    cy.intercept('POST', `${API_BASE_PATTERN}/auth/login`, {
      statusCode: 401,
      body: { error: 'Invalid credentials' },
    }).as('login')

    cy.visit('/login')
    cy.get('input[type="email"]').type('bad@example.com')
    cy.get('input[type="password"]').type('wrong-password')
    cy.contains('button', 'Sign in').click()

    cy.wait('@login')
    cy.contains('Invalid credentials').should('be.visible')
    cy.location('pathname').should('eq', '/login')
  })

  it('shows fallback error on network failures during sign in', () => {
    cy.intercept('POST', `${API_BASE_PATTERN}/auth/login`, {
      forceNetworkError: true,
    }).as('login')

    cy.visit('/login')
    cy.get('input[type="email"]').type('network@example.com')
    cy.get('input[type="password"]').type('password123')
    cy.contains('button', 'Sign in').click()

    cy.wait('@login')
    cy.contains('Unexpected error, please retry.').should('be.visible')
  })

  it('allows registration as librarian and redirects to dashboard', () => {
    cy.intercept('POST', `${API_BASE_PATTERN}/auth/register`, {
      statusCode: 201,
      body: authResponse(librarianUser, 'jwt-librarian'),
    }).as('register')

    cy.intercept('GET', `${API_BASE_PATTERN}/dashboard/librarian`, {
      statusCode: 200,
      body: {
        total_books: 10,
        total_borrowed_books: 4,
        books_due_today: 1,
        overdue_members: [],
      },
    }).as('librarianDashboard')

    cy.visit('/register')
    cy.contains('h2', 'Create a new account').should('be.visible')

    cy.get('input[type="email"]').type(librarianUser.email)
    cy.get('input[type="password"]').type('password123')
    cy.get('select').select('Librarian')
    cy.contains('button', 'Create account').click()

    cy.wait('@register')
    cy.wait('@librarianDashboard')
    cy.location('pathname').should('eq', '/dashboard')
    cy.contains(librarianUser.email).should('be.visible')
    cy.readAuthSession().its('user.role').should('eq', 'librarian')
  })

  it('shows normalized validation error on failed registration', () => {
    cy.intercept('POST', `${API_BASE_PATTERN}/auth/register`, {
      statusCode: 422,
      body: { errors: { email: ['has already been taken'] } },
    }).as('register')

    cy.visit('/register')
    cy.get('input[type="email"]').type('duplicate@example.com')
    cy.get('input[type="password"]').type('password123')
    cy.contains('button', 'Create account').click()

    cy.wait('@register')
    cy.contains('email has already been taken').should('be.visible')
    cy.location('pathname').should('eq', '/register')
  })

  it('redirects authenticated users away from login/register pages', () => {
    cy.intercept('GET', `${API_BASE_PATTERN}/dashboard/member`, {
      statusCode: 200,
      body: { active_borrowings: [], overdue_borrowings: [] },
    }).as('memberDashboard')

    cy.visitWithSession({ path: '/login', user: memberUser, token: 'jwt-member' })
    cy.wait('@memberDashboard')
    cy.location('pathname').should('eq', '/dashboard')

    cy.visitWithSession({ path: '/register', user: memberUser, token: 'jwt-member' })
    cy.wait('@memberDashboard')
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
