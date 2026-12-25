import { useEffect } from 'react';

type Props = {
  title: string;
  description?: string;
  jsonLd?: Record<string, unknown>;
};

function upsertMeta(name: string, content: string) {
  let el = document.head.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('name', name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function PageMeta({ title, description, jsonLd }: Props) {
  useEffect(() => {
    const full = title.includes('Catseren') ? title : `${title} | Catseren`;
    document.title = full;
    if (description) upsertMeta('description', description);
  }, [title, description]);

  useEffect(() => {
    if (!jsonLd) return;
    const id = 'page-jsonld';
    let script = document.getElementById(id) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = id;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.text = JSON.stringify(jsonLd);
    return () => {
      script?.remove();
    };
  }, [jsonLd]);

  return null;
}
