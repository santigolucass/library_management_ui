import './commands'

beforeEach(() => {
  cy.visit('/login', {
    onBeforeLoad(window) {
      window.localStorage.clear()
    },
  })
  cy.clearCookies()
})
