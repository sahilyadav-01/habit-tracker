import { useState, useEffect } from 'react'

const commonHabits = [
  'Morning meditation',
  'Drink 8 glasses of water',
  '30 min walk',
  'Read 10 pages',
  'Journal 3 gratitudes',
  'Family dinner together',
  'Bedtime by 10pm',
  'No phone after 9pm',
  'Family game night',
  'Homework time',
  'Daily vitamins',
  'Stretch 5 min',
  'Floss teeth',
  'Plan tomorrow',
]

export default function HabitSuggestion({ onSelect, value = '', onChange = () => {} }) {
  const [query, setQuery] = useState(value)
  const [showSuggestions, setShowSuggestions] = useState(false)

  useEffect(() => {
    setQuery(value)
  }, [value])

  const filteredHabits = commonHabits
    .filter((habit) => habit.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 5)

  const handleInputChange = (e) => {
    const newQuery = e.target.value
    setQuery(newQuery)
    if (onChange) onChange(newQuery)
    setShowSuggestions(true)
  }

  const handleSelect = (habit) => {
    const trimmed = habit.trim()
    if (!trimmed) return
    onSelect(trimmed)
    setQuery('')
    if (onChange) onChange('')
    setShowSuggestions(false)
  }

  return (
    <div className="relative">
      <input
        onFocus={() => setShowSuggestions(true)}
        onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
        placeholder="Type new habit or select suggestion..."
        value={query}
        onChange={handleInputChange}
        className="w-full p-4 pr-12 border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-2xl focus:ring-4 focus:ring-blue-200 dark:focus:ring-blue-900/50 focus:border-blue-400 focus:outline-none transition-all font-medium text-base sm:text-lg shadow-inner placeholder:text-gray-400 dark:placeholder:text-gray-500"
        onKeyDown={(e) => {
          if (e.key === 'Enter' && query.trim() && onSelect) {
            e.preventDefault()
            handleSelect(query)
          } else if (e.key === 'Escape') {
            setShowSuggestions(false)
          }
        }}
      />
      {showSuggestions && query && filteredHabits.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white/95 dark:bg-slate-800/95 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-200 dark:border-slate-700 z-20 max-h-60 overflow-auto">
          {filteredHabits.map((habit, index) => (
            <button
              key={index}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault()
                handleSelect(habit)
              }}
              className="w-full text-left p-3.5 hover:bg-blue-50 dark:hover:bg-slate-700 text-gray-800 dark:text-gray-100 rounded-xl transition-all duration-150 text-base font-medium border-b border-gray-100 dark:border-slate-700/60 last:border-b-0"
            >
              {habit}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
