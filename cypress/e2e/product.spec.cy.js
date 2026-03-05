
import LoginPage     from '../pages/LoginPage';
import InventoryPage from '../pages/InventoryPage';
import CartPage      from '../pages/CartPage';

const isSortedAscending  = arr => arr.every((v, i, a) => i === 0 || a[i - 1] <= v);
const isSortedDescending = arr => arr.every((v, i, a) => i === 0 || a[i - 1] >= v);


describe('Product Listing — SauceDemo', () => {
  beforeEach(() => {
    cy.loginAsStandardUser();
  });

  context('1. Product Listing Integrity', () => {
    it('TC-P001: should display exactly 6 products', () => {
      InventoryPage.assertProductCount(6);
    });

    it('TC-P002: every product should have a visible name', () => {
      InventoryPage.itemNames.each($name => {
        cy.wrap($name).should('be.visible').and('not.have.text', '');
      });
    });

    it('TC-P003: every product should have a visible price starting with $', () => {
      InventoryPage.itemPrices.each($price => {
        cy.wrap($price).should('be.visible').invoke('text').should('match', /^\$[0-9]+\.[0-9]{2}$/);
      });
    });

    it('TC-P004: every product should have a visible image with a non-empty src', () => {
      InventoryPage.itemImages.each($img => {
        cy.wrap($img).should('be.visible').and('have.attr', 'src').and('not.be.empty');
      });
    });

    it('TC-P005: every product should have an "Add to cart" button', () => {
      InventoryPage.inventoryItems.each($item => {
        cy.wrap($item).find('button').should('be.visible').and('contain.text', 'Add to cart');
      });
    });

    it('TC-P006: every product should have a visible description', () => {
      InventoryPage.itemDescriptions.each($desc => {
        cy.wrap($desc).should('be.visible').and('not.have.text', '');
      });
    });

    it('TC-P007: page title should be "Products"', () => {
      InventoryPage.pageTitle.should('contain', 'Products');
    });
  });

  context('2. Product Sorting', () => {
    it('TC-P008: default sort is Name (A to Z)', () => {
      InventoryPage.getItemNamesText().then(names => {
        expect(isSortedAscending(names)).to.be.true;
      });
    });

    it('TC-P009: sort A→Z should order names alphabetically ascending', () => {
      InventoryPage.sortBy('az');
      InventoryPage.getItemNamesText().then(names => {
        const sorted = [...names].sort();
        expect(names).to.deep.equal(sorted);
      });
    });

    it('TC-P010: sort Z→A should order names alphabetically descending', () => {
      InventoryPage.sortBy('za');
      InventoryPage.getItemNamesText().then(names => {
        const sorted = [...names].sort().reverse();
        expect(names).to.deep.equal(sorted);
      });
    });

    it('TC-P011: sort price low→high — first item should be cheapest', () => {
      InventoryPage.sortBy('lohi');
      InventoryPage.getItemPricesAsNumbers().then(prices => {
        expect(isSortedAscending(prices)).to.be.true;
      });
    });

    it('TC-P012: sort price high→low — first item should be most expensive', () => {
      InventoryPage.sortBy('hilo');
      InventoryPage.getItemPricesAsNumbers().then(prices => {
        expect(isSortedDescending(prices)).to.be.true;
      });
    });

    it('TC-P013: sort should NOT reduce the number of products (still 6)', () => {
      ['az', 'za', 'lohi', 'hilo'].forEach(opt => {
        InventoryPage.sortBy(opt);
        InventoryPage.assertProductCount(6);
      });
    });
  });

  context('3. Adding Products to Cart', () => {
    it('TC-P014: adding 1 product should show badge count of 1', () => {
      cy.addToCart('Sauce Labs Backpack');
      InventoryPage.assertCartBadge(1);
    });

    it('TC-P015: "Add to cart" button should change to "Remove" after adding', () => {
      cy.addToCart('Sauce Labs Backpack');
      InventoryPage.getAddToCartButton('Sauce Labs Backpack')
        .should('contain.text', 'Remove');
    });

    it('TC-P016: adding 3 different products should show badge count of 3', () => {
      cy.addToCart('Sauce Labs Backpack');
      cy.addToCart('Sauce Labs Bike Light');
      cy.addToCart('Sauce Labs Onesie');
      InventoryPage.assertCartBadge(3);
    });

    it('TC-P017: adding all 6 products should show badge count of 6', () => {
      cy.fixture('products').then(({ allProducts }) => {
        allProducts.forEach(p => cy.addToCart(p.name));
      });
      InventoryPage.assertCartBadge(6);
    });

    it('TC-P018: cart badge should NOT be visible on an empty cart', () => {
      InventoryPage.assertCartBadge(0);
    });
  });

  context('4. Removing Products from Cart (Inventory Page)', () => {
    beforeEach(() => {
      cy.addToCart('Sauce Labs Backpack');
      cy.addToCart('Sauce Labs Bike Light');
    });

    it('TC-P019: removing 1 product should decrement badge from 2 to 1', () => {
      cy.removeFromCartOnInventory('Sauce Labs Backpack');
      InventoryPage.assertCartBadge(1);
    });

    it('TC-P020: "Remove" button should revert to "Add to cart" after removing', () => {
      cy.removeFromCartOnInventory('Sauce Labs Backpack');
      InventoryPage.getAddToCartButton('Sauce Labs Backpack')
        .should('contain.text', 'Add to cart');
    });

    it('TC-P021: removing all products should hide the cart badge', () => {
      cy.removeFromCartOnInventory('Sauce Labs Backpack');
      cy.removeFromCartOnInventory('Sauce Labs Bike Light');
      InventoryPage.assertCartBadge(0);
    });

    it('TC-P022: add → remove → add cycle should keep badge accurate', () => {
      cy.removeFromCartOnInventory('Sauce Labs Backpack');
      cy.addToCart('Sauce Labs Backpack');
      InventoryPage.assertCartBadge(2); 
    });
  });

  context('5. Product Detail Page', () => {
    it('TC-P023: clicking product name navigates to detail page', () => {
      InventoryPage.clickProductByName('Sauce Labs Backpack');
      cy.url().should('include', '/inventory-item.html');
    });

    it('TC-P024: product detail should display the correct product name', () => {
      InventoryPage.clickProductByName('Sauce Labs Backpack');
      cy.get('[data-test="inventory-item-name"]').should('contain', 'Sauce Labs Backpack');
    });

    it('TC-P025: product detail should display the correct price', () => {
      InventoryPage.clickProductByName('Sauce Labs Backpack');
      cy.get('[data-test="inventory-item-price"]').should('contain', '29.99');
    });

    it('TC-P026: product detail should have a description', () => {
      InventoryPage.clickProductByName('Sauce Labs Backpack');
      cy.get('[data-test="inventory-item-desc"]').should('be.visible').and('not.have.text', '');
    });

    it('TC-P027: product detail should have an "Add to cart" button', () => {
      InventoryPage.clickProductByName('Sauce Labs Backpack');
      cy.get('[data-test^="add-to-cart"]').should('be.visible').and('contain.text', 'Add to cart');
    });

    it('TC-P028: back button on detail page returns to inventory', () => {
      InventoryPage.clickProductByName('Sauce Labs Backpack');
      cy.get('[data-test="back-to-products"]').click();
      InventoryPage.assertOnInventoryPage();
    });

    it('TC-P029: adding product from detail page updates cart badge', () => {
      InventoryPage.clickProductByName('Sauce Labs Backpack');
      cy.get('[data-test^="add-to-cart"]').click();
      cy.get('[data-test="shopping-cart-badge"]').should('contain', '1');
    });

    it('TC-P030: product detail image should be visible and have non-empty src', () => {
      InventoryPage.clickProductByName('Sauce Labs Backpack');
      cy.get('[data-test="item-sauce-labs-backpack-img"]').should('be.visible')
        .and('have.attr', 'src').and('not.be.empty');
    });
  });

  context('6. Cart Page Interactions', () => {
    beforeEach(() => {
      cy.addToCart('Sauce Labs Backpack');
      cy.addToCart('Sauce Labs Bike Light');
      cy.goToCart();
    });

    it('TC-P031: cart page should list all added items', () => {
      CartPage.assertItemInCart('Sauce Labs Backpack');
      CartPage.assertItemInCart('Sauce Labs Bike Light');
    });

    it('TC-P032: cart item count on page should match badge count', () => {
      CartPage.assertItemCount(2);
    });

    it('TC-P033: each cart item should show a quantity of 1', () => {
      CartPage.cartItemQuantities.each($qty => {
        cy.wrap($qty).should('contain', '1');
      });
    });

    it('TC-P034: removing an item from cart page should remove it from the list', () => {
      CartPage.removeItemByName('Sauce Labs Backpack');
      CartPage.assertItemNotInCart('Sauce Labs Backpack');
      CartPage.assertItemCount(1);
    });

    it('TC-P035: removing all items from cart page should result in empty cart', () => {
      CartPage.removeItemByName('Sauce Labs Backpack');
      CartPage.removeItemByName('Sauce Labs Bike Light');
      CartPage.assertCartIsEmpty();
    });

    it('TC-P036: "Continue Shopping" should return to inventory and preserve remaining items', () => {
      CartPage.removeItemByName('Sauce Labs Backpack');
      CartPage.clickContinueShopping();
      InventoryPage.assertOnInventoryPage();
      InventoryPage.assertCartBadge(1);
    });

    it('TC-P037: cart page should show correct price for each item', () => {
      CartPage.cartItemPrices.each($price => {
        cy.wrap($price).invoke('text').should('match', /^\$[0-9]+\.[0-9]{2}$/);
      });
    });
  });

  context('7. Session & State', () => {
    it('TC-P038: cart items should persist after navigating away and back', () => {
      cy.addToCart('Sauce Labs Backpack');
      InventoryPage.clickProductByName('Sauce Labs Bike Light'); // navigate to detail
      cy.go('back');
      InventoryPage.assertCartBadge(1);
    });

    it('TC-P039: cart should be cleared after logout and fresh login with cleared storage', () => {
      cy.addToCart('Sauce Labs Backpack');
      InventoryPage.assertCartBadge(1);  
      cy.clearLocalStorage();             
      cy.login('standard_user', 'secret_sauce');
      InventoryPage.assertCartBadge(0);  
    });

    it('TC-P040: reset app state should clear all cart items', () => {
      cy.addToCart('Sauce Labs Backpack');
      cy.addToCart('Sauce Labs Bike Light');
      cy.resetAppState();
      InventoryPage.assertCartBadge(0);
    });
  });
});


