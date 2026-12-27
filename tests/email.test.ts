import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderPasswordResetEmail } from '../server/emailTemplates/passwordReset';
import { renderVerifyEmail } from '../server/emailTemplates/verifyEmail';

const URL = 'https://play.example.com/?reset_password=abc123';

test('password reset email keeps image and footer slots empty when unset', () => {
  const mail = renderPasswordResetEmail({ resetUrl: URL, expiresMinutes: 30 });
  assert.equal(mail.subject, 'Reset your Ludo Royale password');
  assert.ok(mail.html.includes(URL));
  assert.ok(mail.text.includes(URL));
  assert.ok(mail.html.includes('30 minutes'));
  assert.ok(mail.text.includes('30 minutes'));
  // No broken image tags, and the initials tile takes the logo slot.
  assert.equal(mail.html.includes('<img'), false);
  assert.ok(mail.html.includes('>LR</td>'));
  assert.equal(mail.html.includes('mailto:'), false);
});

test('password reset email fills logo, hero, footer and support slots when set', () => {
  const mail = renderPasswordResetEmail({
    resetUrl: URL,
    expiresMinutes: 30,
    logoUrl: 'https://cdn.example.com/logo.png',
    heroImageUrl: 'https://cdn.example.com/hero.jpg',
    footerLine: 'Example Games Ltd, 1 High Street',
    supportEmail: 'help@example.com',
    brandName: 'Example Games'
  });
  assert.equal(mail.subject, 'Reset your Example Games password');
  assert.ok(mail.html.includes('src="https://cdn.example.com/logo.png"'));
  assert.ok(mail.html.includes('src="https://cdn.example.com/hero.jpg"'));
  assert.ok(mail.html.includes('Example Games Ltd, 1 High Street'));
  assert.ok(mail.html.includes('mailto:help@example.com'));
  assert.equal(mail.html.includes('>EG</td>'), false, 'the logo image replaces the initials tile');
  assert.ok(mail.text.includes('Example Games Ltd, 1 High Street'));
  assert.ok(mail.text.includes('help@example.com'));
  assert.ok(mail.text.includes('Reset your Example Games password'));
});

test('password reset email keeps only one slot image when the other is unset', () => {
  const logoOnly = renderPasswordResetEmail({ resetUrl: URL, expiresMinutes: 15, logoUrl: 'https://cdn.example.com/logo.png' });
  assert.ok(logoOnly.html.includes('src="https://cdn.example.com/logo.png"'));
  assert.equal(logoOnly.html.includes('hero.jpg'), false);
  assert.ok(logoOnly.html.includes('15 minutes'));

  const heroOnly = renderPasswordResetEmail({ resetUrl: URL, expiresMinutes: 30, heroImageUrl: 'https://cdn.example.com/hero.jpg' });
  assert.ok(heroOnly.html.includes('src="https://cdn.example.com/hero.jpg"'));
  assert.equal(heroOnly.html.includes('logo.png'), false);
  assert.ok(heroOnly.html.includes('>LR</td>'));
  assert.equal(heroOnly.html.includes('<a href="mailto:'), false);
});

test('password reset email escapes HTML in every slot', () => {
  const mail = renderPasswordResetEmail({
    resetUrl: 'https://play.example.com/?reset_password=abc&next="><script>alert(1)</script>',
    expiresMinutes: 30,
    logoUrl: 'https://cdn.example.com/logo.png?x=1&y=2',
    heroImageUrl: 'https://cdn.example.com/hero.jpg?a=1&b=2',
    footerLine: 'Acme <b>Ltd</b> & Co',
    supportEmail: 'help@example.com',
    brandName: 'Ludo <Royale>'
  });
  assert.equal(mail.html.includes('<script>alert(1)</script>'), false);
  assert.ok(mail.html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(mail.html.includes('https://cdn.example.com/logo.png?x=1&amp;y=2'));
  assert.ok(mail.html.includes('https://cdn.example.com/hero.jpg?a=1&amp;b=2'));
  assert.ok(mail.html.includes('Acme &lt;b&gt;Ltd&lt;/b&gt; &amp; Co'));
  assert.ok(mail.html.includes('Ludo &lt;Royale&gt;'));
  assert.ok(mail.text.includes('Reset your Ludo <Royale> password'));
});

const VERIFY_URL = 'https://play.example.com/?verify_email=abc123';

test('verification email keeps image and footer slots empty when unset', () => {
  const mail = renderVerifyEmail({ verifyUrl: VERIFY_URL, expiresHours: 24 });
  assert.equal(mail.subject, 'Verify your Ludo Royale email address');
  assert.ok(mail.html.includes(VERIFY_URL));
  assert.ok(mail.text.includes(VERIFY_URL));
  assert.ok(mail.html.includes('24 hours'));
  assert.ok(mail.text.includes('24 hours'));
  // No broken image tags, and the initials tile takes the logo slot.
  assert.equal(mail.html.includes('<img'), false);
  assert.ok(mail.html.includes('>LR</td>'));
  assert.equal(mail.html.includes('mailto:'), false);
});

test('verification email fills logo, hero, footer and support slots when set', () => {
  const mail = renderVerifyEmail({
    verifyUrl: VERIFY_URL,
    expiresHours: 24,
    logoUrl: 'https://cdn.example.com/logo.png',
    heroImageUrl: 'https://cdn.example.com/hero.jpg',
    footerLine: 'Example Games Ltd, 1 High Street',
    supportEmail: 'help@example.com',
    brandName: 'Example Games'
  });
  assert.equal(mail.subject, 'Verify your Example Games email address');
  assert.ok(mail.html.includes('src="https://cdn.example.com/logo.png"'));
  assert.ok(mail.html.includes('src="https://cdn.example.com/hero.jpg"'));
  assert.ok(mail.html.includes('Example Games Ltd, 1 High Street'));
  assert.ok(mail.html.includes('mailto:help@example.com'));
  assert.equal(mail.html.includes('>EG</td>'), false, 'the logo image replaces the initials tile');
  assert.ok(mail.text.includes('Verify your Example Games email address'));
  assert.ok(mail.text.includes('Example Games Ltd, 1 High Street'));
  assert.ok(mail.text.includes('help@example.com'));
});

test('verification email escapes HTML in every slot', () => {
  const mail = renderVerifyEmail({
    verifyUrl: 'https://play.example.com/?verify_email=abc&next="><script>alert(1)</script>',
    expiresHours: 24,
    logoUrl: 'https://cdn.example.com/logo.png?x=1&y=2',
    heroImageUrl: 'https://cdn.example.com/hero.jpg?a=1&b=2',
    footerLine: 'Acme <b>Ltd</b> & Co',
    supportEmail: 'help@example.com',
    brandName: 'Ludo <Royale>'
  });
  assert.equal(mail.html.includes('<script>alert(1)</script>'), false);
  assert.ok(mail.html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(mail.html.includes('https://cdn.example.com/logo.png?x=1&amp;y=2'));
  assert.ok(mail.html.includes('https://cdn.example.com/hero.jpg?a=1&amp;b=2'));
  assert.ok(mail.html.includes('Acme &lt;b&gt;Ltd&lt;/b&gt; &amp; Co'));
  assert.ok(mail.html.includes('Ludo &lt;Royale&gt;'));
  assert.ok(mail.text.includes('Verify your Ludo <Royale> email address'));
});
