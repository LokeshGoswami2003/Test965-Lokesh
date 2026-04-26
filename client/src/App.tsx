import "./App.css";
import { AppHeader } from "./components/AppHeader";
import { CreateReleaseForm } from "./components/CreateReleaseForm";
import { LoadingOverlay } from "./components/LoadingOverlay";
import { ReleaseDetails } from "./components/ReleaseDetails";
import { ReleaseTable } from "./components/ReleaseTable";
import { useReleases } from "./hooks/useReleases";

function App() {
  const {
    releases,
    steps,
    selectedRelease,
    isLoading,
    isCreating,
    isSavingInfo,
    isServerWaking,
    error,
    setSelectedId,
    createRelease,
    toggleStep,
    saveAdditionalInfo,
    deleteRelease,
  } = useReleases();

  return (
    <main className="app">
      <LoadingOverlay visible={isServerWaking} />
      <AppHeader />
      <CreateReleaseForm isCreating={isCreating} onCreate={createRelease} />

      {error ? <p className="error">{error}</p> : null}
      {isLoading ? <p>Loading releases...</p> : null}

      <section className="layout">
        <ReleaseTable
          releases={releases}
          onSelectRelease={setSelectedId}
          onDeleteRelease={deleteRelease}
        />
        <ReleaseDetails
          release={selectedRelease}
          steps={steps}
          isSavingInfo={isSavingInfo}
          onToggleStep={toggleStep}
          onSaveAdditionalInfo={saveAdditionalInfo}
        />
      </section>
    </main>
  );
}

export default App;
