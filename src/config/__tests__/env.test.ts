import { parseEnv } from '../env';

describe('parseEnv', () => {
  it('accepts a URL and strips trailing slashes', () => {
    expect(parseEnv({ apiUrl: 'http://10.0.2.2:8080/', authMode: 'dev' })).toEqual({
      apiUrl: 'http://10.0.2.2:8080',
      authMode: 'dev',
    });
  });

  it('defaults to Cognito sign-in', () => {
    expect(parseEnv({ apiUrl: 'https://api.example.com' }).authMode).toBe('cognito');
  });

  it('fails clearly on missing or invalid values', () => {
    expect(() => parseEnv({})).toThrow('Invalid app configuration');
    expect(() => parseEnv({ apiUrl: 'not a url' })).toThrow('EXPO_PUBLIC_API_URL');
    expect(() => parseEnv({ apiUrl: 'http://x', authMode: 'password' })).toThrow('Invalid app configuration');
  });
});
