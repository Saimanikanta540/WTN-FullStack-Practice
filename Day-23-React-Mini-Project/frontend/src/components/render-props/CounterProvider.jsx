import { useState } from 'react'

const MIN_COUNT = 0
const MAX_COUNT = 10

function CounterProvider({ initialCount = 0, render }) {
  const safeInitial = Math.min(MAX_COUNT, Math.max(MIN_COUNT, initialCount))
  const [count, setCount] = useState(safeInitial)

  const increment = () => {
    setCount((previousCount) => Math.min(MAX_COUNT, previousCount + 1))
  }

  const decrement = () => {
    setCount((previousCount) => Math.max(MIN_COUNT, previousCount - 1))
  }

  const reset = () => {
    setCount(safeInitial)
  }

  return render({
    count,
    increment,
    decrement,
    reset,
    min: MIN_COUNT,
    max: MAX_COUNT,
    isAtMin: count <= MIN_COUNT,
    isAtMax: count >= MAX_COUNT,
  })
}

export default CounterProvider
