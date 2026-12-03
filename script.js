// 1. Data: arrays store employees, shifts and requests.
const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const shifts = ["Morning", "Lunch", "Dinner"];
const hours = [4, 5, 6];
const roles = [
  "Head Bartender",
  "Captain",
  "Server",
  "Line Cook",
  "Dishwasher",
];
const areas = ["Section A: Booths", "Section B: Patio", "Bar", "Kitchen"];
let staff = [
  { id: 1, name: "Aarav Sharma", role: "Captain" },
  { id: 2, name: "Meera Singh", role: "Server" },
  { id: 3, name: "Kabir Patel", role: "Server" },
  { id: 4, name: "Riya Verma", role: "Head Bartender" },
  { id: 5, name: "Dev Kumar", role: "Line Cook" },
  { id: 6, name: "Ananya Rao", role: "Dishwasher" },
];
let roster = [];
let requests = [];
for (let d = 0; d < 7; d++) {
  roster.push({ id: d * 3 + 1, person: 2, day: d, shift: 0, area: areas[0] });
  roster.push({ id: d * 3 + 2, person: 3, day: d, shift: 1, area: areas[1] });
  roster.push({ id: d * 3 + 3, person: 4, day: d, shift: 2, area: areas[2] });
}
// 2. Load saved data, if available.
let saved = localStorage.getItem("simpleRestaurantRoster");
if (saved) {
  try {
    let data = JSON.parse(saved);
    staff = data.staff;
    roster = data.roster;
    requests = data.requests;
  } catch (error) {
    console.log("Using sample data");
  }
}
function get(id) {
  return document.getElementById(id);
}
function employee(id) {
  return staff.find((person) => person.id === id);
}
// Escape names before inserting them into HTML.
function safe(text) {
  let span = document.createElement("span");
  span.textContent = text;
  return span.innerHTML;
}
function save() {
  localStorage.setItem(
    "simpleRestaurantRoster",
    JSON.stringify({ staff: staff, roster: roster, requests: requests }),
  );
  refresh();
}
function message(text) {
  get("message").textContent = text;
  get("message").style.display = "block";
  setTimeout(function () {
    get("message").style.display = "none";
  }, 2500);
}
function fillSelect(id, items) {
  let select = get(id);
  let old = select.value;
  select.innerHTML = "";
  for (let item of items) {
    let option = document.createElement("option");
    option.value = item.value;
    option.textContent = item.label;
    select.appendChild(option);
  }
  if (items.some((item) => String(item.value) === old)) select.value = old;
}
function choices(items) {
  return items.map((item, index) => ({ value: index, label: item }));
}
fillSelect("day", choices(days));
fillSelect("floorDay", choices(days));
fillSelect("shift", choices(shifts));
fillSelect(
  "area",
  areas.map((a) => ({ value: a, label: a })),
);
fillSelect(
  "role",
  roles.map((r) => ({ value: r, label: r })),
);
fillSelect("filter", [
  { value: "", label: "All roles" },
  ...roles.map((r) => ({ value: r, label: r })),
]);
// 3. Display the weekly calendar.
function showRoster() {
  let html = "<tr><th>Shift</th>";
  for (let day of days) html += "<th>" + day + "</th>";
  html += "</tr>";
  for (let s = 0; s < 3; s++) {
    html += "<tr><th>" + shifts[s] + "</th>";
    for (let d = 0; d < 7; d++) {
      html += "<td>";
      for (let r of roster) {
        if (r.day === d && r.shift === s)
          html +=
            '<div class="shift-card"><b>' +
            safe(employee(r.person).name) +
            "</b><br>" +
            r.area +
            '<br><button onclick="removeShift(' +
            r.id +
            ')">Remove</button></div>';
      }
      html += "</td>";
    }
    html += "</tr>";
  }
  get("calendar").innerHTML = html;
}
function allowed(person, area) {
  if (person.role === "Server" || person.role === "Captain")
    return area === areas[0] || area === areas[1];
  if (person.role === "Head Bartender") return area === "Bar";
  return area === "Kitchen";
}
function busy(id, day, shift) {
  return roster.some(
    (r) => r.person === id && r.day === day && r.shift === shift,
  );
}
get("shiftForm").onsubmit = function (event) {
  event.preventDefault();
  let id = Number(get("employee").value),
    day = Number(get("day").value),
    shift = Number(get("shift").value),
    area = get("area").value;
  if (!employee(id) || !allowed(employee(id), area))
    return message("Choose a section suitable for this role.");
  if (busy(id, day, shift)) return message("Employee already has this shift.");
  roster.push({
    id: Date.now(),
    person: id,
    day: day,
    shift: shift,
    area: area,
  });
  save();
  message("Shift assigned");
};
function removeShift(id) {
  if (!confirm("Remove this shift?")) return;
  roster = roster.filter((r) => r.id !== id);
  for (let q of requests)
    if (q.shiftId === id && q.status === "Pending") q.status = "Cancelled";
  save();
}
// 4. Show dining section assignments for the selected day.
function showSections() {
  let day = Number(get("floorDay").value),
    html = "";
  for (let i = 0; i < 2; i++) {
    html +=
      "<article><h3>" +
      areas[i] +
      '</h3><div class="floor-plan ' +
      (i === 1 ? "patio" : "") +
      '"><span>1</span><span>2</span><span>3</span><span>4</span></div>';
    for (let s = 0; s < 3; s++) {
      let names = roster
        .filter((r) => r.day === day && r.shift === s && r.area === areas[i])
        .map((r) => safe(employee(r.person).name));
      html +=
        "<p><b>" +
        shifts[s] +
        ":</b> " +
        (names.join(", ") || "Unassigned") +
        "</p>";
    }
    html += "</article>";
  }
  get("sections").innerHTML = html;
}
// 5. Staff cards, search, role filters and working hours.
function showStaff() {
  let html = "",
    search = get("search").value.toLowerCase(),
    role = get("filter").value;
  for (let person of staff) {
    if (
      !person.name.toLowerCase().includes(search) ||
      (role && person.role !== role)
    )
      continue;
    let total = 0;
    for (let r of roster) if (r.person === person.id) total += hours[r.shift];
    html +=
      '<article><div class="avatar">' +
      safe(person.name.slice(0, 2).toUpperCase()) +
      "</div><h3>" +
      safe(person.name) +
      '</h3><span class="tag">' +
      person.role +
      "</span><p><b>" +
      total +
      ' hours</b> this week</p><div class="track"><div style="width:' +
      Math.min((total / 40) * 100, 100) +
      '%"></div></div><small>40-hour reference</small><p><button onclick="removeStaff(' +
      person.id +
      ')">Remove staff</button></p></article>';
  }
  get("staffCards").innerHTML = html || "<p>No matching staff.</p>";
}
get("staffForm").onsubmit = function (event) {
  event.preventDefault();
  let name = get("name").value.trim();
  if (!name) return;
  staff.push({ id: Date.now(), name: name, role: get("role").value });
  get("name").value = "";
  save();
  message("Staff added");
};
function removeStaff(id) {
  if (!confirm("Remove employee and their shifts?")) return;
  staff = staff.filter((p) => p.id !== id);
  roster = roster.filter((r) => r.person !== id);
  for (let q of requests)
    if (q.status === "Pending" && (q.from === id || q.to === id))
      q.status = "Cancelled";
  save();
}
// 6. Request and approve peer coverage.
get("swapForm").onsubmit = function (event) {
  event.preventDefault();
  let r = roster.find((r) => r.id === Number(get("swapShift").value));
  let to = employee(Number(get("cover").value));
  if (
    !r ||
    !to ||
    r.person === to.id ||
    !allowed(to, r.area) ||
    busy(to.id, r.day, r.shift)
  )
    return message("Choose an available employee with a suitable role.");
  if (requests.some((q) => q.shiftId === r.id && q.status === "Pending"))
    return message("Request already pending.");
  requests.push({
    id: Date.now(),
    shiftId: r.id,
    from: r.person,
    to: to.id,
    label:
      employee(r.person).name +
      " → " +
      to.name +
      " | " +
      days[r.day] +
      " " +
      shifts[r.shift],
    status: "Pending",
  });
  save();
  message("Request submitted");
};
function review(id, approve) {
  let q = requests.find((q) => q.id === id);
  if (!q || q.status !== "Pending") return;
  if (approve) {
    let r = roster.find((r) => r.id === q.shiftId),
      to = employee(q.to);
    if (
      !r ||
      !to ||
      r.person !== q.from ||
      !allowed(to, r.area) ||
      busy(to.id, r.day, r.shift)
    )
      return message("Coverage is no longer available.");
    r.person = to.id;
    q.status = "Approved";
  } else q.status = "Rejected";
  save();
  message(q.status);
}
function showRequests() {
  let html = "";
  for (let q of requests) {
    html +=
      '<article><span class="tag">' +
      q.status +
      "</span><p>" +
      safe(q.label) +
      "</p>";
    if (q.status === "Pending")
      html +=
        '<button onclick="review(' +
        q.id +
        ',true)">Approve</button> <button onclick="review(' +
        q.id +
        ',false)">Reject</button>';
    html += "</article>";
  }
  get("requests").innerHTML = html || "<p>No swap requests yet.</p>";
}
// 7. Refresh all sections whenever data changes.
function refresh() {
  let people = staff.map((p) => ({ value: p.id, label: p.name }));
  fillSelect("employee", people);
  fillSelect("cover", people);
  fillSelect(
    "swapShift",
    roster.map((r) => ({
      value: r.id,
      label:
        employee(r.person).name + " - " + days[r.day] + " " + shifts[r.shift],
    })),
  );
  get("staffCount").textContent = staff.length;
  get("shiftCount").textContent = roster.length;
  get("hourCount").textContent = roster.reduce(
    (total, r) => total + hours[r.shift],
    0,
  );
  get("swapCount").textContent = requests.filter(
    (q) => q.status === "Pending",
  ).length;
  showRoster();
  showSections();
  showStaff();
  showRequests();
}
function toggleTheme() {
  document.body.classList.toggle("dark");
}
refresh();
