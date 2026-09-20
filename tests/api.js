/* Exercises api/translate.js end to end against the live provider chain.
   Node 14 has no global fetch, so a minimal https-based one is supplied. */
var https = require("https");
var assert = require("assert");

if (typeof global.fetch !== "function") {
  global.fetch = function (url, opts) {
    opts = opts || {};
    return new Promise(function (resolve, reject) {
      var u = new URL(url);
      var req = https.request({
        hostname: u.hostname,
        path: u.pathname + u.search,
        method: opts.method || "GET",
        headers: opts.headers || {}
      }, function (res) {
        var body = "";
        res.on("data", function (d) { body += d; });
        res.on("end", function () {
          resolve({
            ok: res.statusCode >= 200 && res.statusCode < 300,
            status: res.statusCode,
            json: function () { return Promise.resolve(JSON.parse(body)); },
            text: function () { return Promise.resolve(body); }
          });
        });
      });
      req.on("error", reject);
      if (opts.body) req.write(opts.body);
      req.end();
    });
  };
}

var handler = require("../api/translate.js");

function call(method, body) {
  return new Promise(function (resolve) {
    var out = { status: 0, body: null, headers: {} };
    var res = {
      setHeader: function (k, v) { out.headers[k] = v; },
      status: function (c) { out.status = c; return res; },
      json: function (b) { out.body = b; resolve(out); return res; }
    };
    handler({ method: method, body: body }, res);
  });
}

var DRAFT = "I came to IPMH Clinic with constant back pain that was affecting my daily life. " +
  "In my experience this is the best physiotherapy care I have found in Pune. " +
  "The clinic uses advanced machines that I had not seen at other places. " +
  "Dr. Payal Chavan treated me for 8 sessions over 3 weeks, and one thing I would add: the home exercises really helped.";

var fails = 0, pass = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log("  ok   " + name); }
  else { fails++; console.log("  FAIL " + name + (extra ? "\n       " + extra : "")); }
}

(async function () {
  console.log("\napi/translate.js");

  var r = await call("GET", {});
  check("GET -> 405", r.status === 405, JSON.stringify(r));

  r = await call("POST", { text: DRAFT, target: "fr" });
  check("target=fr -> 400", r.status === 400, JSON.stringify(r));

  r = await call("POST", { text: "x".repeat(2001), target: "mr" });
  check("text > 2000 -> 400", r.status === 400, JSON.stringify(r));

  r = await call("POST", { text: "   ", target: "mr" });
  check("empty text -> 400", r.status === 400, JSON.stringify(r));

  r = await call("POST", { text: DRAFT, target: "mr" });
  check("mr -> 200", r.status === 200, JSON.stringify(r).slice(0, 300));
  check("provider reported", !!(r.body && r.body.provider), JSON.stringify(r.body));
  check("no key set -> mymemory served it", r.body && r.body.provider === "mymemory", "provider=" + (r.body && r.body.provider));
  check("full draft came back (not one sentence)", r.body && r.body.translation && r.body.translation.length > 200,
    "len=" + (r.body && r.body.translation && r.body.translation.length));
  check("chunking did not drop a sentence",
    r.body && r.body.translation && r.body.translation.split(/[\u0964.]/).filter(function(x){ return x.trim(); }).length >= 4,
    r.body && r.body.translation);
  check("no key leaked in response", JSON.stringify(r.body).indexOf("AIza") === -1);
  if (r.body) console.log("\n  mr: " + r.body.translation + "\n");

  r = await call("POST", { text: DRAFT, target: "hi" });
  check("hi -> 200", r.status === 200, JSON.stringify(r).slice(0, 200));
  check("hi served by mymemory", r.body && r.body.provider === "mymemory");
  if (r.body) console.log("\n  hi: " + r.body.translation + "\n");

  console.log("\n" + pass + " passed, " + fails + " failed");
  process.exit(fails ? 1 : 0);
})();
