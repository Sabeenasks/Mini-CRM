const customersSeed = [
  { id: 1, name: "Aarav Mehta", city: "Mumbai", spend: 18400, lastOrderDays: 72, channel: "WhatsApp", orders: 9, tag: "VIP winback" },
  { id: 2, name: "Nisha Rao", city: "Bengaluru", spend: 9200, lastOrderDays: 18, channel: "Email", orders: 5, tag: "Active loyalist" },
  { id: 3, name: "Kabir Khan", city: "Delhi", spend: 13300, lastOrderDays: 63, channel: "SMS", orders: 7, tag: "Discount sensitive" },
  { id: 4, name: "Meera Iyer", city: "Chennai", spend: 4200, lastOrderDays: 51, channel: "WhatsApp", orders: 3, tag: "Needs nudge" },
  { id: 5, name: "Riya Shah", city: "Ahmedabad", spend: 22100, lastOrderDays: 84, channel: "RCS", orders: 12, tag: "VIP winback" },
  { id: 6, name: "Dev Arora", city: "Pune", spend: 3100, lastOrderDays: 28, channel: "SMS", orders: 2, tag: "New regular" },
  { id: 7, name: "Tara Sen", city: "Kolkata", spend: 11800, lastOrderDays: 96, channel: "Email", orders: 6, tag: "Dormant premium" },
  { id: 8, name: "Ishaan Gill", city: "Mumbai", spend: 6900, lastOrderDays: 43, channel: "WhatsApp", orders: 4, tag: "Likely responder" },
  { id: 9, name: "Anika Bose", city: "Delhi", spend: 27600, lastOrderDays: 67, channel: "WhatsApp", orders: 15, tag: "VIP winback" },
  { id: 10, name: "Vivaan Das", city: "Bengaluru", spend: 5100, lastOrderDays: 74, channel: "RCS", orders: 3, tag: "At risk" },
  { id: 11, name: "Zoya Malik", city: "Hyderabad", spend: 15200, lastOrderDays: 39, channel: "Email", orders: 8, tag: "High affinity" },
  { id: 12, name: "Arjun Nair", city: "Kochi", spend: 8700, lastOrderDays: 88, channel: "WhatsApp", orders: 5, tag: "Dormant premium" }
];

let customers = [];
let communications = [];
let currentCampaign = null;
let campaignHistory = [];

const els = {
  goalInput: document.querySelector("#goalInput"),
  suggestPlan: document.querySelector("#suggestPlan"),
  loadSample: document.querySelector("#loadSample"),
  resetDemo: document.querySelector("#resetDemo"),
  aiRecommendation: document.querySelector("#aiRecommendation"),
  customerCount: document.querySelector("#customerCount"),
  orderCount: document.querySelector("#orderCount"),
  totalRevenue: document.querySelector("#totalRevenue"),
  ingestData: document.querySelector("#ingestData"),
  newName: document.querySelector("#newName"),
  newCity: document.querySelector("#newCity"),
  newSpend: document.querySelector("#newSpend"),
  newLastOrderDays: document.querySelector("#newLastOrderDays"),
  newChannel: document.querySelector("#newChannel"),
  newOrders: document.querySelector("#newOrders"),
  cityFilter: document.querySelector("#cityFilter"),
  minSpend: document.querySelector("#minSpend"),
  inactiveDays: document.querySelector("#inactiveDays"),
  channelFilter: document.querySelector("#channelFilter"),
  segmentSize: document.querySelector("#segmentSize"),
  activeCampaignMetric: document.querySelector("#activeCampaignMetric"),
  audienceCount: document.querySelector("#audienceCount"),
  customerTable: document.querySelector("#customerTable"),
  campaignName: document.querySelector("#campaignName"),
  campaignChannel: document.querySelector("#campaignChannel"),
  messageTemplate: document.querySelector("#messageTemplate"),
  sendCampaign: document.querySelector("#sendCampaign"),
  eventLog: document.querySelector("#eventLog"),
  serviceState: document.querySelector("#serviceState"),
  campaignStatus: document.querySelector("#campaignStatus"),
  sentCount: document.querySelector("#sentCount"),
  deliveredCount: document.querySelector("#deliveredCount"),
  openedCount: document.querySelector("#openedCount"),
  clickedCount: document.querySelector("#clickedCount"),
  orderCountMetric: document.querySelector("#orderCountMetric"),
  failedCount: document.querySelector("#failedCount"),
  sentBar: document.querySelector("#sentBar"),
  deliveredBar: document.querySelector("#deliveredBar"),
  openedBar: document.querySelector("#openedBar"),
  clickedBar: document.querySelector("#clickedBar"),
  orderBar: document.querySelector("#orderBar"),
  campaignHistory: document.querySelector("#campaignHistory")
};

