/**
 * Centralized Indian Rupee (INR / ₹) and Date Formatters
 * Uses standard Intl.NumberFormat with 'en-IN' locale
 */

export const formatINR = (amount, options = {}) => {
  const num = typeof amount === 'string' ? parseFloat(amount.replace(/[^0-9.-]+/g, '')) : Number(amount);
  if (isNaN(num)) return '₹0';

  const { maximumFractionDigits = 0, minimumFractionDigits = 0 } = options;

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits,
    minimumFractionDigits,
  }).format(num);
};

/**
 * Compact Indian Rupee format for charts and small badges (e.g. ₹10K, ₹25K, ₹1.5L, ₹1.2Cr)
 */
export const formatINRCompact = (amount) => {
  const num = typeof amount === 'string' ? parseFloat(amount.replace(/[^0-9.-]+/g, '')) : Number(amount);
  if (isNaN(num) || num === 0) return '₹0';

  if (Math.abs(num) >= 10000000) {
    return `₹${(num / 10000000).toFixed(1).replace(/\.0$/, '')}Cr`;
  }
  if (Math.abs(num) >= 100000) {
    return `₹${(num / 100000).toFixed(1).replace(/\.0$/, '')}L`;
  }
  if (Math.abs(num) >= 1000) {
    return `₹${(num / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }

  return formatINR(num);
};

/**
 * Standard date formatter
 */
export const formatDate = (dateString, options = {}) => {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      ...options
    });
  } catch {
    return dateString;
  }
};


/**
 * Formats complex IDs (such as UUIDs) into clean visual IDs like renter-1, car-owner-1, car-1, booking-1.
 * @param {string|object} idOrItem - Raw ID string or object containing id and accountType
 * @param {string} [type] - Entity type: 'renter', 'car-owner', 'car', 'booking', 'document', 'payment'
 * @param {number} [index] - Optional list index (0-based) to form sequential IDs like renter-1
 */
export const formatVisualId = (idOrItem, type = '', index = null) => {
  if (!idOrItem) return '';
  
  let rawId = typeof idOrItem === 'object' ? idOrItem.id : idOrItem;
  if (!rawId) return '';
  
  const strId = String(rawId).trim();
  
  // Determine prefix type if object passed with accountType
  let prefix = type;
  if (!prefix && typeof idOrItem === 'object') {
    if (idOrItem.accountType === 'host' || idOrItem.role === 'host') {
      prefix = 'car-owner';
    } else if (idOrItem.accountType === 'renter' || idOrItem.role === 'user' || idOrItem.role === 'renter') {
      prefix = 'renter';
    }
  }

  // If already in visual format (e.g. renter-1, bk-1001, car-1), return as is
  if (/^(renter|car-owner|owner|car|booking|bk|doc|txn|pay|usr|hst)-\d+$/i.test(strId)) {
    return strId;
  }

  // If index is provided, build type-1, type-2
  if (typeof index === 'number' && index >= 0) {
    const pfx = prefix || 'id';
    return `${pfx}-${index + 1}`;
  }

  // Otherwise, if strId is UUID or long string, generate a deterministic short integer hash
  const isUUID = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(strId);
  if (isUUID || strId.length > 20) {
    let hash = 0;
    for (let i = 0; i < strId.length; i++) {
      hash = ((hash << 5) - hash) + strId.charCodeAt(i);
      hash |= 0;
    }
    const shortNum = Math.abs(hash % 999) + 1;
    const pfx = prefix || 'id';
    return `${pfx}-${shortNum}`;
  }

  return strId;
};

export default {
  formatINR,
  formatINRCompact,
  formatDate,
  formatVisualId
};

