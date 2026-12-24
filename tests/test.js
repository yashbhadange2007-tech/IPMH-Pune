var assert = require("assert");
var load = require("./harness.js");
var app = load();
var fails = 0, pass = 0;

function check(name, fn){
  try { fn(); pass++; console.log("  ok   " + name); }
  catch(e){ fails++; console.log("  FAIL " + name + "\n       " + e.message); }
}

function mk(o){
  return Object.assign({
    rating:5, tier:5, treatment:"back-pain", chips:["best_physio","machines"],
    improve:"", free:"", doc:"", sess:"", seed:0, traits:[], name:""
  }, o);
}
function build(o){ app.setState(mk(o)); return app.build(); }

function sane(s, label){
  assert(!/undefined|null|NaN/.test(s), label + ": placeholder leaked -> " + s);
  assert(!/\{[dsf]\}/.test(s), label + ": unsubstituted token -> " + s);
  assert(!/\.\s*\.|\.\.|,,|\s,|::|\s\./.test(s), label + ": punctuation glitch -> " + s);
  s.split("Dr.").join("Dr").split(/(?<=[.!?])\s+/).forEach(function(sn){
    if(!sn.trim()) return;
    assert(sn.trim().split(/\s+/).length >= 3, label + ": sentence under 3 words -> " + sn);
  });
}

console.log("\n1. all 8 field combinations");
var D = "Payal Chavan", S = "8 sessions over 3 weeks", F = "the home exercises really helped";
var combos = [
  ["A doc+sess+spec", {doc:D, sess:S, free:F}],
  ["B doc+sess",      {doc:D, sess:S}],
  ["C doc+spec",      {doc:D, free:F}],
  ["D sess+spec",     {sess:S, free:F}],
  ["E doc",           {doc:D}],
  ["F sess",          {sess:S}],
  ["G spec",          {free:F}],
  ["H none",          {}]
];
combos.forEach(function(c){
  check(c[0], function(){
    for(var i=0;i<12;i++){
      var st = mk(c[1]); st.seed = i;
      app.setState(st);
      var out = app.build();
      sane(out, c[0]);
      if(c[1].doc)  assert(out.indexOf("Payal Chavan") > -1, "doctor missing -> " + out);
      if(c[1].sess) assert(out.indexOf(S) > -1, "sessions missing -> " + out);
      if(c[1].free) assert(out.indexOf(F) > -1, "free text missing -> " + out);
    }
  });
});

console.log("\n1b. treatment context is never trimmed away");
check("treatment/problem opener survives a full review", function(){
  var out = build({
    name:"Yash Bhadange",
    treatment:"osteopathy",
    chips:["osteo_helpful","physio_effective","chiro_mobility","posture"],
    doc:"Payal Chavan",
    sess:"7 sessions over 3 weeks",
    free:"home exercises helped a lot",
    traits:["caring","flexible"],
    seed:4
  });
  assert(/osteopathy at IPMH Clinic/i.test(out), "treatment context missing -> " + out);
  assert(/Yash Bhadange/.test(out), "patient name missing -> " + out);
  assert(/7 sessions over 3 weeks/.test(out), "session details missing -> " + out);
  assert(/home exercises helped a lot/.test(out), "patient detail missing -> " + out);
  sane(out, "treatment-context");
});

console.log("\n1c. patient problem is included naturally");
check("problem and treatment appear in the opening", function(){
  var out = build({
    treatment:"low-back-pain",
    problem:"lower back pain that made sitting difficult",
    chips:["physio_effective","posture"],
    seed:2
  });
  assert(/lower back pain that made sitting difficult/i.test(out), out);
  assert(/I visited IPMH Clinic because I was experiencing lower back pain that made sitting difficult/i.test(out), out);
  assert(!/low back pain treatment treatment/i.test(out), out);
  sane(out, "problem-opening");
});