function currency(value) {
  return `Rs ${value.toLocaleString("en-IN")}`;
}

function firstName(name) {
  return name.split(" ")[0];
}

function loadSampleData() {
  customers = customersSeed.map((customer) => ({ ...customer }));
  communications = [];
  currentCampaign = null;
  campaignHistory = [];
  hydrateCityFilter();
  renderAll();
  logEvent("Sample customers and orders ingested into CRM.");
}

function ingestRows() {
  const name = els.newName.value.trim();
  const city = els.newCity.value.trim();
  const spend = Number(els.newSpend.value || 0);
  const lastOrderDays = Number(els.newLastOrderDays.value || 0);
  const channel = els.newChannel.value;
  const orders = Number(els.newOrders.value || 1);

  if (!name || !city) {
    logEvent("Add customer skipped: name and city are required.");
    return;
  }

  const nextId = customers.reduce((max, customer) => Math.max(max, customer.id), 0) + 1;
  const customer = {
    id: nextId,
    name,
    city,
    spend,
    lastOrderDays,
    channel,
    orders,
    tag: inferTag(spend, lastOrderDays)
  };

  customers = [...customers, customer];
  [els.newName, els.newCity, els.newSpend, els.newLastOrderDays, els.newOrders].forEach((input) => {
    input.value = "";
  });
  els.newChannel.value = "WhatsApp";
  hydrateCityFilter();
  renderAll();
  logEvent(`Customer row added for ${customer.name}.`);
}

function inferTag(spend, inactiveDays) {
  if (spend >= 10000 && inactiveDays >= 60) return "VIP winback";
  if (inactiveDays >= 60) return "At risk";
  if (spend >= 8000) return "High affinity";
  return "New segment";
}

function hydrateCityFilter() {
  const selected = els.cityFilter.value || "all";
  const cities = [...new Set(customers.map((customer) => customer.city))].sort();
  els.cityFilter.innerHTML = `<option value="all">Any city</option>${cities.map((city) => `<option>${city}</option>`).join("")}`;
  els.cityFilter.value = cities.includes(selected) ? selected : "all";
}

function getMatchedCustomers() {
  const city = els.cityFilter.value;
  const minSpend = Number(els.minSpend.value || 0);
  const inactiveDays = Number(els.inactiveDays.value || 0);
  const channel = els.channelFilter.value;

  return customers.filter((customer) => {
    const cityMatch = city === "all" || customer.city === city;
    const channelMatch = channel === "all" || customer.channel === channel;
    return cityMatch && channelMatch && customer.spend >= minSpend && customer.lastOrderDays >= inactiveDays;
  });
}

function renderDataHealth() {
  els.customerCount.textContent = customers.length;
  els.orderCount.textContent = customers.reduce((sum, customer) => sum + customer.orders, 0);
  els.totalRevenue.textContent = currency(customers.reduce((sum, customer) => sum + customer.spend, 0));
}

function renderCustomers() {
  const matched = getMatchedCustomers();
  els.segmentSize.textContent = `${matched.length}`;
  els.audienceCount.textContent = `${matched.length} matched`;

  if (!matched.length) {
    els.customerTable.innerHTML = `<tr><td colspan="6">No shoppers match this audience.</td></tr>`;
    return;
  }

  els.customerTable.innerHTML = matched
    .map(
      (customer) => `
        <tr>
          <td><strong>${customer.name}</strong></td>
          <td>${customer.city}</td>
          <td>${currency(customer.spend)}</td>
          <td>${customer.lastOrderDays} days ago</td>
          <td>${customer.channel}</td>
          <td><span class="tag">${customer.tag}</span></td>
        </tr>
      `
    )
    .join("");
}

