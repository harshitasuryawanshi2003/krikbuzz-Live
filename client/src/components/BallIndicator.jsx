const BallIndicator = ({ ball }) => {

    let label = "-";
    let color = "bg-app-input text-app-muted";

    if (ball) {
        if (ball.isWicket) {
            label = "W";
            color = "bg-red-600 text-white";
        }
        else if (ball.deliveryType === "wide") {
            label = "WD";
            color = "bg-amber-800 text-white";
        }
        else if (ball.deliveryType === "noBall") {
            label = "NB";
            color = "bg-amber-800 text-white";
        }
        else {
            label = ball.batRuns;
            color = "bg-app-input text-white";

            if (ball.batRuns === 4) {
                color = "bg-emerald-600 text-white";
            }

            if (ball.batRuns === 6) {
                color = "bg-emerald-700 text-white";
            }
        }
    }

    return (
        <span
            className={`
                ${color}
                w-8 h-8 shrink-0 rounded-full
                flex items-center justify-center
                text-xs font-semibold
            `}
            aria-label={
                ball
                    ? `Delivery: ${label}`
                    : "Upcoming delivery"
            }
        >
            {label}
        </span>
    );
};

export default BallIndicator;