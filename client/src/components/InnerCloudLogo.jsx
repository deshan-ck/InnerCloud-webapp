import React from "react";

function InnerCloudLogo({ fillColor }) {
    return (
        <span
            style={{
                color: fillColor || "#F97316",
                fontWeight: 700,
                fontSize: "1.5rem",
                fontFamily: "inherit",
                letterSpacing: "-0.5px",
            }}
        >
            InnerCloud
        </span>
    );
}

export default InnerCloudLogo;
