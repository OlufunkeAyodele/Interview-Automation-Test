class CheckoutPage {
  get step1Title()      { return cy.get('[data-test="title"]'); }
  get firstNameInput()  { return cy.get('[data-test="firstName"]'); }
  get lastNameInput()   { return cy.get('[data-test="lastName"]'); }
  get postalCodeInput() { return cy.get('[data-test="postalCode"]'); }
  get continueButton()  { return cy.get('[data-test="continue"]'); }
  get cancelButton()    { return cy.get('[data-test="cancel"]'); }
  get errorMessage()    { return cy.get('[data-test="error"]'); }
  get errorDismiss()    { return cy.get('[data-test="error"] button'); }

  get step2Title()      { return cy.get('[data-test="title"]'); }
  get summaryItems()    { return cy.get('.cart_item'); }
  get summaryItemNames(){ return cy.get('[data-test="inventory-item-name"]'); }
  get subtotalLabel()   { return cy.get('[data-test="subtotal-label"]'); }
  get taxLabel()        { return cy.get('[data-test="tax-label"]'); }
  get totalLabel()      { return cy.get('[data-test="total-label"]'); }
  get paymentInfo()     { return cy.get('[data-test="payment-info-value"]'); }
  get shippingInfo()    { return cy.get('[data-test="shipping-info-value"]'); }
  get finishButton()    { return cy.get('[data-test="finish"]'); }
  get backButton()      { return cy.contains('Cancel'); }          
  get completeHeader()  { return cy.get('[data-test="complete-header"]'); }
  get completeText()    { return cy.get('[data-test="complete-text"]'); }
  get ponyImage()       { return cy.get('[data-test="pony-express"]'); }
  get backHomeButton()  { return cy.get('[data-test="back-to-products"]'); }

  visitStep1() { cy.visit('/checkout-step-one.html'); }
  visitStep2() { cy.visit('/checkout-step-two.html'); }
  visitComplete() { cy.visit('/checkout-complete.html'); }

  fillInfo(firstName, lastName, postalCode) {
    if (firstName) this.firstNameInput.clear().type(firstName, { delay: 0 });
    if (lastName)  this.lastNameInput.clear().type(lastName, { delay: 0 });
    if (postalCode) this.postalCodeInput.clear().type(postalCode, { delay: 0 });
  }

  clickContinue()    { this.continueButton.click(); }
  clickCancel()      { this.cancelButton.click(); }
  clickFinish()      { this.finishButton.click(); }
  clickBack()        { this.backButton.click(); }
  clickBackHome()    { this.backHomeButton.click(); }
  dismissError()     { this.errorDismiss.click(); }

  getSubtotalValue() {
    return this.subtotalLabel.invoke('text')
      .then(t => parseFloat(t.replace(/[^0-9.]/g, '')));
  }

  getTaxValue() {
    return this.taxLabel.invoke('text')
      .then(t => parseFloat(t.replace(/[^0-9.]/g, '')));
  }

  getTotalValue() {
    return this.totalLabel.invoke('text')
      .then(t => parseFloat(t.replace(/[^0-9.]/g, '')));
  }

  assertOnStep1() {
    cy.url().should('include', '/checkout-step-one.html');
    this.step1Title.should('contain', 'Checkout: Your Information');
  }

  assertOnStep2() {
    cy.url().should('include', '/checkout-step-two.html');
    this.step2Title.should('contain', 'Checkout: Overview');
  }

  assertOnCompletePage() {
    cy.url().should('include', '/checkout-complete.html');
    this.completeHeader.should('be.visible');
  }

  assertErrorContains(text) {
    this.errorMessage.should('be.visible').and('contain', text);
  }
}

export default new CheckoutPage();

