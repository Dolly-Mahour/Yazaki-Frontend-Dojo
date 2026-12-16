import { useMemo } from 'react';
import { generateBarcodeBars } from '../utils/printBarcodes';

interface BarcodeGraphicProps {
  code: string;
  height?: number;
  className?: string;
}

export function BarcodeGraphic({
  code,
  height = 60,
  className,
}: BarcodeGraphicProps) {
  const { bars, totalWidth } = useMemo(() => {
    const generated = generateBarcodeBars(code);
    const last = generated[generated.length - 1];
    return {
      bars: generated,
      totalWidth: last ? last.x + last.w + 10 : 220,
    };
  }, [code]);

  return (
    <div className={className}>
      <svg
        width={totalWidth}
        height={height + 20}
        viewBox={`0 0 ${totalWidth} ${height + 20}`}
        className="mx-auto block h-auto w-full max-w-[280px]"
        role="img"
        aria-label={`Barcode ${code}`}
      >
        {bars.map((bar, idx) => (
          <rect
            key={`${bar.x}-${idx}`}
            x={bar.x}
            y={0}
            width={bar.w}
            height={height}
            fill="#0e1a35"
          />
        ))}
        <text
          x={totalWidth / 2}
          y={height + 15}
          textAnchor="middle"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          fontSize="11"
          fontWeight="600"
          fill="#0e1a35"
          letterSpacing="1.6"
        >
          {code}
        </text>
      </svg>
    </div>
  );
}
