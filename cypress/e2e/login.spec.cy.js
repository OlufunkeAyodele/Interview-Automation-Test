
import LoginPage    from '../pages/LoginPage';
import InventoryPage from '../pages/InventoryPage';

describe('Login Tests — SauceDemo', () => {
  beforeEach(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
    LoginPage.visit();
  });

  context('1. Login Page — UI & Elements', () => {
    it('TC-L001: should display all login page elements', () => {
      LoginPage.logo.should('be.visible').and('contain', 'Swag Labs');
      LoginPage.usernameInput.should('be.visible');
      LoginPage.passwordInput.should('be.visible');
      LoginPage.loginButton.should('be.visible');
    });

    it('TC-L002: login button should have value "Login"', () => {
      LoginPage.loginButton.should('have.value', 'Login');
    });

    it('TC-L003: username and password placeholders should be correct', () => {
      LoginPage.usernameInput.should('have.attr', 'placeholder', 'Username');
      LoginPage.passwordInput.should('have.attr', 'placeholder', 'Password');
    });

    it('TC-L004: password field must be masked (type="password")', () => {
      LoginPage.passwordInput.should('have.attr', 'type', 'password');
    });

    it('TC-L005: page should display accepted usernames hint', () => {
      LoginPage.loginCredentials.should('be.visible');
    });

    it('TC-L006: page title should be "Swag Labs"', () => {
      cy.title().should('eq', 'Swag Labs');
    });
  });

  context('2. Valid Login Scenarios', () => {
    it('TC-L007: standard_user — should login and land on inventory', () => {
      cy.login('standard_user', 'secret_sauce');
      InventoryPage.assertOnInventoryPage();
    });

    it('TC-L008: standard_user — URL should change to /inventory.html', () => {
      cy.login('standard_user', 'secret_sauce');
      cy.url().should('include', '/inventory.html');
    });

    it('TC-L009: problem_user — should login successfully', () => {
      cy.login('problem_user', 'secret_sauce');
      cy.url().should('include', '/inventory.html');
    });

    it('TC-L010: error_user — should login successfully', () => {
      cy.login('error_user', 'secret_sauce');
      cy.url().should('include', '/inventory.html');
    });

    it('TC-L011: visual_user — should login successfully', () => {
      cy.login('visual_user', 'secret_sauce');
      cy.url().should('include', '/inventory.html');
    });

    it('TC-L012: performance_glitch_user — should login (allows extra time)', () => {
      LoginPage.enterUsername('performance_glitch_user');
      LoginPage.enterPassword('secret_sauce');
      LoginPage.clickLogin();
      cy.url({ timeout: 10000 }).should('include', '/inventory.html');
    });

    it('TC-L013: session should persist on page refresh after login', () => {
      cy.login('standard_user', 'secret_sauce');
      cy.reload();
      InventoryPage.assertOnInventoryPage();
    });
  });

  context('3. Invalid Login — Credential Errors', () => {
    it('TC-L014: locked_out_user — should show locked-out error', () => {
      cy.login('locked_out_user', 'secret_sauce');
      LoginPage.assertErrorContains('Sorry, this user has been locked out');
    });

    it('TC-L015: wrong password — should show mismatch error', () => {
      cy.login('standard_user', 'wrong_password');
      LoginPage.assertErrorContains('Username and password do not match');
    });

    it('TC-L016: wrong username — should show mismatch error', () => {
      cy.login('invalid_user', 'secret_sauce');
      LoginPage.assertErrorContains('Username and password do not match');
    });

    it('TC-L017: empty both fields — should require username first', () => {
      LoginPage.clickLogin();
      LoginPage.assertErrorContains('Username is required');
    });

    it('TC-L018: empty username only — should require username', () => {
      LoginPage.enterPassword('secret_sauce');
      LoginPage.clickLogin();
      LoginPage.assertErrorContains('Username is required');
    });

    it('TC-L019: empty password only — should require password', () => {
      LoginPage.enterUsername('standard_user');
      LoginPage.clickLogin();
      LoginPage.assertErrorContains('Password is required');
    });

    it('TC-L020: failed login — URL must remain on login page', () => {
      cy.login('wrong_user', 'wrong_pass');
      cy.url().should('eq', Cypress.config('baseUrl') + '/');
    });
  });

  context('4. Input Boundary & Negative Tests', () => {
    it('TC-L021: UPPERCASE username — should fail (case-sensitive)', () => {
      cy.login('STANDARD_USER', 'secret_sauce');
      LoginPage.assertErrorContains('Username and password do not match');
    });

    it('TC-L022: username with leading/trailing spaces — should fail', () => {
      cy.login(' standard_user ', 'secret_sauce');
      LoginPage.assertErrorContains('Username and password do not match');
    });

    it('TC-L023: numeric-only username — should fail', () => {
      cy.login('123456', 'secret_sauce');
      LoginPage.assertErrorContains('Username and password do not match');
    });

    it('TC-L024: very long username (80 chars) — should fail gracefully', () => {
      cy.login('a'.repeat(80), 'secret_sauce');
      LoginPage.assertErrorContains('Username and password do not match');
    });

    it('TC-L025: very long password (80 chars) — should fail gracefully', () => {
      cy.login('standard_user', 'p'.repeat(80));
      LoginPage.assertErrorContains('Username and password do not match');
    });

    it('TC-L026: special characters only — should fail gracefully', () => {
      cy.login('!@#$%^&*()', '!@#$%^&*()');
      LoginPage.errorMessage.should('be.visible');
    });
  });

  context('5. Security Tests', () => {
    it("TC-L027: SQL injection in username — should fail gracefully, not bypass auth", () => {
      cy.login("' OR '1'='1", "' OR '1'='1");
      LoginPage.assertErrorContains('Username and password do not match');
      cy.url().should('not.include', '/inventory.html');
    });

    it('TC-L028: XSS script tag in username — should not execute JS', () => {
      cy.on('window:alert', cy.stub().as('alertStub'));
      LoginPage.enterUsername('<script>alert("xss")</script>');
      LoginPage.enterPassword('secret_sauce');
      LoginPage.clickLogin();
      cy.get('@alertStub').should('not.have.been.called');
      LoginPage.errorMessage.should('be.visible');
    });

    it('TC-L029: XSS via password field — should not execute JS', () => {
      cy.on('window:alert', cy.stub().as('alertStub'));
      LoginPage.enterUsername('standard_user');
      LoginPage.enterPassword('<img src=x onerror=alert(1)>');
      LoginPage.clickLogin();
      cy.get('@alertStub').should('not.have.been.called');
    });

    it('TC-L030: URL manipulation — visiting /inventory.html without login redirects to /', () => {
      cy.visit('/inventory.html', { failOnStatusCode: false });
      cy.url().should('eq', Cypress.config('baseUrl') + '/');
    });

    it('TC-L031: URL manipulation — visiting /cart.html without login redirects to /', () => {
      cy.visit('/cart.html', { failOnStatusCode: false });
      cy.url().should('eq', Cypress.config('baseUrl') + '/');
    });

    it('TC-L032: URL manipulation — visiting /checkout-step-one.html without login redirects to /', () => {
      cy.visit('/checkout-step-one.html', { failOnStatusCode: false });
      cy.url().should('eq', Cypress.config('baseUrl') + '/');
    });
  });

  context('6. Error Message Behaviour', () => {
    it('TC-L033: error message should have an X dismiss button', () => {
      cy.login('wrong_user', 'wrong_pass');
      LoginPage.errorDismiss.should('be.visible');
    });

    it('TC-L034: clicking X on error message should dismiss it', () => {
      cy.login('wrong_user', 'wrong_pass');
      LoginPage.errorMessage.should('be.visible');
      LoginPage.dismissError();
      LoginPage.errorMessage.should('not.exist');
    });

    it('TC-L035: error icon should appear on username input after failure', () => {
      cy.login('wrong_user', 'wrong_pass');
      LoginPage.usernameInput.should('have.class', 'error');
    });

    it('TC-L036: error icon should appear on password input after failure', () => {
      cy.login('wrong_user', 'wrong_pass');
      LoginPage.passwordInput.should('have.class', 'error');
    });

    it('TC-L037: error message for locked user is distinct from wrong-credential message', () => {
      cy.login('locked_out_user', 'secret_sauce');
      LoginPage.errorMessage.invoke('text').then(lockedMsg => {
        cy.login('invalid_user', 'secret_sauce');
        LoginPage.errorMessage.invoke('text').then(wrongMsg => {
          expect(lockedMsg).to.not.equal(wrongMsg);
        });
      });
    });
  });

  context('7. Keyboard & Accessibility', () => {
    it('TC-L038: pressing Enter on password field should submit the form', () => {
      LoginPage.enterUsername('standard_user');
      LoginPage.passwordInput.type('secret_sauce{enter}');
      cy.url().should('include', '/inventory.html');
    });

    it('TC-L039: username and password inputs must both be keyboard-focusable', () => {
      LoginPage.usernameInput.focus();
      cy.focused().should('have.attr', 'data-test', 'username');

      LoginPage.passwordInput.focus();
      cy.focused().should('have.attr', 'data-test', 'password');
    });

    it('TC-L040: username and password inputs should have data-test attributes', () => {
      cy.get('[data-test="username"]').should('exist');
      cy.get('[data-test="password"]').should('exist');
      cy.get('[data-test="login-button"]').should('exist');
    });
  });

  context('8. Session & Logout', () => {
    it('TC-L041: user should be able to logout via burger menu', () => {
      cy.login('standard_user', 'secret_sauce');
      cy.logout();
      cy.url().should('eq', Cypress.config('baseUrl') + '/');
      LoginPage.loginButton.should('be.visible');
    });

    it('TC-L042: after logout, browser back should NOT grant access to inventory', () => {
      cy.login('standard_user', 'secret_sauce');
      cy.url().should('include', '/inventory.html');
      cy.logout();
      cy.go('back');
      cy.url().should('not.include', '/inventory.html');
    });

    it('TC-L043: cookies should be cleared after logout', () => {
      cy.login('standard_user', 'secret_sauce');
      cy.logout();
      cy.getCookies().then(cookies => {
        const sessionCookie = cookies.find(c => c.name === 'session-username');
        expect(sessionCookie).to.be.undefined;
      });
    });

    it('TC-L044: login form should be pre-cleared after logout (no autofill from previous session)', () => {
      cy.login('standard_user', 'secret_sauce');
      cy.logout();
      LoginPage.usernameInput.should('have.value', '');
      LoginPage.passwordInput.should('have.value', '');
    });
  });
});

