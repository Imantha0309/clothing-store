import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from './App';

describe('Styleguide page', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/styleguide');
  });

  afterEach(() => {
    window.history.pushState({}, '', '/');
  });

  it('renders every component section', () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'Styleguide' })).toBeInTheDocument();
    for (const heading of [
      'Colors',
      'Typography',
      'Spacing · 4px scale',
      'Buttons',
      'Inputs',
      'Product cards',
      'Size picker',
      'Drawer',
      'Toast',
      'Ticker',
      'Header and footer',
    ]) {
      expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument();
    }

    expect(screen.getByText(/Never use gold \(#D9B45B\) for text on ivory/)).toBeInTheDocument();
    expect(screen.getAllByRole('radio').length).toBeGreaterThan(0);
    expect(screen.getAllByTestId('product-card-placeholder').length).toBeGreaterThanOrEqual(1);
  });

  it('supports keyboard selection in the size picker', () => {
    render(<App />);

    const group = screen.getAllByRole('radiogroup')[0];
    const medium = within(group).getByRole('radio', { name: 'M' });
    expect(medium).toHaveAttribute('aria-checked', 'true');

    medium.focus();
    fireEvent.keyDown(medium, { key: 'ArrowRight' });

    const large = within(group).getByRole('radio', { name: 'L' });
    expect(large).toHaveAttribute('aria-checked', 'true');
    expect(large).toHaveFocus();
  });

  it('opens the drawer, traps focus, and closes with Escape', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Open drawer' }));

    const dialog = screen.getByRole('dialog', { name: 'Your bag' });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Close' })).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: 'Your bag' })).not.toBeInTheDocument();
  });

  it('shows a toast when triggered', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Error toast' }));

    const alerts = screen.getAllByRole('alert');
    expect(alerts.some((node) => node.textContent?.includes('Payment was declined.'))).toBe(true);
  });
});
