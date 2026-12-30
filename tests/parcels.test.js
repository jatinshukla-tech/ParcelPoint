
const test = require("node:test");
const assert = require("node:assert/strict");

const {
  initialParcels,
  summarize,
  zoneOccupancy,
  filterParcels,
  registerParcel,
  toggleCollection
} = require("../site/parcels.js");

const sample = {
  label: "Notebook box",
  zone: "Zone A",
  type: "Box"
};

// TEST 1: Initial records and independent copies
test("six seed records: four awaiting, two collected; independent copies", () => {
  const p = initialParcels();

  assert.deepEqual(summarize(p), {
    total: 6,
    awaiting: 4,
    collected: 2
  });

  p[0].status = "Collected";
  assert.equal(initialParcels()[0].status, "Awaiting");
});

// TEST 2: Zone and search filters
test("zone and case-insensitive label or ID search", () => {
  assert.deepEqual(
    filterParcels(initialParcels(), "Zone B", " document ").map(p => p.id),
    ["P103", "P104"]
  );

  assert.equal(filterParcels(initialParcels(), "", "p106").length, 1);
});

// TEST 3: Register parcel
test("register new awaiting parcel with unique id", () => {
  const p = initialParcels();
  const next = registerParcel(p, sample);

  assert.equal(next.at(-1).id, "P107");

  assert.deepEqual(summarize(next), {
    total: 7,
    awaiting: 5,
    collected: 2
  });

  assert.equal(p.length, 6);
});

// TEST 4: Capacity and invalid input
test("reject full zone or invalid label", () => {
  let p = registerParcel(initialParcels(), sample);
  p = registerParcel(p, sample);

  assert.throws(() => registerParcel(p, sample), /full/);

  assert.throws(
    () => registerParcel(initialParcels(), {
      ...sample,
      label: " "
    }),
    /valid/
  );
});

// TEST 5: Collection and undo
test("collection and undo update counts", () => {
  let p = toggleCollection(initialParcels(), "P101");

  assert.deepEqual(summarize(p), {
    total: 6,
    awaiting: 3,
    collected: 3
  });

  p = toggleCollection(p, "P101");

  assert.deepEqual(summarize(p), {
    total: 6,
    awaiting: 4,
    collected: 2
  });
});

// TEST 6: Undo capacity protection
test("undo fails when a freed zone has since filled", () => {
  let p = toggleCollection(initialParcels(), "P101");

  for (let i = 0; i < 3; i++) {
    p = registerParcel(p, sample);
  }

  assert.throws(() => toggleCollection(p, "P101"), /full/);
});

// TEST 7: Initial occupancy dashboard
test("occupancy dashboard shows correct initial zone values", () => {
  const result = zoneOccupancy(initialParcels());

  assert.deepEqual(
    result.map(z => ({
      zone: z.zone,
      occupied: z.occupied,
      available: z.available,
      status: z.status
    })),
    [
      {
        zone: "Zone A",
        occupied: 2,
        available: 2,
        status: "Normal"
      },
      {
        zone: "Zone B",
        occupied: 1,
        available: 2,
        status: "Normal"
      },
      {
        zone: "Zone C",
        occupied: 1,
        available: 2,
        status: "Normal"
      }
    ]
  );

  result.forEach(zone => {
    const expected = (zone.occupied / zone.capacity) * 100;

    assert.ok(
      Math.abs(zone.utilization - expected) < 0.000001,
      `${zone.zone} utilization should be ${expected}`
    );
  });
});

// TEST 8: Warning at 75% and Full at 100%
test("occupancy warning starts at 75 percent and full at 100 percent", () => {
  let p = initialParcels();

  p = registerParcel(p, sample);

  let zone = zoneOccupancy(p).find(z => z.zone === "Zone A");

  assert.equal(zone.utilization, 75);
  assert.equal(zone.status, "Warning");

  p = registerParcel(p, sample);

  zone = zoneOccupancy(p).find(z => z.zone === "Zone A");

  assert.equal(zone.utilization, 100);
  assert.equal(zone.status, "Full");
  assert.equal(zone.available, 0);
});

// TEST 9: Awaiting-only + zone + search filters
test("awaiting-only filter combines with zone and search", () => {
  const p = initialParcels();

  const result = filterParcels(
    p,
    "Zone B",
    "document",
    true
  );

  assert.deepEqual(result.map(x => x.id), ["P103"]);
});

// TEST 10: Occupancy after register, collect and undo
test("occupancy updates after register, collect and undo", () => {
  let p = initialParcels();

  p = registerParcel(p, sample);

  assert.equal(
    zoneOccupancy(p).find(z => z.zone === "Zone A").occupied,
    3
  );

  p = toggleCollection(p, "P101");

  assert.equal(
    zoneOccupancy(p).find(z => z.zone === "Zone A").occupied,
    2
  );

  p = toggleCollection(p, "P101");

  assert.equal(
    zoneOccupancy(p).find(z => z.zone === "Zone A").occupied,
    3
  );
});
