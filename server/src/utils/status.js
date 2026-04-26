function getReleaseStatus(completedCount, totalSteps) {
  if (completedCount === 0) {
    return "planned";
  }

  if (completedCount >= totalSteps) {
    return "done";
  }

  return "ongoing";
}

module.exports = {
  getReleaseStatus,
};
