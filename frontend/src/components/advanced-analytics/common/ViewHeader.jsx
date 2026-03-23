// @author Nishitha Thatha Anil
import { useTheme } from '../../../context/ThemeContext';

/**
 * ViewHeader
 * Renders the standard h1 + optional subtitle paragraph used at the
 * top of every analytics view. Extracted from the copy-pasted pattern
 * in all 33 view files.
 *
 * @param {{ title: string, subtitle?: string }} props
 */
const ViewHeader = ({ title, subtitle }) => {
  const { colors } = useTheme();
  return (
    <div>
      <h1 className={`text-3xl font-bold ${colors.textPrimary} mb-2`}>{title}</h1>
      {subtitle && <p className={colors.textSecondary}>{subtitle}</p>}
    </div>
  );
};

export default ViewHeader;
