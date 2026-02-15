import { defineConfig } from 'cypress'

export default defineConfig({
  video: false,
  allowCypressEnv: false,
  env: {
    apiBaseUrl: process.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:3000/api/v1',
  },
  e2e: {
    baseUrl: 'http://127.0.0.1:4173',
    specPattern: 'cypress/e2e/**/*.cy.ts',
    supportFile: 'cypress/support/e2e.ts',
  },
})