function showPage(pageName) {
  document.querySelectorAll(".page-view").forEach((view) => {
    view.classList.toggle("active", view.dataset.view === pageName);
  });

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.toggle("active", link.dataset.page === pageName);
  });

  const title = pageName
    .replace("overview", "Dashboard")
    .replace("ingestion", "Add Data")
    .replace("audience", "Customers")
    .replace("campaign", "Campaigns")
    .replace("performance", "Reports")
    .replace("architecture", "Architecture");
  document.querySelector("#pageTitle").textContent = title;
}

function renderPerformance() {
  const sent = communications.length;
  const delivered = communications.filter((item) => item.statuses.includes("delivered")).length;
  const opened = communications.filter((item) => item.statuses.includes("opened") || item.statuses.includes("read")).length;
  const clicked = communications.filter((item) => item.statuses.includes("clicked")).length;
  const ordered = communications.filter((item) => item.statuses.includes("order_attributed")).length;
  const failed = communications.filter((item) => item.statuses.includes("failed")).length;

  els.sentCount.textContent = sent;
  els.deliveredCount.textContent = delivered;
  els.openedCount.textContent = opened;
  els.clickedCount.textContent = clicked;
  els.orderCountMetric.textContent = ordered;
  els.failedCount.textContent = failed;
  els.campaignStatus.textContent = currentCampaign ? currentCampaign.name : "No campaign";
  els.activeCampaignMetric.textContent = currentCampaign ? "Live" : "None";

  const width = (value) => `${sent ? Math.max(4, Math.round((value / sent) * 100)) : 0}%`;
  els.sentBar.style.width = width(sent);
  els.deliveredBar.style.width = width(delivered);
  els.openedBar.style.width = width(opened);
  els.clickedBar.style.width = width(clicked);
  els.orderBar.style.width = width(ordered);
}

function renderAll() {
  renderDataHealth();
  renderCustomers();
  renderPerformance();
  renderCampaignHistory();
}

function suggestPlan() {
  const goal = els.goalInput.value.toLowerCase();
  const winback = goal.includes("win") || goal.includes("inactive") || goal.includes("60") || goal.includes("dormant");
  const highValue = goal.includes("high") || goal.includes("vip") || goal.includes("premium");

  els.minSpend.value = highValue ? 8000 : 3000;
  els.inactiveDays.value = winback ? 60 : 30;
  els.channelFilter.value = "WhatsApp";
  els.campaignChannel.value = "WhatsApp";
  els.campaignName.value = winback ? "Priority winback for high value shoppers" : "Personalized growth campaign";
  els.messageTemplate.value = winback
    ? "Hi {{firstName}}, your favorites are waiting. Use PULSE20 this weekend for a personalized reward on your next order."
    : "Hi {{firstName}}, here is a handpicked drop based on what you loved last time. Tap through before it sells out.";

  renderCustomers();
  const matched = getMatchedCustomers();
  els.aiRecommendation.innerHTML = `
    <span class="mini-label">AI recommendation</span>
    <p>Target ${matched.length} shoppers with spend above ${currency(Number(els.minSpend.value))} and no order in ${els.inactiveDays.value}+ days. Use WhatsApp first for fast read rates, then retry failed receipts through SMS at production scale.</p>
  `;
}

function personalize(template, customer) {
  return template
    .replaceAll("{{firstName}}", firstName(customer.name))
    .replaceAll("{{city}}", customer.city)
    .replaceAll("{{spend}}", currency(customer.spend));
}

