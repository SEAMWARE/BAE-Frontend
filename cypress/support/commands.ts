Cypress.Commands.add('login', () => { return cy.get(`[data-cy=login]`) })

Cypress.Commands.add('getBySel', (selector, ...args)=>{
    return cy.get(`[data-cy=${selector}]`, ...args)
})
