/**
 * Domain Enumerations and Constants
 * CIO IT Executive Dashboard
 *
 * Enumeration constants used across the dashboard for
 * consistent data representation and validation.
 */

// ---- RAG Status ----
export const RAG_STATUS = Object.freeze({
  GREEN: 'Green',
  AMBER: 'Amber',
  RED: 'Red',
});

export const RAG_STATUS_VALUES = Object.freeze(
  Object.values(RAG_STATUS)
);

// ---- Trend Directions ----
export const TREND = Object.freeze({
  IMPROVING: 'improving',
  STABLE: 'stable',
  DECLINING: 'declining',
});

export const TREND_VALUES = Object.freeze(
  Object.values(TREND)
);

// ---- Workforce Types ----
export const WORKFORCE_TYPE = Object.freeze({
  FTE: 'Full-Time Employees',
  CONTRACTOR: 'Contractors',
  MANAGED_SERVICES: 'Managed Services',
  CONSULTANT: 'Consultants',
});

export const WORKFORCE_TYPE_VALUES = Object.freeze(
  Object.values(WORKFORCE_TYPE)
);

// ---- Workforce Locations ----
export const WORKFORCE_LOCATION = Object.freeze({
  ONSHORE: 'Onshore',
  OFFSHORE: 'Offshore',
  NEARSHORE: 'Nearshore',
});

export const WORKFORCE_LOCATION_VALUES = Object.freeze(
  Object.values(WORKFORCE_LOCATION)
);

// ---- Procurement Categories ----
export const PROCUREMENT_CATEGORY = Object.freeze({
  HARDWARE: 'Hardware',
  CLOUD_SERVICES: 'Cloud Services',
  SECURITY: 'Security',
  DATA_SERVICES: 'Data Services',
  NETWORKING: 'Networking',
  SOFTWARE_DEVELOPMENT: 'Software Development',
  MANAGED_SERVICES: 'Managed Services',
  PRINT_IMAGING: 'Print & Imaging',
  STAFF_AUGMENTATION: 'Staff Augmentation',
  SUSTAINABILITY: 'Sustainability',
});

export const PROCUREMENT_CATEGORY_VALUES = Object.freeze(
  Object.values(PROCUREMENT_CATEGORY)
);

// ---- Contract Statuses ----
export const CONTRACT_STATUS = Object.freeze({
  ACTIVE: 'Active',
  EXPIRING: 'Expiring',
  UNDER_REVIEW: 'Under Review',
  EXPIRED: 'Expired',
});

export const CONTRACT_STATUS_VALUES = Object.freeze(
  Object.values(CONTRACT_STATUS)
);

// ---- Spend Types ----
export const SPEND_TYPE = Object.freeze({
  CAPEX: 'CapEx',
  OPEX: 'OpEx',
});

export const SPEND_TYPE_VALUES = Object.freeze(
  Object.values(SPEND_TYPE)
);

// ---- Dependency Risk Levels ----
export const DEPENDENCY_RISK = Object.freeze({
  HIGH: 'High',
  MEDIUM: 'Medium',
  LOW: 'Low',
});

export const DEPENDENCY_RISK_VALUES = Object.freeze(
  Object.values(DEPENDENCY_RISK)
);

// ---- Vendor Categories ----
export const VENDOR_CATEGORY = Object.freeze({
  SOFTWARE: 'Software',
  ERP: 'ERP',
  DATABASE: 'Database',
  CRM: 'CRM',
  CLOUD: 'Cloud',
  CONSULTING: 'Consulting',
  NETWORKING: 'Networking',
  ITSM: 'ITSM',
  INFRASTRUCTURE: 'Infrastructure',
});

export const VENDOR_CATEGORY_VALUES = Object.freeze(
  Object.values(VENDOR_CATEGORY)
);

// ---- Strategic Goal Progress Status ----
export const PROGRESS_STATUS = Object.freeze({
  ON_TRACK: 'On Track',
  AT_RISK: 'At Risk',
  BEHIND: 'Behind',
});

export const PROGRESS_STATUS_VALUES = Object.freeze(
  Object.values(PROGRESS_STATUS)
);

// ---- YoY Change Direction ----
export const YOY_DIRECTION = Object.freeze({
  INCREASE: 'increase',
  DECREASE: 'decrease',
  FLAT: 'flat',
});

export const YOY_DIRECTION_VALUES = Object.freeze(
  Object.values(YOY_DIRECTION)
);

// ---- Sort Orders ----
export const SORT_ORDER = Object.freeze({
  ASC: 'ASC',
  DESC: 'DESC',
});

export const SORT_ORDER_VALUES = Object.freeze(
  Object.values(SORT_ORDER)
);