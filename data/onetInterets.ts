// Profils d'intérêts professionnels des métiers, extraits de la base O*NET 30.0 (fichier Interests.txt, échelle « OI » de 1 à 7).
// Fichier généré : valeurs reprises sans modification. Licence CC BY 4.0, U.S. Department of Labor, Employment and Training Administration.

import type { TypeRiasec } from "./interets";

export interface MetierOnet {
  /** Intitulé officiel anglais du métier dans O*NET. */
  titre: string;
  profil: Record<TypeRiasec, number>;
}

export const METIERS_ONET: Record<string, MetierOnet> = {
  "11-2011.00": { titre: "Advertising and Promotions Managers", profil: { R: 1.07, I: 1.71, A: 3.85, S: 3.14, E: 7.00, C: 4.30 } },
  "11-2021.00": { titre: "Marketing Managers", profil: { R: 1.00, I: 2.90, A: 2.45, S: 2.82, E: 7.00, C: 4.70 } },
  "11-2022.00": { titre: "Sales Managers", profil: { R: 1.49, I: 1.66, A: 1.31, S: 3.29, E: 7.00, C: 5.58 } },
  "11-3012.00": { titre: "Administrative Services Managers", profil: { R: 1.59, I: 2.03, A: 1.01, S: 3.71, E: 6.51, C: 6.43 } },
  "11-3071.00": { titre: "Transportation, Storage, and Distribution Managers", profil: { R: 3.60, I: 2.64, A: 1.00, S: 2.39, E: 6.00, C: 5.74 } },
  "11-3111.00": { titre: "Compensation and Benefits Managers", profil: { R: 1.00, I: 2.44, A: 1.49, S: 3.69, E: 7.00, C: 5.56 } },
  "11-3121.00": { titre: "Human Resources Managers", profil: { R: 1.09, I: 2.68, A: 1.71, S: 3.88, E: 7.00, C: 5.19 } },
  "11-3131.00": { titre: "Training and Development Managers", profil: { R: 1.95, I: 3.26, A: 2.62, S: 5.54, E: 6.35, C: 3.93 } },
  "11-9141.00": { titre: "Property, Real Estate, and Community Association Managers", profil: { R: 3.14, I: 2.22, A: 1.75, S: 3.49, E: 6.77, C: 5.36 } },
  "13-1031.00": { titre: "Claims Adjusters, Examiners, and Investigators", profil: { R: 1.11, I: 3.40, A: 1.00, S: 2.63, E: 4.80, C: 6.24 } },
  "13-1071.00": { titre: "Human Resources Specialists", profil: { R: 1.07, I: 2.49, A: 1.44, S: 3.78, E: 5.75, C: 5.50 } },
  "13-1081.00": { titre: "Logisticians", profil: { R: 2.39, I: 3.83, A: 1.05, S: 2.35, E: 5.10, C: 5.58 } },
  "13-1081.02": { titre: "Logistics Analysts", profil: { R: 3.22, I: 3.98, A: 1.00, S: 1.55, E: 4.41, C: 6.84 } },
  "13-1141.00": { titre: "Compensation, Benefits, and Job Analysis Specialists", profil: { R: 1.43, I: 3.50, A: 1.28, S: 3.27, E: 5.11, C: 5.96 } },
  "13-1151.00": { titre: "Training and Development Specialists", profil: { R: 1.97, I: 3.92, A: 3.09, S: 5.66, E: 3.76, C: 3.93 } },
  "13-1161.00": { titre: "Market Research Analysts and Marketing Specialists", profil: { R: 1.07, I: 4.60, A: 2.56, S: 2.48, E: 5.52, C: 4.62 } },
  "13-1161.01": { titre: "Search Marketing Strategists", profil: { R: 1.00, I: 3.81, A: 3.23, S: 2.70, E: 5.53, C: 4.69 } },
  "13-2011.00": { titre: "Accountants and Auditors", profil: { R: 1.14, I: 3.57, A: 1.09, S: 2.13, E: 3.86, C: 7.00 } },
  "13-2023.00": { titre: "Appraisers and Assessors of Real Estate", profil: { R: 2.72, I: 2.78, A: 1.61, S: 2.66, E: 4.81, C: 5.91 } },
  "13-2031.00": { titre: "Budget Analysts", profil: { R: 1.00, I: 3.81, A: 1.53, S: 2.20, E: 4.76, C: 6.92 } },
  "13-2051.00": { titre: "Financial and Investment Analysts", profil: { R: 1.00, I: 5.06, A: 1.78, S: 2.25, E: 5.09, C: 5.54 } },
  "13-2052.00": { titre: "Personal Financial Advisors", profil: { R: 1.00, I: 3.17, A: 1.74, S: 4.20, E: 5.88, C: 5.58 } },
  "13-2053.00": { titre: "Insurance Underwriters", profil: { R: 1.57, I: 3.52, A: 1.00, S: 2.88, E: 4.48, C: 6.27 } },
  "13-2072.00": { titre: "Loan Officers", profil: { R: 1.24, I: 2.30, A: 1.00, S: 3.76, E: 5.03, C: 6.02 } },
  "27-3031.00": { titre: "Public Relations Specialists", profil: { R: 1.00, I: 2.79, A: 4.72, S: 3.94, E: 5.81, C: 3.47 } },
  "41-1011.00": { titre: "First-Line Supervisors of Retail Sales Workers", profil: { R: 2.75, I: 1.12, A: 1.00, S: 3.74, E: 7.00, C: 5.54 } },
  "41-2031.00": { titre: "Retail Salespersons", profil: { R: 3.30, I: 1.00, A: 2.09, S: 2.98, E: 6.08, C: 5.04 } },
  "41-3021.00": { titre: "Insurance Sales Agents", profil: { R: 1.10, I: 2.29, A: 1.18, S: 3.69, E: 5.84, C: 5.30 } },
  "41-3031.00": { titre: "Securities, Commodities, and Financial Services Sales Agents", profil: { R: 1.25, I: 2.53, A: 1.29, S: 3.08, E: 6.08, C: 5.27 } },
  "41-3091.00": { titre: "Sales Representatives of Services, Except Advertising, Insurance, Financial Services, and Travel", profil: { R: 1.09, I: 1.94, A: 1.44, S: 3.73, E: 6.71, C: 5.09 } },
  "41-4012.00": { titre: "Sales Representatives, Wholesale and Manufacturing, Except Technical and Scientific Products", profil: { R: 2.64, I: 2.30, A: 1.69, S: 2.63, E: 6.09, C: 4.89 } },
  "41-9021.00": { titre: "Real Estate Brokers", profil: { R: 2.62, I: 1.54, A: 1.00, S: 2.96, E: 6.43, C: 5.61 } },
  "41-9022.00": { titre: "Real Estate Sales Agents", profil: { R: 2.02, I: 1.46, A: 1.93, S: 3.50, E: 6.43, C: 5.11 } },
  "43-1011.00": { titre: "First-Line Supervisors of Office and Administrative Support Workers", profil: { R: 1.61, I: 1.35, A: 1.00, S: 4.33, E: 6.96, C: 5.68 } },
  "43-3021.00": { titre: "Billing and Posting Clerks", profil: { R: 2.69, I: 1.68, A: 1.00, S: 1.49, E: 2.75, C: 7.00 } },
  "43-3031.00": { titre: "Bookkeeping, Accounting, and Auditing Clerks", profil: { R: 1.65, I: 2.17, A: 1.00, S: 1.47, E: 2.89, C: 7.00 } },
  "43-3051.00": { titre: "Payroll and Timekeeping Clerks", profil: { R: 1.58, I: 1.00, A: 1.00, S: 2.05, E: 3.40, C: 7.00 } },
  "43-4051.00": { titre: "Customer Service Representatives", profil: { R: 2.05, I: 1.62, A: 1.00, S: 3.84, E: 5.11, C: 6.16 } },
  "43-5011.00": { titre: "Cargo and Freight Agents", profil: { R: 3.14, I: 1.50, A: 1.00, S: 2.14, E: 4.82, C: 6.33 } },
  "43-6011.00": { titre: "Executive Secretaries and Executive Administrative Assistants", profil: { R: 1.26, I: 1.90, A: 1.38, S: 3.98, E: 5.56, C: 6.39 } },
  "43-6014.00": { titre: "Secretaries and Administrative Assistants, Except Legal, Medical, and Executive", profil: { R: 1.98, I: 1.37, A: 1.00, S: 3.62, E: 4.20, C: 6.97 } },
  "43-9041.00": { titre: "Insurance Claims and Policy Processing Clerks", profil: { R: 1.16, I: 2.42, A: 1.00, S: 2.58, E: 3.85, C: 7.00 } },
};
