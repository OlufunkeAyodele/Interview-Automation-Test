
Cypress.Commands.add('login', (username, password) => {
  cy.visit('/');
  if (username !== '') cy.get('[data-test="username"]').type(username, { delay: 0 });
  if (password !== '') cy.get('[data-test="password"]').type(password, { delay: 0 });
  cy.get('[data-test="login-button"]').click();
});


Cypress.Commands.add('loginAsStandardUser', () => {
  cy.visit('/');
  cy.get('[data-test="username"]').type('standard_user', { delay: 0 });
  cy.get('[data-test="password"]').type('secret_sauce', { delay: 0 });
  cy.get('[data-test="login-button"]').click();
  cy.url().should('include', '/inventory.html');
});


Cypress.Commands.add('logout', () => {
  cy.get('#react-burger-menu-btn').click();
  cy.get('#logout_sidebar_link').should('be.visible').click();
  cy.url().should('eq', Cypress.config('baseUrl') + '/');
});


Cypress.Commands.add('addToCart', (productName) => {
  cy.contains('[data-test="inventory-item-name"]', productName)
    .closest('[data-test="inventory-item"]')
    .find('button')
    .click();
});


Cypress.Commands.add('removeFromCartOnInventory', (productName) => {
  
  cy.contains('[data-test="inventory-item-name"]', productName)
    .closest('[data-test="inventory-item"]')
    .find('button')          
    .click();
});


Cypress.Commands.add('removeFromCartPage', (productName) => {
  cy.contains('[data-test="inventory-item-name"]', productName)
    .closest('[data-test="cart-item"]')
    .find('[data-test^="remove"]')
    .click();
});

Cypress.Commands.add('getCartCount', () => {
  cy.get('body').then($body => {
    const badge = $body.find('[data-test="shopping-cart-badge"]');
    return badge.length > 0 ? parseInt(badge.text()) : 0;
  });
});


Cypress.Commands.add('fillCheckoutInfo', (firstName, lastName, postalCode) => {
  if (firstName) cy.get('[data-test="firstName"]').clear().type(firstName, { delay: 0 });
  if (lastName)  cy.get('[data-test="lastName"]').clear().type(lastName, { delay: 0 });
  if (postalCode) cy.get('[data-test="postalCode"]').clear().type(postalCode, { delay: 0 });
});


Cypress.Commands.add('completeCheckout', (firstName, lastName, postalCode) => {
  cy.get('[data-test="checkout"]').click();
  cy.fillCheckoutInfo(firstName, lastName, postalCode);
  cy.get('[data-test="continue"]').click();
  cy.get('[data-test="finish"]').click();
  cy.url().should('include', '/checkout-complete.html');
});


Cypress.Commands.add('goToCart', () => {
  cy.get('[data-test="shopping-cart-link"]').click();
});


Cypress.Commands.add('resetAppState', () => {
  cy.get('#react-burger-menu-btn').click();
  cy.get('#reset_sidebar_link').should('be.visible').click();
  cy.get('#react-burger-cross-btn').click();
});