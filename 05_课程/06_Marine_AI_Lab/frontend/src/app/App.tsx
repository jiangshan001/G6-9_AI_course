import { Navigate, Route, Routes } from "react-router-dom";

import { TrainingDraftProvider } from "./TrainingDraftContext";
import { AugmentPage } from "../pages/AugmentPage";
import { ComparePage } from "../pages/ComparePage";
import { ContributionPage } from "../pages/ContributionPage";
import { DashboardPage } from "../pages/DashboardPage";
import { DevStatusPage } from "../pages/DevStatusPage";
import { DatasetPage } from "../pages/DatasetPage";
import { ErrorAnalysisPage } from "../pages/ErrorAnalysisPage";
import { TestPage } from "../pages/TestPage";
import { TrainPage } from "../pages/TrainPage";

export default function App() {
  return (
    <TrainingDraftProvider>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/dataset" element={<DatasetPage />} />
        <Route path="/contribute" element={<ContributionPage />} />
        <Route path="/augment" element={<AugmentPage />} />
        <Route path="/train" element={<TrainPage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/test" element={<TestPage />} />
        <Route path="/errors" element={<ErrorAnalysisPage />} />
        {import.meta.env.DEV ? <Route path="/dev/status" element={<DevStatusPage />} /> : null}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </TrainingDraftProvider>
  );
}
