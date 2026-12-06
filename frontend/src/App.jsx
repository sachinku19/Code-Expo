import React from "react";
import AppRoutes from "./routes/AppRoutes";
import MobilePullToRefresh from "./components/mobile/MobilePullToRefresh";

function App() {
  return (
    <>
      <MobilePullToRefresh />
      <AppRoutes />
    </>
  );
}
export default App;