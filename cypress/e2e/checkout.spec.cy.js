
import LoginPage    from '../pages/LoginPage';
import InventoryPage from '../pages/InventoryPage';
import CartPage     from '../pages/CartPage';
import CheckoutPage from '../pages/CheckoutPage';


const loginAndAddProduct = (productName = 'Sauce Labs Backpack') => {
  cy.loginAsStandardUser();
  cy.addToCart(productName);
  cy.goToCart();
};


describe('Checkout — Happy Path & Full Flow', () => {
  context('1. Complete Checkout Flow', () => {
    it('TC-C001: should complete full checkout from inventory to confirmation', () => {
      cy.loginAsStandardUser();
      cy.addToCart('Sauce Labs Backpack');
      cy.goToCart();
      CartPage.assertOnCartPage();
      CartPage.clickCheckout();
      CheckoutPage.assertOnStep1();
      CheckoutPage.fillInfo('John', 'Doe', '12345');
      CheckoutPage.clickContinue();
      CheckoutPage.assertOnStep2();
      CheckoutPage.clickFinish();
      CheckoutPage.assertOnCompletePage();
    });

    it('TC-C002: confirmation page should show "Thank you for your order!" heading', () => {
      cy.loginAsStandardUser();
      cy.addToCart('Sauce Labs Backpack');
      cy.goToCart();
      cy.completeCheckout('John', 'Doe', '12345');
      CheckoutPage.completeHeader.should('contain', 'Thank you for your order!');
    });

    it('TC-C003: confirmation page should display the pony-express image', () => {
      cy.loginAsStandardUser();
      cy.addToCart('Sauce Labs Backpack');
      cy.goToCart();
      cy.completeCheckout('John', 'Doe', '12345');
      CheckoutPage.ponyImage.should('be.visible');
    });

    it('TC-C004: "Back Home" button should return to inventory page', () => {
      cy.loginAsStandardUser();
      cy.addToCart('Sauce Labs Backpack');
      cy.goToCart();
      cy.completeCheckout('John', 'Doe', '12345');
      CheckoutPage.clickBackHome();
      InventoryPage.assertOnInventoryPage();
    });

    it('TC-C005: cart badge should be gone after completing checkout', () => {
      cy.loginAsStandardUser();
      cy.addToCart('Sauce Labs Backpack');
      cy.goToCart();
      cy.completeCheckout('John', 'Doe', '12345');
      CheckoutPage.clickBackHome();
      InventoryPage.assertCartBadge(0);
    });
  });


  context('2. Order Summary & Math Verification', () => {
    beforeEach(() => {
      loginAndAddProduct('Sauce Labs Backpack');
      CartPage.clickCheckout();
      CheckoutPage.fillInfo('John', 'Doe', '12345');
      CheckoutPage.clickContinue();
    });

    it('TC-C006: subtotal should match the product price exactly', () => {
      CheckoutPage.getSubtotalValue().should('eq', 29.99);
    });

    it('TC-C007: total must equal subtotal + tax (floating-point safe)', () => {
      CheckoutPage.getSubtotalValue().then(subtotal => {
        CheckoutPage.getTaxValue().then(tax => {
          CheckoutPage.getTotalValue().then(total => {
            expect(subtotal + tax).to.be.closeTo(total, 0.01);
          });
        });
      });
    });

    it('TC-C008: tax label should be visible and contain a dollar amount', () => {
      CheckoutPage.taxLabel.should('be.visible').invoke('text')
        .should('match', /Tax:\s*\$[0-9]+\.[0-9]{2}/);
    });

    it('TC-C009: payment information section should be visible', () => {
      CheckoutPage.paymentInfo.should('be.visible').and('not.have.text', '');
    });

    it('TC-C010: shipping information section should be visible', () => {
      CheckoutPage.shippingInfo.should('be.visible').and('not.have.text', '');
    });

    it('TC-C011: finish button should be visible on step-2', () => {
      CheckoutPage.finishButton.should('be.visible');
    });
  });

  context('3. Multi-Item Checkout', () => {
    it('TC-C012: order summary should list all added products', () => {
      cy.loginAsStandardUser();
      cy.addToCart('Sauce Labs Backpack');
      cy.addToCart('Sauce Labs Bike Light');
      cy.addToCart('Sauce Labs Bolt T-Shirt');
      cy.goToCart();
      CartPage.clickCheckout();
      CheckoutPage.fillInfo('John', 'Doe', '12345');
      CheckoutPage.clickContinue();
      CheckoutPage.summaryItems.should('have.length', 3);
      CheckoutPage.summaryItemNames.should('contain', 'Sauce Labs Backpack');
      CheckoutPage.summaryItemNames.should('contain', 'Sauce Labs Bike Light');
      CheckoutPage.summaryItemNames.should('contain', 'Sauce Labs Bolt T-Shirt');
    });

    it('TC-C013: subtotal should be sum of all product prices', () => {
      cy.loginAsStandardUser();
      cy.addToCart('Sauce Labs Backpack');
      cy.addToCart('Sauce Labs Onesie');
      cy.goToCart();
      CartPage.getItemPricesAsNumbers().then(prices => {
        const expectedSubtotal = prices.reduce((a, b) => a + b, 0);
        CartPage.clickCheckout();
        CheckoutPage.fillInfo('John', 'Doe', '12345');
        CheckoutPage.clickContinue();
        CheckoutPage.getSubtotalValue().then(subtotal => {
          expect(subtotal).to.be.closeTo(expectedSubtotal, 0.01);
        });
      });
    });
  });
});


