const { executeSurgeScript } = require('./helpers');

describe('emby-adr-v.js (validate registration)', () => {
  let result;

  beforeAll(() => {
    result = executeSurgeScript('emby-adr-v.js');
  });

  it('should call $done with a response', () => {
    expect(result).not.toBeNull();
  });

  it('should return HTTP status 200', () => {
    expect(result.status).toBe(200);
  });

  it('should return a valid JSON body string', () => {
    expect(() => JSON.parse(result.body)).not.toThrow();
  });

  describe('response body', () => {
    let body;

    beforeAll(() => {
      body = JSON.parse(result.body);
    });

    it('should have registered set to true', () => {
      expect(body.registered).toBe(true);
    });

    it('should have a future expiration date', () => {
      expect(body.expDate).toBeDefined();
      const expDate = new Date(body.expDate);
      expect(expDate.getTime()).toBeGreaterThan(Date.now());
    });

    it('should have featId as empty string', () => {
      expect(body.featId).toBe('');
    });

    it('should have key as empty string', () => {
      expect(body.key).toBe('');
    });

    it('should match the expected nginx response structure', () => {
      expect(body).toEqual({
        featId: '',
        registered: true,
        expDate: '2333-10-01',
        key: '',
      });
    });
  });
});
