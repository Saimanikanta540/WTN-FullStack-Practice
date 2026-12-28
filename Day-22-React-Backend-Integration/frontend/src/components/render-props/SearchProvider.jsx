import { useState } from 'react'

function SearchProvider({ items, matchFn, render }) {
  const [searchQuery, setSearchQuery] = useState('')

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const filteredItems =
    normalizedQuery === ''
      ? items
      : items.filter((item) => matchFn(item, normalizedQuery))

  const clearSearch = () => {
    setSearchQuery('')
  }

  return render({
    searchQuery,
    setSearchQuery,
    filteredItems,
    clearSearch,
  })
}

export default SearchProvider