describe('Checkout Step 1 — Form Validation', () => {
  beforeEach(() => {
    loginAndAddProduct();
    CartPage.clickCheckout();
  });

  context('4. Required Field Validation', () => {
    it('TC-C014: submitting with empty First Name should show error', () => {
      CheckoutPage.fillInfo(null, 'Doe', '12345');
      CheckoutPage.clickContinue();
      CheckoutPage.assertErrorContains('First Name is required');
    });

    it('TC-C015: submitting with empty Last Name should show error', () => {
      CheckoutPage.fillInfo('John', null, '12345');
      CheckoutPage.clickContinue();
      CheckoutPage.assertErrorContains('Last Name is required');
    });

    it('TC-C016: submitting with empty Postal Code should show error', () => {
      CheckoutPage.fillInfo('John', 'Doe', null);
      CheckoutPage.clickContinue();
      CheckoutPage.assertErrorContains('Postal Code is required');
    });

    it('TC-C017: submitting all-empty form — First Name error shown first', () => {
      CheckoutPage.clickContinue();
      CheckoutPage.assertErrorContains('First Name is required');
    });

    it('TC-C018: error message should have a dismiss (X) button', () => {
      CheckoutPage.clickContinue();
      CheckoutPage.errorDismiss.should('be.visible');
    });

    it('TC-C019: clicking X should dismiss the error message', () => {
      CheckoutPage.clickContinue();
      CheckoutPage.errorMessage.should('be.visible');
      CheckoutPage.dismissError();
      CheckoutPage.errorMessage.should('not.exist');
    });

    it('TC-C020: URL should remain on step-1 after failed validation', () => {
      CheckoutPage.clickContinue();
      cy.url().should('include', '/checkout-step-one.html');
    });
  });

  context('5. Boundary & Input Tests', () => {
    it('TC-C021: numeric first/last name should be accepted', () => {
      CheckoutPage.fillInfo('12345', '67890', '00000');
      CheckoutPage.clickContinue();
      CheckoutPage.assertOnStep2();
    });

    it('TC-C022: hyphenated name should be accepted', () => {
      CheckoutPage.fillInfo('Mary-Jane', "O'Brien", 'SW1A1AA');
      CheckoutPage.clickContinue();
      CheckoutPage.assertOnStep2();
    });

    it('TC-C023: very long first name (60 chars) should not crash the form', () => {
      CheckoutPage.fillInfo('J'.repeat(60), 'Doe', '12345');
      CheckoutPage.clickContinue();
      cy.url().should('include', 'checkout');
    });

    it('TC-C024: XSS in first name field — script should NOT execute', () => {
      cy.on('window:alert', cy.stub().as('alertStub'));
      CheckoutPage.fillInfo('<script>alert("xss")</script>', 'Doe', '12345');
      CheckoutPage.clickContinue();
      cy.get('@alertStub').should('not.have.been.called');
    });

    it('TC-C025: special characters in postal code should be accepted', () => {
      CheckoutPage.fillInfo('John', 'Doe', '!@#$%');
      CheckoutPage.clickContinue();
      CheckoutPage.assertOnStep2();
    });
  });

  context('6. Navigation — Cancel & Back Buttons', () => {
    it('TC-C026: Cancel on step-1 should navigate back to cart', () => {
      CheckoutPage.clickCancel();
      CartPage.assertOnCartPage();
    });

    it('TC-C027: cancelling step-1 should preserve cart items', () => {
      CheckoutPage.clickCancel();
      CartPage.assertItemCount(1);
    });

    it('TC-C028: Cancel on step-2 should navigate away from checkout', () => {
      CheckoutPage.fillInfo('John', 'Doe', '12345');
      CheckoutPage.clickContinue();
      CheckoutPage.assertOnStep2();
      CheckoutPage.clickBack();
      cy.url().should('include', '/inventory.html');
    });

    it('TC-C029: Cart items should still be present after cancelling step-2', () => {
      CheckoutPage.fillInfo('John', 'Doe', '12345');
      CheckoutPage.clickContinue();
      CheckoutPage.clickBack();
      cy.url().should('include', '/inventory.html');
      cy.get('[data-test="shopping-cart-badge"]').should('contain', '1');
    });
  });
});


describe('Checkout — Authorization Without Login', () => {
  beforeEach(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
  });

  it('TC-C030: /checkout-step-one.html without login → redirect to /', () => {
    cy.visit('/checkout-step-one.html', { failOnStatusCode: false });
    cy.url().should('eq', Cypress.config('baseUrl') + '/');
    LoginPage.loginButton.should('be.visible');
  });

  it('TC-C031: /checkout-step-two.html without login → redirect to /', () => {
    cy.visit('/checkout-step-two.html', { failOnStatusCode: false });
    cy.url().should('eq', Cypress.config('baseUrl') + '/');
  });

  it('TC-C032: /checkout-complete.html without login → redirect to /', () => {
    cy.visit('/checkout-complete.html', { failOnStatusCode: false });
    cy.url().should('eq', Cypress.config('baseUrl') + '/');
  });
});

