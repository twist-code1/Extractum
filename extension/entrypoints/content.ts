import { Readability } from '@mozilla/readability';

function extractArticle(): string | null {
  const docClone = document.cloneNode(true) as Document;

  const preCleanSelectors = [
    'figure', 'figcaption', 'aside', 'sup.reference',
    '.infobox', '.thumb', '.hatnote', '.navbox', '.catlinks',
    '.reflist', '.references', '.mw-references-wrap', '.mw-editsection',
    '[role="note"]', '.gallery', '.sistersitebox'
  ];
  docClone.querySelectorAll(preCleanSelectors.join(',')).forEach((el) => el.remove());

  const article = new Readability(docClone, { charThreshold: 300 }).parse();
  if (!article?.textContent) return null;

  return article.textContent
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\n\s*↑[\s\S]*$/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n\n')
    .trim();
}

export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_idle',

  main() {
    browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (message.action === 'PARSE_CURRENT_PAGE') {
        const cleanText = extractArticle();
        sendResponse({
          ok: Boolean(cleanText),
          payload: {
            text: cleanText,
            url: window.location.href,
            title: document.title,
          },
        });
      }
    });
  },
});