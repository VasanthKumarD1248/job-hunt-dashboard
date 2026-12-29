// Made-up jobs for the public demo (open the page with ?demo). Every company, score and date here is invented.
// The demo never calls the data service and never needs a key.
window.DEMO = () => {
  const day = (n) => { const t = new Date(); t.setDate(t.getDate() - n); return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0"); };
  const places = [["Dublin, Ireland", "IE"], ["Cork, Ireland", "IE"], ["Galway, Ireland", "IE"], ["Bengaluru, India", "IN"], ["Hyderabad, India", "IN"], ["Dubai, UAE", "AE"]];
  const firms = ["Acorn Analytics", "Bluebell Bank", "Cobalt Cloud", "Driftwood Data", "Ember Health", "Foxglove Foods", "Granite Games", "Harbour AI", "Inkwell Insurance", "Juniper Jobs", "Kestrel Energy", "Lantern Labs", "Marble Motors", "Nimbus Networks", "Oakleaf Retail", "Pebble Pay", "Quillfeather", "Rowan Robotics", "Saffron Software", "Thistle Travel", "Umber Studio", "Violet Ventures", "Willow Works", "Yarrow Health"];
  const roles = [["AI Engineer", "ai"], ["Data Analyst", "product"], ["Software Engineer", "sde"], ["Machine Learning Engineer", "ai"], ["Product Analyst", "product"], ["Data Engineer", "sde"], ["GenAI Consultant", "ai"], ["Solutions Engineer", "ai"]];
  const gaps = ["Kafka", "Terraform", "Snowflake", "Go", "Spark"];
  let seed = 11; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, pick = (a) => a[Math.floor(R() * a.length)];
  const pool = [], applications = [];
  for (let i = 0; i < 96; i++) {
    const [location, country] = pick(places), [title, family] = roles[i % roles.length], found = Math.floor(R() * 7), score = Math.round(34 + R() * 56), years = Math.floor(R() * 6);
    const out = score < 50 || years > 4, sent = !out && score >= 65 && i % 5 < 3, category = out ? "" : score >= 72 ? "Better chance" : score >= 62 ? "Worth trying" : "Risky";
    const missing = score < 75 ? [pick(gaps)] : [];
    const job = { id: "demo-" + i, company: firms[(i * 7) % firms.length], title, family, location, country, years, score, category, missing, found_on: day(found),
      stage: out ? "Filtered out" : sent ? "Applied" : "Saved for later", stage_note: out ? (years > 4 ? `Asks for ${years}+ years` : "Too few of the skills match") : i % 2 ? "Next batch" : "",
      why: out ? "" : `Matches on Python and ${family === "product" ? "dashboards" : family === "sde" ? "APIs" : "AI assistants"}` };
    pool.push(job);
    if (sent) applications.push({ ...job, role: title, status: i % 11 === 0 ? "interview" : i % 7 === 0 ? "rejected" : "submitted", applied_on: day(Math.max(0, found - 1)), follow_up_on: day(found - 8) });
    else if (!out && score >= 74) applications.push({ ...job, role: title, status: "ready" });
  }
  // a few older ones, so the charts have some history
  for (let i = 0; i < 16; i++) { const [location, country] = pick(places), [role, family] = pick(roles), ago = 8 + Math.floor(R() * 6);
    applications.push({ id: "demo-old-" + i, company: firms[(i * 5 + 3) % firms.length], role, family, location, country, score: Math.round(60 + R() * 28), status: ["submitted", "rejected", "submitted", "viewed"][i % 4], found_on: day(ago + 1), applied_on: day(ago), follow_up_on: day(ago - 7) }); }
  return { mode: "demo", synced_at: new Date().toISOString(), applications, pool };
};
