const { executeSurgeScript } = require('./helpers');

describe('emby-adr-vD.js (validateDevice)', () => {
  let result;

  beforeAll(() => {
    result = executeSurgeScript('emby-adr-vD.js');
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

    it('should have cacheExpirationDays as a positive number', () => {
      expect(body.cacheExpirationDays).toBeGreaterThan(0);
    });

    it('should have message "Device Valid"', () => {
      expect(body.message).toBe('Device Valid');
    });

    it('should have resultCode "GOOD"', () => {
      expect(body.resultCode).toBe('GOOD');
    });

    it('should match the expected nginx response structure', () => {
      expect(body).toEqual({
        cacheExpirationDays: 233,
        message: 'Device Valid',
        resultCode: 'GOOD',
      });
    });
  });
});
