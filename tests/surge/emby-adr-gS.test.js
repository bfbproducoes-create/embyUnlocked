const { executeSurgeScript } = require('./helpers');

describe('emby-adr-gS.js (getStatus)', () => {
  let result;

  beforeAll(() => {
    result = executeSurgeScript('emby-adr-gS.js');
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

    it('should have deviceStatus as "0" (active)', () => {
      expect(body.deviceStatus).toBe('0');
    });

    it('should have planType "Lifetime"', () => {
      expect(body.planType).toBe('Lifetime');
    });

    it('should have subscriptions as an empty object', () => {
      expect(body.subscriptions).toEqual({});
    });

    it('should match the expected nginx response structure', () => {
      expect(body).toEqual({
        deviceStatus: '0',
        planType: 'Lifetime',
        subscriptions: {},
      });
    });
  });
});
