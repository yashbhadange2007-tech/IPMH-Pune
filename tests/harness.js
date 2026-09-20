/* Loads the REAL inline script out of index.html (no copy, no drift)
   against a minimal DOM stub, and hands back build() + state. */
var fs = require("fs"), path = require("path");
var ROOT = "D:/Yash/websites/IMPH Clinic";

function node(){
  var n = {
    children: [], style:{}, classList:{ add:function(){}, remove:function(){}, toggle:function(){}, contains:function(){return false} },
    value:"", textContent:"", checked:false, disabled:false, innerHTML:"", src:"", href:"", hidden:false,
    dataset:{}, type:"", className:"", maxLength:0, placeholder:"",
    addEventListener:function(){}, removeEventListener:function(){},
    appendChild:function(c){ this.children.push(c); return c; },
    setAttribute:function(){}, getAttribute:function(){return null;},
    focus:function(){}, select:function(){}, remove:function(){},
    querySelector:function(){return node();}, querySelectorAll:function(){return [];},
    closest:function(){return null;}
  };
  return n;
}

module.exports = function load(){
  var html = fs.readFileSync(path.join(ROOT,"index.html"),"utf8");
  var data = fs.readFileSync(path.join(ROOT,"data.js"),"utf8");
  var m = html.match(/\(function\(\)\{\s*"use strict";([\s\S]*?)\n\}\)\(\);\s*<\/script>/);
  if(!m) throw new Error("could not extract inline script from index.html");

  var cache = {};
  var document = {
    getElementById: function(id){ return cache[id] || (cache[id] = node()); },
    createElement: function(){ return node(); },
    querySelectorAll: function(){ return []; },
    addEventListener: function(){},
    body: node()
  };
  var window = { scrollTo:function(){}, open:function(){}, isSecureContext:false, confirm:function(){return true;} };
  var navigator = {};

  var body = data + "\n" + m[1] + "\n return { build: build, getState: function(){return state;}, setState: function(s){ state = s; } };";
  var fn = new Function("document","window","navigator","confirm","fetch","Map", body);
  return fn(document, window, navigator, function(){return true;}, function(){}, Map);
};
