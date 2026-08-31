// Bare-minimum smoke test: the home page loads and mounts the app.
// (The old pre-migration specs targeted the previous CRA UI and no longer
// match the Next.js + @khalisfoundation/sikhi-ui design; start the E2E suite from here.)
describe('Home page', () => {
  it('loads and renders the app shell', () => {
    cy.visit('/');
    cy.get('#app-root').should('be.visible');
  });
});
