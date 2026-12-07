import { validEmail, validProjectId } from './checkout-service.js';
import { describe, expect, it } from 'vitest';

describe('checkout input validation', () => {
  it('accepts supported project IDs and rejects unknown products', () => {
    expect(validProjectId('christmas-1')).toBe(true);
    expect(validProjectId('christmas-4')).toBe(false);
    expect(validProjectId({ project: 'christmas-1' })).toBe(false);
  });

  it('accepts ordinary email addresses and rejects malformed or oversized input', () => {
    expect(validEmail('buyer@example.com')).toBe(true);
    expect(validEmail('not-an-email')).toBe(false);
    expect(validEmail('x'.repeat(250) + '@example.com')).toBe(false);
  });
});
