(() => {
  const isbnPattern = /^97[89]\d{10}$/
  const product = location.pathname.match(/^\/p\/books\/([^/]+)\/[^/]+\/?$/i)
  const legacyProduct = location.pathname.match(/^\/books\/([^/]+)(?:\/(97[89]\d{10}))?\/?$/i)
  const affiliate = location.pathname.match(/^\/a\/\d+\/(97[89]\d{10})\/?$/i)
  if (!product && !legacyProduct && !affiliate) return

  const searchAtCityLit = (query) => {
    location.replace('https://citylitbooks.com/browse/filter/t/' + encodeURIComponent(query) + '/k/keyword')
  }

  const findIsbn = (values) => values
    .map((value) => String(value ?? '').replace(/[\s-]/g, ''))
    .find((value) => isbnPattern.test(value))

  const params = new URLSearchParams(location.search)
  const urlIsbn = findIsbn([
    params.get('ean'), params.get('isbn'), params.get('isbn13'), affiliate?.[1],
    legacyProduct?.[2], legacyProduct?.[1], product && location.pathname.split('/').filter(Boolean).at(-1),
  ])
  if (urlIsbn) {
    searchAtCityLit(urlIsbn)
    return
  }

  function readBooks() {
    const items = []
    for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
      try {
        const parsed = JSON.parse(script.textContent)
        items.push(...[parsed].flat())
      } catch {
        // A malformed metadata block should not stop the lookup.
      }
    }
    const books = []
    for (let index = 0; index < items.length; index++) {
      const item = items[index]
      if (!item || typeof item !== 'object') continue
      for (const child of [item['@graph'], item.mainEntity]) {
        if (child) items.push(...[child].flat())
      }
      const types = [item['@type']].flat()
      if (types.some((type) => typeof type === 'string' && /(?:^|[\/#])(?:Book|Product)$/.test(type))) {
        books.push(item)
      }
    }
    return books
  }

  function findFromPage() {
    const books = readBooks()
    const book = books.find((item) => [item['@type']].flat().some(
      (type) => typeof type === 'string' && /(?:^|[\/#])Book$/.test(type),
    )) ?? books[0]
    const meta = (selector) => document.querySelector(selector)?.content
    const isbn = findIsbn([
      book?.isbn, book?.gtin13, book?.gtin,
      meta('meta[property="books:isbn"]'), meta('meta[property="book:isbn"]'),
    ])
    if (isbn) {
      searchAtCityLit(isbn)
      return
    }

    const authors = [book?.author].flat().map((author) => typeof author === 'string' ? author : author?.name)
    const socialTitle = meta('meta[property="og:title"]')
    const pageTitle = socialTitle || (/Bookshop\.org|a book by/i.test(document.title) ? document.title : "")
    const usefulPageTitle = typeof pageTitle === 'string'
      ? pageTitle.replace(/\s*(?:[|–—-]\s*Bookshop\.org(?:\s+US)?|\s+on\s+Bookshop\.org)\s*$/i, '').trim()
      : ''
    const byline = usefulPageTitle.match(/^(.+?)\s+a book by\s+(.+)$/i)
    const title = typeof book?.name === 'string' ? book.name : byline?.[1] || usefulPageTitle
    const author = authors.filter((name) => typeof name === 'string').join(' ') || byline?.[2]
    if (title && !/^Bookshop\.org\b/i.test(title)) {
      searchAtCityLit([title, author].filter(Boolean).join(' '))
      return
    }

    // Product links still carry a readable slug if page metadata is unavailable.
    const slug = product?.[1] || legacyProduct?.[1]
    if (slug) {
      try {
        const query = decodeURIComponent(slug).replace(/[-_]+/g, ' ').trim()
        if (query && /\p{L}/u.test(query)) searchAtCityLit(query)
      } catch {
        // Leave a malformed URL where the browser opened it.
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', findFromPage, { once: true })
  } else {
    findFromPage()
  }
})()
