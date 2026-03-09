const axios = require('axios');
const vscode = require('vscode');

const DEFAULT_API_BASE_URL = 'https://testnovatool.vercel.app';
const DEFAULT_LEGACY_API_URL = `${DEFAULT_API_BASE_URL}/api/generate-tests`;

async function generateTestsFromCode(code) {
  const {
    apiBaseUrl,
    legacyApiUrl,
    token: configuredToken,
    email,
    password,
  } = getConfiguration();

  const prompt = buildPrompt(code);
  const token = await resolveToken(apiBaseUrl, configuredToken, email, password);

  if (token) {
    const response = await axios.post(
      `${apiBaseUrl}/api/prompts`,
      { prompt },
      {
        timeout: 60000,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return extractGeneratedTests(response.data);
  }

  const legacyResponse = await axios.post(
    legacyApiUrl,
    { code },
    {
      timeout: 60000,
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );

  return extractGeneratedTests(legacyResponse.data);
}

function extractGeneratedTests(payload) {
  if (typeof payload === 'string') {
    return payload;
  }

  if (!payload || typeof payload !== 'object') {
    throw new Error('Unexpected API response format.');
  }

  const candidates = [
    payload.response,
    payload.tests,
    payload.generatedTests,
    payload.generated_test,
    payload.testCode,
    payload.output,
    payload.result,
    payload.data,
  ];

  const firstString = candidates.find((item) => typeof item === 'string' && item.trim());
  if (firstString) {
    return firstString;
  }

  throw new Error('API response did not include generated test code.');
}

function getConfiguration() {
  try {
    const config = vscode.workspace.getConfiguration('testnova');
    const apiBaseUrl = sanitizeBaseUrl(config.get('apiBaseUrl', DEFAULT_API_BASE_URL));
    const legacyApiUrl = (config.get('apiUrl', DEFAULT_LEGACY_API_URL) || DEFAULT_LEGACY_API_URL).trim();
    const token = (config.get('token', '') || '').trim();
    const email = (config.get('email', '') || '').trim();
    const password = (config.get('password', '') || '').trim();

    return {
      apiBaseUrl,
      legacyApiUrl,
      token,
      email,
      password,
    };
  } catch (_) {
    return {
      apiBaseUrl: DEFAULT_API_BASE_URL,
      legacyApiUrl: DEFAULT_LEGACY_API_URL,
      token: '',
      email: '',
      password: '',
    };
  }
}

function sanitizeBaseUrl(value) {
  const url = (value || DEFAULT_API_BASE_URL).trim();
  return url.replace(/\/+$/, '');
}

async function resolveToken(apiBaseUrl, configuredToken, email, password) {
  if (configuredToken) {
    return configuredToken;
  }

  if (!email || !password) {
    return '';
  }

  const response = await axios.post(
    `${apiBaseUrl}/api/auth/login`,
    { email, password },
    {
      timeout: 60000,
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );

  return (response.data?.token || '').trim();
}

function buildPrompt(code) {
  return [
    'Generate comprehensive unit tests for the following code.',
    'Return only runnable test code without markdown fences.',
    '',
    code,
  ].join('\n');
}

module.exports = {
  generateTestsFromCode,
};
