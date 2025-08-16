// Utility to fetch book information from Open Library API using ISBN
export interface BookInfo {
  title: string
  author: string
  publisher?: string
  publishedYear?: number
  description?: string
  coverImage?: string
  isbn: string
}

export async function fetchBookByISBN(isbn: string): Promise<BookInfo | null> {
  try {
    // Clean ISBN (remove hyphens and spaces)
    const cleanISBN = isbn.replace(/[-\s]/g, "")

    // Try Open Library API first
    const response = await fetch(`https://openlibrary.org/api/books?bibkeys=ISBN:${cleanISBN}&format=json&jscmd=data`)
    const data = await response.json()

    const bookKey = `ISBN:${cleanISBN}`
    if (data[bookKey]) {
      const book = data[bookKey]
      return {
        isbn: cleanISBN,
        title: book.title || "Unknown Title",
        author: book.authors?.[0]?.name || "Unknown Author",
        publisher: book.publishers?.[0]?.name,
        publishedYear: book.publish_date ? Number.parseInt(book.publish_date) : undefined,
        description: book.notes || book.subtitle,
        coverImage: book.cover?.large || book.cover?.medium || book.cover?.small,
      }
    }

    return null
  } catch (error) {
    console.error("Error fetching book info:", error)
    return null
  }
}