console.log("\n2. no 'Dr. Dr.'");
["Dr. Payal","Dr Payal","doctor Payal","DR. Payal","Dr. Dr.Payal","Doctor Dr. Payal","Dr Dr Payal","Dr.Payal","Payal"].forEach(function(v){
  check("doc='" + v + "'", function(){
    for(var i=0;i<10;i++){
      var out = build({doc:v, seed:i});
      assert(!/Dr\.?\s+(Dr\.?|Doctor)\s/i.test(out), "doubled title -> " + out);
      assert(out.indexOf("Payal") > -1, "name lost -> " + out);
      sane(out, "drdr");
    }
  });
});

console.log("\n3. long comma-carrying doctor value");
check("reads as a sentence", function(){
  var v = "Dr. Payal Chavan, she explained everything calmly";
  for(var i=0;i<12;i++){
    var out = build({doc:v, sess:S, free:F, seed:i});
    sane(out, "long-doc");
    assert(out.indexOf("Payal Chavan, she explained everything calmly") > -1, "value mangled -> " + out);
    assert(!/,\s*and\s+one thing I would add: .*\. I was/.test("") , "noop");
  }
});
check("long doc alone", function(){
  for(var i=0;i<10;i++){
    var out = build({doc:"Payal Chavan, very patient with my questions", seed:i});
    sane(out, "long-doc-alone");
  }
});

console.log("\n4. all three blank");
check("no stray sentence or punctuation", function(){
  for(var i=0;i<10;i++){
    var out = build({seed:i});
    sane(out, "blank");
    assert(!/:\s*\./.test(out), "empty colon clause -> " + out);
    assert(!/for \./.test(out), "empty duration -> " + out);
  }
});

console.log("\n5. four chips all represented");
check("4 chips survive assembly", function(){
  var ids = ["best_physio","machines","posture","back_neck"];
  for(var i=0;i<10;i++){
    app.setState(mk({chips:ids, doc:D, sess:S, free:F, seed:i}));
    var out = app.build();
    ids.forEach(function(id){
      var any = LINESOF(id).some(function(l){ return out.indexOf(l) > -1; });
      assert(any, id + " dropped -> " + out);
    });
  }
});
function LINESOF(id){
  var data = require("fs").readFileSync(require("path").join(__dirname, "..", "data.js"), "utf8");
  var fn = new Function(data + "; return LINES;");
  return fn()[id];
}

console.log("\n6. reword varies phrasing, never the patient's strings");
check("10 rewords", function(){
  var seen = {};
  for(var i=0;i<10;i++){
    var out = build({chips:["best_physio","machines","posture"], doc:D, sess:S, free:F, seed:i});
    seen[out] = 1;
    assert(out.indexOf(D) > -1 && out.indexOf(S) > -1 && out.indexOf(F) > -1, "patient text changed -> " + out);
    sane(out, "reword");
  }
  assert(Object.keys(seen).length > 1, "no variation across 10 rewords");
});

console.log("\n7. improve note still works");
check("could-improve chip", function(){
  var out = build({chips:["best_physio","improve_note"], improve:"the waiting area was noisy"});
  assert(out.indexOf("One area I would improve is the waiting area was noisy.") > -1, out);
  sane(out, "improve");
});
check("improve chip with nothing typed invents nothing", function(){
  var out = build({chips:["best_physio","improve_note"], improve:""});
  assert(out.indexOf("could be better") === -1, out);
});

