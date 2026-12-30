"use strict";

const {
  capacities,
  initialParcels,
  summarize,
  zoneOccupancy,
  filterParcels,
  registerParcel,
  toggleCollection
} = ParcelPoint;

const el = id => document.getElementById(id);
const key = "parcelpoint-parcels-v1";

let parcels = initialParcels();

// Load existing saved records.
try {
  const raw = localStorage.getItem(key);

  if (raw) {
    const saved = JSON.parse(raw);

    if (
      Array.isArray(saved) &&
      saved.every(
        p =>
          p &&
          ["id", "label", "zone", "type", "status"].every(
            k => typeof p[k] === "string"
          ) &&
          Object.hasOwn(capacities, p.zone) &&
          ["Awaiting", "Collected"].includes(p.status) &&
          ["Box", "Envelope", "Other"].includes(p.type)
      ) &&
      Object.entries(capacities).every(
        ([zone, capacity]) =>
          saved.filter(
            p => p.zone === zone && p.status === "Awaiting"
          ).length <= capacity
      )
    ) {
      parcels = saved;
    }
  }
} catch {
  // Use initial records if saved data is invalid.
}

// Save parcel records.
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(parcels));
  } catch {
    el("message").textContent =
      "Storage unavailable; changes last until reload.";
  }
}

// Create HTML elements safely.
function make(tag, cls, value) {
  const node = document.createElement(tag);

  if (cls) node.className = cls;
  if (value !== undefined) node.textContent = value;

  return node;
}

// Render global zone occupancy.
function renderOccupancy() {
  const occupancy = zoneOccupancy(parcels);
  const container = el("occupancy");

  container.replaceChildren();

  occupancy.forEach(zone => {
    const card = make("article", "occupancy-card");

    const heading = make("h3", "", zone.zone);

    const numbers = make(
      "p",
      "occupancy-numbers",
      `${zone.occupied} / ${zone.capacity} occupied`
    );

    const available = make(
      "p",
      "occupancy-available",
      `${zone.available} spaces available`
    );

    const percentage = make(
      "p",
      "occupancy-percentage",
      `${Math.round(zone.utilization)}% utilization`
    );

    const status = make(
      "span",
      `occupancy-status ${zone.status.toLowerCase()}`,
      zone.status
    );

    const progress = make("progress", "occupancy-progress");
    progress.max = 100;
    progress.value = zone.utilization;
    progress.setAttribute(
      "aria-label",
      `${zone.zone} utilization ${Math.round(zone.utilization)} percent`
    );

    card.append(
      heading,
      numbers,
      available,
      percentage,
      progress,
      status
    );

    container.append(card);
  });
}

// Render parcel register and summary.
function render() {
  const totals = summarize(parcels);

  for (const k of ["total", "awaiting", "collected"]) {
    el(k).textContent = totals[k];
  }

  // Apply all filters to visible records only.
  const visible = filterParcels(
    parcels,
    el("zone").value,
    el("search").value,
    el("awaiting-only").checked
  );

  // Display visible parcel count.
  el("visible-count").textContent =
    `Showing ${visible.length} of ${parcels.length} parcels`;

  const container = el("parcels");
  container.replaceChildren();

  if (!visible.length) {
    container.append(
      make("p", "muted", "No matching parcels.")
    );
  }

  visible.forEach(parcel => {
    const card = make("article", "parcel");
    const details = make("div");
    const tags = make("div", "tags");

    tags.append(
      make("span", "tag", parcel.zone),
      make("span", "tag", parcel.type),
      make(
        "span",
        `tag ${parcel.status.toLowerCase()}`,
        parcel.status === "Awaiting"
          ? "Awaiting pickup"
          : "Collected"
      )
    );

    details.append(
      tags,
      make("h3", "", parcel.label),
      make("p", "", parcel.id)
    );

    const action = make(
      "button",
      parcel.status === "Collected" ? "secondary" : "",
      parcel.status === "Awaiting"
        ? "Mark collected"
        : "Undo collection"
    );

    action.type = "button";

    action.setAttribute(
      "aria-label",
      `${action.textContent} ${parcel.id}`
    );

    action.addEventListener("click", () => {
      try {
        parcels = toggleCollection(parcels, parcel.id);

        el("message").textContent =
          `${parcel.id} updated.`;

        save();
        render();
      } catch (error) {
        el("message").textContent = error.message;
      }
    });

    card.append(details, action);
    container.append(card);
  });

  // Occupancy always uses all records, not filtered records.
  renderOccupancy();
}

// Register new parcel.
el("arrival").addEventListener("submit", event => {
  event.preventDefault();

  try {
    parcels = registerParcel(parcels, {
      label: el("label").value,
      zone: el("new-zone").value,
      type: el("type").value
    });

    el("message").textContent =
      `Parcel ${parcels.at(-1).id} registered.`;

    el("arrival").reset();

    save();
    render();
  } catch (error) {
    el("message").textContent = error.message;
  }
});

// Filter events.
el("zone").addEventListener("change", render);

el("search").addEventListener("input", render);

el("awaiting-only").addEventListener("change", render);

// Reset demo.
el("reset").addEventListener("click", () => {
  parcels = initialParcels();

  el("zone").value = "";
  el("search").value = "";
  el("awaiting-only").checked = false;

  el("arrival").reset();

  el("message").textContent = "Demo reset.";

  save();
  render();
});

// Fetch release version.
fetch("version.json", { cache: "no-store" })
  .then(response => {
    if (!response.ok) {
      throw Error("Version unavailable");
    }

    return response.json();
  })
  .then(version => {
    el("release").textContent =
      `Release ${version.version}`;
  })
  .catch(() => {
    el("release").textContent = "Release unavailable";
  });

// Initial render.
render();