function CricketIcon({ size = 28 }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 48 48"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <g transform="rotate(40 24 24)">
                <rect
                    x="19"
                    y="17"
                    width="10"
                    height="25"
                    rx="2"
                    fill="currentColor"
                />

                <rect
                    x="22"
                    y="5"
                    width="4"
                    height="12"
                    rx="1"
                />
            </g>

            <circle cx="36" cy="33" r="5" />
            <path d="M33 29 L39 37" />
        </svg>
    );
}

export default CricketIcon;