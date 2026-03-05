
class InventoryPage {
  get pageTitle()       { return cy.get('[data-test="title"]'); }
  get inventoryList()   { return cy.get('[data-test="inventory-container"]'); }
  get inventoryItems()  { return cy.get('[data-test="inventory-item"]'); }
  get itemNames()       { return cy.get('[data-test="inventory-item-name"]'); }
  get itemPrices()      { return cy.get('[data-test="inventory-item-price"]'); }
  get itemImages()      { return cy.get('.inventory_item_img img'); }
  get itemDescriptions(){ return cy.get('[data-test="inventory-item-desc"]'); }
  get sortDropdown()    { return cy.get('[data-test="product-sort-container"]'); }
  get cartIcon()        { return cy.get('[data-test="shopping-cart-link"]'); }
  get cartBadge()       { return cy.get('[data-test="shopping-cart-badge"]'); }
  get burgerMenu()      { return cy.get('#react-burger-menu-btn'); }
  get logoutLink()      { return cy.get('#logout_sidebar_link'); }
  get resetLink()       { return cy.get('#reset_sidebar_link'); }
  get menuCloseBtn()    { return cy.get('#react-burger-cross-btn'); }

  visit() {
    cy.visit('/inventory.html');
  }

  goToCart() {
    this.cartIcon.click();
  }

 
  getItemByName(name) {
    return cy.contains('[data-test="inventory-item-name"]', name)
      .closest('[data-test="inventory-item"]');
  }

  addToCartByName(name) {
    this.getItemByName(name).find('button').click();
  }

  removeFromCartByName(name) {
    this.getItemByName(name).find('button').click();
  }

  clickProductByName(name) {
    cy.contains('[data-test="inventory-item-name"]', name).click();
  }

  getAddToCartButton(name) {
    return this.getItemByName(name).find('button');
  }

  sortBy(option) {
    this.sortDropdown.select(option);
  }

  getItemNamesText() {
    return this.itemNames.then($els => [...$els].map(el => el.innerText.trim()));
  }

  getItemPricesAsNumbers() {
    return this.itemPrices.then($els =>
      [...$els].map(el => parseFloat(el.innerText.replace('$', '')))
    );
  }

 
  openMenu() {
    this.burgerMenu.click();
  }

  logout() {
    this.openMenu();
    this.logoutLink.click();
  }

  resetAppState() {
    this.openMenu();
    this.resetLink.click();
    this.menuCloseBtn.click();
  }

  assertOnInventoryPage() {
    cy.url().should('include', '/inventory.html');
    this.pageTitle.should('contain', 'Products');
  }

  assertCartBadge(count) {
    if (count === 0) {
      this.cartBadge.should('not.exist');
    } else {
      this.cartBadge.should('be.visible').and('contain', count);
    }
  }

  assertProductCount(count) {
    this.inventoryItems.should('have.length', count);
  }
}

export default new InventoryPage();

