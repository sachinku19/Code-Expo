import React from "react";

// Pass-through wrapper; Home-only mobile pull-to-refresh is handled by MobilePullToRefresh.
export default function PullToRefresh({ children }) {
  return <>{children}</>;
}
