// @author Nishitha Thatha Anil
import { useTheme } from '../../../context/ThemeContext';

/**
 * InsightStrip
 * Renders a horizontal strip of labelled insight items below a chart.
 * Extracted from the identical local component defined in every view file.
 *
 * @param {{ items: Array<{ icon, label, value, signal? }> }} props
 *   signal: 'positive' | 'negative' | 'neutral' | 'info' (default)
 */
const InsightStrip = ({ items }) => {
  const { isDark } = useTheme();
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-2">
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-1.5 min-w-0">
          <span className="text-base leading-none flex-shrink-0">{item.icon}</span>
          <span
            className={`text-xs font-medium flex-shrink-0 ${
              item.signal === 'positive'
                ? isDark
                  ? 'text-emerald-400'
                  : 'text-emerald-600'
                : item.signal === 'negative'
                  ? isDark
                    ? 'text-rose-400'
                    : 'text-rose-500'
                  : item.signal === 'neutral'
                    ? isDark
                      ? 'text-amber-400'
                      : 'text-amber-600'
                    : isDark
                      ? 'text-slate-300'
                      : 'text-slate-600'
            }`}
          >
            {item.label}
          </span>
          <span className={`text-xs truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
};

export default InsightStrip;
