const RELEASE_STEPS = [
  "All relevant PRs are merged",
  "Changelog and migration notes are updated",
  "Automated tests are passing",
  "Feature flags are configured",
  "Release candidate is deployed to staging",
  "Smoke testing is completed in staging",
  "Monitoring checks are configured",
  "Production deployment is completed",
];

module.exports = {
  RELEASE_STEPS,
};
