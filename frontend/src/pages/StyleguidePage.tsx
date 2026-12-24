import { useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from '../components/Button';
import { Drawer } from '../components/Drawer';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { Input } from '../components/Input';
import { ProductCard } from '../components/ProductCard';
import { SizePicker } from '../components/SizePicker';
import { Ticker } from '../components/Ticker';
import { Toast } from '../components/Toast';
import type { ToastTone } from '../components/Toast';

const colors = [
  { name: 'obsidian', hex: '#14100B', use: 'Text, dark sections' },
  { name: 'dune', hex: '#C9A46A', use: 'Sand, accents' },
  { name: 'gold', hex: '#D9B45B', use: 'Emblem, lines, hover — dark backgrounds only for text' },
  { name: 'deep-gold', hex: '#8A6424', use: 'Gold text on light backgrounds' },
  { name: 'ivory', hex: '#F6EFE2', use: 'Page background' },
  { name: 'ember', hex: '#7A3E1D', use: 'Shadows, sale' },
];

const spacingSteps = [1, 2, 3, 4, 6, 8, 12, 16];

function Section({
  id,
  title,
  children,
  dark = false,
}: {
  id: string;
  title: string;
  children: ReactNode;
  dark?: boolean;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`rounded-2xl border px-4 py-6 sm:px-6 ${
        dark ? 'border-gold/30 bg-obsidian text-ivory' : 'border-obsidian/10 bg-dune/10'
      }`}
    >
      <h2
        id={`${id}-heading`}
        className={`mb-5 font-display text-3xl font-semibold ${dark ? 'text-gold' : 'text-obsidian'}`}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

function StateLabel({ children }: { children: ReactNode }) {
  return <p className="label-caps mb-2 text-obsidian/70">{children}</p>;
}

export function StyleguidePage() {
  const [size, setSize] = useState<string | null>('M');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [toastTone, setToastTone] = useState<ToastTone>('info');
  const [toastMessage, setToastMessage] = useState('Added to your bag.');

  const showToast = (tone: ToastTone, message: string) => {
    setToastTone(tone);
    setToastMessage(message);
    setToastOpen(true);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <Ticker />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6">
        <header className="space-y-3">
          <p className="label-caps text-deep-gold">Catseren · The Golden Hour</p>
          <h1 className="font-display text-5xl font-semibold leading-none text-obsidian sm:text-6xl">
            Styleguide
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-obsidian/75">
            Design tokens and component states. Mobile first from 360px, keyboard accessible,
            reduced motion respected.
          </p>
        </header>

        <Section id="colors" title="Colors">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {colors.map((color) => (
              <li key={color.name} className="space-y-2">
                <div
                  className="h-20 rounded-xl border border-obsidian/15"
                  style={{ backgroundColor: color.hex }}
                />
                <p className="font-ui text-sm font-semibold text-obsidian">
                  {color.name}{' '}
                  <span className="font-normal text-obsidian/70">{color.hex}</span>
                </p>
                <p className="text-xs text-obsidian/75">{color.use}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 rounded-lg border border-ember/30 bg-ember/10 px-4 py-3 text-xs text-ember">
            Never use gold (#D9B45B) for text on ivory (#F6EFE2). Use deep-gold for text on light
            backgrounds; gold is fine on obsidian.
          </p>
        </Section>

        <Section id="typography" title="Typography">
          <div className="space-y-6">
            <div>
              <StateLabel>Display · Cormorant Garamond</StateLabel>
              <p className="font-display text-4xl font-semibold text-obsidian sm:text-5xl">
                Golden hour, woven for the heat.
              </p>
            </div>
            <div>
              <StateLabel>UI · Manrope</StateLabel>
              <p className="font-ui text-base text-obsidian">
                Clean labels and body copy for a calm luxury storefront.
              </p>
            </div>
            <div>
              <StateLabel>Small label · uppercase 0.3em</StateLabel>
              <p className="label-caps text-obsidian">Drop 001 · First Light</p>
            </div>
            <div className="overflow-hidden">
              <StateLabel>Hero wordmark · 17vw</StateLabel>
              <p className="font-display text-[17vw] font-semibold uppercase leading-[0.85] tracking-[0.08em] text-obsidian">
                Catseren
              </p>
            </div>
          </div>
        </Section>

        <Section id="spacing" title="Spacing · 4px scale">
          <ul className="space-y-3">
            {spacingSteps.map((step) => (
              <li key={step} className="flex items-center gap-4">
                <span className="label-caps w-16 shrink-0 text-obsidian/75">{step * 4}px</span>
                <span
                  className="h-3 rounded-full bg-dune"
                  style={{ width: `${step * 4}px` }}
                  aria-hidden="true"
                />
                <span className="font-ui text-xs text-obsidian/70">spacing-{step}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="buttons" title="Buttons">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <StateLabel>Variants</StateLabel>
              <div className="flex flex-wrap items-center gap-3">
                <Button>Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="link">Link button</Button>
              </div>
            </div>
            <div className="rounded-xl bg-obsidian p-4">
              <p className="label-caps mb-2 text-gold">On dark</p>
              <Button variant="dark">Shop the drop</Button>
            </div>
            <div>
              <StateLabel>Disabled</StateLabel>
              <div className="flex flex-wrap gap-3">
                <Button disabled>Primary disabled</Button>
                <Button variant="secondary" disabled>
                  Secondary disabled
                </Button>
              </div>
            </div>
            <div>
              <StateLabel>Loading</StateLabel>
              <Button loading>Adding to bag</Button>
            </div>
          </div>
        </Section>

        <Section id="inputs" title="Inputs">
          <div className="grid gap-6 sm:grid-cols-2">
            <Input label="Email address" placeholder="you@example.com" hint="We only email about your order." />
            <Input
              label="Email address"
              defaultValue="not-an-email"
              error="Enter a valid email address."
            />
            <Input label="Full name" defaultValue="Sol Rivera" disabled hint="Disabled state." />
            <Input label="Required field" required placeholder="Required" />
          </div>
        </Section>

        <Section id="product-card" title="Product cards">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <ProductCard
              product={{
                slug: 'women-tops-001',
                name: "Women's Tops #001",
                gender: 'women',
                category: 'tops',
                drop: '001-first-light',
                images: ['/styleguide-sample.svg'],
                min_price_minor: 45000,
              }}
            />
            <ProductCard
              product={{
                slug: 'women-dresses-011',
                name: "Women's Dresses #011",
                gender: 'women',
                category: 'dresses',
                drop: '001-first-light',
                images: [],
                min_price_minor: 89000,
              }}
            />
            <ProductCard
              product={{
                slug: 'men-outerwear-008',
                name: "Men's Outerwear #008",
                gender: 'men',
                category: 'outerwear',
                drop: '001-first-light',
                images: ['/missing-image.jpg'],
                min_price_minor: 125000,
              }}
            />
          </div>
          <p className="mt-4 text-xs text-obsidian/70">
            Cards are not links yet — the product page arrives in a later phase. Missing or broken
            images fall back to a sand gradient placeholder.
          </p>
        </Section>

        <Section id="size-picker" title="Size picker">
          <div className="flex flex-col gap-6 sm:flex-row sm:flex-wrap sm:items-start">
            <SizePicker
              label="Size"
              value={size}
              onChange={setSize}
              sizes={['XS', 'S', 'M', 'L', 'XL', 'ONE']}
            />
            <SizePicker
              label="Size with unavailable"
              value="S"
              onChange={() => undefined}
              sizes={[
                { value: 'XS', disabled: true },
                { value: 'S' },
                { value: 'M' },
                { value: 'L', disabled: true },
                { value: 'XL' },
              ]}
            />
          </div>
          <p className="mt-4 text-xs text-obsidian/70">
            Arrow keys move selection, Home/End jump to ends. Selected: {size ?? 'none'}.
          </p>
        </Section>

        <Section id="drawer" title="Drawer">
          <Button onClick={() => setDrawerOpen(true)}>Open drawer</Button>
          <p className="mt-3 text-xs text-obsidian/70">
            Esc closes, focus is trapped and restored, background scroll is locked.
          </p>
          <Drawer
            open={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            title="Your bag"
            footer={
              <Button className="w-full" variant="dark" onClick={() => setDrawerOpen(false)}>
                Continue shopping
              </Button>
            }
          >
            <p className="font-ui text-sm text-obsidian/80">
              Drawer content sits here. Use the close button or press Escape to dismiss.
            </p>
          </Drawer>
        </Section>

        <Section id="toast" title="Toast">
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => showToast('info', 'Added to your bag.')}>
              Info toast
            </Button>
            <Button variant="secondary" onClick={() => showToast('success', 'Order confirmed.')}>
              Success toast
            </Button>
            <Button variant="secondary" onClick={() => showToast('error', 'Payment was declined.')}>
              Error toast
            </Button>
          </div>
          <div className="mt-6 flex flex-col gap-3">
            <Toast open message="Added to your bag." tone="info" className="animate-none" />
            <Toast open message="Order confirmed." tone="success" className="animate-none" />
            <Toast open message="Payment was declined." tone="error" className="animate-none" />
          </div>
          <div className="fixed bottom-4 right-4 z-40">
            <Toast
              open={toastOpen}
              tone={toastTone}
              message={toastMessage}
              onDismiss={() => setToastOpen(false)}
            />
          </div>
        </Section>

        <Section id="ticker" title="Ticker" dark>
          <p className="mb-4 text-sm text-ivory/80">
            Shared marquee used for DROP 001 / FIRST LIGHT / WOVEN FOR THE HEAT. Includes a pause
            control and a static list when reduced motion is enabled.
          </p>
          <div className="overflow-hidden rounded-xl border border-gold/30">
            <Ticker className="border-0" />
          </div>
        </Section>

        <Section id="header-footer" title="Header and footer">
          <p className="mb-4 text-xs text-obsidian/70">
            Header and footer are shown around every page; the footer includes a slow dune line that
            stays static under reduced motion.
          </p>
          <div className="overflow-hidden rounded-xl border border-obsidian/15">
            <Header />
          </div>
        </Section>
      </main>
      <Footer />
    </div>
  );
}
