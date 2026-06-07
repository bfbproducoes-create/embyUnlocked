/**
 * Unified Emby unlock script for Surge.
 * Handles all three registration endpoints in a single file.
 *
 * Surge config:
 *   [Script]
 *   emby-unlock = script-path=https://example.com/emby-unlock.js,requires-body=1,max-size=0,type=http-response,pattern=^https://mb3admin.com/admin/service/registration/(validate|validateDevice|getStatus)
 */

var responses = {
  validateDevice: {
    cacheExpirationDays: 233,
    message: "Device Valid",
    resultCode: "GOOD"
  },
  validate: {
    featId: "",
    registered: true,
    expDate: "2333-10-01",
    key: ""
  },
  getStatus: {
    deviceStatus: "0",
    planType: "Lifetime",
    subscriptions: {}
  }
};

function createResponse(obj) {
  return { body: JSON.stringify(obj), status: 200 };
}

var url = $request.url;
var body;

if (url.indexOf("validateDevice") !== -1) {
  body = responses.validateDevice;
} else if (url.indexOf("getStatus") !== -1) {
  body = responses.getStatus;
} else {
  body = responses.validate;
}

$done(createResponse(body));
