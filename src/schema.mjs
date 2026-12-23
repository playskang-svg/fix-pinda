// 구조화 데이터(JSON-LD)
import { SITE } from './config.mjs';
import { isoDuration } from './util.mjs';

const ORG_ID = SITE.url + '/#org';
const SITE_ID = SITE.url + '/#website';

export const orgNode = () => ({
  '@type': 'Organization',
  '@id': ORG_ID,
  name: SITE.name,
  alternateName: SITE.fullName,
  url: SITE.url + '/',
  logo: { '@type': 'ImageObject', url: SITE.url + '/img/logo-512.png', width: 512, height: 512 },
  email: SITE.operator.email,
  parentOrganization: { '@type': 'Organization', name: SITE.operator.name },
});

export const websiteNode = () => ({
  '@type': 'WebSite',
  '@id': SITE_ID,
  url: SITE.url + '/',
  name: SITE.name,
  alternateName: SITE.fullName,
  inLanguage: 'ko-KR',
  publisher: { '@id': ORG_ID },
});

export const breadcrumb = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: SITE.url + it.path })),
});

export function guideGraph(g, ctx) {
  const url = `${SITE.url}/guide/${g.slug}`;
  const flowImg = `${SITE.url}/img/flow/${g.slug}.png`;
  const ogImg = `${SITE.url}/img/og/${g.slug}.png`;
  const howto = {
    '@type': 'HowTo',
    '@id': url + '#howto',
    name: g.h1,
    description: g.summary,
    image: { '@type': 'ImageObject', url: flowImg, width: 1200, height: 630 },
    totalTime: isoDuration(g.estimated_minutes),
    ...(g.material_cost_est != null ? { estimatedCost: { '@type': 'MonetaryAmount', currency: 'KRW', value: String(g.material_cost_est) } } : {}),
    supply: (g.materials || []).map((m) => ({ '@type': 'HowToSupply', name: m.spec ? `${m.name} (${m.spec})` : m.name })),
    tool: (g.tools || []).map((m) => ({ '@type': 'HowToTool', name: m.spec ? `${m.name} (${m.spec})` : m.name })),
    step: g.steps.map((s, i) => ({
      '@type': 'HowToStep', position: i + 1, name: s.name, text: s.text, url: `${url}#step-${i + 1}`,
    })),
  };
  const nodes = [
    {
      '@type': 'WebPage',
      '@id': url,
      url,
      name: ctx.title,
      description: ctx.description,
      inLanguage: 'ko-KR',
      isPartOf: { '@id': SITE_ID },
      primaryImageOfPage: { '@type': 'ImageObject', url: ogImg, width: 1200, height: 630 },
      datePublished: g._published,
      dateModified: g._updated,
      breadcrumb: { '@id': url + '#breadcrumb' },
      publisher: { '@id': ORG_ID },
      about: { '@id': url + '#howto' },
    },
    { ...breadcrumb(ctx.crumbs), '@id': url + '#breadcrumb' },
    howto,
  ];
  if (g.faq && g.faq.length) {
    nodes.push({
      '@type': 'FAQPage',
      '@id': url + '#faq',
      mainEntity: g.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': [orgNode(), websiteNode(), ...nodes] };
}

export function listGraph({ path, title, description, crumbs, guides }) {
  const url = SITE.url + path;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      orgNode(),
      websiteNode(),
      { '@type': 'CollectionPage', '@id': url, url, name: title, description, inLanguage: 'ko-KR', isPartOf: { '@id': SITE_ID }, breadcrumb: { '@id': url + '#breadcrumb' } },
      { ...breadcrumb(crumbs), '@id': url + '#breadcrumb' },
      {
        '@type': 'ItemList',
        itemListElement: guides.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE.url}/guide/${g.slug}`, name: g.h1 })),
      },
    ],
  };
}

export function homeGraph() {
  return { '@context': 'https://schema.org', '@graph': [orgNode(), websiteNode()] };
}

export function simpleGraph({ path, title, description, crumbs, type = 'WebPage' }) {
  const url = SITE.url + path;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      orgNode(),
      websiteNode(),
      { '@type': type, '@id': url, url, name: title, description, inLanguage: 'ko-KR', isPartOf: { '@id': SITE_ID }, breadcrumb: { '@id': url + '#breadcrumb' } },
      { ...breadcrumb(crumbs), '@id': url + '#breadcrumb' },
    ],
  };
}