console.log("\n8. doctor traits");
check("nothing ticked -> no trait sentence", function(){
  for(var i=0;i<8;i++){
    var out = build({doc:D, seed:i});
    assert(out.indexOf("They were") === -1 && out.indexOf("The doctor who treated me") === -1, out);
    sane(out, "no-traits");
  }
});
check("one adjective", function(){
  var out = build({doc:D, traits:["friendly"]});
  assert(out.indexOf("They were friendly.") > -1, out);
  sane(out, "one-adj");
});
check("two adjectives joined with and", function(){
  var out = build({doc:D, traits:["friendly","caring"]});
  assert(out.indexOf("They were friendly and caring.") > -1, out);
  sane(out, "two-adj");
});
check("three adjectives use commas then and", function(){
  var out = build({doc:D, traits:["friendly","caring","experienced"]});
  assert(out.indexOf("They were friendly, caring and experienced.") > -1, out);
  sane(out, "three-adj");
});
check("no doctor named -> impersonal subject, still grammatical", function(){
  var out = build({traits:["friendly","caring"]});
  assert(out.indexOf("The doctor who treated me was friendly and caring.") > -1, out);
  sane(out, "no-name");
});
check("standalone traits are full sentences", function(){
  for(var i=0;i<10;i++){
    var out = build({doc:D, traits:["flexible","explains"], seed:i});
    sane(out, "standalone");
    assert(/timings|schedule/.test(out), out);
    assert(/asked|explained/.test(out), out);
  }
});
check("all five traits together stay clean", function(){
  for(var i=0;i<10;i++){
    var out = build({doc:D, sess:S, free:F, chips:["best_physio","machines"], traits:["friendly","caring","experienced","flexible","explains"], seed:i});
    sane(out, "all-five");
    assert(out.indexOf("friendly, caring and experienced") > -1, out);
    assert(out.indexOf(D) > -1, "doctor dropped -> " + out);
  }
});
check("patient chip content never dropped to fit traits", function(){
  var ids = ["best_physio","machines","posture","back_neck"];
  for(var i=0;i<8;i++){
    app.setState(mk({chips:ids, doc:D, sess:S, free:F, traits:["friendly","flexible"], seed:i}));
    var out = app.build();
    ids.forEach(function(id){
      assert(LINESOF(id).some(function(l){ return out.indexOf(l) > -1; }), id + " dropped -> " + out);
    });
  }
});

console.log("\n9. the patient's name opens the review");
check("no name -> no signature", function(){
  for(var i=0;i<8;i++){
    var out = build({doc:D, seed:i});
    assert(out.indexOf("My name is") === -1, out);
    sane(out, "no-name-sig");
  }
});
check("name always first", function(){
  for(var i=0;i<10;i++){
    var out = build({name:"Yash", doc:D, sess:S, free:F, seed:i});
    assert(out.indexOf("My name is Yash.") === 0, "not first -> " + out);
    sane(out, "sig-first");
  }
});
check("lowercase input is capitalised", function(){
  assert(build({name:"yash bhadange"}).indexOf("My name is Yash bhadange.") === 0, build({name:"yash bhadange"}));
});
check("trailing punctuation and spaces tidied", function(){
  assert(build({name:"  Yash.  "}).indexOf("My name is Yash.") === 0, build({name:"  Yash.  "}));
  assert(build({name:"Yash"}).indexOf("My name is Yash..") === -1);
});
check("signature survives the busiest draft", function(){
  var ids = ["best_physio","machines","posture","back_neck"];
  for(var i=0;i<10;i++){
    app.setState(mk({name:"Yash", chips:ids, doc:D, sess:S, free:F,
      traits:["friendly","caring","experienced","flexible","explains"], seed:i}));
    var out = app.build();
    assert(out.indexOf("My name is Yash.") === 0, "signature trimmed away -> " + out);
    ids.forEach(function(id){
      assert(LINESOF(id).some(function(l){ return out.indexOf(l) > -1; }), id + " dropped -> " + out);
    });
    sane(out, "busy-draft");
  }
});
check("name only, nothing else typed", function(){
  for(var i=0;i<6;i++){
    var out = build({name:"Yash", seed:i});
    assert(out.indexOf("My name is Yash.") === 0, out);
    sane(out, "name-only");
  }
});

console.log("\n--- sample output ---");
console.log(build({chips:["best_physio","machines","posture"], doc:"Dr. Payal Chavan", sess:"8", free:"the home exercises really helped"}));
console.log("---");
console.log(build({doc:"Payal Chavan, she explained everything calmly", sess:"3 weeks", free:"Home exercises", seed:2}));
console.log("---");
console.log(build({}));

console.log("\n" + pass + " passed, " + fails + " failed");
process.exit(fails ? 1 : 0);
