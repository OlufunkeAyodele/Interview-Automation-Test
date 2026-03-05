
import './commands';


Cypress.on('uncaught:exception', (err) => {
  cy.log(`⚠️  Uncaught App Exception: ${err.message}`);
  return false;
});


Cypress.on('window:alert', (message) => {
  cy.log(`🔔 window.alert triggered: "${message}"`);
});

Cypress.on('window:confirm', (message) => {
  cy.log(`🔔 window.confirm triggered: "${message}"`);
  return true; 
});