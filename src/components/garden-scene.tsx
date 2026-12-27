export function BotanicalBranch({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 280 520" fill="none" aria-hidden="true">
      <path d="M140 510C125 380 195 210 129 8" stroke="currentColor" strokeWidth="4" />
      {Array.from({ length: 10 }, (_, i) => {
        const y = 55 + i * 40;
        const x = 140 + Math.sin(i / 2) * 22;
        return (
          <g key={i}>
            <path
              d={`M${x} ${y + 38} Q${x - 95} ${y + 18} ${x - 105 + i * 3} ${y - 35} Q${x - 40} ${y - 38} ${x} ${y + 38}`}
              fill="currentColor"
              opacity={0.58 + i * 0.035}
            />
            <path
              d={`M${x} ${y + 48} Q${x + 95} ${y + 25} ${x + 103 - i * 3} ${y - 22} Q${x + 41} ${y - 22} ${x} ${y + 48}`}
              fill="currentColor"
              opacity={0.48 + i * 0.04}
            />
            <path
              d={`M${x - 87 + i * 3} ${y - 24}L${x} ${y + 38}M${x + 89 - i * 3} ${y - 10}L${x} ${y + 48}`}
              stroke="#d6deb9"
              strokeWidth=".7"
              opacity=".4"
            />
          </g>
        );
      })}
    </svg>
  );
}
