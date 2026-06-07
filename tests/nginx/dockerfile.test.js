const fs = require('fs');
const path = require('path');

describe('Dockerfile validation', () => {
  let dockerfile;

  beforeAll(() => {
    dockerfile = fs.readFileSync(
      path.join(__dirname, '../../Dockerfile'),
      'utf8'
    );
  });

  it('should use lsiobase/ubuntu:bionic as base image', () => {
    expect(dockerfile).toMatch(/^FROM\s+lsiobase\/ubuntu:bionic/m);
  });

  it('should set DEBIAN_FRONTEND to noninteractive', () => {
    expect(dockerfile).toMatch(/DEBIAN_FRONTEND.*noninteractive/);
  });

  it('should install required packages: cpio, jq, rpm2cpio, curl', () => {
    expect(dockerfile).toMatch(/apt install.*cpio/);
    expect(dockerfile).toMatch(/apt install.*jq/);
    expect(dockerfile).toMatch(/apt install.*rpm2cpio/);
    expect(dockerfile).toMatch(/apt install.*curl/);
  });

  it('should create the /app/emby directory', () => {
    expect(dockerfile).toMatch(/mkdir -p[\s\S]*\/app\/emby/);
  });

  it('should download emby RPM from GitHub releases', () => {
    expect(dockerfile).toMatch(
      /github\.com\/MediaBrowser\/Emby\.Releases\/releases\/download/
    );
  });

  it('should generate self-signed SSL certificate for mb3admin.com', () => {
    expect(dockerfile).toMatch(/openssl req.*-x509/);
    expect(dockerfile).toMatch(/CN=mb3admin\.com/);
  });

  it('should store SSL files in /cracks/ssl/', () => {
    expect(dockerfile).toMatch(/\/cracks\/ssl\/root\.key/);
    expect(dockerfile).toMatch(/\/cracks\/ssl\/root\.crt/);
  });

  it('should install nginx', () => {
    expect(dockerfile).toMatch(/apt install.*nginx/);
  });

  it('should copy nginx.conf to the correct location', () => {
    expect(dockerfile).toMatch(
      /COPY\s+nginx\.conf\s+\/etc\/nginx\/conf\.d\/pathcer\.conf/
    );
  });

  it('should copy startup scripts to /etc/cont-init.d/', () => {
    expect(dockerfile).toMatch(/COPY\s+startup\/\*\s+\/etc\/cont-init\.d\//);
  });

  it('should copy emby service files', () => {
    expect(dockerfile).toMatch(/COPY\s+emby\/\*\s+\/etc\/services\.d\/emby\//);
  });

  it('should expose ports 8096 and 8920', () => {
    expect(dockerfile).toMatch(/EXPOSE\s+8096\s+8920/);
  });

  it('should declare /config as a volume', () => {
    expect(dockerfile).toMatch(/VOLUME\s+\/config/);
  });

  it('should set NVIDIA_DRIVER_CAPABILITIES', () => {
    expect(dockerfile).toMatch(
      /NVIDIA_DRIVER_CAPABILITIES.*compute,video,utility/
    );
  });

  it('should clean up APT packages after installation', () => {
    expect(dockerfile).toMatch(/apt remove --purge/);
    expect(dockerfile).toMatch(/apt autoremove/);
  });
});
