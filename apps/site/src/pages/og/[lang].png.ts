import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { LANGS, type Lang } from '@dns-rights/shared';
import { Resvg } from '@resvg/resvg-js';
import type { APIRoute } from 'astro';
import satori from 'satori';
import { t } from '../../i18n';

/** Social preview card per language, rendered once at build time (1200×630 PNG). */
export function getStaticPaths() {
  return LANGS.map((lang) => ({ params: { lang } }));
}

const require = createRequire(import.meta.url);
const font = (weight: 400 | 800) =>
  readFile(require.resolve(`@fontsource/inter/files/inter-latin-${weight}-normal.woff`));

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({
  type,
  props: { style, children },
});

export const GET: APIRoute = async ({ params }) => {
  const d = t(params.lang as Lang);
  const ink = '#1b2a4a';
  const row = (name: string, value: string) =>
    h('div', { display: 'flex', width: 1056, height: 50, alignItems: 'center', fontSize: 36 }, [
      h('div', { fontWeight: 800 }, name),
      h('div', {
        flexGrow: 1,
        height: 5,
        borderBottom: `5px dotted ${ink}`,
        margin: '14px 18px 0',
      }),
      h('div', { color: '#b3261e', fontWeight: 800 }, `× ${value}`),
    ]);

  const svg = await satori(
    h(
      'div',
      {
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        padding: '56px 72px',
        background: '#ffd84d',
        color: ink,
        fontFamily: 'Inter',
      },
      [
        h('div', { fontSize: 30, fontWeight: 800, marginBottom: 36 }, d.meta.siteName),
        h(
          'div',
          {
            display: 'flex',
            width: 1056,
            fontSize: 58,
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: -1.5,
          },
          d.hero.title,
        ),
        h(
          'div',
          { display: 'flex', flexDirection: 'column', position: 'absolute', left: 72, bottom: 52 },
          [
            h('div', { fontSize: 26 }, d.hero.lookupCaption),
            ...d.hero.lookupRows.map((r) => row(r.name, r.result)),
          ],
        ),
      ],
    ) as never,
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Inter', data: await font(400), weight: 400, style: 'normal' },
        { name: 'Inter', data: await font(800), weight: 800, style: 'normal' },
      ],
    },
  );
  const png = new Resvg(svg).render().asPng();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
