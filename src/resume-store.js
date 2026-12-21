"use strict";

// Saved video positions for resume-videos. Each video has its own storage key, so saving one
// never rewrites the others. Shared by resume.js and the popup.
const RESUME_PREFIX = "resume:";
const RESUME_MAX_AGE = 14 * 24 * 60 * 60 * 1000;

const resumeKey = (id) => RESUME_PREFIX + id;

const isResumeExpired = ({ updatedAt }) => Date.now() - updatedAt > RESUME_MAX_AGE;

async function getResume(id) {
  const entry = (await browser.storage.local.get(resumeKey(id)))[resumeKey(id)];
  return entry && !isResumeExpired(entry) ? entry : null;
}

function saveResume(entry) {
  return browser.storage.local.set({ [resumeKey(entry.id)]: entry });
}

function removeResume(id) {
  return browser.storage.local.remove(resumeKey(id));
}

// Every saved video, newest first. Deletes the ones older than 14 days on the way.
async function listResumes() {
  const all = await browser.storage.local.get(null);
  const entries = Object.entries(all).filter(([key]) => key.startsWith(RESUME_PREFIX));
  const expired = entries.filter(([, entry]) => isResumeExpired(entry)).map(([key]) => key);
  if (expired.length > 0) await browser.storage.local.remove(expired);
  return entries
    .map(([, entry]) => entry)
    .filter((entry) => !isResumeExpired(entry))
    .sort((a, b) => b.updatedAt - a.updatedAt);
}
