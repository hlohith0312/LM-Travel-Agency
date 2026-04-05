import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa'

export default function StarRating({ rating = 0, max = 5, size = 'sm', showNumber = true, count }) {
  const full = Math.floor(rating)
  const half = rating % 1 >= 0.5
  const empty = max - full - (half ? 1 : 0)

  const sizeClass = { sm: 'text-sm', md: 'text-base', lg: 'text-lg' }[size] || 'text-sm'

  return (
    <span className="flex items-center gap-1">
      <span className={`flex items-center text-yellow-400 ${sizeClass}`}>
        {[...Array(full)].map((_, i) => <FaStar key={`f${i}`} />)}
        {half && <FaStarHalfAlt />}
        {[...Array(Math.max(0, empty))].map((_, i) => <FaRegStar key={`e${i}`} className="text-gray-300" />)}
      </span>
      {showNumber && (
        <span className="text-sm font-semibold text-gray-700">{Number(rating).toFixed(1)}</span>
      )}
      {count !== undefined && (
        <span className="text-xs text-gray-400">({count.toLocaleString('en-IN')})</span>
      )}
    </span>
  )
}
