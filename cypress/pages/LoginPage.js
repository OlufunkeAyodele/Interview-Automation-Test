
class LoginPage {
  get logo()            { return cy.get('.login_logo'); }
  get usernameInput()   { return cy.get('[data-test="username"]'); }
  get passwordInput()   { return cy.get('[data-test="password"]'); }
  get loginButton()     { return cy.get('[data-test="login-button"]'); }
  get errorMessage()    { return cy.get('[data-test="error"]'); }
  get errorDismiss()    { return cy.get('[data-test="error"] button'); }
  get usernameIcon()    { return cy.get('[data-test="username"] + svg'); }
  get passwordIcon()    { return cy.get('[data-test="password"] + svg'); }
  get loginWrapper()    { return cy.get('.login-box'); }
  get loginCredentials(){ return cy.get('#login_credentials'); }
  get acceptedUsernames(){ return cy.get('.login_password'); }

  visit() {
    cy.visit('/');
  }

  enterUsername(username) {
    this.usernameInput.clear().type(username, { delay: 0 });
  }

  enterPassword(password) {
    this.passwordInput.clear().type(password, { delay: 0 });
  }

  clickLogin() {
    this.loginButton.click();
  }

 
  login(username, password) {
    if (username !== '') this.enterUsername(username);
    if (password !== '') this.enterPassword(password);
    this.clickLogin();
  }

  clearUsername() { this.usernameInput.clear(); }
  clearPassword() { this.passwordInput.clear(); }

  dismissError() { this.errorDismiss.click(); }

  assertOnLoginPage() {
    cy.url().should('eq', Cypress.config('baseUrl') + '/');
    this.loginButton.should('be.visible');
  }

  assertErrorContains(text) {
    this.errorMessage.should('be.visible').and('contain', text);
  }

  assertNoError() {
    this.errorMessage.should('not.exist');
  }
}

export default new LoginPage();

