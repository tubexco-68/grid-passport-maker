import { z } from 'zod'

export const GenderEnum = z.enum(['M', 'F', 'Other'])
export type Gender = z.infer<typeof GenderEnum>

const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
  .optional()

export const PassportDataSchema = z.object({
  fullName: z
    .string()
    .min(1, 'Full name is required')
    .max(100, 'Full name must be at most 100 characters'),
  passportNumber: z
    .string()
    .min(1, 'Passport number is required')
    .regex(
      /^[A-Z0-9]{5,20}$/,
      'Passport number must be 5-20 alphanumeric characters (uppercase letters and numbers only)'
    ),
  dateOfBirth: z
    .string()
    .min(1, 'Date of birth is required')
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date of birth must be in YYYY-MM-DD format'),
  nationality: z
    .string()
    .min(1, 'Nationality is required')
    .max(100, 'Nationality must be at most 100 characters'),
  gender: GenderEnum.optional(),
  photo: z.string().optional(),
  issuedDate: dateString,
  expiryDate: dateString,
  placeOfBirth: z.string().max(200, 'Place of birth must be at most 200 characters').optional(),
  address: z.string().max(500, 'Address must be at most 500 characters').optional(),
})

export type PassportData = z.infer<typeof PassportDataSchema>

export const PassportRecordSchema = z.object({
  id: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  data: PassportDataSchema,
})

export type PassportRecord = z.infer<typeof PassportRecordSchema>
