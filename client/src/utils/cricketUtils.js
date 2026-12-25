export const formatOvers = (legalBalls = 0) => {
    const overs = Math.floor(legalBalls / 6);
    const balls = legalBalls % 6;

    return `${overs}.${balls}`;
};

export const calculateRunRate = (runs, legalBalls) => {
    if (legalBalls === 0) return "0.00";

    return ((runs * 6) / legalBalls).toFixed(2);
};

export const calculateStrikeRate = (runs, balls) => {
    if (balls === 0) return "0.00";

    return ((runs * 100) / balls).toFixed(2);
};

export const calculateEconomy = (runs, legalBalls) => {
    if (legalBalls === 0) return "0.00";

    return ((runs * 6) / legalBalls).toFixed(2);
};

export const getTeamName = (teams, teamId) => {
    const team = teams.find(item => item.id === teamId);

    return team?.name || teamId;
};

export const getPlayerName = (teams, playerId) => {
    for (const team of teams) {
        const player = team.players.find(
            item => item.id === playerId
        );

        if (player) return player.name;
    }

    return playerId || "-";
};

export const generateBasicCommentary = (
    ball,
    teams,
    language = "en"
) => {

    const batter = getPlayerName(
        teams,
        ball.batterId
    );

    const templates = {

        en: {
            wicket: `WICKET! ${batter} is dismissed.`,
            wide: `Wide ball. ${ball.extraRuns} extra run(s).`,
            noBall: `No ball. ${ball.totalRuns} run(s) added.`,
            0: "Dot ball. No runs scored.",
            1: `${batter} scores a single.`,
            2: `${batter} scores two runs.`,
            3: `${batter} scores three runs.`,
            4: `FOUR! ${batter} scores a boundary.`,
            6: `SIX! ${batter} scores six runs.`,
            other: `${batter} scores ${ball.batRuns} runs.`
        },

        hi: {
            wicket: `विकेट! ${batter} आउट हो गए।`,
            wide: `वाइड गेंद। ${ball.extraRuns} अतिरिक्त रन।`,
            noBall: `नो बॉल। ${ball.totalRuns} रन जुड़े।`,
            0: "डॉट बॉल। कोई रन नहीं बना।",
            1: `${batter} ने एक रन लिया।`,
            2: `${batter} ने दो रन लिए।`,
            3: `${batter} ने तीन रन लिए।`,
            4: `चौका! ${batter} ने चार रन बनाए।`,
            6: `छक्का! ${batter} ने छह रन बनाए।`,
            other: `${batter} ने ${ball.batRuns} रन बनाए।`
        },

        hinglish: {
            wicket: `WICKET! ${batter} out ho gaye.`,
            wide: `Wide ball. ${ball.extraRuns} extra run mile.`,
            noBall: `No ball. ${ball.totalRuns} run add hue.`,
            0: "Dot ball. Koi run nahi bana.",
            1: `${batter} ne ek run liya.`,
            2: `${batter} ne do run liye.`,
            3: `${batter} ne teen run liye.`,
            4: `FOUR! ${batter} ne chauka lagaya.`,
            6: `SIX! ${batter} ne chhakka lagaya.`,
            other: `${batter} ne ${ball.batRuns} run banaye.`
        }
    };

    const selected = templates[language] || templates.en;

    if (ball.isWicket) {
        return selected.wicket;
    }

    if (ball.deliveryType === "wide") {
        return selected.wide;
    }

    if (ball.deliveryType === "noBall") {
        return selected.noBall;
    }

    return selected[ball.batRuns] || selected.other;
};