const test = require("node:test"),
  assert = require("node:assert/strict");
const { parseLaps, analyze, stamp, delta } = require("./model");
const { consistency } = require("./model");
test("odd lap count uses numeric median and independent sector ranges", () => {
  const laps = parseLaps("lap,S1,S2\n1,9,3\n2,1,1\n3,2,2");
  assert.deepEqual(consistency(laps), {
    median: 4000,
    range: 10000,
    spreads: [8000, 2000],
  });
  assert.equal(laps[0].id, "1");
});
test("even count rounds half milliseconds up and preserves tied ranges", () => {
  const laps = parseLaps("lap,S1,S2,S3\n1,1,1,1\n2,2,2,1.001");
  assert.deepEqual(consistency(laps), {
    median: 4001,
    range: 2001,
    spreads: [1000, 1000, 1],
  });
});
test("one lap has zero variation", () => {
  assert.deepEqual(consistency(parseLaps("lap,S1,S2\n1,12,10")), {
    median: 22000,
    range: 0,
    spreads: [0, 0],
  });
});
test("best lap differs from sum of minima", () => {
  const { best, ideal } = analyze(
    parseLaps("lap,S1,S2\n1,10.010,21\n2,10.2,20.000"),
  );
  assert.equal(best.id, "2");
  assert.equal(ideal.total, 30010);
  assert.equal(delta(best.total - ideal.total), "+0.190");
});
test("minutes, decimal commas and CRLF", () => {
  const [lap] = parseLaps("\uFEFFRunde;S1;S2\r\n1;1:02,420;0,58\r\n");
  assert.equal(stamp(lap.total), "1:03.000");
});
test("tab separated inputs and ties", () => {
  const { best } = analyze(parseLaps("lap\tS1\tS2\n2\t12\t13\n3\t12\t13"));
  assert.equal(best.id, "2");
});
test("reject malformed data", () => {
  for (const bad of [
    "",
    "0,1,1",
    "1,0,1",
    "1,2.4,-5",
    "1,1:60,2",
    "1,3,4\n1,4,5",
    "=cmd,1,1",
    "1,1,NaN",
    "1,2",
    "1,2,3,4",
    "1,0.0001,2",
  ])
    assert.throws(() => parseLaps("lap,S1,S2\n" + bad));
});
