const { GoogleGenAI } = require('@google/genai');
const { geminiApiKey, geminiModel } = require('../../config/env');

/**
 * Single shared Gemini client instance.
 */
let client = null;

const getClient = () => {
  if (!client) {
    if (!geminiApiKey) {
      throw new Error(
        'GEMINI_API_KEY is not configured. Set it in backend/.env before using any AI feature.'
      );
    }
    client = new GoogleGenAI({ apiKey: geminiApiKey });
  }
  return client;
};

/**
 * Returns a proxy interface that mimics the old model instantiation pattern.
 * This translates old inline method executions to the new global SDK workspace layout.
 */
const getModel = (overrides = {}) => {
  const sdk = getClient();
  const targetModel = overrides.model || geminiModel;
  
  // Extract generation configurations safely if they are passed as raw properties
  const configOptions = overrides.generationConfig || overrides.config || {};

  return {
    // 1. Correct the legacy transcribe / single-generation call handler
    generateContent: async (contents) => {
      return sdk.models.generateContent({
        model: targetModel,
        contents: contents,
        config: configOptions
      });
    },

    // 2. Correct the live insight streaming runner
    generateContentStream: async (contents) => {
      return sdk.models.generateContentStream({
        model: targetModel,
        contents: contents,
        config: configOptions
      });
    }
  };
};

module.exports = { getModel };
