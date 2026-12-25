import api from "./api";

export const submitPrediction = async (
    matchId,
    prediction
) => {

    const response = await api.post(
        `/matches/${matchId}/predictions`,
        prediction
    );

    return response.data;
};


export const getMyPredictions = async (matchId) => {

    const response = await api.get(
        `/matches/${matchId}/predictions/me`
    );

    return response.data;
};


export const getLeaderboard = async (matchId) => {

    const response = await api.get(
        `/matches/${matchId}/leaderboard`
    );

    return response.data;
};