import { createBrowserRouter } from "react-router";
import { PublicInquiryPageWithSmartNav } from "./components/PublicInquiryPageWithSmartNav";
import { DesignSystemPage } from "./components/DesignSystemPage";
import { FeedbackPage } from "./components/feedback/FeedbackPage";
import { ErrorAnalysisPage } from "./components/error-analysis/ErrorAnalysisPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: PublicInquiryPageWithSmartNav,
  },
  {
    path: "/design-system",
    Component: DesignSystemPage,
  },
  {
    path: "/feedback",
    Component: FeedbackPage,
  },
  {
    path: "/error-analysis",
    Component: ErrorAnalysisPage,
  },
]);
