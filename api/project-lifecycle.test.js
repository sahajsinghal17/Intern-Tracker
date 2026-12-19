import test from "node:test";
import assert from "node:assert/strict";

const api = process.env.API_URL ?? "http://127.0.0.1:4000/api";
const marker = `automated lifecycle check ${Date.now()}`;

async function request(path, options = {}) {
  return fetch(`${api}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
}

test("deleting a project removes milestones and unlinks its sessions", async () => {
  let projectId;
  let sessionId;
  let milestoneId;
  try {
    const projectResponse = await request("/projects", {
      method: "POST",
      body: JSON.stringify({ name: marker }),
    });
    assert.equal(projectResponse.status, 201, "project creation should succeed");
    projectId = (await projectResponse.json()).project._id;

    const sessionResponse = await request("/sessions", {
      method: "POST",
      body: JSON.stringify({
        track: "DEV", title: marker, durationMinutes: 1,
        link: "https://example.com", projectId,
      }),
    });
    assert.equal(sessionResponse.status, 201, "linked DEV session creation should succeed");
    sessionId = (await sessionResponse.json()).session._id;

    const milestoneResponse = await request("/events", {
      method: "POST",
      body: JSON.stringify({
        type: "project_milestone", projectId, title: marker,
        startAt: new Date().toISOString(), isAllDay: true,
        evidenceLinks: ["https://example.com/evidence"],
      }),
    });
    assert.equal(milestoneResponse.status, 201, "milestone creation should succeed");
    milestoneId = (await milestoneResponse.json()).event._id;

    const deleteResponse = await request(`/projects/${projectId}`, { method: "DELETE" });
    assert.equal(deleteResponse.status, 204, "project deletion should succeed");

    const [projectCheck, sessionCheck, eventsCheck] = await Promise.all([
      request(`/projects/${projectId}`),
      request("/sessions?track=DEV"),
      request("/events"),
    ]);
    assert.equal(projectCheck.status, 404, "deleted project should not be found");
    const sessions = (await sessionCheck.json()).sessions;
    const keptSession = sessions.find((session) => session._id === sessionId);
    assert.ok(keptSession, "session history should be preserved");
    assert.equal(keptSession.projectId, undefined, "session should be unlinked");
    const events = (await eventsCheck.json()).events;
    assert.equal(events.some((event) => event._id === milestoneId), false, "milestone should be removed");
  } finally {
    if (projectId) await request(`/projects/${projectId}`, { method: "DELETE" });
    if (sessionId) await request(`/sessions/${sessionId}`, { method: "DELETE" });
    if (milestoneId) await request(`/events/${milestoneId}`, { method: "DELETE" });
  }
});
