# Engineering standards and ethics

## Quality
- Definition of done: works, tested, lint and types clean, errors and empty and loading states handled, keyboard usable.
- Branch per feature, small commits (`feat:`, `fix:`, `test:`).
- CI runs Pint, Larastan, Pest, ESLint, tsc, Vitest, build.
- Tests that must exist: two buyers for the last item, tampered price, repeated webhook, user reading another user's order, admin routes as a customer.

## Security
- FormRequest validation, policies for ownership, rate limits on auth and checkout.
- Strict CORS, security headers, hashed passwords, dependency audits (`composer audit`, `npm audit`).
- No personal data or tokens in logs.
- Upload validation by type and size.

## Privacy and fairness
- Collect only what is needed. Publish a privacy notice (in Mexico, check the federal data protection law).
- Users can see, correct and delete their data.
- No tracking cookies before consent where required.
- No fake countdowns, fake "only 1 left", fake reviews, pre-ticked extras or hidden fees.
- Show total price, shipping and return terms before payment.

## Accessibility
- WCAG 2.2 AA: contrast, focus visible, alt text, labels, pause control for moving content.

## Working with AI
- Read every diff. You are responsible for the code.
- Check new packages exist and are maintained before installing.
