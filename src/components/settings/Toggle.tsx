export function Toggle({
  on,
  onToggle,
  label,
  disabled = false,
}: {
  on: boolean
  onToggle: () => void
  label: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full border-none transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
        on ? 'bg-(--blue-600)' : 'bg-(--app-ink3)/50'
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-[3px] size-[18px] rounded-full bg-white shadow-sm transition-[left] ${
          on ? 'left-[23px]' : 'left-[3px]'
        }`}
      />
    </button>
  )
}
