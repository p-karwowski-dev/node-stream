export interface VolumeBarsIconProps {
  readonly className?: string;
}

const bars: readonly { readonly x: number; readonly height: number }[] = [
  { x: 3, height: 6 },
  { x: 8.5, height: 10 },
  { x: 14, height: 14 },
  { x: 19.5, height: 18 },
];

export function VolumeBarsIcon({ className }: VolumeBarsIconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {bars.map((bar) => (
        <rect key={bar.x} x={bar.x} y={21 - bar.height} width={2.5} height={bar.height} rx={1.25} />
      ))}
    </svg>
  );
}
