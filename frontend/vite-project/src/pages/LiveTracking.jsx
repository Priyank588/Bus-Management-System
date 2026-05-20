import React from "react";
import PageShell from "../components/ui/PageShell";
import AnimatedCard from "../components/ui/AnimatedCard";
import AllBusesLiveTracking from "../components/Maps/AllBusesLiveTracking";

const LiveTracking = () => (
  <PageShell
    title="Live Bus Tracking"
    subtitle="Real-time positions of all assigned buses on the map"
    maxWidth="lg"
  >
    <AnimatedCard delay={0.1} sx={{ p: { xs: 1, md: 2 }, overflow: "hidden" }}>
      <AllBusesLiveTracking />
    </AnimatedCard>
  </PageShell>
);

export default LiveTracking;
