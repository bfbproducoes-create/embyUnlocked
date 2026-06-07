const fs = require('fs');
const path = require('path');

describe('nginx.conf validation', () => {
  let config;

  beforeAll(() => {
    config = fs.readFileSync(
      path.join(__dirname, '../../nginx.conf'),
      'utf8'
    );
  });

  it('should listen on port 443 with SSL', () => {
    expect(config).toMatch(/listen\s+443\s+ssl/);
  });

  it('should set server_name to mb3admin.com', () => {
    expect(config).toMatch(/server_name\s+mb3admin\.com/);
  });

  it('should reference SSL certificate files', () => {
    expect(config).toMatch(/ssl_certificate\s+\/cracks\/ssl\/root\.crt/);
    expect(config).toMatch(/ssl_certificate_key\s+\/cracks\/ssl\/root\.key/);
  });

  it('should define validateDevice endpoint', () => {
    expect(config).toMatch(
      /location\s+\/admin\/service\/registration\/validateDevice/
    );
  });

  it('should define validate endpoint', () => {
    expect(config).toMatch(
      /location\s+\/admin\/service\/registration\/validate\b/
    );
  });

  it('should define getStatus endpoint', () => {
    expect(config).toMatch(
      /location\s+\/admin\/service\/registration\/getStatus/
    );
  });

  it('should return application/json content type for all endpoints', () => {
    const jsonTypeCount = (config.match(/default_type\s+application\/json/g) || []).length;
    expect(jsonTypeCount).toBe(3);
  });

  it('should return HTTP 200 for all endpoints', () => {
    const return200Count = (config.match(/return\s+200/g) || []).length;
    expect(return200Count).toBe(3);
  });

  describe('validateDevice response', () => {
    it('should return valid JSON with GOOD resultCode', () => {
      const match = config.match(
        /location\s+\/admin\/service\/registration\/validateDevice\s*\{[^}]*return\s+200\s+'([^']+)'/
      );
      expect(match).not.toBeNull();
      const body = JSON.parse(match[1]);
      expect(body.resultCode).toBe('GOOD');
      expect(body.message).toBe('Device Valid');
      expect(body.cacheExpirationDays).toBe(233);
    });
  });

  describe('validate response', () => {
    it('should return valid JSON with registered=true', () => {
      const match = config.match(
        /location\s+\/admin\/service\/registration\/validate\b[^}]*return\s+200\s+'([^']+)'/
      );
      expect(match).not.toBeNull();
      const body = JSON.parse(match[1]);
      expect(body.registered).toBe(true);
      expect(body.expDate).toBe('2333-10-01');
    });
  });

  describe('getStatus response', () => {
    it('should return valid JSON with Lifetime plan', () => {
      const match = config.match(
        /location\s+\/admin\/service\/registration\/getStatus\s*\{[^}]*return\s+200\s+'([^']+)'/
      );
      expect(match).not.toBeNull();
      const body = JSON.parse(match[1]);
      expect(body.planType).toBe('Lifetime');
      expect(body.deviceStatus).toBe('0');
      expect(body.subscriptions).toEqual({});
    });
  });

  describe('CORS headers', () => {
    it('should set Access-Control-Allow-Origin to *', () => {
      expect(config).toMatch(/add_header\s+Access-Control-Allow-Origin\s+\*/);
    });

    it('should set Access-Control-Allow-Headers', () => {
      expect(config).toMatch(/add_header\s+Access-Control-Allow-Headers/);
    });

    it('should set Access-Control-Allow-Credentials to true', () => {
      expect(config).toMatch(/add_header\s+Access-Control-Allow-Credentials\s+true/);
    });
  });

  describe('SSL configuration', () => {
    it('should set session timeout', () => {
      expect(config).toMatch(/ssl_session_timeout\s+\d+m/);
    });

    it('should configure SSL protocols', () => {
      expect(config).toMatch(/ssl_protocols\s+TLSv1/);
    });

    it('should configure SSL ciphers', () => {
      expect(config).toMatch(/ssl_ciphers\s+\S+/);
    });

    it('should prefer server ciphers', () => {
      expect(config).toMatch(/ssl_prefer_server_ciphers\s+on/);
    });
  });
});