function sendCampaign() {
  const audience = getMatchedCustomers();
  if (!audience.length) {
    logEvent("Send blocked: the selected audience is empty.");
    return;
  }

  currentCampaign = {
    id: `cmp_${Date.now()}`,
    name: els.campaignName.value.trim() || "Untitled campaign",
    channel: els.campaignChannel.value,
    audienceSize: audience.length,
    createdAt: new Date()
  };
  campaignHistory = [currentCampaign, ...campaignHistory].slice(0, 6);

  communications = audience.map((customer) => ({
    id: `msg_${currentCampaign.id}_${customer.id}`,
    campaignId: currentCampaign.id,
    customerId: customer.id,
    customerName: customer.name,
    message: personalize(els.messageTemplate.value, customer),
    channel: currentCampaign.channel,
    statuses: ["sent"]
  }));

  els.eventLog.innerHTML = "";
  els.serviceState.textContent = "Sending";
  logEvent(`CRM send API accepted ${communications.length} communications for "${currentCampaign.name}".`);
  communications.forEach((communication, index) => {
    logEvent(`POST /channel/send ${communication.id} -> ${communication.customerName} via ${communication.channel}`);
    simulateChannelLifecycle(communication, index);
  });
  renderPerformance();
  renderCampaignHistory();
}

function renderCampaignHistory() {
  if (!els.campaignHistory) return;
  if (!campaignHistory.length) {
    els.campaignHistory.innerHTML = `<tr><td colspan="5">No campaigns launched yet.</td></tr>`;
    return;
  }

  els.campaignHistory.innerHTML = campaignHistory
    .map(
      (campaign) => `
        <tr>
          <td><strong>${campaign.name}</strong></td>
          <td>${campaign.channel}</td>
          <td>${campaign.audienceSize} shoppers</td>
          <td><span class="tag success">Receipt sync active</span></td>
          <td>${campaign.createdAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</td>
        </tr>
      `
    )
    .join("");
}

function simulateChannelLifecycle(communication, index) {
  const delayBase = 450 + index * 180;
  const failed = deterministicChance(communication.customerId, 17);
  const clicked = deterministicChance(communication.customerId, 43);
  const ordered = clicked && deterministicChance(communication.customerId, 61);

  window.setTimeout(() => receiptCallback(communication.id, failed ? "failed" : "delivered"), delayBase);
  if (!failed) {
    window.setTimeout(() => receiptCallback(communication.id, "opened"), delayBase + 520);
    window.setTimeout(() => receiptCallback(communication.id, "read"), delayBase + 850);
    if (clicked) window.setTimeout(() => receiptCallback(communication.id, "clicked"), delayBase + 1180);
    if (ordered) window.setTimeout(() => receiptCallback(communication.id, "order_attributed"), delayBase + 1600);
  }
}

function deterministicChance(id, salt) {
  return ((id * salt + 11) % 100) > 54;
}

function receiptCallback(messageId, status) {
  const communication = communications.find((item) => item.id === messageId);
  if (!communication || communication.statuses.includes(status)) return;

  communication.statuses.push(status);
  logEvent(`POST /crm/receipts ${messageId} status=${status}`);
  renderPerformance();

  const pending = communications.some((item) => item.statuses.length === 1);
  els.serviceState.textContent = pending ? "Callbacks active" : "Receipts synced";
}

function logEvent(message) {
  const stamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  if (els.eventLog.textContent.includes("No communications sent yet.")) els.eventLog.innerHTML = "";
  els.eventLog.insertAdjacentHTML("afterbegin", `<p><span>[${stamp}]</span> ${message}</p>`);
}

["change", "input"].forEach((eventName) => {
  [els.cityFilter, els.minSpend, els.inactiveDays, els.channelFilter].forEach((el) => {
    el.addEventListener(eventName, renderCustomers);
  });
});

els.suggestPlan.addEventListener("click", suggestPlan);
els.loadSample.addEventListener("click", loadSampleData);
els.resetDemo.addEventListener("click", loadSampleData);
els.ingestData.addEventListener("click", ingestRows);
els.sendCampaign.addEventListener("click", sendCampaign);
document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => showPage(link.dataset.page));
});

document.querySelector("#logoutLink").addEventListener("click", () => {
  localStorage.removeItem("customercrm_user");
});

loadSampleData();
