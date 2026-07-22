const fs = require('fs/promises');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const ApiError = require('../../utils/ApiError');

/**
 * Maps a stored upload's mimetype/extension to the right extraction
 * strategy and returns plain text ready to be stored as a Transcript.
 * Audio files are intentionally NOT handled here - they go through the
 * AI service instead (see ai.service.js), since "extracting text" from
 * audio requires the Gemini model itself, not a local parser.
 */
const extractText = async (filePath, mimetype) => {
  switch (mimetype) {
    case 'text/plain': {
      const buffer = await fs.readFile(filePath, 'utf-8');
      return { text: buffer, method: 'txt-direct' };
    }

    case 'application/pdf': {
      const buffer = await fs.readFile(filePath);
      const parsed = await pdfParse(buffer);
      if (!parsed.text || !parsed.text.trim()) {
        throw new ApiError(422, 'Could not extract any text from this PDF. It may be a scanned image without embedded text.');
      }
      return { text: parsed.text, method: 'pdf-parse' };
    }

    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': {
      const result = await mammoth.extractRawText({ path: filePath });
      if (!result.value || !result.value.trim()) {
        throw new ApiError(422, 'Could not extract any text from this DOCX file.');
      }
      return { text: result.value, method: 'docx-mammoth' };
    }

    default:
      throw new ApiError(415, `No text extractor available for mimetype "${mimetype}"`);
  }
};

const countWords = (text) => text.trim().split(/\s+/).filter(Boolean).length;

module.exports = { extractText, countWords };
