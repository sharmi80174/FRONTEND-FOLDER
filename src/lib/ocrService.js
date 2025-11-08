/**
 * OCR Service for extracting text from Aadhaar documents
 * Uses Tesseract.js for client-side OCR
 */

import Tesseract from 'tesseract.js'

/**
 * Extract text from Aadhaar document using Tesseract.js OCR
 */
export const extractTextFromAadhaar = async (file) => {
  try {
    // Use Tesseract.js to extract text from the image/PDF
    const { data: { text } } = await Tesseract.recognize(file, 'eng', {
      logger: (m) => {
        // Log progress if needed
        if (m.status === 'recognizing text') {
          console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`)
        }
      },
    })

    return {
      success: true,
      extractedText: text,
    }
  } catch (error) {
    console.error('OCR Error:', error)
    return {
      success: false,
      error: error.message || 'Failed to extract text from document',
      extractedText: '',
    }
  }
}

/**
 * Parse Date of Birth from extracted text
 * Handles multiple date formats: DD-MM-YYYY, DD/MM/YYYY, MM-DD-YYYY, etc.
 */
export const parseDOBFromText = (text) => {
  if (!text) return null

  // Normalize text for common OCR mistakes
  let normalizedText = text

  const datePattern = /(\d{0,2}[O|IlSZ]?\d{0,2}[\/\-]\d{1,2}[O|IlSZ]?\d{0,2}[\/\-]\d{4})/g
  normalizedText = normalizedText.replace(datePattern, (match) => {
    return match
      .replace(/[Oo]/g, '0')
      .replace(/\|/g, '1')
      .replace(/[Il]/g, '1')
      .replace(/[Ss]/g, '5')
      .replace(/[Zz]/g, '2')
  })

  const patterns = [
    /Date\s+of\s+Birth[:\s]+(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{4})/i,
    /DOB[:\s]+(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{4})/i,
    /Birth[:\s]+(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{4})/i,
    /(\d{4}[\/\-\.]\d{1,2}[\/\-\.]\d{1,2})/,
    /(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{4})/,
  ]

  const foundDates = []

  for (const pattern of patterns) {
    const matches = normalizedText.matchAll(new RegExp(pattern, 'gi'))
    for (const match of matches) {
      const dateStr = match[1] || match[0]
      const parts = dateStr.split(/[\/\-\.]/)

      if (parts.length === 3) {
        let day, month, year

        if (parts[0].length === 4) {
          year = parseInt(parts[0])
          month = parseInt(parts[1])
          day = parseInt(parts[2])
        } else {
          day = parseInt(parts[0])
          month = parseInt(parts[1])
          year = parseInt(parts[2])

          if (day > 12 || month > 12) {
            // Keep DD-MM-YYYY
          } else if (day <= 12 && month <= 12) {
            const date1 = new Date(year, month - 1, day)
            const isValid1 =
              date1.getFullYear() === year &&
              date1.getMonth() === month - 1 &&
              date1.getDate() === day &&
              date1 <= new Date()

            if (!isValid1) {
              const date2 = new Date(year, day - 1, month)
              const isValid2 =
                date2.getFullYear() === year &&
                date2.getMonth() === day - 1 &&
                date2.getDate() === month &&
                date2 <= new Date()

              if (isValid2) {
                const temp = day
                day = month
                month = temp
              }
            }
          }
        }

        if (year >= 1900 && year <= new Date().getFullYear()) {
          if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
            const date = new Date(year, month - 1, day)
            if (
              date.getFullYear() === year &&
              date.getMonth() === month - 1 &&
              date.getDate() === day
            ) {
              foundDates.push({
                date,
                day,
                month,
                year,
                original: dateStr,
              })
            }
          }
        }
      }
    }
  }

  if (foundDates.length > 0) {
    const validDates = foundDates
      .filter((d) => d.date <= new Date())
      .sort((a, b) => b.year - a.year)

    if (validDates.length > 0) {
      return validDates[0].date
    }

    return foundDates[0].date
  }

  return null
}

/**
 * Extract Aadhaar number from text
 */
export const extractAadhaarNumber = (text) => {
  const patterns = [
    /(\d{4}\s\d{4}\s\d{4})/,
    /(\d{12})/,
    /Aadhaar[:\s]+(\d{4}\s?\d{4}\s?\d{4})/i,
  ]

  for (const pattern of patterns) {
    const match = text.match(pattern)
    if (match) {
      return match[1].replace(/\s/g, '')
    }
  }

  return null
}

/**
 * Extract name from text
 */
export const extractName = (text) => {
  const pattern = /Name[:\s]+([A-Z\s]+)/i
  const match = text.match(pattern)
  if (match) {
    return match[1].trim()
  }
  return null
}

/**
 * Calculate age from date of birth
 */
export const calculateAge = (dob) => {
  if (!dob) return null

  const today = new Date()
  let age = today.getFullYear() - dob.getFullYear()
  const monthDiff = today.getMonth() - dob.getMonth()

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--
  }

  return age
}

/**
 * Process Aadhaar document and extract all information
 */
export const processAadhaarDocument = async (file) => {
  try {
    const ocrResult = await extractTextFromAadhaar(file)

    if (!ocrResult.success) {
      return {
        success: false,
        error: 'Failed to extract text from document',
      }
    }

    const text = ocrResult.extractedText

    const dob = parseDOBFromText(text)
    const aadhaarNumber = extractAadhaarNumber(text)
    const name = extractName(text)
    const age = dob ? calculateAge(dob) : null

    return {
      success: true,
      dob,
      age,
      aadhaarNumber,
      name,
      extractedText: text,
    }
  } catch (error) {
    return {
      success: false,
      error: error.message || 'Failed to process document',
    }
  }
}
