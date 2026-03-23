// @author Nishitha Thatha Anil
import { useTheme } from '../../../context/ThemeContext';

/**
 * SectionCard
 * Renders the standard `${colors.card} rounded-2xl p-6` container with
 * an optional h3 title. Extracts the repeated info/summary card pattern
 * from all view files.
 *
 * @param {{ title?: string, children: React.ReactNode, className?: string }} props
 */
const SectionCard = ({ title, children, className = '' }) => {
  const { colors } = useTheme();
  return (
    <div className={`${colors.card} rounded-2xl p-6 ${className}`}>
      {title && <h3 className={`text-lg font-semibold ${colors.textPrimary} mb-4`}>{title}</h3>}
      {children}
    </div>
  );
};

export default SectionCard;
