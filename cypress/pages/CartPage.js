
class CartPage {
  get pageTitle()            { return cy.get('[data-test="title"]'); }
  get cartList()             { return cy.get('[data-test="cart-list"]'); }
  get cartItems()            { return cy.get('.cart_item'); }
  get cartItemNames()        { return cy.get('[data-test="inventory-item-name"]'); }
  get cartItemPrices()       { return cy.get('[data-test="inventory-item-price"]'); }
  get cartItemQuantities()   { return cy.get('[data-test="item-quantity"]'); }
  get checkoutButton()       { return cy.get('[data-test="checkout"]'); }
  get continueShoppingBtn()  { return cy.get('[data-test="continue-shopping"]'); }

  visit() {
    cy.visit('/cart.html');
  }

  clickCheckout() {
    this.checkoutButton.click();
  }

  clickContinueShopping() {
    this.continueShoppingBtn.click();
  }

  removeItemByName(name) {
    cy.contains('[data-test="inventory-item-name"]', name)
      .closest('.cart_item')
      .find('[data-test^="remove"]')
      .click();
  }

  getItemNames() {
    return this.cartItemNames.then($els => [...$els].map(el => el.innerText.trim()));
  }

  getItemPricesAsNumbers() {
    return this.cartItemPrices.then($els =>
      [...$els].map(el => parseFloat(el.innerText.replace('$', '')))
    );
  }

  assertOnCartPage() {
    cy.url().should('include', '/cart.html');
    this.pageTitle.should('contain', 'Your Cart');
  }

  assertCartIsEmpty() {
    this.cartItems.should('not.exist');
  }

  assertItemCount(count) {
    this.cartItems.should('have.length', count);
  }

  assertItemInCart(name) {
    this.cartItemNames.should('contain', name);
  }

  assertItemNotInCart(name) {
    this.cartItemNames.should('not.contain', name);
  }
}

export default new CartPage();

