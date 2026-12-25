import { useEffect, useState } from "react";
import { Target } from "lucide-react";

import { useMatch } from "../context/MatchContext";
import { useAuth } from "../context/AuthContext";

import {
    submitPrediction,
    getMyPredictions
} from "../services/predictionService";

const BUCKETS = ["0-5", "6-10", "11+"];

const Predictions = () => {

    const { user } = useAuth();

    const {
        match,
        balls,
        connectionStatus,
        predictionVersion
    } = useMatch();

    const [bucket, setBucket] = useState("");

    const [predictions, setPredictions] = useState([]);

    const [loading, setLoading] = useState(true);

    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState("");

    const [success, setSuccess] = useState("");

    const matchId = match?.matchId;

    const cycleId = match?.cycleId;

    const isFan = user?.role === "fan";

    // Determine the upcoming over

    const innings =
        match?.innings[match.currentInnings - 1];

    const currentOver = Math.floor(
        (innings?.legalBalls || 0) / 6
    );

    const overStarted =
        (innings?.legalBalls || 0) % 6 !== 0 ||
        balls.some(ball =>

            ball.cycleId === cycleId &&
            ball.innings === innings?.number &&
            ball.over === currentOver

        );

    const targetOver = overStarted
        ? currentOver + 1
        : currentOver;

    const windowOpen =
        match?.status === "live" &&
        targetOver < match.totalOvers;

    const alreadyPredicted = predictions.some(
        prediction =>

            prediction.cycleId === cycleId &&
            prediction.innings === innings?.number &&
            prediction.over === targetOver

    );

    // Fetch prediction history

    useEffect(() => {

        if (!matchId || !isFan) return;

        let isActive = true;

        const loadPredictions = async () => {

            try {

                const data = await getMyPredictions(
                    matchId
                );

                if (!isActive) return;

                if (data.cycleId === cycleId) {
                    setPredictions(data.predictions);
                }

            } catch (err) {

                if (isActive) {

                    setError(
                        err.response?.data?.message ||
                        "Failed to load predictions"
                    );

                }

            } finally {

                if (isActive) setLoading(false);

            }
        };

        loadPredictions();

        return () => {
            isActive = false;
        };

    }, [
        matchId,
        cycleId,
        predictionVersion,
        connectionStatus,
        isFan
    ]);

    // Reset selection when prediction window changes

    useEffect(() => {

        setBucket("");
        setError("");
        setSuccess("");

    }, [cycleId, innings?.number, targetOver]);

    const handleSubmit = async () => {

        if (
            !bucket ||
            !windowOpen ||
            alreadyPredicted ||
            submitting ||
            connectionStatus !== "live"
        ) return;

        setSubmitting(true);
        setError("");
        setSuccess("");

        try {

            const data = await submitPrediction(

                matchId,

                {
                    cycleId,
                    innings: innings.number,
                    over: targetOver,
                    bucket
                }

            );

            setPredictions(previous => [

                data.prediction,

                ...previous.filter(
                    item =>
                        item._id !== data.prediction._id
                )

            ]);

            setSuccess("Prediction submitted!");

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Failed to submit prediction"
            );

        } finally {

            setSubmitting(false);

        }
    };

    if (!isFan) {

        return (
            <p className="text-app-muted">
                Only fans can submit predictions.
            </p>
        );
    }

    if (!match || loading) {

        return (
            <p className="text-app-muted">
                Loading predictions...
            </p>
        );
    }

    const currentPredictions = predictions.filter(
        prediction => prediction.cycleId === cycleId
    );

    const totalPoints = currentPredictions.reduce(

        (sum, prediction) =>
            sum + prediction.points,

        0
    );

    return (

        <section className="space-y-4">

            <h2 className="text-lg font-semibold
                flex items-center gap-2">

                <Target className="text-app-primary" />

                Predict the Next Over

            </h2>

            <div className="bg-app-card border
                border-app-border rounded-2xl p-4">

                {windowOpen ? (

                    <>

                        <p className="text-sm text-app-muted">

                            Innings {innings.number}

                        </p>

                        <h3 className="text-2xl
                            font-bold mt-1">

                            Over {targetOver + 1}

                        </h3>

                        <p className="mt-2 mb-4">

                            How many runs will be scored?

                        </p>

                        {alreadyPredicted ? (

                            <p className="text-app-primary">

                                You have already predicted
                                this over.

                            </p>

                        ) : (

                            <>

                                <div className="space-y-2">

                                    {BUCKETS.map(option => (

                                        <button

                                            key={option}

                                            aria-pressed={
                                                bucket === option
                                            }

                                            onClick={() =>
                                                setBucket(option)
                                            }

                                            disabled={submitting}

                                            className={`w-full
                                                rounded-xl border
                                                p-3 text-left
                                                ${
                                                    bucket === option
                                                    ? "border-app-primary bg-emerald-950"
                                                    : "border-app-border bg-app-input"
                                                }`}

                                        >

                                            {option} runs

                                        </button>

                                    ))}

                                </div>

                                <button

                                    onClick={handleSubmit}

                                    disabled={
                                        !bucket ||
                                        submitting ||
                                        connectionStatus !== "live"
                                    }

                                    className="w-full mt-4
                                        bg-app-primary text-black
                                        font-semibold rounded-xl
                                        py-3 disabled:opacity-40"

                                >

                                    {submitting
                                        ? "Submitting..."
                                        : "Submit Prediction"}

                                </button>

                            </>

                        )}

                        <p className="text-xs
                            text-app-muted mt-3">

                            Predictions lock when the
                            target over starts.

                        </p>

                    </>

                ) : (

                    <p className="text-app-muted">

                        No upcoming over available
                        for prediction.

                    </p>

                )}

                {connectionStatus !== "live" && (

                    <p className="text-app-warning
                        text-sm mt-3">

                        Waiting for live connection...

                    </p>

                )}

                {error && (

                    <p role="alert"
                        className="text-app-danger mt-3">

                        {error}

                    </p>

                )}

                {success && (

                    <p role="status"
                        className="text-app-primary mt-3">

                        {success}

                    </p>

                )}

            </div>

            {/* Scoring rules */}

            <div className="grid grid-cols-3 gap-2
                bg-app-card border border-app-border
                rounded-xl p-4 text-center">

                <div>

                    <p className="text-app-primary
                        font-bold text-xl">

                        +10

                    </p>

                    <p className="text-xs text-app-muted">
                        Correct
                    </p>

                </div>

                <div>

                    <p className="text-app-warning
                        font-bold text-xl">

                        +3

                    </p>

                    <p className="text-xs text-app-muted">
                        Adjacent
                    </p>

                </div>

                <div>

                    <p className="font-bold text-xl">0</p>

                    <p className="text-xs text-app-muted">
                        Incorrect
                    </p>

                </div>

            </div>

            {/* Prediction history */}

            <div className="flex items-center
                justify-between">

                <h3 className="font-semibold">

                    My Predictions

                </h3>

                <span className="text-app-primary">

                    {totalPoints} pts

                </span>

            </div>

            {currentPredictions.length === 0 && (

                <p className="text-app-muted text-sm">

                    You haven't made any predictions yet.

                </p>

            )}

            {currentPredictions.map(prediction => (

                <article

                    key={prediction._id}

                    className="bg-app-card border
                        border-app-border rounded-xl p-4"

                >

                    <div className="flex justify-between
                        items-center">

                        <p className="font-medium">

                            Innings {prediction.innings}
                            {" · "}
                            Over {prediction.over + 1}

                        </p>

                        <span className={

                            prediction.status === "scored"
                                ? "text-app-primary"
                                : "text-app-warning"

                        }>

                            {prediction.status === "scored"

                                ? `+${prediction.points} pts`

                                : prediction.status

                            }

                        </span>

                    </div>

                    <p className="text-sm
                        text-app-muted mt-2">

                        Predicted: {prediction.bucket} runs

                    </p>

                    {prediction.status === "scored" && (

                        <p className="text-sm
                            text-app-muted">

                            Actual: {prediction.actualRuns} runs

                        </p>

                    )}

                </article>

            ))}

        </section>
    );
};

export default Predictions;