describe('Authorization — Protected Routes Without Login', () => {
  beforeEach(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
  });

  it('TC-P041: /inventory.html without login → redirect to /', () => {
    cy.visit('/inventory.html', { failOnStatusCode: false });
    cy.url().should('eq', Cypress.config('baseUrl') + '/');
    LoginPage.loginButton.should('be.visible');
  });

  it('TC-P042: /cart.html without login → redirect to /', () => {
    cy.visit('/cart.html', { failOnStatusCode: false });
    cy.url().should('eq', Cypress.config('baseUrl') + '/');
  });

  it('TC-P043: /inventory-item.html without login → redirect to /', () => {
    cy.visit('/inventory-item.html?id=4', { failOnStatusCode: false });
    cy.url().should('eq', Cypress.config('baseUrl') + '/');
  });

  it('TC-P044: after logout, browser Back should not show inventory', () => {
    cy.login('standard_user', 'secret_sauce');
    cy.logout();
    cy.go('back');
    cy.url().should('not.include', '/inventory.html');
  });
});


describe('Problem User — Edge Cases', () => {
  beforeEach(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
    cy.login('problem_user', 'secret_sauce');
  });

  it('TC-P045: problem_user — all product images should share the same (wrong) src', () => {
    InventoryPage.itemImages.then($imgs => {
      const srcs = [...$imgs].map(img => img.getAttribute('src'));
      const uniqueSrcs = [...new Set(srcs)];
  
      expect(uniqueSrcs.length).to.equal(1);
    });
  });

  it('TC-P046: problem_user — should still be able to add products to cart', () => {
    cy.addToCart('Sauce Labs Backpack');
    InventoryPage.assertCartBadge(1);
  });

  it('TC-P047: problem_user — sort dropdown should be non-functional (stays at default)', () => {
    InventoryPage.getItemNamesText().then(before => {
      InventoryPage.sortBy('za');
      InventoryPage.getItemNamesText().then(after => {
        expect(after).to.deep.equal(before);
      });
    });
  });
});

