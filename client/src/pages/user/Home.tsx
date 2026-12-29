import React from "react";

import Banner from "@/components/Banner";
import BidStep from "@/components/BidStep";
import LiveBid from "@/components/LiveBid";
import PreviousBid from "@/components/PriviousBid";

export default function Home() {
    return (
        // Transparent, isolated root so LiquidBackground (-z-10) is
        // trapped inside this subtree and every glass child has a
        // backdrop to refract. `space-y-4` gives each floating surface
        // room to read as its own piece of glass.
        <div className="relative isolate flex flex-col gap-4 pb-2">
            <Banner />
            <LiveBid />
            <BidStep />
            <PreviousBid />
        </div>
    );
}